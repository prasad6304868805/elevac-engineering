-- ELEVAC Engineering starter database for Supabase
-- Run this entire file in Supabase > SQL Editor > New query.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  role text not null check (role in ('admin','employee')),
  created_at timestamptz not null default now()
);

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  phone text not null,
  service text not null,
  preferred_date date not null,
  preferred_time text not null,
  equipment text,
  house text not null,
  street text not null,
  area text not null,
  city text not null,
  pincode text not null,
  landmark text,
  description text,
  latitude double precision not null,
  longitude double precision not null,
  status text not null default 'New'
    check (status in ('New','Assigned','Accepted','On the way','Work in progress','Completed','Cancelled')),
  assigned_to uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.bookings enable row level security;

-- Helpers: check the signed-in user's role without recursive profile policies.
create or replace function public.current_user_role()
returns text language sql stable security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid()
$$;

create or replace function public.is_admin()
returns boolean language sql stable security definer
set search_path = public
as $$
  select coalesce(public.current_user_role() = 'admin', false)
$$;

-- Profiles: team members can read their own profile; admins can read all.
drop policy if exists "profiles read self or admin" on public.profiles;
create policy "profiles read self or admin" on public.profiles
for select to authenticated using (id = auth.uid() or public.is_admin());

drop policy if exists "admin manage profiles" on public.profiles;
create policy "admin manage profiles" on public.profiles
for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Public customers can create a booking; no public read access.
drop policy if exists "public create booking" on public.bookings;
create policy "public create booking" on public.bookings
for insert to anon, authenticated with check (
  customer_name <> '' and phone <> '' and service <> '' and
  house <> '' and street <> '' and area <> '' and city <> '' and pincode <> ''
);

-- Admins can see and manage all bookings. Employees can see/update only assigned bookings.
drop policy if exists "team read assigned bookings" on public.bookings;
create policy "team read assigned bookings" on public.bookings
for select to authenticated using (
  public.is_admin() or assigned_to = auth.uid()
);

drop policy if exists "admin update all bookings" on public.bookings;
create policy "admin update all bookings" on public.bookings
for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "employee update assigned bookings" on public.bookings;
create policy "employee update assigned bookings" on public.bookings
for update to authenticated using (assigned_to = auth.uid())
with check (assigned_to = auth.uid());

-- Important: profiles must be inserted by the project owner/admin after creating
-- users in Authentication. Do not expose the Supabase service-role key in website code.
