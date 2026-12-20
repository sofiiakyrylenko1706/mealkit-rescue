"use client";
import Link from "next/link";
import { useActionState } from "react";
import { signup } from "../login/actions";

export default function Signup() {
  const [result, action, pending] = useActionState(signup, null);

  if (result === "CHECK_EMAIL")
    return <div className="auth panel"><h2>Check your email</h2><p className="muted" style={{ marginTop: 10 }}>We sent you a confirmation link.</p></div>;

  return (
    <div className="auth panel">
      <h2>Create an account</h2>
      <form className="stack" action={action} style={{ marginTop: 18 }}>
        <label>Full name<input name="full_name" autoComplete="name" required /></label>
        <label>Email<input name="email" type="email" autoComplete="email" required /></label>
        <label>Password<input name="password" type="password" autoComplete="new-password" required minLength={8} /></label>
        {result && <p className="err" role="alert">{result}</p>}
        <button className="btn" disabled={pending}>{pending ? "Creating…" : "Create account"}</button>
        <p className="muted">Have an account? <Link href="/login">Log in</Link></p>
      </form>
    </div>
  );
}
