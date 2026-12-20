"use server";
import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";

// Only same-site paths, so ?next= cannot send people to another domain.
export async function safeNext(next: unknown) {
  const n = typeof next === "string" ? next : "";
  return n.startsWith("/") && !n.startsWith("//") && !n.startsWith("/\\") ? n : "/account";
}

export async function login(_prev: string | null, form: FormData) {
  const supabase = await supabaseServer();
  const { error } = await supabase.auth.signInWithPassword({
    email: String(form.get("email") ?? ""),
    password: String(form.get("password") ?? ""),
  });
  if (error) return "Wrong email or password.";
  redirect(await safeNext(form.get("next")));
}

export async function signup(_prev: string | null, form: FormData) {
  const supabase = await supabaseServer();
  const { data, error } = await supabase.auth.signUp({
    email: String(form.get("email") ?? ""),
    password: String(form.get("password") ?? ""),
    options: { data: { full_name: String(form.get("full_name") ?? "").slice(0, 120) } },
  });
  if (error) return error.message;
  if (!data.session) return "CHECK_EMAIL";
  redirect("/account");
}
