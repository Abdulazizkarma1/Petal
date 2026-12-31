grant update(position) on public.tasks to authenticated;
create function public.reorder_tasks(target uuid, previous uuid[], desired uuid[])
returns boolean language plpgsql security invoker set search_path='' as $$
declare ids uuid[];
begin
 if not exists(select from public.lists where id=target) then return false; end if;
 perform pg_advisory_xact_lock(hashtextextended(target::text,0));
 select array_agg(id order by position,id) into ids from public.tasks where list_id=target;
 if ids is null or previous is distinct from ids or desired is null or cardinality(ids)<>cardinality(desired)
 or not (ids <@ desired and desired <@ ids) then return false; end if;
 update public.tasks t set position=p.n
 from unnest(desired) with ordinality as p(id,n) where t.id=p.id and t.list_id=target;
 return true;
end; $$;
revoke all on function public.reorder_tasks(uuid,uuid[],uuid[]) from public,anon;
grant execute on function public.reorder_tasks(uuid,uuid[],uuid[]) to authenticated;
