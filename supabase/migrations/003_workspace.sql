create function public.workspace() returns jsonb language sql stable security invoker set search_path='' as $$
select coalesce(jsonb_agg(jsonb_build_object('id',l.id,'name',l.name,'owner_id',l.owner_id,
'tasks',coalesce((select jsonb_agg(jsonb_build_object('id',t.id,'body',t.body,'done',t.done)
order by t.position,t.id) from public.tasks t where t.list_id=l.id),'[]'::jsonb))
order by l.created_at,l.id),'[]'::jsonb) from public.lists l;
$$;
revoke execute on function public.workspace() from public, anon;
grant execute on function public.workspace() to authenticated;
