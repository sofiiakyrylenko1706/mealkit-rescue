import Link from "next/link";
import { listProducts } from "@/lib/catalog";
import { money } from "@/lib/cart";
import { deliveryDay } from "@/lib/format";
import ProductImage from "@/components/ProductImage";

export default async function Home({ searchParams }: PageProps<"/">) {
  const { tag: raw } = await searchParams;
  const tag = typeof raw === "string" ? raw : "all";
  const products = await listProducts();
  const tags = ["all", ...new Set(products.flatMap((p) => p.tags))];
  const shown = tag === "all" ? products : products.filter((p) => p.tags.includes(tag));

  return (
    <>
      <section className="hero">
        <div>
          <h1>Dinner, sorted. Chef recipes, measured and delivered.</h1>
          <p>Pick your kits by Sunday night. Order today and it arrives on {deliveryDay()}.</p>
          <a className="btn" href="#menu">See this week&apos;s menu</a>
        </div>
        <ProductImage image="/images/miso-salmon-bowl.jpg" alt="Miso salmon bowl from above" sizes="(max-width: 820px) 100vw, 520px" priority />
      </section>

      <section id="menu">
        <h2>This week&apos;s menu</h2>
        <nav className="chips" aria-label="Filter the menu">
          {tags.map((t) => (
            <Link key={t} href={t === "all" ? "/#menu" : `/?tag=${t}#menu`} scroll={false} className={"chip" + (t === tag ? " on" : "")} aria-current={t === tag ? "true" : undefined}>
              {t}
            </Link>
          ))}
        </nav>
        <div className="grid">
          {shown.map((p) => (
            <Link key={p.id} href={`/product/${p.slug}`} className="card">
              <ProductImage image={p.image} alt={p.name} sizes="(max-width: 600px) 100vw, (max-width: 1100px) 50vw, 360px" />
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
