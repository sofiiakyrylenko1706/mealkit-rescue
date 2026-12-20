"use client";
import Link from "next/link";
import { useActionState } from "react";
import { login } from "./actions";

export default function LoginForm({ next }: { next: string }) {
  const [error, action, pending] = useActionState(login, null);
  return (
    <div className="auth panel">
      <h2>Log in</h2>
      <form className="stack" action={action} style={{ marginTop: 18 }}>
        <input type="hidden" name="next" value={next} />
        <label>Email<input name="email" type="email" autoComplete="email" required /></label>
        <label>Password<input name="password" type="password" autoComplete="current-password" required /></label>
        {error && <p className="err" role="alert">{error}</p>}
        <button className="btn" disabled={pending}>{pending ? "Logging in…" : "Log in"}</button>
        <p className="muted">New here? <Link href="/signup">Create an account</Link></p>
        <p className="muted" style={{ fontSize: 13 }}>Demo: ana@mealkit.test / mealkit-demo</p>
      </form>
    </div>
  );
}
