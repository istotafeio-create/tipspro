// TipsPro: cotas de referência dos jogos e "Combinada cota 50".
// Fonte: football-data.co.uk/fixtures.csv (grátis, sem chave). Cotas médias de várias casas,
// recolhidas à sexta (fim de semana) e à terça (meio da semana).
// Corre todos os dias depois do auto-tips (pg_cron, ver supabase/odds.sql).
import { createClient } from "npm:@supabase/supabase-js@2";

const DIV: Record<string, string> = {
  "Liga Portugal": "P1", "Premier League": "E0", "Championship": "E1", "LaLiga": "SP1", "Serie A": "I1",
  "Bundesliga": "D1", "Ligue 1": "F1", "Eredivisie": "N1",
};
const TARGET = 50, MIN_TOTAL = 38, MAX_TOTAL = 65, MIN_LEGS = 4, MAX_LEGS = 10;

// >>> lógica pura (testada fora do Supabase)
type Odds = { h: number; d: number; a: number; o?: number; u?: number };
type Fix = { div: string; at: number; home: string; away: string; odds: Odds };

const ALIAS: Record<string, string> = {
  barca: "barcelona", atleti: "ath madrid", "atletico madrid": "ath madrid", athletic: "ath bilbao",
  psg: "paris sg", "sporting cp": "sp lisbon", sporting: "sp lisbon", "sporting braga": "sp braga", braga: "sp braga",
  psv: "psv eindhoven", amadora: "estrela", bremen: "werder bremen", "man united": "man united", sittard: "for sittard",
};
const norm = (s: string) => {
  const n = s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9 ]/g, "")
    .split(/\s+/).filter((w) => w && !/^(fc|cf|sc|ac|afc|sv|sco|ne|1|1907|de|city)$/.test(w)).join(" ");
  return ALIAS[n] ?? n;
};
const sim = (x: string, y: string) => {
  const a = norm(x), b = norm(y);
  if (!a || !b) return 0;
  if (a === b) return 1;
  if (a.split(" ").some((w) => w.length > 3 && b.split(" ").includes(w))) return 0.9;
  const bi = (s: string) => { const r: string[] = []; for (let i = 0; i < s.length - 1; i++) r.push(s.slice(i, i + 2)); return r; };
  const p = bi(a), q = bi(b), left = [...q]; let hit = 0;
  for (const g of p) { const i = left.indexOf(g); if (i >= 0) { hit++; left.splice(i, 1); } }
  return (2 * hit) / (p.length + q.length || 1);
};
// As horas do ficheiro são do Reino Unido.
const ukTime = (date: string, time: string) => {
  const [d, m, y] = date.split("/").map(Number), [hh, mm] = time.split(":").map(Number);
  const utc = Date.UTC(y < 100 ? 2000 + y : y, m - 1, d, hh, mm);
  const h = Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", hour: "2-digit", hour12: false }).format(utc));
  return utc - (((h - new Date(utc).getUTCHours()) + 24) % 24) * 3600000;
};
const parse = (csv: string): Fix[] => {
  const lines = csv.replace(/^﻿/, "").split(/\r?\n/).filter(Boolean);
  const head = lines[0].split(",");
  const out: Fix[] = [];
  for (const l of lines.slice(1)) {
    const c = l.split(","), v = (k: string) => c[head.indexOf(k)] ?? "", n = (k: string) => Number(v(k)) || 0;
    const h = n("AvgH"), d = n("AvgD"), a = n("AvgA"), o = n("Avg>2.5"), u = n("Avg<2.5");
    if (!(h > 1 && d > 1 && a > 1) || !v("Date") || !v("Time")) continue;
    out.push({ div: v("Div"), at: ukTime(v("Date"), v("Time")), home: v("HomeTeam"), away: v("AwayTeam"),
      odds: { h, d, a, ...(o > 1 && u > 1 ? { o, u } : {}) } });
  }
  return out;
};
// Só aceita um jogo quando as duas equipas batem certo; na dúvida fica sem cota.
const match = (t: any, fx: Fix[]): Fix | null => {
  const at = new Date(t.starts_at).getTime();
  const r = fx.filter((f) => f.div === DIV[t.league] && Math.abs(f.at - at) <= 36 * 3600000)
    .map((f) => ({ f, s: Math.min(sim(t.home, f.home), sim(t.away, f.away)) }))
    .filter((x) => x.s >= 0.5).sort((x, y) => y.s - x.s);
  return r.length && (r.length === 1 || r[0].s - r[1].s > 0.1) ? r[0].f : null;
};
const pickOdd = (t: any, pick: string, o?: Odds | null): number | null => {
  if (!o?.h) return null;
  const dc = (x: number) => Math.max(1.01, 1 / (1 / x + 1 / o.d));
  if (pick === `${t.home} vence`) return o.h;
  if (pick === `${t.away} vence`) return o.a;
  if (pick === "Mais de 2,5") return o.o ?? null;
  if (pick === "Menos de 2,5") return o.u ?? null;
  if (pick === `${t.home} não perde`) return dc(o.h);
  if (pick === `${t.away} não perde`) return dc(o.a);
  return null;
};
type Leg = { id: string; home: string; away: string; sport: string; starts_at: string; pick: string; odd: number; p: number };
// Entre os conjuntos com cota total perto de 50, escolhe o que o modelo acha mais provável.
const build = (all: Leg[]) => {
  const c = [...all].sort((a, b) => b.p - a.p).slice(0, 14);
  let best: { legs: Leg[]; total: number; prob: number; score: number } | null = null;
  for (let mask = 1; mask < 1 << c.length; mask++) {
    let total = 1, prob = 1, n = 0;
    for (let i = 0; i < c.length; i++) if (mask & (1 << i)) { total *= c[i].odd; prob *= c[i].p; n++; }
    if (n < MIN_LEGS || n > MAX_LEGS || total < MIN_TOTAL || total > MAX_TOTAL) continue;
    const score = Math.log(prob) - 4 * Math.abs(Math.log(total / TARGET));
    if (!best || score > best.score) best = { legs: c.filter((_, i) => mask & (1 << i)), total, prob, score };
  }
  return best;
};
// <<< lógica pura

