create table petal_private.members (
 list_id uuid references public.lists on delete cascade not null,
 member_id uuid references auth.users on delete cascade not null,
 code uuid unique not null default gen_random_uuid(),
 accepted boolean not null default false,
 issued_at timestamptz not null default now(),
 primary key(list_id,member_id)
);
create index members_user on petal_private.members(member_id,list_id);
alter table petal_private.members enable row level security;
grant usage on schema petal_private to authenticated;
revoke all on petal_private.members from public,authenticated,anon;
create function petal_private.can_edit(target uuid) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select from petal_private.members where list_id=target and member_id=auth.uid() and accepted)
$$;
revoke all on function petal_private.can_edit(uuid) from public,anon;
grant execute on function petal_private.can_edit(uuid) to authenticated;
create policy shared_read on public.lists for select to authenticated using (petal_private.can_edit(id));
