import { currentUser } from "@/lib/supabase/server";
import CheckoutForm from "./CheckoutForm";

export default async function Checkout() {
  const { supabase, user } = await currentUser();
  let prefill = { email: "", full_name: "", phone: "", address: "", signedIn: false };
  if (user) {
    const { data: p } = await supabase.from("profiles").select("full_name, phone, address").eq("id", user.id).single();
    prefill = { email: user.email ?? "", full_name: p?.full_name ?? "", phone: p?.phone ?? "", address: p?.address ?? "", signedIn: true };
  }
  return (
    <>
      <div className="page-head"><h1>Checkout</h1></div>
      <CheckoutForm prefill={prefill} />
    </>
  );
}
