-- AJEITA MVP — esquema inicial
-- Rever e configurar RLS/autenticação antes de inserir dados reais.
create extension if not exists pgcrypto;

create table if not exists public.providers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  provider_type text not null check (provider_type in ('Profissional independente','Empresa')),
  category text not null,
  location text not null,
  phone text not null,
  email text not null,
  description text not null,
  approved boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.service_requests (
  id uuid primary key default gen_random_uuid(),
  category text not null,
  title text not null,
  description text not null,
  location text not null,
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null,
  status text not null default 'Novo'
    check (status in ('Novo','A contactar','Propostas recebidas','Contratado','Concluído')),
  created_at timestamptz not null default now()
);

create table if not exists public.offers (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.service_requests(id) on delete cascade,
  provider_name text not null,
  price numeric(12,2) not null check (price >= 0),
  message text,
  created_at timestamptz not null default now()
);

-- NÃO activar políticas permissivas de acesso público.
-- Implementar Auth + RLS com papéis de cliente, prestador e administrador
-- antes de colocar o serviço em produção.
