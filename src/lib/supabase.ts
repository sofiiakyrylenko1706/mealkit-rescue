import { createBrowserClient } from "@supabase/ssr";

// Browser client: stores the session in cookies (not localStorage) so the
// server sees the same session.
export const supabase = createBrowserClient(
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