const secretKey = (() => {
  try { const k = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}"); if (k.default) return k.default as string; } catch (_) { /* usa a chave antiga */ }
  return Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
})();
const db = createClient(Deno.env.get("SUPABASE_URL")!, secretKey, { auth: { persistSession: false } });
const f2 = (x: number) => x.toFixed(2).replace(".", ",");

Deno.serve(async () => {
  const now = Date.now(), notes: string[] = [];
  const r = await fetch("https://www.football-data.co.uk/fixtures.csv");
  if (!r.ok) return new Response(`cotas: HTTP ${r.status}`, { status: 502 });
  const fx = parse(await r.text());
  const { data, error } = await db.from("tips").select("id,sport,league,home,away,starts_at,source_id,legs,odds,tip_secrets(pick,why)")
    .eq("published", true).eq("status", "pendente").gt("starts_at", new Date(now).toISOString())
    .lt("starts_at", new Date(now + 72 * 3600000).toISOString());
  if (error) return new Response(error.message, { status: 500 });

  let matched = 0;
  const legs: Leg[] = [];
  for (const t of (data ?? []) as any[]) {
    if (t.legs?.length || t.sport !== "futebol") continue;
    const f = match(t, fx);
    if (f) {
      matched++; t.odds = f.odds;
      const u = await db.from("tips").update({ odds: f.odds }).eq("id", t.id);
      if (u.error) notes.push(`${t.home}: ${u.error.message}`);
    } else if (!t.odds) notes.push(`sem cota: ${t.home} x ${t.away}`);
    const sec = Array.isArray(t.tip_secrets) ? t.tip_secrets[0] : t.tip_secrets;
    const p = Number(sec?.why?.match(/dá (\d+)% de probabilidade/)?.[1] ?? 0) / 100;
    const odd = sec?.pick ? pickOdd(t, sec.pick, t.odds) : null;
    if (odd && p) legs.push({ id: t.id, home: t.home, away: t.away, sport: t.sport, starts_at: t.starts_at, pick: sec.pick, odd, p });
  }

  const made: string[] = [];
  for (const o of [0, 1]) {
    const d = new Date(now + o * 86400000).toISOString().slice(0, 10), src = `combo50:${d}`;
    const { count } = await db.from("tips").select("id", { count: "exact", head: true }).eq("source_id", src);
    if (count) continue;
    const b = build(legs.filter((l) => l.starts_at.slice(0, 10) === d && new Date(l.starts_at).getTime() > now + 1800000));
    if (!b) { notes.push(`${src}: sem jogos que cheguem a uma cota perto de ${TARGET}`); continue; }
    b.legs.sort((x, y) => x.starts_at.localeCompare(y.starts_at));
    const { data: tip, error: e } = await db.from("tips").insert({
      sport: "futebol", league: "Combinada cota 50", home: "Combinada", away: `${b.legs.length} jogos`, starts_at: b.legs[0].starts_at,
      type: "combinada", conf: 1, published: true, source_id: src, legs: b.legs.map((l) => l.id), odds: { total: Math.round(b.total) },
    }).select("id").single();
    if (e) { notes.push(`${src}: ${e.message}`); continue; }
    const pick = b.legs.map((l) => `${l.home} x ${l.away}: ${l.pick} (${f2(l.odd)})`).join(" + ");
    const why = `Cota total de referência: ${f2(b.total)}. São ${b.legs.length} prognósticos e têm de acertar todos. ` +
      `É uma aposta de risco muito alto: falha quase sempre e acerta, em média, menos de 1 vez em ${Math.round(b.total)}. ` +
      `As cotas são a média de várias casas e mudam até ao jogo. Prognóstico estatístico, não garante ganhos.`;
    const s = await db.from("tip_secrets").insert({ tip_id: tip.id, pick, why });
    if (s.error) { await db.from("tips").delete().eq("id", tip.id); notes.push(`${src}: ${s.error.message}`); continue; }
    made.push(`${src}: ${b.legs.length} jogos, cota ${f2(b.total)}`);
  }
  return new Response(JSON.stringify({ fixtures: fx.length, matched, made, notes }), { headers: { "Content-Type": "application/json" } });
});
