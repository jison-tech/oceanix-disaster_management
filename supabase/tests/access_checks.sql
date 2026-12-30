-- Run in the Supabase SQL Editor after the migrations. Everything is rolled back.
-- "Success. No rows returned" means every check passed; a failed check raises an error.
begin;

insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-0000-0000-00000000000a', 'check-citizen@example.com',
   '{"account_type":"admin","full_name":"Check Citizen","phone":"1","city":"c"}'),
  ('00000000-0000-0000-0000-00000000000b', 'check-volunteer@example.com',
   '{"account_type":"volunteer","full_name":"Check Volunteer",
     "volunteer":{"skills":["First Aid"],"availability":"Weekends only","consent":true}}'),
  ('00000000-0000-0000-0000-00000000000c', 'check-admin@example.com', null);

update public.profiles set role = 'admin' where id = '00000000-0000-0000-0000-00000000000c';

do $$
declare
  citizen constant uuid := '00000000-0000-0000-0000-00000000000a';
  volunteer constant uuid := '00000000-0000-0000-0000-00000000000b';
  admin constant uuid := '00000000-0000-0000-0000-00000000000c';
  n int;
begin
  assert (select role from public.profiles where id = citizen) = 'citizen',
    'sign-up must not create an admin';
  assert (select status from public.volunteer_requests where user_id = volunteer) = 'pending',
    'a new volunteer must be pending';

  -- Signed out
  set local role anon;
  begin
    perform 1 from public.profiles;
    raise exception 'signed-out users can read profiles';
  exception when insufficient_privilege then null;
  end;
  reset role;

  -- Citizen
  set local role authenticated;
  perform set_config('request.jwt.claims', json_build_object('sub', citizen)::text, true);
  select count(*) into n from public.profiles;
  assert n = 1, 'a citizen must see only their own profile';

  update public.profiles set full_name = 'Renamed' where id = citizen;
  get diagnostics n = row_count;
  assert n = 1, 'a citizen must be able to edit their own name';

  begin
    update public.profiles set role = 'admin' where id = citizen;
    raise exception 'a citizen changed their own role';
  exception when insufficient_privilege then null;
  end;

  update public.profiles set full_name = 'Hacked' where id = volunteer;
  get diagnostics n = row_count;
  assert n = 0, 'a citizen edited another profile';

  -- Volunteer
  perform set_config('request.jwt.claims', json_build_object('sub', volunteer)::text, true);
  select count(*) into n from public.volunteer_requests;
  assert n = 1, 'a volunteer must see their own request';

  update public.volunteer_requests set status = 'approved' where user_id = volunteer;
  get diagnostics n = row_count;
  assert n = 0, 'a volunteer approved themselves';

  -- Reports: citizen
  perform set_config('request.jwt.claims', json_build_object('sub', citizen)::text, true);
  insert into public.reports (id, created_by, type, description, severity, latitude, longitude)
    values ('check-1', citizen, 'FLOOD', 'water rising', 'HIGH', 13.0, 80.2);
  -- sending the same report again (offline replay) must not fail or duplicate it
  insert into public.reports (id, created_by, type, description, severity, latitude, longitude)
    values ('check-1', citizen, 'FLOOD', 'water rising', 'HIGH', 13.0, 80.2)
    on conflict (id) do nothing;
  get diagnostics n = row_count;
  assert n = 0, 'a repeated report was inserted twice';

  begin
    insert into public.reports (id, created_by, type, description, severity, latitude, longitude)
      values ('check-2', volunteer, 'FIRE', 'x', 'LOW', 0, 0);
    raise exception 'a citizen reported in someone else''s name';
  exception when insufficient_privilege then null;
  end;

  begin
    update public.reports set status = 'RESOLVED' where id = 'check-1';
    raise exception 'a citizen changed a report status';
  exception when insufficient_privilege then null;
  end;

  -- Photos: own folder only
  insert into storage.objects (bucket_id, name)
    values ('report-photos', citizen::text || '/check-1');
  begin
    insert into storage.objects (bucket_id, name)
      values ('report-photos', volunteer::text || '/check-1');
    raise exception 'a user uploaded into another user''s folder';
  exception when insufficient_privilege then null;
  end;
  begin
    insert into public.reports (id, created_by, type, description, severity, latitude, longitude, photo_path)
      values ('check-3', citizen, 'FLOOD', 'x', 'LOW', 0, 0, volunteer::text || '/check-1');
    raise exception 'a report pointed at another user''s photo';
  exception when check_violation then null;
  end;

  -- Reports: pending volunteer
  perform set_config('request.jwt.claims', json_build_object('sub', volunteer)::text, true);
  select count(*) into n from public.reports where id = 'check-1';
  assert n = 1, 'signed-in users must be able to read reports';
  update public.reports set description = 'changed' where id = 'check-1';
  get diagnostics n = row_count;
  assert n = 0, 'a pending volunteer edited another user''s report';
  delete from public.reports where id = 'check-1';
  get diagnostics n = row_count;
  assert n = 0, 'a user deleted another user''s report';

  -- Admin
  perform set_config('request.jwt.claims', json_build_object('sub', admin)::text, true);
  select count(*) into n from public.profiles where id in (citizen, volunteer, admin);
  assert n = 3, 'an admin must see all profiles';

  update public.volunteer_requests set status = 'approved' where user_id = volunteer;
  get diagnostics n = row_count;
  assert n = 1, 'an admin must be able to approve a volunteer';
  assert (select reviewed_by from public.volunteer_requests where user_id = volunteer) = admin,
    'approval must record the reviewer';

  -- Reports: approved volunteer
  perform set_config('request.jwt.claims', json_build_object('sub', volunteer)::text, true);
  update public.reports set status = 'IN_PROGRESS' where id = 'check-1';
  get diagnostics n = row_count;
  assert n = 1, 'an approved volunteer must be able to update a report status';

  -- Reports: signed out
  set local role anon;
  begin
    perform 1 from public.reports;
    raise exception 'signed-out users can read reports';
  exception when insufficient_privilege then null;
  end;
  select count(*) into n from storage.objects where bucket_id = 'report-photos';
  assert n = 0, 'signed-out users can see report photos';
  reset role;
  assert (select not public from storage.buckets where id = 'report-photos'),
    'the photo bucket must be private';
end $$;

rollback;
