import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Product } from "./supabase";

// The menu is public: a cookie-less client keeps these queries independent of who is signed in.
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
  auth: { persistSession: false, autoRefreshToken: false },
});

export async function listProducts(): Promise<Product[]> {
  const { data, error } = await db.from("products").select("*").order("id");
  if (error) throw error;
  return data;
}

export async function getProduct(slug: string): Promise<Product | null> {
  const { data } = await db.from("products").select("*").eq("slug", slug).maybeSingle();
  return data;
}
