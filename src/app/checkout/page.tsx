"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { getCart, saveCart, cartTotal, money, type CartLine } from "@/lib/cart";

export default function Checkout() {
  const router = useRouter();
  const [lines, setLines] = useState<CartLine[]>([]);
  const [form, setForm] = useState({ full_name: "", email: "", phone: "", address: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setLines(getCart());
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) return;
      const { data: p } = await supabase.from("profiles").select("*").eq("id", data.user.id).single();
      setForm((f) => ({ ...f, email: data.user!.email ?? "", full_name: p?.full_name ?? "", phone: p?.phone ?? "", address: p?.address ?? "" }));
    });
  }, []);

  async function placeOrder(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const { data: u } = await supabase.auth.getUser();
    // Prices and the total are worked out by the database (place_order), not here.
    const { error } = await supabase.rpc("place_order", {
      p_items: lines.map((l) => ({ slug: l.slug, qty: l.qty })),
      p_full_name: form.full_name,
      p_address: form.address,
      p_phone: form.phone,
      p_email: form.email,
    });
    setBusy(false);
    if (error) return setError(error.message);
    saveCart([]);
    router.push(u.user ? "/account?placed=1" : "/?placed=1");
  }

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm({ ...form, [k]: e.target.value });

  return (
    <>
      <div className="page-head"><h1>Checkout</h1></div>
      <div className="two">
        <form className="stack panel" onSubmit={placeOrder}>
          <label>Full name<input required value={form.full_name} onChange={set("full_name")} /></label>
          <label>Email<input required type="email" value={form.email} onChange={set("email")} /></label>
          <label>Phone<input value={form.phone} onChange={set("phone")} /></label>
          <label>Delivery address<textarea required rows={3} value={form.address} onChange={set("address")} /></label>
          {error && <p className="err">{error}</p>}
          <button className="btn" disabled={busy || lines.length === 0}>Pay {money(cartTotal(lines))}</button>
          <p className="muted" style={{ fontSize: 13 }}>Demo store: no card is charged.</p>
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
    </>
  );
}
