"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import _ from "lodash";
import { getCart } from "@/lib/cart";
import { supabase } from "@/lib/supabase";

export default function Header() {
  const [count, setCount] = useState(0);
  const [email, setEmail] = useState<string | null>(null);
  const [admin, setAdmin] = useState(false);

  useEffect(() => {
    const update = () => setCount(_.sumBy(getCart(), "qty"));
    update();
    window.addEventListener("cart", update);
    supabase.auth.getSession().then(async ({ data }) => {
      const user = data.session?.user;
      setEmail(user?.email ?? null);
      if (user) {
        const { data: p } = await supabase.from("profiles").select("*").eq("id", user.id).single();
        setAdmin(!!p?.is_admin);
      }
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setEmail(s?.user?.email ?? null));
    return () => {
      window.removeEventListener("cart", update);
      sub.subscription.unsubscribe();
    };
  }, []);

  return (
    <header className="top">
      <div className="top-in">
        <Link href="/" className="brand"><i aria-hidden="true" />Mealkit Studio</Link>
        <nav>
          <Link href="/" className="hide-sm">Menu</Link>
          {admin && <Link href="/admin">Admin</Link>}
          {email ? <Link href="/account">Account</Link> : <Link href="/login">Log in</Link>}
          <Link href="/cart" className="cart-pill">Cart · {count}</Link>
        </nav>
      </div>
    </header>
  );
}
