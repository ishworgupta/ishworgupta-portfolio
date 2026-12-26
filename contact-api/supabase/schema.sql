-- Supabase schema for the portfolio contact-inquiry dashboard.
-- Run this file in Supabase SQL Editor before configuring the Cloudflare Worker.

create extension if not exists pgcrypto;

create table if not exists public.contact_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.contact_inquiries (
  id uuid primary key default gen_random_uuid(),
  sender_name text not null,
  sender_email text not null,
  subject text not null,
  message text not null,
  status text not null default 'new'
    check (status in ('new', 'read', 'replied', 'archived')),
  source text not null default 'portfolio',
  email_verified_at timestamptz not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists contact_inquiries_created_at_idx
  on public.contact_inquiries (created_at desc);

create index if not exists contact_inquiries_status_created_at_idx
  on public.contact_inquiries (status, created_at desc);

create or replace function public.set_contact_inquiry_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists contact_inquiries_updated_at on public.contact_inquiries;
create trigger contact_inquiries_updated_at
before update on public.contact_inquiries
for each row execute function public.set_contact_inquiry_updated_at();

alter table public.contact_admins enable row level security;
alter table public.contact_inquiries enable row level security;

drop policy if exists "Admins can read their own membership" on public.contact_admins;
create policy "Admins can read their own membership"
on public.contact_admins
for select
to authenticated
using (user_id = (select auth.uid()));

drop policy if exists "Admins can read contact inquiries" on public.contact_inquiries;
create policy "Admins can read contact inquiries"
on public.contact_inquiries
for select
to authenticated
using (
  exists (
    select 1
    from public.contact_admins a
    where a.user_id = (select auth.uid())
  )
);

drop policy if exists "Admins can update contact inquiry status" on public.contact_inquiries;
create policy "Admins can update contact inquiry status"
on public.contact_inquiries
for update
to authenticated
using (
  exists (
    select 1
    from public.contact_admins a
    where a.user_id = (select auth.uid())
  )
)
with check (
  exists (
    select 1
    from public.contact_admins a
    where a.user_id = (select auth.uid())
  )
);

-- No INSERT policy is granted to anon or authenticated users.
-- The Cloudflare Worker writes using the Supabase service-role key.
-- Never put the service-role key in browser code or GitHub.
