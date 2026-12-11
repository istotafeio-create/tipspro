// TipsPro: escolhe e PUBLICA sozinho os prognósticos de hoje e amanhã (futebol e NHL).
// Modelo estatístico simples: golos marcados e sofridos em casa / fora + distribuição de Poisson.
// Futebol: football-data.org (segredo FOOTBALL_DATA_KEY). Hóquei: API oficial da NHL (sem chave).
// Corre todos os dias às 8h de França (pg_cron).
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
const MAX_NEW = 8;       // prognósticos de futebol novos por dia, no máximo
const MAX_NHL = 3;       // prognósticos de hóquei novos por dia, no máximo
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
  return { home, away, pick: best.pick, why, conf, edge: best.edge, p: best.p };
};

type Pick = { home: string; away: string; pick: string; why: string; conf: number; edge: number; p: number;
  id?: string;
  sport: string; league: string; start: string; source: string; top?: boolean };

// ---------- Hóquei (NHL) ----------
const nhlJson = async (path: string) => {
  const r = await fetch(`https://api-web.nhle.com/v1/${path}`, { redirect: "follow" });
  if (!r.ok) throw new Error(`${path}: HTTP ${r.status}`);
  return await r.json();
};
const nhlPicks = async (now: number): Promise<Pick[]> => {
  const st = await nhlJson("standings/now");
  const teams = new Map<string, any>((st.standings ?? []).map((t: any) => [t.teamAbbrev?.default, t]));
  let hg = 0, hn = 0, ag = 0, an = 0;
  for (const t of teams.values()) { hg += t.homeGoalsFor; hn += t.homeGamesPlayed; ag += t.roadGoalsFor; an += t.roadGamesPlayed; }
  const H = hn ? hg / hn : 3.2, A = an ? ag / an : 2.9, K = 5;
  const sch = await nhlJson(`schedule/${new Date(now).toISOString().slice(0, 10)}`);
  const games = (sch.gameWeek ?? []).flatMap((d: any) => d.games ?? []).filter((g: any) => {
    const t = new Date(g.startTimeUTC).getTime();
    return g.gameType === 2 && g.gameState === "FUT" && t > now + 3600000 && t < now + 48 * 3600000;
  });
  const ids = games.map((g: any) => `nhl:${g.id}`);
  const { data: have } = ids.length ? await db.from("tips").select("source_id").in("source_id", ids) : { data: [] as any[] };
  const seen = new Set((have ?? []).map((x: any) => x.source_id));
  const out: Pick[] = [];
  for (const g of games) {
    if (seen.has(`nhl:${g.id}`)) continue;
    const h = teams.get(g.homeTeam?.abbrev), a = teams.get(g.awayTeam?.abbrev);
    if (!h || !a || h.homeGamesPlayed < 4 || a.roadGamesPlayed < 4) continue;
    const attH = (h.homeGoalsFor + K * H) / (h.homeGamesPlayed + K) / H, defH = (h.homeGoalsAgainst + K * A) / (h.homeGamesPlayed + K) / A;
    const attA = (a.roadGoalsFor + K * A) / (a.roadGamesPlayed + K) / A, defA = (a.roadGoalsAgainst + K * H) / (a.roadGamesPlayed + K) / H;
    const lh = H * attH * defA, la = A * attA * defH;
    let pH = 0, pD = 0, pA = 0, pO = 0;
    for (let i = 0; i <= 12; i++) for (let j = 0; j <= 12; j++) {
      const p = pois(lh, i) * pois(la, j);
      if (i > j) pH += p; else if (i === j) pD += p; else pA += p;
      if (i + j > 5.5) pO += p;
    }
    // Empate no fim do tempo regulamentar vai a prolongamento: a casa ganha um pouco mais de metade.
    const wH = pH + pD * 0.52, wA = pA + pD * 0.48;
    const home = `${g.homeTeam.placeName?.default ?? ""} ${g.homeTeam.commonName?.default ?? ""}`.trim();
    const away = `${g.awayTeam.placeName?.default ?? ""} ${g.awayTeam.commonName?.default ?? ""}`.trim();
    const cands = [
      { pick: `${home} vence (incl. prolongamento)`, p: wH, edge: wH - 0.60, label: `vitória dos ${home}` },
      { pick: `${away} vence (incl. prolongamento)`, p: wA, edge: wA - 0.56, label: `vitória dos ${away}` },
      { pick: "Mais de 5,5", p: pO, edge: pO - 0.60, label: "mais de 5,5 golos" },
      { pick: "Menos de 5,5", p: 1 - pO, edge: 1 - pO - 0.62, label: "menos de 5,5 golos" },
    ];
    const best = cands.filter((c) => c.edge > 0).sort((x, y) => y.edge - x.edge)[0];
    if (!best) continue;
    const why = `${home} (${h.leagueSequence}.º da NHL) em casa: marca ${fmt1(h.homeGoalsFor / h.homeGamesPlayed)} e sofre ${fmt1(h.homeGoalsAgainst / h.homeGamesPlayed)} golos por jogo. ` +
      `${away} (${a.leagueSequence}.º) fora: marca ${fmt1(a.roadGoalsFor / a.roadGamesPlayed)} e sofre ${fmt1(a.roadGoalsAgainst / a.roadGamesPlayed)}. ` +
      `O modelo estima ${fmt1(lh)} golos para ${home} e ${fmt1(la)} para ${away}, e dá ${pct(best.p)} de probabilidade a ${best.label}. Prognóstico estatístico, não garante ganhos.`;
    out.push({ home, away, pick: best.pick, why, conf: Math.max(1, Math.min(5, Math.round(2.5 + best.edge * 15))), edge: best.edge, p: best.p,
      sport: "hoquei", league: "NHL", start: g.startTimeUTC, source: `nhl:${g.id}` });
  }
  return out.sort((x, y) => y.edge - x.edge).slice(0, MAX_NHL);
};

