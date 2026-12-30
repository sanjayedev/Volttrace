-- Additive migration for the existing VoltTrace learning database.
-- Legacy training complaints remain intact and have no public tracking credentials.
alter table public.complaint_categories add column code text unique;
insert into public.complaint_categories (name, code) values
  ('Charger or charging session', 'charging'),
  ('Charging station facilities', 'station'),
  ('Payment or billing', 'payment'),
  ('Other concern', 'other')
on conflict (name) do update set code = excluded.code;

alter table public.complaints
  add column reference text unique,
  add column access_code_hash text,
  add column contact_email text,
  add column updated_at timestamptz not null default now(),
  add constraint complaint_tracking_pair check (
    (reference is null and access_code_hash is null) or
    (reference is not null and reference ~ '^VT-[0-9A-F]{20}$'
      and access_code_hash is not null and access_code_hash ~ '^[0-9a-f]{64}$')
  ),
  add constraint complaint_contact_length check (char_length(contact_email) <= 254);

create table public.ticket_updates (
  id uuid primary key default gen_random_uuid(),
  complaint_id uuid not null references public.complaints(id) on delete restrict,
  status text not null check (status in ('submitted','under_review','assigned','in_progress','resolved','closed')),
  message text not null check (char_length(btrim(message)) between 1 and 1000),
  created_at timestamptz not null default now()
);
create index ticket_updates_complaint_idx on public.ticket_updates(complaint_id, created_at, id);
create index if not exists complaints_station_idx on public.complaints(station_id);
create index if not exists complaints_category_idx on public.complaints(category_id);

