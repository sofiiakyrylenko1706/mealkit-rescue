"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { supabase, type Product } from "@/lib/supabase";
import { addToCart, money } from "@/lib/cart";

export default function ProductPage() {
  const { slug } = useParams<{ slug: string }>();
  const [p, setP] = useState<Product | null>(null);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    supabase.from("products").select("*").eq("slug", slug).single().then(({ data }) => setP(data));
  }, [slug]);

  if (!p) return <p className="page-head muted">Loading…</p>;

  return (
    <section className="product">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={p.image} alt={p.name} />
      <div>
        <h1>{p.name}</h1>
        <p>{p.description}</p>
        <p className="muted">{p.prep_minutes} minutes · {p.calories} kcal per serving · 2 servings</p>
        <p className="price" style={{ fontSize: 28 }}>{money(p.price_cents)}</p>
        <div style={{ display: "flex", gap: 12, alignItems: "center", marginTop: 18 }}>
          <span className="qty">
            <button aria-label="One less" onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
            <span>{qty}</span>
            <button aria-label="One more" onClick={() => setQty(qty + 1)}>+</button>
          </span>
          <button className="btn" onClick={() => { addToCart({ slug: p.slug, name: p.name, image: p.image, price_cents: p.price_cents }, qty); setAdded(true); }}>
            Add to cart
          </button>
        </div>
        {added && <p className="ok">Added to your cart.</p>}
      </div>
    </section>
  );
}
