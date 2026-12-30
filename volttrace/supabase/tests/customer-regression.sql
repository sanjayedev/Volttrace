-- Run only against a development database. All fixtures are rolled back.
begin;
set local role service_role;
do $$
declare s uuid; c uuid := gen_random_uuid(); ref text := 'VT-0123456789ABCDEF0123'; hash text := repeat('a',64); t jsonb; f uuid; result text; observed_status text;
begin
 select id into s from public.charging_stations where is_active limit 1;
 if s is null then raise exception 'No active station'; end if;
 if public.register_complaint(c,s,'payment','Automated test only','Temporary test of transactional complaint registration.',null,ref,hash,'duplicate_payment','TEST',jsonb_build_array(jsonb_build_object('path',c::text||'/test.png','content_type','image/png','byte_size',100))) <> c then raise exception 'Complaint failed'; end if;
 if not exists(select 1 from public.payment_grievances where complaint_id=c) then raise exception 'Payment grievance missing'; end if;
 if not exists(select 1 from public.complaint_evidence where complaint_id=c) then raise exception 'Evidence metadata missing'; end if;
 t := public.track_complaint(ref,hash);
 if t->>'reference' is distinct from ref or t->>'status' is distinct from 'submitted' or jsonb_array_length(t->'updates') is distinct from 1 then raise exception 'Tracking contract failed'; end if;
 if public.track_complaint(ref,repeat('b',64)) is not null then raise exception 'Bad code exposed ticket'; end if;
 if public.customer_ticket_action(ref,hash,'confirm') <> 'conflict' then raise exception 'Invalid transition allowed'; end if;
 update public.complaints set status='resolved' where id=c;
 result := public.customer_ticket_action(ref,hash,'reopen');
 select status into observed_status from public.complaints where id=c;
 if result is distinct from 'ok' or observed_status is distinct from 'under_review' then raise exception 'Reopen failed: % %',result,observed_status; end if;
 update public.complaints set status='resolved' where id=c;
 result := public.customer_ticket_action(ref,hash,'confirm');
 select status into observed_status from public.complaints where id=c;
 if result is distinct from 'ok' or observed_status is distinct from 'closed' then raise exception 'Confirm failed'; end if;
 f := public.register_feedback(s,5,'Temporary verification only');
 if f is null then raise exception 'Feedback registration failed'; end if;
 if not public.consume_rate_limit(repeat('c',64),1,60) then raise exception 'Rate limit rejected first request'; end if;
 if public.consume_rate_limit(repeat('c',64),1,60) then raise exception 'Rate limit allowed second request'; end if;
end $$;
rollback;
