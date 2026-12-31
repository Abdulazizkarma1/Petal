create policy require_registered_owner on public.lists as restrictive for all to authenticated
 using(coalesce((current_setting('request.jwt.claims',true)::jsonb->>'is_anonymous')::boolean,false)=false)
 with check(coalesce((current_setting('request.jwt.claims',true)::jsonb->>'is_anonymous')::boolean,false)=false);
create policy require_registered_editor on public.tasks as restrictive for all to authenticated
 using(coalesce((current_setting('request.jwt.claims',true)::jsonb->>'is_anonymous')::boolean,false)=false)
 with check(coalesce((current_setting('request.jwt.claims',true)::jsonb->>'is_anonymous')::boolean,false)=false);
