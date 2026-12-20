import { beforeEach, describe, expect, it } from "vitest";
import { addToCart, cartTotal, getCart, money, saveCart } from "@/lib/cart";

const store = new Map<string, string>();
Object.assign(globalThis, {
  window: Object.assign(new EventTarget(), {}),
  localStorage: {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
    removeItem: (k: string) => void store.delete(k),
  },
});

const dal = { slug: "lentil-dal", name: "Red lentil dal", image: "/images/lentil-dal.jpg", price_cents: 990 };
const tacos = { slug: "beef-tacos", name: "Smoky beef tacos", image: "/images/beef-tacos.jpg", price_cents: 1450 };

describe("cart", () => {
  beforeEach(() => store.clear());

  it("starts empty and survives broken storage", () => {
    expect(getCart()).toEqual([]);
    store.set("mealkit-cart", "{not json");
    expect(getCart()).toEqual([]);
  });

  it("adds up quantities of the same kit instead of duplicating lines", () => {
    addToCart(dal, 2);
    addToCart(dal, 1);
    addToCart(tacos);
    expect(getCart()).toEqual([{ ...dal, qty: 3 }, { ...tacos, qty: 1 }]);
  });

  it("totals in pence without floating point drift", () => {
    saveCart([{ ...dal, qty: 3 }, { ...tacos, qty: 1 }]);
    expect(cartTotal(getCart())).toBe(4420);
  });
});

describe("money", () => {
  it.each([
    [0, "£0.00"],
    [990, "£9.90"],
    [4470, "£44.70"],
    [100001, "£1000.01"],
  ])("formats %i pence as %s", (cents, text) => expect(money(cents)).toBe(text));
});
