-- Run only against a development database as database owner. No fixtures persist.
begin;
do $$
declare op uuid:=gen_random_uuid(); tech uuid:=gen_random_uuid(); other_tech uuid:=gen_random_uuid(); c uuid:=gen_random_uuid(); st uuid; stamp timestamptz; result text;
begin
 insert into auth.users(id,aud,role,email,created_at,updated_at) values
   (op,'authenticated','authenticated','volttrace-test-'||op::text||'@example.invalid',now(),now()),
   (tech,'authenticated','authenticated','volttrace-test-'||tech::text||'@example.invalid',now(),now()),
   (other_tech,'authenticated','authenticated','volttrace-test-'||other_tech::text||'@example.invalid',now(),now());
 insert into public.staff_members(id,display_name,role) values(op,'Test operator','support'),(tech,'Test technician','technician'),(other_tech,'Other test technician','technician');
 select id into st from public.charging_stations where is_active limit 1;
 perform public.register_complaint(c,st,'payment','Test complaint','Temporary testing for role and state machine.',null,'VT-FEDCBA9876543210FEDC',repeat('d',64),'refund_request',null,'[]');
 select updated_at into stamp from public.complaints where id=c;
 result:=public.staff_update_complaint(other_tech,c,stamp,'under_review','medium',null,null,'Test');
 if result is distinct from 'forbidden' then raise exception 'Unauthorized technician accepted'; end if;
 result:=public.staff_update_complaint(op,c,stamp,'closed','medium',null,null,'Test');
 if result is distinct from 'invalid' then raise exception 'Invalid lifecycle accepted'; end if;
 result:=public.staff_update_complaint(op,c,stamp,'under_review','high',null,null,'Under review');
 if result is distinct from 'ok' then raise exception 'Review failed: %',result; end if;
 result:=public.staff_update_complaint(op,c,stamp,'assigned','high',tech,null,'Assigned');
 if result is distinct from 'conflict' then raise exception 'Stale version accepted'; end if;
 select updated_at into stamp from public.complaints where id=c;
 result:=public.staff_update_complaint(op,c,stamp,'assigned','high',tech,null,'Assigned');
 if result is distinct from 'ok' then raise exception 'Assignment failed: %',result; end if;
 select updated_at into stamp from public.complaints where id=c;
 result:=public.staff_update_complaint(tech,c,stamp,'in_progress','high',tech,null,'In progress');
 if result is distinct from 'ok' then raise exception 'Technician update failed: %',result; end if;
 select updated_at into stamp from public.complaints where id=c;
 result:=public.staff_update_complaint(tech,c,stamp,'resolved','high',tech,null,'Resolved');
 if result is distinct from 'ok' then raise exception 'Resolution failed: %',result; end if;
 result:=public.staff_payment_update(op,c,'under_review');
 if result is distinct from 'ok' then raise exception 'Payment review failed'; end if;
 result:=public.staff_payment_update(op,c,'refund_simulated');
 if result is distinct from 'ok' then raise exception 'Simulated refund failed'; end if;
 if (select count(*) from public.complaint_audit_log where complaint_id=c)<>6 then raise exception 'Audit entries missing'; end if;
end $$;
rollback;
