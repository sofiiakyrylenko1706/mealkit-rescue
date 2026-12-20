"use client";
import { useEffect, useState } from "react";
import moment from "moment";
import _ from "lodash";
import { supabase, type Order } from "@/lib/supabase";
import { money } from "@/lib/cart";

export default function Admin() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [allowed, setAllowed] = useState<boolean | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) return setAllowed(false);
      const { data: p } = await supabase.from("profiles").select("is_admin").eq("id", data.user.id).single();
      setAllowed(!!p?.is_admin);
    });
    supabase.from("orders").select("*").order("created_at", { ascending: false }).then(({ data }) => setOrders(data ?? []));
  }, []);

  if (allowed === null) return <p className="page-head muted">Loading…</p>;
  if (!allowed) return <p className="page-head">Admins only.</p>;

  return (
    <>
      <div className="page-head"><h1>Orders</h1><p className="muted">{orders.length} orders · {money(_.sumBy(orders, "total_cents"))} revenue</p></div>
      <div className="panel">
        <table>
          <thead><tr><th>#</th><th>Customer</th><th>Address</th><th>Total</th><th>Placed</th></tr></thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id}><td>{o.id}</td><td>{o.full_name}<div className="muted">{o.email}</div></td><td>{o.address}</td><td>{money(o.total_cents)}</td><td>{moment(o.created_at).format("D MMM, HH:mm")}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
