import { redirect } from "next/navigation";
import moment from "moment";
import { currentUser } from "@/lib/supabase/server";
import type { Order } from "@/lib/supabase";
import { money } from "@/lib/cart";
import ProfileForm from "./ProfileForm";
import { logout } from "./actions";

export default async function Account() {
  const { supabase, user } = await currentUser();
  if (!user) redirect("/login?next=/account");

  // RLS returns only this customer's rows; the filter keeps the query honest.
  const [{ data: orders }, { data: profile }] = await Promise.all([
    supabase.from("orders").select("*").eq("user_id", user.id).order("created_at", { ascending: false }),
    supabase.from("profiles").select("full_name, phone, address").eq("id", user.id).single(),
  ]);

  return (
    <>
      <div className="page-head" style={{ display: "flex", justifyContent: "space-between", alignItems: "end" }}>
        <div><h1>Your account</h1><p className="muted">{user.email}</p></div>
        <form action={logout}><button className="btn ghost">Log out</button></form>
      </div>
      <div className="two">
        <div className="panel">
          <h2 style={{ fontSize: 22, marginBottom: 12 }}>Orders</h2>
          {!orders?.length ? <p className="muted">No orders yet.</p> : (
            <table>
              <thead><tr><th>Order</th><th>Placed</th><th>Items</th><th>Total</th><th>Status</th></tr></thead>
              <tbody>
                {(orders as Order[]).map((o) => (
                  <tr key={o.id}>
                    <td>#{o.id}</td>
                    <td>{moment(o.created_at).fromNow()}</td>
                    <td>{o.items.map((i) => `${i.qty} × ${i.name}`).join(", ")}</td>
                    <td>{money(o.total_cents)}</td>
                    <td><span className="status">{o.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        <ProfileForm full_name={profile?.full_name ?? ""} phone={profile?.phone ?? ""} address={profile?.address ?? ""} />
      </div>
    </>
  );
}
