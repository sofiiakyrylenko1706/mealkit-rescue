"use client";
import { useState } from "react";
import { addToCart, type CartLine } from "@/lib/cart";

export default function AddToCart({ line }: { line: Omit<CartLine, "qty"> }) {
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  return (
    <>
      <div style={{ display: "flex", gap: 12, alignItems: "center", marginTop: 18 }}>
        <span className="qty">
          <button aria-label="One less" onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
          <span aria-live="polite">{qty}</span>
          <button aria-label="One more" onClick={() => setQty(Math.min(20, qty + 1))}>+</button>
        </span>
        <button className="btn" onClick={() => { addToCart(line, qty); setAdded(true); }}>Add to cart</button>
      </div>
      {added && <p className="ok" role="status">Added to your cart.</p>}
    </>
  );
}
