create function petal_private.invite(target uuid,handle text) returns uuid language plpgsql security definer set search_path='' as $$
declare recipient uuid; invitation uuid;
begin
 if not exists(select from public.lists where id=target and owner_id=auth.uid())
 or handle is null or length(handle)>160 or lower(handle) like '%@petal.invalid' then return null; end if;
 select id into recipient from auth.users where lower(email)=lower(trim(handle)) or
 email=left(encode(sha256(convert_to(lower(trim(handle)),'UTF8')),'hex'),60)||'@petal.invalid'
 order by (lower(email)=lower(trim(handle))) desc limit 1;
 if recipient is null or recipient=auth.uid() then return gen_random_uuid();end if;
 insert into petal_private.members(list_id,member_id) values(target,recipient)
 on conflict(list_id,member_id) do update set issued_at=now(),code=gen_random_uuid()
 returning code into invitation;
 return invitation;
end $$;
create function petal_private.respond(invitation uuid,accept boolean) returns uuid language plpgsql security definer set search_path='' as $$
declare target uuid;
begin
 if accept then
  update petal_private.members set accepted=true,code=gen_random_uuid()
  where code=invitation and member_id=auth.uid() and not accepted and issued_at>now()-interval '7 days' returning list_id into target;
 else
  delete from petal_private.members where code=invitation and member_id=auth.uid() and not accepted returning list_id into target;
 end if;
 return target;
end $$;
create function petal_private.revoke_member(target uuid,member uuid) returns boolean language plpgsql security definer set search_path='' as $$
begin
 delete from petal_private.members where list_id=target and member_id=member and
 (member=auth.uid() or exists(select from public.lists where id=target and owner_id=auth.uid()));
 return found;
end $$;
create function public.invite(target uuid,handle text) returns uuid language sql security invoker set search_path='' as $$ select petal_private.invite(target,handle) $$;
create function public.respond(invitation uuid,accept boolean) returns uuid language sql security invoker set search_path='' as $$ select petal_private.respond(invitation,accept) $$;
create function public.revoke_member(target uuid,member uuid) returns boolean language sql security invoker set search_path='' as $$ select petal_private.revoke_member(target,member) $$;
revoke all on function public.invite(uuid,text),public.respond(uuid,boolean),public.revoke_member(uuid,uuid),petal_private.invite(uuid,text),petal_private.respond(uuid,boolean),petal_private.revoke_member(uuid,uuid) from public,anon;
grant execute on function public.invite(uuid,text),public.respond(uuid,boolean),public.revoke_member(uuid,uuid),petal_private.invite(uuid,text),petal_private.respond(uuid,boolean),petal_private.revoke_member(uuid,uuid) to authenticated;
