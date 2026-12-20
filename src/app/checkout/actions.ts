"use server";
import { currentUser } from "@/lib/supabase/server";

export type CheckoutResult = { ok: true; orderId: number; signedIn: boolean } | { ok: false; error: string };

export async function placeOrder(items: { slug: string; qty: number }[], form: FormData): Promise<CheckoutResult> {
  const { supabase, user } = await currentUser();
  const field = (k: string) => String(form.get(k) ?? "").trim();
  // Only slugs and quantities go to the database; place_order() looks up the prices.
  const { data, error } = await supabase.rpc("place_order", {
    p_items: items.map((i) => ({ slug: String(i.slug), qty: Math.trunc(Number(i.qty)) })),
    p_full_name: field("full_name"),
    p_address: field("address"),
    p_phone: field("phone"),
    p_email: user?.email ?? field("email"),
  });
  if (error) return { ok: false, error: error.code === "22023" ? error.message : "Could not place the order. Try again." };
  return { ok: true, orderId: data as number, signedIn: !!user };
}
