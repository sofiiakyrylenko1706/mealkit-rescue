"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { currentUser } from "@/lib/supabase/server";

export async function saveProfile(_prev: { ok: boolean; error?: string } | null, form: FormData) {
  const { supabase, user } = await currentUser();
  if (!user) redirect("/login");
  const clean = (k: string, max: number) => String(form.get(k) ?? "").trim().slice(0, max);
  const { error } = await supabase
    .from("profiles")
    .update({ full_name: clean("full_name", 120), phone: clean("phone", 40), address: clean("address", 300) })
    .eq("id", user.id);
  revalidatePath("/account");
  return error ? { ok: false, error: "Could not save your details. Try again." } : { ok: true };
}

export async function logout() {
  const { supabase } = await currentUser();
  await supabase.auth.signOut();
  redirect("/");
}
