-- Run only on two throwaway demo accounts. Replace the two placeholder UUIDs first.
-- Recreates only the six sample lists under those accounts.
do $$
declare
 judge uuid:='00000000-0000-0000-0000-000000000001';
 partner uuid:='00000000-0000-0000-0000-000000000002';
 demo uuid;
 lid uuid;
 n integer;
 rec record;
begin
 if (select count(*) from auth.users where id in(judge,partner))<>2 then
 raise exception 'Set the two distinct test account IDs';end if;
 delete from public.lists where (owner_id=judge and name in('Demo day','Personal','Reading list','Shopping')) or (owner_id=partner and name in('ATF warm-up','Team errands'));
 insert into public.lists(owner_id,name,created_at) values(judge,'Demo day',now()-interval '6 hours') returning id into demo;
 insert into public.tasks(list_id,body,done,due) values
 (demo,'Confirm the venue in Tamale',false,current_date-1),
 (demo,'Test the app on a second phone',false,current_date),
 (demo,'Share the rehearsal link',false,current_date),
 (demo,'Print the feedback forms',false,current_date+1),
 (demo,'Pack the projector and cables',false,null),
 (demo,'Book a practice session',true,null),
 (demo,'Review the pitch deck',true,null),
 (demo,'Invite the team',true,null);
 insert into petal_private.members(list_id,member_id,accepted) values(demo,partner,true);
 for rec in select * from (values
 (1,'Personal',array['Water the plants','Take an evening walk','Plan the weekend','Call home']),
 (2,'Reading list',array['The Phoenix Project','The Pragmatic Programmer']),
 (3,'Shopping',array['Rice','Tomatoes','Onions','Mangoes','Bread','Tea']),
 (4,'ATF warm-up',array['Check the README','Review the test suite','Share the deployment link']),
 (5,'Team errands',array['Collect name tags'])) as samples(i,title,items)
 loop
 insert into public.lists(owner_id,name,created_at) values(case when rec.i<4 then judge else partner end,rec.title,now()-(6-rec.i)*interval '1 hour') returning id into lid;
 if rec.i>3 then insert into petal_private.members(list_id,member_id,accepted) values(lid,judge,true);end if;
 insert into public.tasks(list_id,body) select lid,unnest(rec.items);
 end loop;
end $$;
