// TipsPro: cotas de referência dos jogos e combinadas do dia de cota 50 e de cota 100.
// Fonte: The Odds API (segredo ODDS_API_KEY), que permite mostrar os dados em sites comerciais. Média de várias casas europeias.
// Cada liga custa 2 créditos (1X2 e golos). O plano grátis dá 500 por mês: só pede ligas com prognósticos ainda sem cota
// e nunca gasta num dia mais do que a parte do mês que lhe cabe.
// Corre todos os dias depois do auto-tips (pg_cron, ver supabase/odds.sql).
import { createClient } from "npm:@supabase/supabase-js@2";

const DIV: Record<string, string> = {
  "Liga Portugal": "portugal_primeira_liga", "Premier League": "epl", "Championship": "efl_champ", "LaLiga": "spain_la_liga", "Serie A": "italy_serie_a",
  "Bundesliga": "germany_bundesliga", "Ligue 1": "france_ligue_one", "Eredivisie": "netherlands_eredivisie", "Brasileirão": "brazil_campeonato", "Liga dos Campeões": "uefa_champs_league",
  // Ligas da função "mundo", com o país entre parênteses.
  "League One (Inglaterra)": "england_league1", "League Two (Inglaterra)": "england_league2", "Segunda División (Espanha)": "spain_segunda_division", "Serie B (Itália)": "italy_serie_b",
  "2. Bundesliga (Alemanha)": "germany_bundesliga2", "3. Liga (Alemanha)": "germany_liga3", "Frauen Bundesliga (Alemanha)": "germany_bundesliga_women", "Ligue 2 (França)": "france_ligue_two",
  "Jupiler Pro League (Bélgica)": "belgium_first_div", "Süper Lig (Turquia)": "turkey_super_league", "Super League 1 (Grécia)": "greece_super_league", "Ekstraklasa (Polónia)": "poland_ekstraklasa",
  "Premiership (Escócia)": "spl", "Super League (Suíça)": "switzerland_superleague", "Bundesliga (Áustria)": "austria_bundesliga", "Superliga (Dinamarca)": "denmark_superliga",
  "Eliteserien (Noruega)": "norway_eliteserien", "Allsvenskan (Suécia)": "sweden_allsvenskan", "Superettan (Suécia)": "sweden_superettan", "Veikkausliiga (Finlândia)": "finland_veikkausliiga",
  "Premier Division (Irlanda)": "league_of_ireland", "Premier League (Rússia)": "russia_premier_league", "Pro League (Arábia Saudita)": "saudi_arabia_pro_league", "J1 League (Japão)": "japan_j_league",
  "K League 1 (Coreia do Sul)": "korea_kleague1", "Super League (China)": "china_superleague", "A-League (Austrália)": "australia_aleague", "Major League Soccer (Estados Unidos)": "usa_mls",
  "Liga MX (México)": "mexico_ligamx", "Liga Profesional Argentina (Argentina)": "argentina_primera_division", "Primera División (Chile)": "chile_campeonato", "Serie B (Brasil)": "brazil_serie_b",
};
// A cota total nunca fica abaixo do alvo.
const ALVOS = [{ alvo: 50, max: 65 }, { alvo: 100, max: 130 }], MIN_LEGS = 4, MAX_LEGS = 12;

// >>> lógica pura (testada fora do Supabase)
type Odds = { h: number; d: number; a: number; o?: number; u?: number; s?: string };
type Fix = { div: string; at: number; home: string; away: string; odds: Odds };

