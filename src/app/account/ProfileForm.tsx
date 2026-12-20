"use client";
import { useActionState } from "react";
import { saveProfile } from "./actions";

type Props = { full_name: string; phone: string; address: string };

export default function ProfileForm(p: Props) {
  const [state, action, pending] = useActionState(saveProfile, null);
  return (
    <form className="stack panel" action={action}>
      <h2 style={{ fontSize: 22 }}>Delivery details</h2>
      <label>Full name<input name="full_name" defaultValue={p.full_name} /></label>
      <label>Phone<input name="phone" defaultValue={p.phone} /></label>
      <label>Address<textarea name="address" rows={3} defaultValue={p.address} /></label>
      <button className="btn" disabled={pending}>{pending ? "Saving…" : "Save"}</button>
      {state?.ok && <p className="ok" role="status">Saved.</p>}
      {state?.error && <p className="err" role="alert">{state.error}</p>}
    </form>
  );
}
