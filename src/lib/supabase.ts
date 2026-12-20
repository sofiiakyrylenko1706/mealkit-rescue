import { createClient } from "@supabase/supabase-js";

// one client for everything
export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export type Product = {
  id: number;
  slug: string;
  name: string;
  description: string;
  price_cents: number;
  image: string;
  calories: number;
  prep_minutes: number;
  tags: string[];
};

export type Order = {
  id: number;
  user_id: string | null;
  email: string;
  full_name: string;
  phone: string | null;
  address: string;
  items: { slug: string; name: string; qty: number; price_cents: number }[];
  total_cents: number;
  status: string;
  created_at: string;
};
