"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import moment from "moment";
import { supabase, type Order } from "@/lib/supabase";
import { money } from "@/lib/cart";

export default function Account() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [email, setEmail] = useState("");
  const [profile, setProfile] = useState({ full_name: "", phone: "", address: "" });
  const [saved, setSaved] = useState(false);
  const [uid, setUid] = useState("");

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data }) => {
      const user = data.session?.user;
      if (!user) return router.push("/login");
      setEmail(user.email ?? "");
      setUid(user.id);
      // RLS returns only this customer's orders.
      const { data: mine } = await supabase.from("orders").select("*").eq("user_id", user.id).order("created_at", { ascending: false });
      setOrders(mine ?? []);
      const { data: p } = await supabase.from("profiles").select("*").eq("id", user.id).single();
      if (p) setProfile({ full_name: p.full_name ?? "", phone: p.phone ?? "", address: p.address ?? "" });
    });
  }, [router]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    await supabase.from("profiles").update(profile).eq("id", uid);
    setSaved(true);
  }

  async function logout() {
    await supabase.auth.signOut();
    router.push("/");
  }

  return (
    <>
      <div className="page-head" style={{ display: "flex", justifyContent: "space-between", alignItems: "end" }}>
        <div><h1>Your account</h1><p className="muted">{email}</p></div>
        <button className="btn ghost" onClick={logout}>Log out</button>
      </div>
      <div className="two">
        <div className="panel">
          <h2 style={{ fontSize: 22, marginBottom: 12 }}>Orders</h2>
          {orders.length === 0 ? <p className="muted">No orders yet.</p> : (
            <table>
              <thead><tr><th>Order</th><th>Placed</th><th>Items</th><th>Total</th><th>Status</th></tr></thead>
              <tbody>
                {orders.map((o) => (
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
        <form className="stack panel" onSubmit={save}>
          <h2 style={{ fontSize: 22 }}>Delivery details</h2>
          <label>Full name<input value={profile.full_name} onChange={(e) => setProfile({ ...profile, full_name: e.target.value })} /></label>
          <label>Phone<input value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} /></label>
          <label>Address<textarea rows={3} value={profile.address} onChange={(e) => setProfile({ ...profile, address: e.target.value })} /></label>
          <button className="btn">Save</button>
          {saved && <p className="ok">Saved.</p>}
        </form>
      </div>
    </>
  );
}
