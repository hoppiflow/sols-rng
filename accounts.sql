create table public.orbit_accounts (
 login text primary key, name text not null, pass text not null, recovery text not null,
 session text unique, expires bigint not null, version bigint not null,
 snapshot jsonb not null, original jsonb not null, previous jsonb
);
alter table public.orbit_accounts enable row level security;
revoke all on public.orbit_accounts from public, anon, authenticated;
grant select,insert,update on public.orbit_accounts to service_role;
create function public.orbit_store(proof text, filters jsonb, patch jsonb, adding boolean)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  rec public.orbit_accounts;
begin
  if proof is null or encode(sha256(convert_to(proof,'UTF8')),'hex') <> 'SERVER_KEY_SHA256' then
    raise insufficient_privilege;
  end if;
  if adding then
    insert into public.orbit_accounts select * from jsonb_populate_record(null::public.orbit_accounts,patch)
      on conflict do nothing returning * into rec;
  else
    select * into rec from public.orbit_accounts a
      where ((filters ? 'login' and a.login=filters->>'login') or (filters ? 'session' and a.session=filters->>'session'))
      and (not (filters ? 'version') or a.version=(filters->>'version')::bigint) for update;
    if not found then return null; end if;
    if patch is not null then
      rec:=jsonb_populate_record(rec,patch);
      update public.orbit_accounts a set pass=rec.pass,recovery=rec.recovery,session=rec.session,
        expires=rec.expires,version=rec.version,snapshot=rec.snapshot,previous=rec.previous where a.login=rec.login;
    end if;
  end if;
  if rec.login is null then return null; end if;
  return to_jsonb(rec)-'original'-'previous'-'session';
end $$;
revoke all on function public.orbit_store(text,jsonb,jsonb,boolean) from public,authenticated;
grant execute on function public.orbit_store(text,jsonb,jsonb,boolean) to anon;
