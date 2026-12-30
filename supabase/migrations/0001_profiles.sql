-- Profiles and volunteer requests. Run once in the Supabase SQL Editor.

-- Helpers live here so the Data API cannot call them.
create schema if not exists private;

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role text not null default 'citizen' check (role in ('citizen', 'volunteer', 'admin')),
  full_name text not null default '',
  email text not null default '',
  phone text not null default '',
  city text not null default '',
  district text not null default '',
  state text not null default '',
  saved_cities jsonb not null default '[]'::jsonb check (jsonb_typeof(saved_cities) = 'array'),
  created_at timestamptz not null default now()
);

create table public.volunteer_requests (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  skills text[] not null default '{}',
  availability text not null default '',
  emergency_name text not null default '',
  emergency_phone text not null default '',
  consent boolean not null default false,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  reviewed_by uuid references public.profiles (id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles where id = (select auth.uid()) and role = 'admin'
  );
$$;

-- Creates the profile at sign-up. The sign-up data is user input: it can ask to be
-- a volunteer (still pending), and can never make an admin.
create function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  details jsonb := coalesce(meta -> 'volunteer', '{}'::jsonb);
  wants_volunteer boolean := coalesce(meta ->> 'account_type' = 'volunteer', false);
begin
  insert into public.profiles (id, role, full_name, email, phone, city, district, state)
  values (
    new.id,
    case when wants_volunteer then 'volunteer' else 'citizen' end,
    coalesce(meta ->> 'full_name', ''),
    coalesce(new.email, ''),
    coalesce(meta ->> 'phone', ''),
    coalesce(meta ->> 'city', ''),
    coalesce(meta ->> 'district', ''),
    coalesce(meta ->> 'state', '')
  );

  if wants_volunteer then
    insert into public.volunteer_requests
      (user_id, skills, availability, emergency_name, emergency_phone, consent)
    values (
      new.id,
      case
        when jsonb_typeof(details -> 'skills') = 'array'
          then array(select jsonb_array_elements_text(details -> 'skills'))
        else '{}'::text[]
      end,
      coalesce(details ->> 'availability', ''),
      coalesce(details ->> 'emergency_name', ''),
      coalesce(details ->> 'emergency_phone', ''),
      coalesce(details ->> 'consent' = 'true', false)
    );
  end if;

  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function private.handle_new_user();

create function private.record_review()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.status is distinct from old.status then
    new.reviewed_by := auth.uid();
    new.reviewed_at := now();
  end if;
  return new;
end;
$$;

create trigger on_volunteer_review
before update on public.volunteer_requests
for each row execute function private.record_review();

revoke all on all functions in schema private from public;
grant usage on schema private to authenticated;
grant execute on function private.is_admin() to authenticated;

-- Grants decide which tables and columns are reachable; policies decide which rows.
revoke all on public.profiles, public.volunteer_requests from anon, authenticated;
grant select, delete on public.profiles, public.volunteer_requests to authenticated;
grant update (full_name, phone, city, district, state, saved_cities)
  on public.profiles to authenticated;
grant update (status) on public.volunteer_requests to authenticated;
grant all on public.profiles, public.volunteer_requests to service_role;

alter table public.profiles enable row level security;
alter table public.volunteer_requests enable row level security;

create policy "read own profile, admins read all" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()) or (select private.is_admin()));

create policy "edit own profile" on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

create policy "admins delete profiles" on public.profiles
  for delete to authenticated
  using ((select private.is_admin()));

create policy "read own request, admins read all" on public.volunteer_requests
  for select to authenticated
  using (user_id = (select auth.uid()) or (select private.is_admin()));

create policy "admins review requests" on public.volunteer_requests
  for update to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "admins delete requests" on public.volunteer_requests
  for delete to authenticated
  using ((select private.is_admin()));
