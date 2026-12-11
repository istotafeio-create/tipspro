// TipsPro: recebe os avisos de pagamento do Stripe e dá as moedas ou o VIP.
// Precisa do segredo STRIPE_WEBHOOK_SECRET (Supabase > Edge Functions > Secrets).
import Stripe from "npm:stripe@17";
import { createClient } from "npm:@supabase/supabase-js@2";

// Só usamos o Stripe para confirmar a assinatura dos avisos; não é preciso chave secreta.
const stripe = new Stripe("sk_unused", { httpClient: Stripe.createFetchHttpClient() });
const crypto = Stripe.createSubtleCryptoProvider();
const secretKey = (() => {
  try { const k = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}"); if (k.default) return k.default as string; } catch (_) { /* usa a chave antiga */ }
  return Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
})();
const db = createClient(Deno.env.get("SUPABASE_URL")!, secretKey, { auth: { persistSession: false } });

// Preço pago (em cêntimos) -> o que o utilizador recebe.
const PACKS: Record<number, { coins: number; vipDays: number; name: string }> = {
  199: { coins: 20, vipDays: 0, name: "Compra de 20 moedas" },
  499: { coins: 50, vipDays: 0, name: "Compra de 50 moedas" },
  999: { coins: 120, vipDays: 0, name: "Compra de 120 moedas" },
  1999: { coins: 0, vipDays: 31, name: "Subscrição VIP (30 dias)" },
};

const credit = (ev: Stripe.Event, user: string | null, customer: string | null, amount: number) => {
  const pack = PACKS[amount];
  if (!pack) { console.warn("Valor sem pacote", amount, ev.id); return null; }
  return db.rpc("credit_purchase", {
    p_event: ev.id, p_type: ev.type, p_user: user, p_customer: customer, p_amount: amount,
    p_coins: pack.coins, p_vip_days: pack.vipDays, p_reason: pack.name,
  });
};

Deno.serve(async (req) => {
  const sig = req.headers.get("stripe-signature");
  const secret = Deno.env.get("STRIPE_WEBHOOK_SECRET");
  if (!sig || !secret) return new Response("missing signature", { status: 400 });
  let ev: Stripe.Event;
  try {
    ev = await stripe.webhooks.constructEventAsync(await req.text(), sig, secret, undefined, crypto);
  } catch (e) {
    return new Response(`bad signature: ${(e as Error).message}`, { status: 400 });
  }

  if (ev.type === "checkout.session.completed" || ev.type === "checkout.session.async_payment_succeeded") {
    const s = ev.data.object as Stripe.Checkout.Session;
    if (s.payment_status === "paid") {
      const customer = typeof s.customer === "string" ? s.customer : s.customer?.id ?? null;
      const r = await credit(ev, s.client_reference_id, customer, s.amount_total ?? 0);
      if (r?.error) return new Response(r.error.message, { status: 500 });
    }
  } else if (ev.type === "invoice.paid") {
    // Renovações mensais do VIP (o primeiro pagamento já é tratado no checkout).
    const inv = ev.data.object as Stripe.Invoice;
    if (inv.billing_reason === "subscription_cycle") {
      const customer = typeof inv.customer === "string" ? inv.customer : inv.customer?.id ?? null;
      const { data } = await db.from("profiles").select("id").eq("stripe_customer_id", customer).maybeSingle();
      const r = await credit(ev, data?.id ?? null, customer, inv.amount_paid);
      if (r?.error) return new Response(r.error.message, { status: 500 });
    }
  }
  return new Response(JSON.stringify({ received: true }), { headers: { "Content-Type": "application/json" } });
});
