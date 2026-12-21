create table orbit_private.feedback(
 id bigint generated always as identity primary key,
 sender text not null, kind text not null check(kind in ('suggestion','complaint')),
 message text not null check(length(message) between 1 and 1000),
 created_at timestamptz not null default now()
);
create index feedback_sender_time on orbit_private.feedback(sender,created_at desc);
alter table orbit_private.feedback enable row level security;
revoke all on orbit_private.feedback from public,anon,authenticated;
create function public.orbit_feedback(proof text, session_hash text, kind_arg text, message_arg text, cursor_id bigint)
returns jsonb language plpgsql security definer set search_path='' as $$
declare account jsonb;
begin
  account:=public.orbit_store(proof,jsonb_build_object('session',session_hash),null,false);
  if account is null or (account->>'expires')::bigint < extract(epoch from now())*1000 then
    raise insufficient_privilege;
  end if;
  if kind_arg='inbox' then
    if account->>'login' is distinct from 'hoppi' or encode(sha256(convert_to(account#>>'{snapshot,identity}','UTF8')),'hex') is distinct from 'aa902a3c75b7fb1c39fc759cee469b47859265b03059c01548d6aa1eef4f55c1' then raise insufficient_privilege; end if;
    return jsonb_build_object('letters',coalesce((select jsonb_agg(q order by q.id desc) from
      (select id,sender,kind,message,created_at from orbit_private.feedback where cursor_id is null or id<cursor_id order by id desc limit 25) q),'[]'::jsonb));
  end if;
  if exists(select 1 from orbit_private.feedback where sender=account->>'name' and created_at>now()-interval '30 seconds') then return '{"wait":true}'::jsonb; end if;
  insert into orbit_private.feedback(sender,kind,message) values(account->>'name',kind_arg,message_arg);
  return '{"sent":true}'::jsonb;
end $$;
revoke all on function public.orbit_feedback(text,text,text,text,bigint) from public,authenticated;
grant execute on function public.orbit_feedback(text,text,text,text,bigint) to anon;
create or replace view orbit_private.scoreboard with (security_invoker=true) as
select login,encode(sha256(convert_to(snapshot->>'identity','UTF8')),'hex') as id,
 name,case when snapshot#>>'{profile,seconds}' ~ '^[0-9]{1,16}$' then (snapshot#>>'{profile,seconds}')::bigint else 0 end as seconds,
 left(snapshot#>>'{profile,best}',64) as best,coalesce((snapshot#>>'{game,rolls}')::bigint,0) as rolls,
 case when snapshot#>>'{game,fishing,caught}' ~ '^[0-9]{1,16}$' then (snapshot#>>'{game,fishing,caught}')::bigint else 0 end as caught,
 array(select k from unnest(array['memory','oblivion','leviathan','oppression','neferkhaf','crimson_moon','hellborn','monarch','megalodon','gasharpoon','dreammetric']) k
       where snapshot->'game'->'inventory'->k > '0'::jsonb) as owned
from public.orbit_accounts;
