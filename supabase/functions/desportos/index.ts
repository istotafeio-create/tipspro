// TipsPro: prognósticos de basquetebol, andebol, futebol americano, basebol, râguebi, hóquei da Suécia e ténis.
// Escolhe os favoritos pela cota média de várias casas europeias (The Odds API, segredo ODDS_API_KEY) e marca depois os resultados.
// Só usa competições em que a mesma fonte também dá o resultado final, para o histórico ser sempre verificado.
// Custos: lista de desportos e de jogos é grátis, cotas 1 crédito por liga, resultados 2 créditos por liga.
// Corre todos os dias às 06:50 UTC, antes do auto-tips (ver supabase/desportos.sql).
import { createClient } from "npm:@supabase/supabase-js@2";

// Por ordem de importância: se os créditos do dia não chegarem, ficam de fora as últimas.
const LIGAS: Record<string, [string, string]> = {
  basketball_nba: ["basquetebol", "NBA"], basketball_euroleague: ["basquetebol", "EuroLeague"], americanfootball_nfl: ["americano", "NFL"],
  handball_germany_bundesliga: ["andebol", "Handball-Bundesliga"], basketball_wnba: ["basquetebol", "WNBA"], baseball_mlb: ["basebol", "MLB"],
  icehockey_sweden_hockey_league: ["hoquei", "SHL"], rugbyleague_nrl: ["raguebi", "NRL"], basketball_nbl: ["basquetebol", "NBL"], americanfootball_ncaaf: ["americano", "NCAA"],
};
const TENIS = /^tennis_(atp|wta)_(canadian_open|china_open|cincinnati_open|japan_open|shanghai_masters|swiss_indoors|us_open|vienna_open|washington_open|guadalajara_open|monterrey_open|ningbo_open|pan_pacific_open|singapore_open|wuhan_open)$/;
const MAX_LIGA = 4, MAX_DIA = 16, MIN_P = 0.6, MIN_ODD = 1.25, MIN_CASAS = 3;

// >>> lógica pura (testada fora do Supabase)
const media = (l: number[]) => l.reduce((a, b) => a + b, 0) / l.length;
// Equipas americanas levam "dos", tenistas "de", clubes europeus "do".
const artigo = (sport: string, liga: string) => sport === "tenis" ? "de" : /^(NBA|WNBA|NFL|MLB|NRL|NBL|NCAA)$/.test(liga) ? "dos" : "do";
export const escolhe = (e: any, sport: string, liga = "") => {
  const linhas = (e.bookmakers ?? []).map((b: any) => {
    const o = b.markets?.find((m: any) => m.key === "h2h")?.outcomes ?? [], q = (n: string) => o.find((x: any) => x.name === n)?.price;
    return { h: q(e.home_team), a: q(e.away_team), d: q("Draw") };
  }).filter((x: any) => x.h > 1 && x.a > 1);
  // Não misturar casas que contam o empate com casas que não contam.
  const com = linhas.filter((x: any) => x.d > 1), sem = linhas.filter((x: any) => !x.d), l = com.length > sem.length ? com : sem;
  if (l.length < MIN_CASAS) return null;
  const h = media(l.map((x: any) => x.h)), a = media(l.map((x: any) => x.a)), d = l === com ? media(l.map((x: any) => x.d)) : 0;
  const s = 1 / h + 1 / a + (d ? 1 / d : 0), gelo = sport === "hoquei";
  // Hóquei: o palpite inclui o prolongamento, por isso o empate divide-se pelas duas equipas.
  const extra = gelo && d ? 1 / d / s / 2 : 0, ph = 1 / h / s + extra, pa = 1 / a / s + extra;
  const casa = ph >= pa, p = casa ? ph : pa, odd = casa ? h : a, nome = casa ? e.home_team : e.away_team;
  if (p < MIN_P || odd < MIN_ODD) return null;
  const r = (x: number) => Math.round(x * 100) / 100;
  return {
    pick: `${nome} vence${gelo ? " (incl. prolongamento)" : ""}`, p, conf: Math.max(2, Math.min(5, Math.round(2 + (p - MIN_P) * 10))),
    odds: gelo && d ? null : { h: r(h), a: r(a), ...(d ? { d: r(d) } : {}), s: "oa" },
    why: `Cota média de ${l.length} casas: ${odd.toFixed(2).replace(".", ",")}. Sem a margem das casas, o mercado dá ${Math.round(p * 100)}% de probabilidade a vitória ${artigo(sport, liga)} ${nome}. Prognóstico baseado nas cotas, não garante ganhos.`,
  };
};
export const resultado = (pick: string, j: any): { score: string; status?: string } | null => {
  if (!j.completed || !j.scores) return null;
  const g = (n: string) => Number(j.scores.find((x: any) => x.name === n)?.score ?? NaN), h = g(j.home_team), a = g(j.away_team);
  if (Number.isNaN(h) || Number.isNaN(a)) return null;
  const nome = pick.replace(/ vence( \(incl\. prolongamento\))?$/, ""), lado = nome === j.home_team ? 1 : nome === j.away_team ? -1 : 0;
  return { score: `${h}-${a}`, // Empate num desporto sem aposta no empate é reembolso: fica para o admin.
    ...(lado && (h !== a || /^handball/.test(j.sport_key ?? "")) ? { status: (h - a) * lado > 0 ? "ganhou" : "perdeu" } : {}) };
};
// <<< fim da lógica pura

