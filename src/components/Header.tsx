import Link from "next/link";
import { currentUser } from "@/lib/supabase/server";
import CartCount from "./CartCount";

export default async function Header() {
  const { supabase, user } = await currentUser();
  let admin = false;
  if (user) {
    const { data } = await supabase.from("profiles").select("is_admin").eq("id", user.id).single();
    admin = !!data?.is_admin;
  }

  return (
    <header className="top">
      <div className="top-in">
        <Link href="/" className="brand"><i aria-hidden="true" />Mealkit Studio</Link>
        <nav>
          <Link href="/" className="hide-sm">Menu</Link>
          {admin && <Link href="/admin">Admin</Link>}
          {user ? <Link href="/account">Account</Link> : <Link href="/login">Log in</Link>}
          <CartCount />
        </nav>
      </div>
    </header>
  );
}
