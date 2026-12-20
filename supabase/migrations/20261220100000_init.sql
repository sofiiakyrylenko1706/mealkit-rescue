-- Mealkit Studio: first schema, written in a weekend with an AI editor.
-- "Disabled RLS for now so the frontend works" (it never got turned back on).

create table public.products (
  id bigint generated always as identity primary key,
  slug text unique not null,
  name text not null,
  description text not null,
  price_cents integer not null,
  image text not null,
  calories integer not null,
  prep_minutes integer not null,
  tags text[] not null default '{}',
  created_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  full_name text,
  phone text,
  address text,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.orders (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users on delete set null,
  email text not null,
  full_name text not null,
  phone text,
  address text not null,
  items jsonb not null,
  total_cents integer not null,
  status text not null default 'paid',
  created_at timestamptz not null default now()
);

create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name) values (new.id, new.raw_user_meta_data ->> 'full_name');
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

alter table public.products disable row level security;
alter table public.profiles disable row level security;
alter table public.orders disable row level security;

grant all on public.products, public.profiles, public.orders to anon, authenticated;
