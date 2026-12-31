create schema if not exists petal_private;
revoke all on schema petal_private from public,anon,authenticated;
create table petal_private.registration(digest text primary key, hr timestamptz default now(), attempts integer not null default 0);
create function public.petal_registration_check(credential text,bucket text) returns boolean
language plpgsql security definer set search_path='' as $$
declare n integer;
begin
 if not exists(select from petal_private.registration where digest=encode(sha256(convert_to(credential,'UTF8')),'hex')) then return false; end if;
 delete from petal_private.registration where digest like 'ip:%' and hr<now()-interval '1 hour';
 insert into petal_private.registration as r(digest,attempts) values ('ip:'||bucket,1)
 on conflict(digest) do update set attempts=r.attempts+1 returning attempts into n;
 return n<=25;
end; $$;
revoke all on function public.petal_registration_check(text,text) from public, anon, authenticated;
grant execute on function public.petal_registration_check(text,text) to service_role;
