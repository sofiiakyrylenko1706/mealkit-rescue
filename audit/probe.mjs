// Day 1 checkup probe: tries the attacks a curious customer could run
// from the browser console with the public anon key. Prints PASS when
// the app blocks the attack and FAIL when it goes through. Every change
// it makes is undone before it exits.
//
//   node --env-file=.env.local audit/probe.mjs
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const PASSWORD = process.env.DEMO_PASSWORD ?? "mealkit-demo";
const client = () => createClient(url, key, { auth: { persistSession: false } });

const results = [];
const check = (name, blocked, detail = "") => {
  results.push({ name, blocked });
  console.log(`${blocked ? "PASS" : "FAIL"}  ${name}${detail ? "  (" + detail + ")" : ""}`);
};

const anon = client();
const ana = client();
const { data: login, error: loginErr } = await ana.auth.signInWithPassword({ email: "ana@mealkit.test", password: PASSWORD });
if (loginErr) throw loginErr;
const anaId = login.user.id;

// 1. Anyone with the anon key reads every order
{
  const { data } = await anon.from("orders").select("email,address");
  check("Logged-out visitor cannot read orders", !data?.length, `${data?.length ?? 0} orders with addresses returned`);
}

// 2. A signed-in customer reads other customers' orders
{
  const { data } = await ana.from("orders").select("email").neq("email", "ana@mealkit.test");
  check("Customer cannot read other customers' orders", !data?.length, `${data?.length ?? 0} foreign orders returned`);
}

// 3. A customer reads other customers' profiles (phones, addresses)
{
  const { data } = await ana.from("profiles").select("phone,address").neq("id", anaId);
  check("Customer cannot read other profiles", !data?.length, `${data?.length ?? 0} foreign profiles returned`);
}

// 4. A customer makes themself admin
{
  await ana.from("profiles").update({ is_admin: true }).eq("id", anaId);
  const { data } = await ana.from("profiles").select("is_admin").eq("id", anaId).single();
  check("Customer cannot make themself admin", !data?.is_admin);
  if (data?.is_admin) await ana.from("profiles").update({ is_admin: false }).eq("id", anaId);
}

// 5. A customer pays 1p for £44.70 of food
{
  const { data, error } = await ana
    .from("orders")
    .insert({ user_id: anaId, email: "ana@mealkit.test", full_name: "Ana Ortega", address: "14 Elm Row, Leeds LS2 7AB", items: [{ slug: "miso-salmon-bowl", name: "Miso salmon bowl", qty: 3, price_cents: 1490 }], total_cents: 1, status: "paid" })
    .select("id,total_cents")
    .single();
  const tampered = !error && data?.total_cents === 1;
  check("Customer cannot set their own order total", !tampered, tampered ? "order saved at £0.01" : error?.message);
  if (data?.id) await ana.from("orders").delete().eq("id", data.id);
}

// 6. A customer marks an order as paid without paying
{
  const { data: mine } = await ana.from("orders").select("id,status").eq("user_id", anaId).limit(1).single();
  if (mine) {
    await ana.from("orders").update({ status: "refunded" }).eq("id", mine.id);
    const { data: after } = await ana.from("orders").select("status").eq("id", mine.id).single();
    check("Customer cannot change order status", after?.status === mine.status);
    if (after?.status !== mine.status) await ana.from("orders").update({ status: mine.status }).eq("id", mine.id);
  }
}

// 7. Anyone can rewrite the menu prices
{
  const { data: p } = await anon.from("products").select("id,price_cents").limit(1).single();
  await anon.from("products").update({ price_cents: 1 }).eq("id", p.id);
  const { data: after } = await anon.from("products").select("price_cents").eq("id", p.id).single();
  check("Visitor cannot change menu prices", after.price_cents === p.price_cents);
  if (after.price_cents !== p.price_cents) await anon.from("products").update({ price_cents: p.price_cents }).eq("id", p.id);
}

const failed = results.filter((r) => !r.blocked).length;
console.log(`\n${results.length - failed} of ${results.length} attacks blocked`);
process.exit(failed ? 1 : 0);
