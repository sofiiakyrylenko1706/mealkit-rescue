"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return setError(error.message);
    router.push("/account");
  }

  return (
    <div className="auth panel">
      <h2>Log in</h2>
      <form className="stack" onSubmit={submit} style={{ marginTop: 18 }}>
        <label>Email<input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <label>Password<input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} /></label>
        {error && <p className="err">{error}</p>}
        <button className="btn">Log in</button>
        <p className="muted">New here? <Link href="/signup">Create an account</Link></p>
        <p className="muted" style={{ fontSize: 13 }}>Demo: ana@mealkit.test / mealkit-demo</p>
      </form>
    </div>
  );
}
