import { notFound, redirect } from "next/navigation";
import { currentUser } from "@/lib/supabase/server";
import type { Order } from "@/lib/supabase";
import { money } from "@/lib/cart";
import { stamp } from "@/lib/format";

export default async function Admin() {
  const { supabase, user } = await currentUser();
  if (!user) redirect("/login?next=/admin");

  // Decided on the server before any order is loaded. RLS enforces the same rule in the database.
  const { data: me } = await supabase.from("profiles").select("is_admin").eq("id", user.id).single();
  if (!me?.is_admin) notFound();

  const { data } = await supabase.from("orders").select("*").order("created_at", { ascending: false });
  const orders = (data ?? []) as Order[];

  return (
    <>
      <div className="page-head"><h1>Orders</h1><p className="muted">{orders.length} orders · {money(orders.reduce((n, o) => n + o.total_cents, 0))} revenue</p></div>
      <div className="panel">
        <table>
          <thead><tr><th>#</th><th>Customer</th><th>Address</th><th>Total</th><th>Placed</th></tr></thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id}><td>{o.id}</td><td>{o.full_name}<div className="muted">{o.email}</div></td><td>{o.address}</td><td>{money(o.total_cents)}</td><td>{stamp(o.created_at)}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
