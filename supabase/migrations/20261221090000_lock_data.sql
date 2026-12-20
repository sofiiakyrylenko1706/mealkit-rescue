-- Day 2: lock data.
-- Every table gets RLS, customers see only their own rows, prices and totals
-- are decided by the database, and the admin flag is out of customers' reach.

alter table public.products enable row level security;
alter table public.profiles enable row level security;
alter table public.orders enable row level security;

-- Start from nothing, then grant only what the app needs.
revoke all on public.products, public.profiles, public.orders from anon, authenticated;

-- Admin check that policies can call without recursing into profiles' own RLS.
create schema if not exists private;
create or replace function private.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select is_admin from public.profiles where id = (select auth.uid())), false)
$$;
revoke all on function private.is_admin() from public;
grant usage on schema private to authenticated;
grant execute on function private.is_admin() to authenticated;

-- Products: the menu is public, changes go through the dashboard only.
grant select on public.products to anon, authenticated;
create policy "menu is public" on public.products for select to anon, authenticated using (true);

-- Profiles: own row only; is_admin cannot be written by users.
grant select on public.profiles to authenticated;
grant update (full_name, phone, address) on public.profiles to authenticated;
create policy "read own profile" on public.profiles for select to authenticated
  using ((select auth.uid()) = id or (select private.is_admin()));
create policy "update own profile" on public.profiles for update to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

-- Orders: read own (admins read all). No direct writes: checkout goes through place_order().
grant select on public.orders to authenticated;
create policy "read own orders" on public.orders for select to authenticated
  using ((select auth.uid()) = user_id or (select private.is_admin()));
create index if not exists orders_user_id_idx on public.orders (user_id);

-- Checkout: prices come from products, never from the browser.
create or replace function public.place_order(
  p_items jsonb,         -- [{"slug": "...", "qty": 2}]
  p_full_name text,
  p_address text,
  p_phone text default null,
  p_email text default null
) returns bigint
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid();
  v_email text := coalesce(auth.jwt() ->> 'email', p_email);
  v_lines jsonb;
  v_total integer;
  v_count integer;
  v_id bigint;
begin
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 or jsonb_array_length(p_items) > 20 then
    raise exception 'Cart must have between 1 and 20 lines' using errcode = '22023';
  end if;
  if v_email is null or v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    raise exception 'A valid email is required' using errcode = '22023';
  end if;
  if coalesce(length(trim(p_full_name)), 0) = 0 or coalesce(length(trim(p_address)), 0) < 5 then
    raise exception 'Name and delivery address are required' using errcode = '22023';
  end if;

  select
    jsonb_agg(jsonb_build_object('slug', p.slug, 'name', p.name, 'qty', i.qty, 'price_cents', p.price_cents) order by p.id),
    sum(p.price_cents * i.qty),
    count(*)
  into v_lines, v_total, v_count
  from (
    select x ->> 'slug' as slug, (x ->> 'qty')::int as qty
    from jsonb_array_elements(p_items) x
  ) i
  join public.products p on p.slug = i.slug
  where i.qty between 1 and 20;

  if v_count is distinct from jsonb_array_length(p_items) then
    raise exception 'Unknown product or invalid quantity' using errcode = '22023';
  end if;

  insert into public.orders (user_id, email, full_name, phone, address, items, total_cents, status)
  values (v_uid, v_email, trim(p_full_name), nullif(trim(p_phone), ''), trim(p_address), v_lines, v_total, 'paid')
  returning id into v_id;

  return v_id;
end $$;
revoke all on function public.place_order(jsonb, text, text, text, text) from public;
grant execute on function public.place_order(jsonb, text, text, text, text) to anon, authenticated;

-- The signup trigger is not an API endpoint.
revoke execute on function public.handle_new_user() from public, anon, authenticated;
