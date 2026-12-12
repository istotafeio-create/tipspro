// TipsPro: recebe os avisos de pagamento do Stripe e dá as moedas ou o VIP.
// Precisa dos segredos STRIPE_WEBHOOK_SECRET (teste) e STRIPE_WEBHOOK_SECRET_LIVE (real) em Supabase > Edge Functions > Secrets.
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

type Pack = { coins: number; vipDays: number; name: string };
const P20: Pack = { coins: 20, vipDays: 0, name: "Compra de 20 moedas" };
const P50: Pack = { coins: 50, vipDays: 0, name: "Compra de 50 moedas" };
const P120: Pack = { coins: 120, vipDays: 0, name: "Compra de 120 moedas" };
const VIP: Pack = { coins: 0, vipDays: 31, name: "Subscrição VIP (30 dias)" };
// Link de pagamento do Stripe -> o que o utilizador recebe. Ao passar para pagamentos reais, junta aqui os links novos.
const BY_LINK: Record<string, Pack> = {
  plink_1UlZFAGycOG7reQGWNDSlL3F: P20, // teste
  plink_1UlZGMGycOG7reQGQkRbVlo7: P50, // teste
  plink_1UlZH9GycOG7reQGbueluIEA: P120, // teste
  plink_1UlZI4GycOG7reQGQnJqJEpv: VIP, // teste
  plink_1UlZzvK5pyWyPLyWRuGmcDYJ: P20, // real
  plink_1Ula0nK5pyWyPLyW5NzFNuUw: P50, // real
  plink_1Ula1UK5pyWyPLyWPjpiGU4z: P120, // real
  plink_1Ula2yK5pyWyPLyWIgXPafRg: VIP, // real, 19,99 (antigo)
  plink_1Ulx1HK5pyWyPLyWc1BVkeHr: VIP, // real, 9,99 desde 12/12/2026
};
// Plano B: preço pago em euros (cêntimos).
const BY_AMOUNT: Record<number, Pack> = { 199: P20, 499: P50, 999: P120, 1999: VIP };

const credit = (ev: Stripe.Event, user: string | null, customer: string | null, amount: number, pack: Pack | undefined) => {
  if (!pack) { console.warn("Pagamento sem pacote", amount, ev.id); return null; }
  return db.rpc("credit_purchase", {
    p_event: ev.id, p_type: ev.type, p_user: user, p_customer: customer, p_amount: amount,
    p_coins: pack.coins, p_vip_days: pack.vipDays, p_reason: pack.name,
  });
};

Deno.serve(async (req) => {
  const sig = req.headers.get("stripe-signature");
  const secrets = [Deno.env.get("STRIPE_WEBHOOK_SECRET_LIVE"), Deno.env.get("STRIPE_WEBHOOK_SECRET")].filter(Boolean) as string[];
  if (!sig || !secrets.length) return new Response("missing signature", { status: 400 });
  const body = await req.text();
  let ev: Stripe.Event | null = null;
  let err = "";
  for (const secret of secrets) {
    try { ev = await stripe.webhooks.constructEventAsync(body, sig, secret, undefined, crypto); break; }
    catch (e) { err = (e as Error).message; }
  }
  if (!ev) return new Response(`bad signature: ${err}`, { status: 400 });

  if (ev.type === "checkout.session.completed" || ev.type === "checkout.session.async_payment_succeeded") {
    const s = ev.data.object as Stripe.Checkout.Session;
    if (s.payment_status === "paid") {
      const customer = typeof s.customer === "string" ? s.customer : s.customer?.id ?? null;
      const link = typeof s.payment_link === "string" ? s.payment_link : s.payment_link?.id ?? "";
      // As subscrições são sempre VIP (9,99 é também o preço de 120 moedas).
      const pack = BY_LINK[link] ?? (s.mode === "subscription" ? VIP : s.currency === "eur" ? BY_AMOUNT[s.amount_total ?? 0] : undefined);
      const r = await credit(ev, s.client_reference_id, customer, s.amount_total ?? 0, pack);
      if (r?.error) return new Response(r.error.message, { status: 500 });
    }
  } else if (ev.type === "invoice.paid") {
    // Renovações mensais do VIP (o primeiro pagamento já é tratado no checkout).
    const inv = ev.data.object as Stripe.Invoice;
    if (inv.billing_reason === "subscription_cycle") {
      const customer = typeof inv.customer === "string" ? inv.customer : inv.customer?.id ?? null;
      const { data } = await db.from("profiles").select("id").eq("stripe_customer_id", customer).maybeSingle();
      const r = await credit(ev, data?.id ?? null, customer, inv.amount_paid, VIP);
      if (r?.error) return new Response(r.error.message, { status: 500 });
    }
  }
  return new Response(JSON.stringify({ received: true }), { headers: { "Content-Type": "application/json" } });
});
