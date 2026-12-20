import { notFound } from "next/navigation";
import { getProduct } from "@/lib/catalog";
import { money } from "@/lib/cart";
import ProductImage from "@/components/ProductImage";
import AddToCart from "./AddToCart";

export async function generateMetadata({ params }: PageProps<"/product/[slug]">) {
  const p = await getProduct((await params).slug);
  return p ? { title: `${p.name} · Mealkit Studio`, description: p.description } : {};
}

export default async function ProductPage({ params }: PageProps<"/product/[slug]">) {
  const p = await getProduct((await params).slug);
  if (!p) notFound();

  return (
    <section className="product">
      <ProductImage image={p.image} alt={p.name} sizes="(max-width: 820px) 100vw, 560px" priority />
      <div>
        <h1>{p.name}</h1>
        <p>{p.description}</p>
        <p className="muted">{p.prep_minutes} minutes · {p.calories} kcal per serving · 2 servings</p>
        <p className="price" style={{ fontSize: 28 }}>{money(p.price_cents)}</p>
        <AddToCart line={{ slug: p.slug, name: p.name, image: p.image, price_cents: p.price_cents }} />
      </div>
    </section>
  );
}
