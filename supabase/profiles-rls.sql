-- Profiles RLS for the browser client.
-- Run this in the Supabase SQL editor against the existing profiles table.

alter table public.profiles enable row level security;
alter table public.properties enable row level security;
alter table public.bookings enable row level security;

drop policy if exists "Users can read their own profile" on public.profiles;
drop policy if exists "Users can create their own guest profile" on public.profiles;
drop policy if exists "Users can update their own profile" on public.profiles;
drop policy if exists "Hosts can read booking guests" on public.profiles;

create policy "Users can read their own profile"
on public.profiles
for select
to authenticated
using (id = (select auth.uid()));

create policy "Users can create their own guest profile"
on public.profiles
for insert
to authenticated
with check (
  id = (select auth.uid())
  and role = 'guest'
);

create policy "Users can update their own profile"
on public.profiles
for update
to authenticated
using (id = (select auth.uid()))
with check (id = (select auth.uid()));

create policy "Hosts can read booking guests"
on public.profiles
for select
to authenticated
using (
  exists (
    select 1
    from public.bookings b
    join public.properties property on property.id = b.property_id
    where b.guest_id = profiles.id
      and property.host_id = (select auth.uid())
  )
);

drop policy if exists "Anyone can browse properties" on public.properties;
drop policy if exists "Hosts can create their properties" on public.properties;
drop policy if exists "Hosts can manage their properties" on public.properties;

create policy "Anyone can browse properties"
on public.properties
for select
to anon, authenticated
using (true);

create policy "Hosts can create their properties"
on public.properties
for insert
to authenticated
with check (host_id = (select auth.uid()));

create policy "Hosts can manage their properties"
on public.properties
for update
to authenticated
using (host_id = (select auth.uid()))
with check (host_id = (select auth.uid()));

create policy "Hosts can delete their properties"
on public.properties
for delete
to authenticated
using (host_id = (select auth.uid()));

drop policy if exists "Guests can create their bookings" on public.bookings;
drop policy if exists "Guests and hosts can read bookings" on public.bookings;

create policy "Guests can create their bookings"
on public.bookings
for insert
to authenticated
with check (guest_id = (select auth.uid()));

create policy "Guests and hosts can read bookings"
on public.bookings
for select
to authenticated
using (
  guest_id = (select auth.uid())
  or exists (
    select 1
    from public.properties property
    where property.id = bookings.property_id
      and property.host_id = (select auth.uid())
  )
);