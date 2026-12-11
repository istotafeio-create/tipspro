// TipsPro: cria sozinho os prognósticos de futebol para hoje e amanhã, como RASCUNHO.
// O admin vê-os no separador Admin e carrega em "Publicar" nos que quiser.
// Modelo estatístico simples: golos marcados e sofridos em casa / fora (football-data.org) + distribuição de Poisson.
// Corre uma vez por dia (pg_cron). Precisa do segredo FOOTBALL_DATA_KEY.
import { createClient } from "npm:@supabase/supabase-js@2";

const secretKey = (() => {
  try { const k = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}"); if (k.default) return k.default as string; } catch (_) { /* usa a chave antiga */ }
  return Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
})();
const db = createClient(Deno.env.get("SUPABASE_URL")!, secretKey, { auth: { persistSession: false } });
const KEY = Deno.env.get("FOOTBALL_DATA_KEY") ?? "";

const LEAGUES: Record<string, string> = {
  PPL: "Liga Portugal", PL: "Premier League", ELC: "Championship", PD: "LaLiga", SA: "Serie A",
  BL1: "Bundesliga", FL1: "Ligue 1", DED: "Eredivisie", CL: "Liga dos Campeões", BSA: "Brasileirão",
};
const MAX_NEW = 10;      // prognósticos novos por dia, no máximo
const MIN_GAMES = 4;     // cada equipa tem de ter jogado pelo menos isto
const SHRINK = 3;        // puxa equipas com poucos jogos para a média da liga

const notes: string[] = [];
const api = async (path: string) => {
  const r = await fetch(`https://api.football-data.org/v4/${path}`, { headers: { "X-Auth-Token": KEY } });
  if (!r.ok) { notes.push(`${path}: HTTP ${r.status}`); return null; }
  return await r.json();
};

type Row = { pos: number; gp: number; gf: number; ga: number };
type Table = { total: Map<number, Row>; home: Map<number, Row>; away: Map<number, Row>; H: number; A: number };

const toMap = (t: any): Map<number, Row> =>
  new Map((t?.table ?? []).map((r: any) => [r.team?.id, { pos: r.position, gp: r.playedGames, gf: r.goalsFor, ga: r.goalsAgainst }]));
const avg = (m: Map<number, Row>) => {
  let g = 0, n = 0; for (const r of m.values()) { g += r.gf; n += r.gp; } return n ? g / n : 0;
};

const standings = async (code: string): Promise<Table | null> => {
  const j = await api(`competitions/${code}/standings`);
  if (!j) return null;
  const s = j.standings ?? [];
  const pick = (type: string) => s.find((x: any) => x.type === type && (x.table?.length ?? 0) > 0);
  const total = toMap(pick("TOTAL"));
  if (!total.size) return null;
  let home = toMap(pick("HOME")), away = toMap(pick("AWAY"));
  const all = avg(total) || 1.35;
  let H = avg(home), A = avg(away);
  if (!home.size || !away.size || !H || !A) { home = total; away = total; H = all * 1.12; A = all * 0.88; }
  return { total, home, away, H, A };
};

const fact = (n: number) => { let f = 1; for (let i = 2; i <= n; i++) f *= i; return f; };
const pois = (l: number, k: number) => Math.exp(-l) * l ** k / fact(k);

const fmt1 = (x: number) => x.toFixed(1).replace(".", ",");
const pct = (p: number) => `${Math.round(p * 100)}%`;
const pos = (r?: Row) => (r ? `${r.pos}.º` : "");

type Cand = { pick: string; p: number; edge: number; label: string };

const analyse = (m: any, t: Table) => {
  const hid = m.homeTeam?.id, aid = m.awayTeam?.id;
  const hT = t.total.get(hid), aT = t.total.get(aid);
  if (!hT || !aT || hT.gp < MIN_GAMES || aT.gp < MIN_GAMES) return null;
  const hH = t.home.get(hid) ?? hT, aA = t.away.get(aid) ?? aT;
  const { H, A } = t;
  // Força de ataque e de defesa, puxadas para a média quando há poucos jogos.
  const attH = (hH.gf + SHRINK * H) / (hH.gp + SHRINK) / H;
  const defH = (hH.ga + SHRINK * A) / (hH.gp + SHRINK) / A;
  const attA = (aA.gf + SHRINK * A) / (aA.gp + SHRINK) / A;
  const defA = (aA.ga + SHRINK * H) / (aA.gp + SHRINK) / H;
  const lh = H * attH * defA, la = A * attA * defH;
  let pH = 0, pD = 0, pA = 0, pO = 0, pB = 0;
  for (let i = 0; i <= 10; i++) for (let j = 0; j <= 10; j++) {
    const p = pois(lh, i) * pois(la, j);
    if (i > j) pH += p; else if (i === j) pD += p; else pA += p;
    if (i + j > 2.5) pO += p;
    if (i > 0 && j > 0) pB += p;
  }
  const home = m.homeTeam.shortName || m.homeTeam.name, away = m.awayTeam.shortName || m.awayTeam.name;
  const cands: Cand[] = [
    { pick: `${home} vence`, p: pH, edge: pH - 0.58, label: `vitória do ${home}` },
    { pick: `${away} vence`, p: pA, edge: pA - 0.52, label: `vitória do ${away}` },
    { pick: "Mais de 2,5", p: pO, edge: pO - 0.62, label: "mais de 2,5 golos" },
    { pick: "Menos de 2,5", p: 1 - pO, edge: 1 - pO - 0.64, label: "menos de 2,5 golos" },
    { pick: "Ambas marcam: Sim", p: pB, edge: pB - 0.62, label: "as duas equipas marcarem" },
    { pick: `${home} não perde`, p: pH + pD, edge: pH + pD - 0.82, label: `o ${home} não perder` },
    { pick: `${away} não perde`, p: pA + pD, edge: pA + pD - 0.76, label: `o ${away} não perder` },
  ];
  const best = cands.filter((c) => c.edge > 0).sort((a, b) => b.edge - a.edge)[0];
  if (!best) return null;
  const why =
    `${home} (${pos(hT)}) em casa: marca ${fmt1(hH.gf / Math.max(hH.gp, 1))} e sofre ${fmt1(hH.ga / Math.max(hH.gp, 1))} golos por jogo. ` +
    `${away} (${pos(aT)}) fora: marca ${fmt1(aA.gf / Math.max(aA.gp, 1))} e sofre ${fmt1(aA.ga / Math.max(aA.gp, 1))}. ` +
    `O modelo estima ${fmt1(lh)} golos para o ${home} e ${fmt1(la)} para o ${away}, ` +
    `e dá ${pct(best.p)} de probabilidade a ${best.label}. Prognóstico estatístico, não garante ganhos.`;
  const conf = Math.max(1, Math.min(5, Math.round(2.5 + best.edge * 15)));
  return { home, away, pick: best.pick, why, conf, edge: best.edge };
};

