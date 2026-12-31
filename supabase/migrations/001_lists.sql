create table public.lists(
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null default auth.uid() references auth.users on delete cascade,
 name text not null check(length(trim(name)) between 1 and 100),
 created_at timestamptz not null default now()
);
create index lists_by_owner on public.lists(owner_id,created_at);
alter table public.lists enable row level security;
revoke all on public.lists from public,anon,authenticated;
grant select,delete,insert(name),update(name) on public.lists to authenticated;
create policy own_lists on public.lists for all to authenticated
using (owner_id=(select auth.uid())) with check(owner_id=(select auth.uid()));
