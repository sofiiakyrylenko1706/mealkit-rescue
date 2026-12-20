"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function Signup() {
  const router = useRouter();
  const [form, setForm] = useState({ full_name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const { data, error } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: { data: { full_name: form.full_name } },
    });
    if (error) return setError(error.message);
    if (data.session) router.push("/account");
    else setSent(true);
  }

  if (sent) return <div className="auth panel"><h2>Check your email</h2><p className="muted" style={{ marginTop: 10 }}>We sent a confirmation link to {form.email}.</p></div>;

  return (
    <div className="auth panel">
      <h2>Create an account</h2>
      <form className="stack" onSubmit={submit} style={{ marginTop: 18 }}>
        <label>Full name<input required value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} /></label>
        <label>Email<input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
        <label>Password<input type="password" required minLength={6} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></label>
        {error && <p className="err">{error}</p>}
        <button className="btn">Create account</button>
        <p className="muted">Have an account? <Link href="/login">Log in</Link></p>
      </form>
    </div>
  );
}
