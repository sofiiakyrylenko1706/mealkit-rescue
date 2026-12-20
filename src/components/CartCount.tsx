"use client";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import { getCart } from "@/lib/cart";

const subscribe = (cb: () => void) => {
  window.addEventListener("cart", cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener("cart", cb);
    window.removeEventListener("storage", cb);
  };
};
const count = () => getCart().reduce((n, l) => n + l.qty, 0);

export default function CartCount() {
  const n = useSyncExternalStore(subscribe, count, () => 0);
  return <Link href="/cart" className="cart-pill">Cart · {n}</Link>;
}
