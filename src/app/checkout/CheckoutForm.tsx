"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getCart, saveCart, cartTotal, money, type CartLine } from "@/lib/cart";
import { placeOrder } from "./actions";

type Prefill = { email: string; full_name: string; phone: string; address: string; signedIn: boolean };

export default function CheckoutForm({ prefill }: { prefill: Prefill }) {
  const router = useRouter();
  const [lines, setLines] = useState<CartLine[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- cart lives in localStorage, read after mount
  useEffect(() => setLines(getCart()), []);

  async function submit(form: FormData) {
    setBusy(true);
    setError("");
    const res = await placeOrder(lines.map((l) => ({ slug: l.slug, qty: l.qty })), form);
    setBusy(false);
    if (!res.ok) return setError(res.error);
    saveCart([]);
    router.push(res.signedIn ? `/account?placed=${res.orderId}` : `/?placed=${res.orderId}`);
  }

  return (
    <div className="two">
      <form className="stack panel" action={submit}>
        <label>Full name<input name="full_name" autoComplete="name" required defaultValue={prefill.full_name} /></label>
        <label>Email<input name="email" type="email" autoComplete="email" required defaultValue={prefill.email} readOnly={prefill.signedIn} /></label>
        <label>Phone<input name="phone" autoComplete="tel" defaultValue={prefill.phone} /></label>
        <label>Delivery address<textarea name="address" autoComplete="street-address" required rows={3} defaultValue={prefill.address} /></label>
        {error && <p className="err" role="alert">{error}</p>}
        <button className="btn" disabled={busy || lines.length === 0}>{busy ? "Placing order…" : `Pay ${money(cartTotal(lines))}`}</button>
        <p className="muted" style={{ fontSize: 13 }}>Demo store: no card is charged. The final price is checked on our side.</p>
      </form>
      <div className="panel">
        <ul className="lines">
          {lines.map((l) => (
            <li key={l.slug} style={{ gridTemplateColumns: "1fr auto" }}><span>{l.qty} × {l.name}</span><b>{money(l.qty * l.price_cents)}</b></li>
          ))}
        </ul>
        <div className="total"><span>Total</span><span>{money(cartTotal(lines))}</span></div>
      </div>
    </div>
  );
}
