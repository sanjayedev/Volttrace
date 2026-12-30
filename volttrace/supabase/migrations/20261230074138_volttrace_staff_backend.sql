-- Staff identities are provisioned through Supabase Auth, not public registration.
create table public.staff_members (
  id uuid primary key references auth.users(id) on delete restrict,
  display_name text not null check(char_length(btrim(display_name)) between 2 and 100),
  role text not null check(role in ('admin','support','technician')),
  is_active boolean not null default true,
  department_id uuid references public.departments(id) on delete restrict,
  created_at timestamptz not null default now()
);
create index staff_department_idx on public.staff_members(department_id);

create table public.incidents (
  id uuid primary key default gen_random_uuid(),
  station_id uuid not null references public.charging_stations(id) on delete restrict,
  title text not null check (char_length(btrim(title)) between 5 and 120),
  is_open boolean not null default true,
  created_at timestamptz not null default now()
);
create index incidents_station_idx on public.incidents(station_id);

alter table public.complaints
  add column assigned_to uuid references public.staff_members(id) on delete restrict,
  add column incident_id uuid references public.incidents(id) on delete restrict,
  add column sla_due_at timestamptz not null default (now() + interval '48 hours');
update public.complaints set sla_due_at=created_at+case priority when 'critical' then interval '4 hours' when 'high' then interval '24 hours' when 'low' then interval '72 hours' else interval '48 hours' end;
create index complaints_assignee_idx on public.complaints(assigned_to);
create index complaints_incident_idx on public.complaints(incident_id);
create index complaints_status_due_idx on public.complaints(status,sla_due_at);

create table public.complaint_audit_log (
  id uuid primary key default gen_random_uuid(),
  complaint_id uuid not null references public.complaints(id) on delete restrict,
  actor_id uuid references public.staff_members(id) on delete restrict,
  event_type text not null,
  old_values jsonb,
  new_values jsonb,
  created_at timestamptz not null default now()
);
create index complaint_audit_complaint_idx on public.complaint_audit_log(complaint_id,created_at,id);
create index complaint_audit_actor_idx on public.complaint_audit_log(actor_id);
alter table public.staff_members enable row level security;
alter table public.incidents enable row level security;
alter table public.complaint_audit_log enable row level security;
revoke all on public.staff_members,public.incidents,public.complaint_audit_log from public,anon,authenticated;
grant select,insert,update on public.staff_members,public.incidents to service_role;
grant select,insert on public.complaint_audit_log to service_role;

-- Server-only RPC; enforces role, state machine, optimistic concurrency and audit in one transaction.
create function public.staff_update_complaint(
  p_actor uuid,p_complaint uuid,p_expected_updated_at timestamptz,
  p_status text,p_priority public.complaint_priority,p_assigned_to uuid,
  p_incident_id uuid,p_message text
) returns text language plpgsql security invoker set search_path=''
as $$
declare actor_role text;
declare old_ticket public.complaints%rowtype;
declare new_due timestamptz;
begin
  select role into actor_role from public.staff_members where id=p_actor and is_active;
  if not found then return 'forbidden'; end if;
  select * into old_ticket from public.complaints where id=p_complaint for update;
  if not found then return 'not_found'; end if;
  if actor_role='technician' and old_ticket.assigned_to is distinct from p_actor then return 'forbidden'; end if;
  if old_ticket.updated_at is distinct from p_expected_updated_at then return 'conflict'; end if;
  if p_status is null or p_priority is null or p_message is null or char_length(btrim(p_message)) not between 1 and 1000 then return 'invalid'; end if;
  if actor_role='technician' and (
    p_assigned_to is distinct from old_ticket.assigned_to or
    p_priority is distinct from old_ticket.priority or
    p_incident_id is distinct from old_ticket.incident_id or
    (p_status <> old_ticket.status and not (
      (old_ticket.status='assigned' and p_status='in_progress') or
      (old_ticket.status='in_progress' and p_status='resolved')
    ))
  ) then return 'forbidden'; end if;
  if p_status <> old_ticket.status and not (
    (old_ticket.status='submitted' and p_status='under_review') or
    (old_ticket.status='under_review' and p_status='assigned') or
    (old_ticket.status='assigned' and p_status='in_progress') or
    (old_ticket.status='in_progress' and p_status='resolved') or
    (old_ticket.status='resolved' and p_status in ('closed','under_review'))
  ) then return 'invalid'; end if;
  if old_ticket.status='closed' then return 'conflict'; end if;
  if p_assigned_to is not null and not exists (
    select 1 from public.staff_members where id=p_assigned_to and role='technician' and is_active
  ) then return 'invalid'; end if;
  if p_status in ('assigned','in_progress') and p_assigned_to is null then return 'invalid'; end if;
  if p_incident_id is not null and not exists (
    select 1 from public.incidents where id=p_incident_id and station_id=old_ticket.station_id and is_open
  ) and p_incident_id is distinct from old_ticket.incident_id then return 'invalid'; end if;
  new_due := case when old_ticket.priority = p_priority then old_ticket.sla_due_at
    else old_ticket.created_at + case p_priority when 'critical' then interval '4 hours' when 'high' then interval '24 hours' when 'low' then interval '72 hours' else interval '48 hours' end end;
  update public.complaints set status=p_status,priority=p_priority,assigned_to=p_assigned_to,
    incident_id=p_incident_id,updated_at=clock_timestamp(),sla_due_at=new_due where id=p_complaint;
  insert into public.ticket_updates(complaint_id,status,message) values(p_complaint,p_status,btrim(p_message));
  insert into public.complaint_audit_log(complaint_id,actor_id,event_type,old_values,new_values)
    values(p_complaint,p_actor,'staff_update',
    jsonb_build_object('status',old_ticket.status,'priority',old_ticket.priority,'assignedTo',old_ticket.assigned_to,'incidentId',old_ticket.incident_id),
    jsonb_build_object('status',p_status,'priority',p_priority,'assignedTo',p_assigned_to,'incidentId',p_incident_id));
  return 'ok';
