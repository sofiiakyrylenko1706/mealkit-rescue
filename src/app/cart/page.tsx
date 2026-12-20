"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import ProductImage from "@/components/ProductImage";
import { getCart, saveCart, cartTotal, money, type CartLine } from "@/lib/cart";

export default function CartPage() {
  const [lines, setLines] = useState<CartLine[]>([]);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- cart lives in localStorage, read after mount
  useEffect(() => setLines(getCart()), []);

  function setQty(slug: string, qty: number) {
    const next = lines.map((l) => (l.slug === slug ? { ...l, qty } : l)).filter((l) => l.qty > 0);
    setLines(next);
    saveCart(next);
  }

  return (
    <>
      <div className="page-head"><h1>Your cart</h1></div>
      {lines.length === 0 ? (
        <p className="muted">Your cart is empty. <Link href="/">Pick some kits</Link>.</p>
      ) : (
        <div className="panel">
          <ul className="lines">
            {lines.map((l) => (
              <li key={l.slug}>
                <ProductImage image={l.image} alt="" sizes="72px" />
                <div><b>{l.name}</b><div className="muted">{money(l.price_cents)} each</div></div>
                <span className="qty">
                  <button aria-label={`One less ${l.name}`} onClick={() => setQty(l.slug, l.qty - 1)}>−</button>
                  <span>{l.qty}</span>
                  <button aria-label={`One more ${l.name}`} onClick={() => setQty(l.slug, l.qty + 1)}>+</button>
                </span>
              </li>
            ))}
          </ul>
          <div className="total"><span>Total</span><span>{money(cartTotal(lines))}</span></div>
          <div style={{ marginTop: 20, textAlign: "right" }}><Link className="btn" href="/checkout">Checkout</Link></div>
        </div>
      )}
    </>
  );
}
