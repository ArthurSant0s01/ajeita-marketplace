-- AJEITA — Neon PostgreSQL initial schema
-- Run with the Neon SQL Editor or a controlled migration runner.
create extension if not exists pgcrypto;

create table if not exists public.users (
  clerk_user_id text primary key,
  email text,
  full_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.user_roles (
  clerk_user_id text not null references public.users(clerk_user_id) on delete cascade,
  role text not null check (role in ('customer', 'provider', 'admin')),
  created_at timestamptz not null default now(),
  primary key (clerk_user_id, role)
);

create table if not exists public.providers (
  id uuid primary key default gen_random_uuid(),
  clerk_user_id text not null unique references public.users(clerk_user_id) on delete cascade,
  provider_type text not null check (provider_type in ('independent', 'company')),
  business_name text,
  category text not null,
  location text not null,
  phone text not null,
  description text not null,
  approval_status text not null default 'pending'
    check (approval_status in ('pending', 'approved', 'rejected', 'suspended')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.service_requests (
  id uuid primary key default gen_random_uuid(),
  customer_id text not null references public.users(clerk_user_id),
  category text not null,
  title text not null,
  description text not null,
  location text not null,
  customer_name text not null,
  customer_phone text not null,
  status text not null default 'new'
    check (status in ('new', 'reviewing', 'quoted', 'hired', 'completed', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.offers (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.service_requests(id) on delete cascade,
  provider_id uuid not null references public.providers(id),
  price numeric(12,2) not null check (price >= 0),
  message text not null,
  status text not null default 'pending'
    check (status in ('pending', 'accepted', 'rejected', 'withdrawn')),
  created_at timestamptz not null default now(),
  unique (request_id, provider_id)
);

create table if not exists public.media_assets (
  id uuid primary key default gen_random_uuid(),
  clerk_user_id text not null references public.users(clerk_user_id) on delete cascade,
  object_key text not null unique,
  content_type text not null,
  size_bytes bigint not null check (size_bytes > 0 and size_bytes <= 10485760),
  created_at timestamptz not null default now()
);

create index if not exists service_requests_customer_created_idx
  on public.service_requests (customer_id, created_at desc);
create index if not exists service_requests_status_created_idx
  on public.service_requests (status, created_at desc);
create index if not exists providers_approval_location_idx
  on public.providers (approval_status, location);
create index if not exists offers_request_created_idx
  on public.offers (request_id, created_at desc);

-- The database is accessed only by the server API using DATABASE_URL.
-- Never expose DATABASE_URL or R2 credentials to the browser.
-- Admin roles must be assigned manually by a trusted operator.
