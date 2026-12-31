-- Disposable CI database only. Supply the subset of Auth used by row policies.
create role anon;
create role authenticated;
create role service_role;
create schema auth;
create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb default '{}');
create function auth.uid() returns uuid language sql stable as $$
 select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid;
$$;
grant usage on schema auth to authenticated;
insert into auth.users(id,email) values
 ('11111111-1111-4111-8111-111111111111','owner@example.com'),
 ('22222222-2222-4222-8222-222222222222','editor@example.com');
