"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import moment from "moment";
import _ from "lodash";
import { supabase, type Product } from "@/lib/supabase";
import { money } from "@/lib/cart";

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [tag, setTag] = useState<string>("all");
  const [delivery, setDelivery] = useState("");

  useEffect(() => {
    supabase.from("products").select("*").order("id").then(({ data }) => setProducts(data ?? []));
    setDelivery(moment().add(2, "days").format("dddd D MMMM"));
  }, []);

  const tags = ["all", ..._.uniq(_.flatMap(products, "tags"))];
  const shown = tag === "all" ? products : products.filter((p) => p.tags.includes(tag));

  return (
    <>
      <section className="hero">
        <div>
          <h1>Dinner, sorted. Chef recipes, measured and delivered.</h1>
          <p>Pick your kits by Sunday night. Order today and it arrives on {delivery}.</p>
          <a className="btn" href="#menu">See this week&apos;s menu</a>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/miso-salmon-bowl.jpg" alt="Miso salmon bowl from above" />
      </section>

      <section id="menu">
        <h2>This week&apos;s menu</h2>
        <div className="chips">
          {tags.map((t) => (
            <button key={t} className={"chip" + (t === tag ? " on" : "")} onClick={() => setTag(t)}>{t}</button>
          ))}
        </div>
        <div className="grid">
          {shown.map((p) => (
            <Link key={p.id} href={`/product/${p.slug}`} className="card">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.image} alt={p.name} />
              <div className="body">
                <h3>{p.name}</h3>
                <span className="meta">{p.prep_minutes} min · {p.calories} kcal</span>
                <div>{p.tags.map((t) => <span key={t} className="tag">{t}</span>)}</div>
                <div className="row"><span className="price">{money(p.price_cents)}</span><span className="muted">2 servings</span></div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
