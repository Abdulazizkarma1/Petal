create function petal_private.people(target uuid) returns jsonb language sql stable security definer set search_path='' as $$
 select coalesce(jsonb_agg(jsonb_build_object('name',coalesce(nullif(left(u.raw_user_meta_data->>'name',60),''),'Member'),
 'id',u.id,'accepted',coalesce(m.accepted,true),'owner',u.id=l.owner_id) order by (u.id=l.owner_id) desc,m.issued_at),'[]'::jsonb)
 from public.lists l join auth.users u on u.id=l.owner_id or exists(
 select from petal_private.members p where p.list_id=l.id and p.member_id=u.id and (p.accepted or l.owner_id=auth.uid()))
 left join petal_private.members m on m.list_id=l.id and m.member_id=u.id
 where l.id=target and (l.owner_id=auth.uid() or petal_private.can_edit(l.id));
$$;
revoke all on function petal_private.people(uuid) from public,anon;
grant execute on function petal_private.people(uuid) to authenticated;
create or replace function public.workspace() returns jsonb language sql stable security invoker set search_path='' as $$
select coalesce(jsonb_agg(jsonb_build_object('id',l.id,'name',l.name,'owner_id',l.owner_id,'people',petal_private.people(l.id),
'tasks',coalesce((select jsonb_agg(jsonb_build_object('id',t.id,'body',t.body,'done',t.done,'due',t.due)
order by t.position,t.id) from public.tasks t where t.list_id=l.id),'[]'::jsonb))
order by l.created_at,l.id),'[]'::jsonb) from public.lists l;
$$;