Deno.serve(async (req) => {
  const opts = await req.json().catch(() => ({}));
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

  const foot = todo.map((m: any) => {
    const t = tables.get(m.competition.code); if (!t) return null;
    const a = analyse(m, t);
    return a ? { ...a, sport: "futebol", league: LEAGUES[m.competition.code], start: m.utcDate, source: `fd:${m.id}` } : null;
  }).filter(Boolean).sort((a: any, b: any) => b.edge - a.edge).slice(0, MAX_NEW) as Pick[];

  let hockey: Pick[] = [];
  try { hockey = await nhlPicks(now); } catch (e) { notes.push(`nhl: ${(e as Error).message}`); }

  const picks = opts.combosOnly ? [] : [...foot, ...hockey];
  // O melhor de cada dia é a "Tip do dia" (só uma por dia).
  const days = [...new Set(picks.map((p) => p.start.slice(0, 10)))];
  const hasTop = new Set<string>();
  for (const d of days) {
    const { count } = await db.from("tips").select("id", { count: "exact", head: true }).eq("type", "dia")
      .gte("starts_at", `${d}T00:00:00Z`).lt("starts_at", `${d}T23:59:59Z`);
    if (count) hasTop.add(d);
  }
  for (const p of [...picks].sort((a, b) => b.edge - a.edge)) {
    const d = p.start.slice(0, 10);
    if (!hasTop.has(d)) { hasTop.add(d); p.top = true; }
  }

  const made: string[] = [];
  for (const p of picks) {
    const { data: tip, error } = await db.from("tips").insert({
      sport: p.sport, league: p.league, home: p.home, away: p.away, starts_at: p.start,
      type: p.top ? "dia" : "simples", conf: p.conf, published: true, source_id: p.source,
    }).select("id").single();
    if (error) { notes.push(`${p.home}-${p.away}: ${error.message}`); continue; }
    const r = await db.from("tip_secrets").insert({ tip_id: tip.id, pick: p.pick, why: p.why });
    if (r.error) { await db.from("tips").delete().eq("id", tip.id); notes.push(`${p.home}-${p.away}: ${r.error.message}`); continue; }
    p.id = tip.id;
    made.push(`${p.home}-${p.away}: ${p.pick}${p.top ? " (Tip do dia)" : ""}`);
  }

  // Combinada do dia: os 3 prognósticos mais prováveis de cada dia (hoje e amanhã), num só bilhete.
  for (const d of [day(0), day(1)]) {
    const src = `combo:${d}`;
    const { count } = await db.from("tips").select("id", { count: "exact", head: true }).eq("source_id", src);
    if (count) continue;
    const { data: cand } = await db.from("tips").select("id,sport,home,away,starts_at,source_id,tip_secrets(pick,why)")
      .eq("published", true).eq("status", "pendente").is("legs", null).not("source_id", "is", null)
      .gte("starts_at", `${d}T00:00:00Z`).lte("starts_at", `${d}T23:59:59Z`).gt("starts_at", new Date(now + 3600000).toISOString());
    const legs = (cand ?? []).map((t: any) => {
      const sec = Array.isArray(t.tip_secrets) ? t.tip_secrets[0] : t.tip_secrets;
      const m = sec?.why?.match(/dá (\d+)% de probabilidade/);
      return { ...t, pick: sec?.pick, p: m ? Number(m[1]) / 100 : 0 };
    }).filter((l: any) => l.pick && l.p >= 0.6 && !/^combo:/.test(l.source_id)).sort((x: any, y: any) => y.p - x.p).slice(0, 3);
    if (legs.length < 3) continue;
    const prob = legs.reduce((x: number, l: any) => x * l.p, 1);
    const sports = [...new Set(legs.map((l: any) => l.sport))];
    const { data: tip, error } = await db.from("tips").insert({
      sport: sports.length === 1 ? sports[0] : "futebol", league: "Combinada do dia", home: "Combinada", away: `${legs.length} jogos`,
      starts_at: legs.map((l: any) => l.starts_at).sort()[0], type: "combinada", conf: Math.max(1, Math.min(5, Math.round(prob * 10))),
      published: true, source_id: src, legs: legs.map((l: any) => l.id),
    }).select("id").single();
    if (error) { notes.push(`combinada ${d}: ${error.message}`); continue; }
    const pick = legs.map((l: any) => `${l.home} x ${l.away}: ${l.pick}`).join(" + ");
    const why = legs.map((l: any) => `${l.home} x ${l.away}: ${pct(l.p)}`).join("; ") +
      `. Juntos, o modelo dá ${pct(prob)} de probabilidade de acertar os ${legs.length}. Odd combinada mais alta, risco maior. Prognóstico estatístico, não garante ganhos.`;
    const r = await db.from("tip_secrets").insert({ tip_id: tip.id, pick, why });
    if (r.error) { await db.from("tips").delete().eq("id", tip.id); notes.push(`combinada ${d}: ${r.error.message}`); continue; }
    made.push(`Combinada ${d}: ${pick}`);
  }
  return new Response(JSON.stringify({ matches: matches.length, new: todo.length, leagues: [...tables.keys()], made, notes }),
    { headers: { "Content-Type": "application/json" } });
});