const secretKey = (() => {
  try { const k = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}"); if (k.default) return k.default as string; } catch (_) { /* usa a chave antiga */ }
  return Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
})();
const db = createClient(Deno.env.get("SUPABASE_URL")!, secretKey, { auth: { persistSession: false } });

Deno.serve(async () => {
  const now = Date.now(), notes: string[] = [], feitos: string[] = [], fechados: string[] = [];
  const KEY = (Deno.env.get("ODDS_API_KEY") ?? "").trim();
  if (!KEY) return new Response("Falta o segredo ODDS_API_KEY", { status: 500 });
  let resta = 0;
  const api = async (path: string, q = "") => {
    const r = await fetch(`https://api.the-odds-api.com/v4/${path}?apiKey=${KEY}${q}`);
    resta = Number(r.headers.get("x-requests-remaining") ?? resta);
    if (!r.ok) { notes.push(`${path}: HTTP ${r.status}`); await r.body?.cancel(); return null; }
    return await r.json();
  };
  const ativos = await api("sports"); // grátis
  if (!ativos) return new Response(JSON.stringify({ notes }), { status: 502 });
  // Créditos: pouco mais de metade do que cabe a cada dia do mês; o resto fica para as cotas do futebol.
  const d = new Date(now), dias = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate() - d.getUTCDate() + 1;
  let verba = Math.floor((resta / dias) * 0.6);

  // 1. Resultados dos jogos que já acabaram.
  const { data: pend, error } = await db.from("tips").select("id,home,away,source_id,tip_secrets(pick)").eq("status", "pendente").like("source_id", "oa:%")
    .lt("starts_at", new Date(now - 2 * 3600000).toISOString()).gt("starts_at", new Date(now - 3 * 86400000).toISOString());
  if (error) return new Response(error.message, { status: 500 });
  const porLiga = new Map<string, any[]>();
  for (const t of (pend ?? []) as any[]) { const k = t.source_id.split(":")[1]; porLiga.set(k, [...(porLiga.get(k) ?? []), t]); }
  for (const [k, l] of porLiga) {
    if (verba < 2) { notes.push(`${k}: resultados ficam para amanhã`); continue; }
    verba -= 2;
    const js = await api(`sports/${k}/scores`, "&daysFrom=3"); if (!js) continue;
    for (const t of l) {
      const j = js.find((x: any) => x.id === t.source_id.split(":")[2]), s = Array.isArray(t.tip_secrets) ? t.tip_secrets[0] : t.tip_secrets, r = j && s ? resultado(s.pick, j) : null;
      if (!r) continue;
      const u = await db.from("tips").update(r).eq("id", t.id).eq("status", "pendente");
      if (u.error) notes.push(u.error.message); else fechados.push(`${t.home}-${t.away} ${r.score} ${r.status ?? "?"}`);
    }
  }

  // 2. Prognósticos de hoje e de amanhã.
  const iso = (x: number) => new Date(x).toISOString().slice(0, 19) + "Z", janela = `&commenceTimeFrom=${iso(now + 3600000)}&commenceTimeTo=${iso(now + 40 * 3600000)}`;
  const ha = new Map<string, string>(ativos.filter((x: any) => !x.has_outrights).map((x: any) => [x.key, x.title]));
  const chaves: [string, string, string][] = [...Object.entries(LIGAS).filter(([k]) => ha.has(k)).map(([k, [s, n]]) => [k, s, n] as [string, string, string]),
    ...[...ha].filter(([k]) => TENIS.test(k)).map(([k, n]) => [k, "tenis", n] as [string, string, string])];
  const jogos: Record<string, number> = {};
  for (const [k, sport, league] of chaves) {
    const ev = await api(`sports/${k}/events`, janela); // grátis
    jogos[league] = ev?.length ?? 0;
    if (!ev?.length || feitos.length >= MAX_DIA) continue;
    const src = (e: any) => `oa:${k}:${e.id}`;
    const { data: ja } = await db.from("tips").select("source_id").in("source_id", ev.map(src));
    const tem = new Set((ja ?? []).map((x: any) => x.source_id));
    if (ev.every((e: any) => tem.has(src(e)))) continue;
    if (verba < 1) { notes.push(`${league}: sem créditos para hoje`); continue; }
    verba--;
    const l = ((await api(`sports/${k}/odds`, `&regions=eu&markets=h2h&oddsFormat=decimal${janela}`)) ?? []) as any[];
    const bons = l.filter((e) => !tem.has(src(e))).map((e) => ({ e, a: escolhe(e, sport, league) })).filter((x) => x.a).sort((x, y) => y.a!.p - x.a!.p).slice(0, Math.max(0, MAX_LIGA - tem.size));
    for (const { e, a } of bons as any[]) {
      if (feitos.length >= MAX_DIA) break;
      const { data: tip, error: er } = await db.from("tips").insert({ sport, league, home: e.home_team, away: e.away_team, starts_at: e.commence_time, type: "simples", conf: a.conf, published: true, source_id: src(e), odds: a.odds }).select("id").single();
      if (er) { notes.push(`${e.home_team}: ${er.message}`); continue; }
      const r = await db.from("tip_secrets").insert({ tip_id: tip.id, pick: a.pick, why: a.why });
      if (r.error) { await db.from("tips").delete().eq("id", tip.id); notes.push(r.error.message); continue; }
      feitos.push(`${league}: ${e.home_team}-${e.away_team}: ${a.pick} ${Math.round(a.p * 100)}%`);
    }
  }
  return new Response(JSON.stringify({ jogos, feitos, fechados, resta, verba, notes }), { headers: { "Content-Type": "application/json" } });
});
