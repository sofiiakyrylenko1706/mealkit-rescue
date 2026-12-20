"use client";
import _ from "lodash";

export type CartLine = { slug: string; name: string; image: string; price_cents: number; qty: number };

const KEY = "mealkit-cart";

export function getCart(): CartLine[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(KEY) || "[]");
  } catch {
    return [];
  }
}

export function saveCart(lines: CartLine[]) {
  localStorage.setItem(KEY, JSON.stringify(lines));
  window.dispatchEvent(new Event("cart"));
}

export function addToCart(line: Omit<CartLine, "qty">, qty = 1) {
  const cart = getCart();
  const found = _.find(cart, { slug: line.slug });
  if (found) found.qty += qty;
  else cart.push({ ...line, qty });
  saveCart(cart);
}

export function cartTotal(lines: CartLine[]) {
  return _.sumBy(lines, (l) => l.price_cents * l.qty);
}

export function money(cents: number) {
  return "£" + (cents / 100).toFixed(2);
}