end $$;

create function public.staff_payment_update(p_actor uuid,p_complaint uuid,p_status text)
returns text language plpgsql security invoker set search_path=''
as $$
declare actor_role text;
declare old_status text;
begin
  select role into actor_role from public.staff_members where id=p_actor and is_active;
  if not found or actor_role not in ('admin','support') then return 'forbidden'; end if;
  select status into old_status from public.payment_grievances where complaint_id=p_complaint for update;
  if not found then return 'not_found'; end if;
  if not ((old_status='pending' and p_status='under_review') or (old_status='under_review' and p_status in ('refund_simulated','rejected'))) then return 'conflict'; end if;
  update public.payment_grievances set status=p_status,processed_at=case when p_status in ('refund_simulated','rejected') then now() else null end where complaint_id=p_complaint;
  insert into public.complaint_audit_log(complaint_id,actor_id,event_type,old_values,new_values)
  values(p_complaint,p_actor,'payment_update',jsonb_build_object('status',old_status),jsonb_build_object('status',p_status));
  insert into public.ticket_updates(complaint_id,status,message)
  select id,status,case p_status when 'refund_simulated' then 'Demonstration refund processed. No real payment was transferred.' when 'rejected' then 'Payment grievance reviewed and refund not approved.' else 'Payment grievance is under review.' end from public.complaints where id=p_complaint;
  return 'ok';
end $$;

revoke all on function public.staff_update_complaint(uuid,uuid,timestamptz,text,public.complaint_priority,uuid,uuid,text),
  public.staff_payment_update(uuid,uuid,text) from public,anon,authenticated;
grant execute on function public.staff_update_complaint(uuid,uuid,timestamptz,text,public.complaint_priority,uuid,uuid,text),
  public.staff_payment_update(uuid,uuid,text) to service_role;

-- Ensure customer state changes are reflected in the same audit history.
create or replace function public.customer_ticket_action(p_reference text,p_access_hash text,p_action text)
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
  update public.complaints set status=next_status, updated_at=clock_timestamp() where id=ticket_id;
  insert into public.ticket_updates(complaint_id,status,message) values
    (ticket_id,next_status,case when p_action='confirm' then 'Resolution confirmed by customer.'
      else 'Customer reopened the unresolved complaint.' end);
  insert into public.complaint_audit_log(complaint_id,event_type,old_values,new_values)
    values(ticket_id,'customer_'||p_action,jsonb_build_object('status',previous_status),jsonb_build_object('status',next_status));
  return 'ok';
end
$$;