const ALIAS: Record<string, string> = {
  hamkam: "hamarkameratene",
  barca: "barcelona", atleti: "ath madrid", "atletico madrid": "ath madrid", athletic: "ath bilbao",
  psg: "paris saint germain", "sporting cp": "sp lisbon", sporting: "sp lisbon", "sporting braga": "sp braga", braga: "sp braga",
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
const media = (l: number[]) => (l.length ? Math.round((l.reduce((a, b) => a + b, 0) / l.length) * 100) / 100 : 0);
// Média das casas que têm o mercado; s: "oa" marca as cotas desta fonte.
const parse = (div: string, ev: any[]): Fix[] => ev.map((e) => {
  const tira = (mk: string, f: (o: any) => boolean) => media((e.bookmakers ?? []).map((b: any) => b.markets?.find((m: any) => m.key === mk)?.outcomes?.find(f)?.price).filter((x: any) => x > 1));
  const h = tira("h2h", (o) => o.name === e.home_team), a = tira("h2h", (o) => o.name === e.away_team), d = tira("h2h", (o) => o.name === "Draw");
  const o = tira("totals", (x) => x.name === "Over" && x.point === 2.5), u = tira("totals", (x) => x.name === "Under" && x.point === 2.5);
  return { div, at: Date.parse(e.commence_time), home: e.home_team, away: e.away_team, odds: { h, d, a, ...(o && u ? { o, u } : {}), s: "oa" } };
}).filter((f) => f.odds.h && f.odds.d && f.odds.a);
// Créditos que se podem gastar agora: o que resta a dividir pelos dias que faltam para o fim do mês.
const verba = (resta: number, agora: number) => { const d = new Date(agora), fim = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate(); return Math.floor(resta / (fim - d.getUTCDate() + 1)); };
// Só aceita um jogo quando as duas equipas batem certo; na dúvida fica sem cota.
const match = (t: any, fx: Fix[]): Fix | null => {
  const at = new Date(t.starts_at).getTime();
  const r = fx.filter((f) => f.div === DIV[t.league] && Math.abs(f.at - at) <= 3 * 3600000)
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
// Entre os conjuntos com cota total igual ou pouco acima do alvo, escolhe o que o modelo acha mais provável.
const build = (all: Leg[], alvo: number, max: number) => {
  const c = [...all].sort((a, b) => b.p - a.p).slice(0, 14);
  let best: { legs: Leg[]; total: number; prob: number; score: number } | null = null;
  for (let mask = 1; mask < 1 << c.length; mask++) {
    let total = 1, prob = 1, n = 0;
    for (let i = 0; i < c.length; i++) if (mask & (1 << i)) { total *= c[i].odd; prob *= c[i].p; n++; }
    if (n < MIN_LEGS || n > MAX_LEGS || total < alvo || total > max) continue;
    const score = Math.log(prob) - 4 * Math.abs(Math.log(total / alvo));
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
  const KEY = (Deno.env.get("ODDS_API_KEY") ?? "").trim();
  if (!KEY) return new Response("Falta o segredo ODDS_API_KEY", { status: 500 });
  let resta = 0;
  const api = async (path: string, q: string) => {
    const r = await fetch(`https://api.the-odds-api.com/v4/${path}?apiKey=${KEY}${q}`);
    resta = Number(r.headers.get("x-requests-remaining") ?? resta);
    if (!r.ok) { notes.push(`${path}: HTTP ${r.status}`); await r.body?.cancel(); return null; }
    return await r.json();
  };
  const ativos = await api("sports", ""); // grátis
  if (!ativos) return new Response(JSON.stringify({ notes }), { status: 502 });
  const ha = new Set(ativos.map((x: any) => x.key));
  const { data, error } = await db.from("tips").select("id,sport,league,home,away,starts_at,source_id,legs,odds,tip_secrets(pick,why)")
    .eq("published", true).eq("status", "pendente").gt("starts_at", new Date(now).toISOString())
    .lt("starts_at", new Date(now + 72 * 3600000).toISOString());
  if (error) return new Response(error.message, { status: 500 });

  // Primeiro as ligas com jogos mais cedo e mais prognósticos à espera de cota.
  const falta = new Map<string, { n: number; at: string }>();
  for (const t of (data ?? []) as any[]) {
    const k = DIV[t.league]; if (t.legs?.length || t.sport !== "futebol" || t.odds?.s === "oa" || !k || !ha.has(`soccer_${k}`)) continue;
    const x = falta.get(k) ?? { n: 0, at: t.starts_at }; x.n++; if (t.starts_at < x.at) x.at = t.starts_at; falta.set(k, x);
  }
  const pode = verba(resta, now), fila = [...falta].sort((a, b) => a[1].at.slice(0, 10).localeCompare(b[1].at.slice(0, 10)) || b[1].n - a[1].n).slice(0, Math.floor(pode / 2));
  const fx: Fix[] = [], iso = (x: number) => new Date(x).toISOString().slice(0, 19) + "Z";
  for (const [k] of fila) fx.push(...parse(k, await api(`sports/soccer_${k}/odds`, `&regions=eu&markets=h2h,totals&oddsFormat=decimal&commenceTimeFrom=${iso(now)}&commenceTimeTo=${iso(now + 72 * 3600000)}`) ?? []));

  let matched = 0;
  const legs: Leg[] = [];
  for (const t of (data ?? []) as any[]) {
    if (t.legs?.length || t.sport !== "futebol") continue;
    const f = match(t, fx);
    if (f) {
      matched++; t.odds = f.odds;
      const u = await db.from("tips").update({ odds: f.odds }).eq("id", t.id);
      if (u.error) notes.push(`${t.home}: ${u.error.message}`);
    } else if (t.odds?.s !== "oa") {
      notes.push(`sem cota: ${t.home} x ${t.away}`);
      if (t.odds) { t.odds = null; await db.from("tips").update({ odds: null }).eq("id", t.id); } // cotas da fonte antiga
    }
    const sec = Array.isArray(t.tip_secrets) ? t.tip_secrets[0] : t.tip_secrets;
    const p = Number(sec?.why?.match(/dá (\d+)% de probabilidade/)?.[1] ?? 0) / 100;
    const odd = sec?.pick ? pickOdd(t, sec.pick, t.odds) : null;
    if (odd && p) legs.push({ id: t.id, home: t.home, away: t.away, sport: t.sport, starts_at: t.starts_at, pick: sec.pick, odd, p });
  }

  const made: string[] = [];
  for (const o of [0, 1]) for (const { alvo, max } of ALVOS) {
    const d = new Date(now + o * 86400000).toISOString().slice(0, 10), src = `combo${alvo}:${d}`;
    const { count } = await db.from("tips").select("id", { count: "exact", head: true }).eq("source_id", src);
    if (count) continue;
    const b = build(legs.filter((l) => l.starts_at.slice(0, 10) === d && new Date(l.starts_at).getTime() > now + 1800000), alvo, max);
    if (!b) { notes.push(`${src}: sem jogos que cheguem a uma cota de ${alvo}`); continue; }
    b.legs.sort((x, y) => x.starts_at.localeCompare(y.starts_at));
    const { data: tip, error: e } = await db.from("tips").insert({
      sport: "futebol", league: `Combinada cota ${alvo}`, home: "Combinada", away: `${b.legs.length} jogos`, starts_at: b.legs[0].starts_at,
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
  return new Response(JSON.stringify({ ligas: fila.map(([k]) => k), resta, verba: pode, fixtures: fx.length, matched, made, notes }), { headers: { "Content-Type": "application/json" } });
});
