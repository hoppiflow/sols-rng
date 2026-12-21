create schema if not exists orbit_private;
revoke all on schema orbit_private from public,anon,authenticated;
create table public.orbit_rankings(
 id text primary key,name text not null,seconds bigint,best text,rolls bigint,caught bigint,owned text[]
);
alter table public.orbit_rankings enable row level security;
revoke all on public.orbit_rankings from public,anon,authenticated;
grant select on public.orbit_rankings to anon;
create policy scoreboard on public.orbit_rankings for select to anon using(true);
create view orbit_private.scoreboard with (security_invoker=true) as
select login,encode(sha256(convert_to(snapshot->>'identity','UTF8')),'hex') as id,
 name,case when snapshot#>>'{profile,seconds}' ~ '^[0-9]{1,16}$' then (snapshot#>>'{profile,seconds}')::bigint else 0 end as seconds,
 left(snapshot#>>'{profile,best}',64) as best,coalesce((snapshot#>>'{game,rolls}')::bigint,0) as rolls,
 case when snapshot#>>'{game,fishing,caught}' ~ '^[0-9]{1,16}$' then (snapshot#>>'{game,fishing,caught}')::bigint else 0 end as caught,
 array(select k from unnest(array['memory','oblivion','leviathan','oppression','neferkhaf','crimson_moon','hellborn','monarch']) k
       where snapshot->'game'->'inventory'->k > '0'::jsonb) as owned
from public.orbit_accounts;
create function orbit_private.update_scores() returns trigger language plpgsql security invoker set search_path='' as $$
begin
  if tg_op='DELETE' then
    delete from public.orbit_rankings where id=encode(sha256(convert_to(old.snapshot->>'identity','UTF8')),'hex');
    return old;
  end if;
  insert into public.orbit_rankings select id,name,seconds,best,rolls,caught,owned from orbit_private.scoreboard where login=new.login
  on conflict(id) do update set name=excluded.name,seconds=excluded.seconds,best=excluded.best,rolls=excluded.rolls,caught=excluded.caught,owned=excluded.owned;
  return new;
end $$;
create trigger update_scores after insert or update of snapshot or delete on public.orbit_accounts for each row execute function orbit_private.update_scores();
insert into public.orbit_rankings select id,name,seconds,best,rolls,caught,owned from orbit_private.scoreboard order by rolls desc on conflict do nothing;
