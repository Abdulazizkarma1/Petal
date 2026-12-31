set role authenticated;
set request.jwt.claim.sub='11111111-1111-4111-8111-111111111111';
insert into public.lists(name) values('Private') returning id as private_id \gset
insert into public.tasks(list_id,body) values(:'private_id','Test');
select set_config('petal.fixture',:'private_id',false);
set request.jwt.claim.sub='22222222-2222-4222-8222-222222222222';
do $$
begin
 if exists(select from public.lists) or exists(select from public.tasks) or public.workspace()<>'[]'::jsonb then raise exception 'private data visible'; end if;
 update public.tasks set done=true;
 if found then raise exception 'unauthorized edit';end if;
 delete from public.lists;
 if found then raise exception 'unauthorized delete';end if;
 begin
  insert into public.tasks(list_id,body) values(current_setting('petal.fixture')::uuid,'Rejected');
  raise exception 'unauthorized insert';
 exception when insufficient_privilege then null;
 end;
end $$;
set request.jwt.claim.sub='11111111-1111-4111-8111-111111111111';
select public.invite(:'private_id','editor@example.com') as invite_code \gset
set request.jwt.claim.sub='22222222-2222-4222-8222-222222222222';
select public.respond(:'invite_code',true);
do $$ begin
 update public.tasks set done=true;
 if not found then raise exception 'Editor could not edit';end if;
 delete from public.lists;
 if found then raise exception 'Editor removed a list';end if;
end $$;
set request.jwt.claim.sub='11111111-1111-4111-8111-111111111111';
select public.revoke_member(:'private_id','22222222-2222-4222-8222-222222222222');
set request.jwt.claim.sub='22222222-2222-4222-8222-222222222222';
do $$ begin
 if public.workspace()<>'[]'::jsonb then raise exception 'Access persisted after revocation';end if;
end $$;