create table public.payment_grievances (
  complaint_id uuid primary key references public.complaints(id) on delete restrict,
  reason text not null check (reason in ('failed_transaction','duplicate_payment','incorrect_billing','deducted_not_started','refund_request')),
  transaction_reference text check (char_length(transaction_reference) <= 100),
  status text not null default 'pending' check (status in ('pending','under_review','refund_simulated','rejected')),
  processed_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.customer_feedback (
  id uuid primary key default gen_random_uuid(),
  station_id uuid references public.charging_stations(id) on delete restrict,
  rating smallint not null check (rating between 1 and 5),
  message text not null default '' check (char_length(message) <= 1000),
  created_at timestamptz not null default now()
);
create index customer_feedback_station_idx on public.customer_feedback(station_id);

create table public.complaint_evidence (
  id uuid primary key default gen_random_uuid(),
  complaint_id uuid not null references public.complaints(id) on delete restrict,
  path text not null unique,
  content_type text not null check (content_type in ('image/jpeg','image/png','image/webp')),
  byte_size integer not null check (byte_size between 1 and 10485760),
  created_at timestamptz not null default now(),
  check (path like complaint_id::text || '/%')
);
create index complaint_evidence_complaint_idx on public.complaint_evidence(complaint_id);

create table public.api_rate_limits (
  rate_key text primary key check (rate_key ~ '^[0-9a-f]{64}$'),
  request_count integer not null check (request_count > 0),
  expires_at timestamptz not null
);
create index api_rate_limits_expiry_idx on public.api_rate_limits(expires_at);

alter table public.ticket_updates enable row level security;
alter table public.payment_grievances enable row level security;
alter table public.customer_feedback enable row level security;
alter table public.complaint_evidence enable row level security;
alter table public.api_rate_limits enable row level security;

-- RLS remains enabled; the browser has no grants on sensitive objects.
revoke all on public.complaints, public.complaint_categories, public.departments,
  public.ticket_updates, public.payment_grievances, public.customer_feedback,
  public.complaint_evidence, public.api_rate_limits from public, anon, authenticated;
grant select, insert, update on public.complaints, public.complaint_categories,
  public.ticket_updates, public.payment_grievances, public.customer_feedback,
  public.complaint_evidence to service_role;
grant select, insert, update, delete on public.api_rate_limits to service_role;
-- Retain the original public station SELECT policy and grant.
revoke all on public.charging_stations from public, authenticated;
grant select on public.charging_stations to anon;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('complaint-evidence', 'complaint-evidence', false, 10485760,
  array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

-- Atomic rate limiting across instances. Only the server can call this function.
create function public.consume_rate_limit(p_key text, p_limit integer, p_seconds integer)
returns boolean language plpgsql security invoker set search_path = ''
as $$
declare result_count integer;
declare v_now timestamptz := clock_timestamp();
begin
  if p_limit not between 1 and 1000 or p_seconds not between 1 and 86400 then
    raise exception 'Invalid rate limit';
  end if;
  delete from public.api_rate_limits where expires_at < v_now - interval '1 day';
  insert into public.api_rate_limits(rate_key, request_count, expires_at)
  values (p_key, 1, v_now + make_interval(secs => p_seconds))
  on conflict (rate_key) do update set
    request_count = case when api_rate_limits.expires_at <= v_now then 1
      else least(api_rate_limits.request_count + 1, 1001) end,
    expires_at = case when api_rate_limits.expires_at <= v_now then excluded.expires_at
      else api_rate_limits.expires_at end
  returning request_count into result_count;
  return result_count <= p_limit;
end
$$;

-- One transaction persists complaint, initial timeline, payment details and evidence metadata.
create function public.register_complaint(
  p_id uuid, p_station_id uuid, p_category text, p_subject text, p_description text,
  p_email text, p_reference text, p_access_hash text,
  p_payment_reason text, p_transaction_reference text, p_evidence jsonb
) returns uuid language plpgsql security invoker set search_path = ''
as $$
declare category_uuid uuid;
begin
  perform 1 from public.charging_stations where id = p_station_id and is_active for share;
  if not found then raise exception using errcode='22023', message='Station is unavailable'; end if;
  select id into category_uuid from public.complaint_categories where code = p_category and is_active for share;
  if not found then raise exception using errcode='22023', message='Category is unavailable'; end if;
  if char_length(btrim(p_subject)) not between 5 and 120
    or char_length(btrim(p_description)) not between 10 and 2000
    or (p_category = 'payment' and p_payment_reason is null)
    or (p_category <> 'payment' and (p_payment_reason is not null or p_transaction_reference is not null))
    or jsonb_typeof(p_evidence) is distinct from 'array'
    or jsonb_array_length(p_evidence) > 3 then
    raise exception using errcode='22023', message='Invalid complaint';
  end if;
  insert into public.complaints
    (id, station_id, category_id, subject, description, contact_email, reference, access_code_hash)
  values (p_id, p_station_id, category_uuid, btrim(p_subject), btrim(p_description),
    p_email, p_reference, p_access_hash);
  insert into public.ticket_updates (complaint_id,status,message)
    values (p_id,'submitted','Your complaint has been received by VoltTrace.');
  if p_category = 'payment' then
    insert into public.payment_grievances (complaint_id,reason,transaction_reference)
      values (p_id,p_payment_reason,p_transaction_reference);
  end if;
  insert into public.complaint_evidence (complaint_id,path,content_type,byte_size)
  select p_id, e.path, e.content_type, e.byte_size
    from jsonb_to_recordset(p_evidence) as e(path text, content_type text, byte_size integer);
  return p_id;
end
$$;

create function public.register_feedback(p_station_id uuid, p_rating integer, p_message text)
returns uuid language plpgsql security invoker set search_path = ''
as $$
declare result_id uuid;
begin
  if p_station_id is not null then
    perform 1 from public.charging_stations where id=p_station_id and is_active for share;
    if not found then raise exception using errcode='22023', message='Station is unavailable'; end if;
  end if;
  insert into public.customer_feedback(station_id,rating,message)
    values (p_station_id,p_rating,coalesce(p_message,'')) returning id into result_id;
  return result_id;
end
$$;

-- A single snapshot returns only the fields in the public tracking contract.
create function public.track_complaint(p_reference text, p_access_hash text)
returns jsonb language sql stable security invoker set search_path = ''
as $$
  select jsonb_build_object(
    'reference',c.reference,'subject',c.subject,'status',c.status,'stationName',s.name,
    'updates',coalesce((
      select jsonb_agg(jsonb_build_object('status',u.status,'message',u.message,'createdAt',u.created_at)
        order by u.created_at,u.id)
      from public.ticket_updates u where u.complaint_id=c.id
    ),'[]'::jsonb)
  )
  from public.complaints c join public.charging_stations s on s.id=c.station_id
  where c.reference=p_reference and c.access_code_hash=p_access_hash
$$;

-- Customer resolution confirmation and reopening; lock the current state before transition.
create function public.customer_ticket_action(p_reference text,p_access_hash text,p_action text)
returns text language plpgsql security invoker set search_path = ''
as $$
declare ticket_id uuid;
declare previous_status text;
declare next_status text;
begin
  select id,status into ticket_id,previous_status from public.complaints
    where reference=p_reference and access_code_hash=p_access_hash for update;
  if not found then return 'forbidden'; end if;
  if previous_status <> 'resolved' or p_action not in ('confirm','reopen') then return 'conflict'; end if;
  next_status := case when p_action='confirm' then 'closed' else 'under_review' end;
  update public.complaints set status=next_status, updated_at=now() where id=ticket_id;
  insert into public.ticket_updates(complaint_id,status,message) values
    (ticket_id,next_status,case when p_action='confirm' then 'Resolution confirmed by customer.'
      else 'Customer reopened the unresolved complaint.' end);
  return 'ok';
end
$$;

revoke all on function public.consume_rate_limit(text,integer,integer),
  public.register_complaint(uuid,uuid,text,text,text,text,text,text,text,text,jsonb),
  public.register_feedback(uuid,integer,text),
  public.track_complaint(text,text),
  public.customer_ticket_action(text,text,text) from public, anon, authenticated;
grant execute on function public.consume_rate_limit(text,integer,integer),
  public.register_complaint(uuid,uuid,text,text,text,text,text,text,text,text,jsonb),
  public.register_feedback(uuid,integer,text),
  public.track_complaint(text,text),
  public.customer_ticket_action(text,text,text) to service_role;