Deno.serve(async () => {
  if (!KEY) return new Response("Falta o segredo FOOTBALL_DATA_KEY", { status: 500 });
  const now = Date.now();
  // Rascunhos de jogos que já começaram já não servem.
  await db.from("tips").delete().eq("published", false).lt("starts_at", new Date(now).toISOString());

  const day = (o: number) => new Date(now + o * 86400000).toISOString().slice(0, 10);
  // dateTo não inclui o próprio dia, por isso vai até depois de amanhã.
  const j = await api(`matches?dateFrom=${day(0)}&dateTo=${day(2)}`);
  const st: Record<string, number> = {};
  for (const m of j?.matches ?? []) st[m.status] = (st[m.status] ?? 0) + 1;
  notes.push(`football-data ${day(0)}..${day(2)}: ${JSON.stringify(st)}`);
  const matches = (j?.matches ?? []).filter((m: any) =>
    (m.status === "SCHEDULED" || m.status === "TIMED") && LEAGUES[m.competition?.code] &&
    new Date(m.utcDate).getTime() > now + 3600000);

  // Não repetir jogos que já têm prognóstico (publicado ou rascunho).
  const ids = matches.map((m: any) => `fd:${m.id}`);
  const { data: have } = ids.length
    ? await db.from("tips").select("source_id").in("source_id", ids)
    : { data: [] as { source_id: string }[] };
  const seen = new Set((have ?? []).map((x) => x.source_id));
  const todo = matches.filter((m: any) => !seen.has(`fd:${m.id}`));

  // O plano grátis permite 10 pedidos por minuto: 1 já foi gasto nos jogos.
  const codes = [...new Set(todo.map((m: any) => m.competition.code as string))].slice(0, 8);
  const tables = new Map<string, Table>();
  for (const c of codes) { const t = await standings(c); if (t) tables.set(c, t); }

  const picks = todo.map((m: any) => {
    const t = tables.get(m.competition.code); if (!t) return null;
    const a = analyse(m, t); return a ? { m, ...a } : null;
  }).filter(Boolean).sort((a: any, b: any) => b.edge - a.edge).slice(0, MAX_NEW) as any[];

  // O melhor de cada dia é a "Tip do dia".
  const topOfDay = new Set<string>();
  for (const p of picks) { const d = p.m.utcDate.slice(0, 10); if (![...topOfDay].some((x) => x.startsWith(d))) topOfDay.add(`${d}|${p.m.id}`); }

  const made: string[] = [];
  for (const p of picks) {
    const isTop = topOfDay.has(`${p.m.utcDate.slice(0, 10)}|${p.m.id}`);
    const { data: tip, error } = await db.from("tips").insert({
      sport: "futebol", league: LEAGUES[p.m.competition.code], home: p.home, away: p.away,
      starts_at: p.m.utcDate, type: isTop ? "dia" : "simples", conf: p.conf, published: false, source_id: `fd:${p.m.id}`,
    }).select("id").single();
    if (error) { notes.push(`${p.home}-${p.away}: ${error.message}`); continue; }
    const r = await db.from("tip_secrets").insert({ tip_id: tip.id, pick: p.pick, why: p.why });
    if (r.error) { await db.from("tips").delete().eq("id", tip.id); notes.push(`${p.home}-${p.away}: ${r.error.message}`); continue; }
    made.push(`${p.home}-${p.away}: ${p.pick}`);
  }
  return new Response(JSON.stringify({ matches: matches.length, new: todo.length, leagues: [...tables.keys()], made, notes }),
    { headers: { "Content-Type": "application/json" } });
});
