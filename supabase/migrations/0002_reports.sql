-- Hazard reports. Run once in the Supabase SQL Editor, after 0001_profiles.sql.

create table public.reports (
  -- Made by the app, so an offline report sent twice is stored once.
  id text primary key,
  created_by uuid not null references public.profiles (id) on delete cascade,
  type text not null check (
    type in ('FLOOD', 'FIRE', 'CYCLONE', 'EARTHQUAKE', 'LANDSLIDE', 'ACCIDENT', 'OTHER')
  ),
  description text not null check (char_length(description) between 1 and 2000),
  severity text not null check (severity in ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')),
  status text not null default 'OPEN' check (status in ('OPEN', 'IN_PROGRESS', 'RESOLVED')),
  latitude double precision not null check (latitude between -90 and 90),
  longitude double precision not null check (longitude between -180 and 180),
  evidence_meta jsonb,
  created_at timestamptz not null default now(),
  synced_at timestamptz not null default now()
);

create index reports_created_at_idx on public.reports (created_at desc);
create index reports_created_by_idx on public.reports (created_by);

-- Admins and approved volunteers.
create function private.is_staff()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select private.is_admin() or exists (
    select 1
    from public.volunteer_requests
    where user_id = (select auth.uid()) and status = 'approved'
  );
$$;

create function private.guard_report_status()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.status is distinct from old.status
    and auth.uid() is not null
    and not private.is_staff()
  then
    raise insufficient_privilege using message = 'Only staff can change a report status';
  end if;
  return new;
end;
$$;

create trigger on_report_status_change
before update on public.reports
for each row execute function private.guard_report_status();

revoke all on function private.is_staff(), private.guard_report_status() from public;
grant execute on function private.is_staff() to authenticated;

revoke all on public.reports from anon, authenticated;
grant select, delete on public.reports to authenticated;
-- status and synced_at are left out: a new report is always OPEN
grant insert (id, created_by, type, description, severity, latitude, longitude, evidence_meta, created_at)
  on public.reports to authenticated;
grant update (type, description, severity, status) on public.reports to authenticated;
grant all on public.reports to service_role;

alter table public.reports enable row level security;

create policy "signed-in users read reports" on public.reports
  for select to authenticated
  using (true);

create policy "report as yourself" on public.reports
  for insert to authenticated
  with check (created_by = (select auth.uid()));

create policy "owners and staff update reports" on public.reports
  for update to authenticated
  using (created_by = (select auth.uid()) or (select private.is_staff()))
  with check (created_by = (select auth.uid()) or (select private.is_staff()));

create policy "owners and admins delete reports" on public.reports
  for delete to authenticated
  using (created_by = (select auth.uid()) or (select private.is_admin()));
