// TipsPro: marca sozinho os prognósticos como "ganhou" ou "perdeu" quando o jogo acaba.
// Corre de 30 em 30 minutos (pg_cron). Fontes: football-data.org (futebol, precisa do segredo FOOTBALL_DATA_KEY)
// e a API oficial da NHL (hóquei).
// O que não conseguir perceber (ligas sem cobertura, palpites invulgares) fica "pendente" para o admin marcar à mão.
import { createClient } from "npm:@supabase/supabase-js@2";

const secretKey = (() => {
  try { const k = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}"); if (k.default) return k.default as string; } catch (_) { /* usa a chave antiga */ }
  return Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
})();
const db = createClient(Deno.env.get("SUPABASE_URL")!, secretKey, { auth: { persistSession: false } });

// Desporto/liga do TipsPro -> fonte de resultados.
type Source = "football" | "nhl";
const sourceFor = (sport: string, league: string): Source | null => {
  if (sport === "futebol") return Deno.env.get("FOOTBALL_DATA_KEY") ? "football" : null;
  if (sport === "hoquei" && /\bnhl\b/.test(norm(league))) return "nhl";
  return null;
};

export const norm = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ø/g, "o").replace(/ß/g, "ss").toLowerCase()
    .replace(/[^a-z0-9+.,: -]/g, " ").replace(/\s+/g, " ").trim();
const STOP = new Set(["fc", "cf", "sc", "sv", "ac", "afc", "cd", "ud", "sd", "club", "de", "da", "do", "the", "fk", "sk", "bk", "if", "ss", "as", "us", "rc", "real", "city", "united", "04", "1899", "1904", "05", "09"]);
const tokens = (s: string) => norm(s).split(" ").filter((t) => t.length > 1 && !STOP.has(t));
// 0 = nada em comum, 1 = igual.
export const sim = (a: string, b: string) => {
  const na = norm(a), nb = norm(b);
  if (!na || !nb) return 0;
  if (na === nb) return 1;
  if (nb.includes(na) || na.includes(nb)) return 0.9;
  const ta = tokens(a), tb = tokens(b);
  if (!ta.length || !tb.length) return 0;
  const hit = ta.filter((t) => tb.some((u) => u === t || (t.length >= 4 && (u.startsWith(t) || t.startsWith(u))))).length;
  return hit / Math.min(ta.length, tb.length) * 0.85;
};

type Game = { home: string[]; away: string[]; hs: number; as: number; final: boolean };
type Side = "home" | "away";

// Palpite em texto -> ganhou (true), perdeu (false) ou não sei (null).
export const judge = (pick: string, g: Game): boolean | null => {
  const parts = pick.split("+").map((p) => p.trim()).filter(Boolean);
  // "+6,5" (handicap) não é uma combinada: volta a juntar.
  const legs: string[] = [];
  for (const p of parts) {
    if (/^\d/.test(p) && legs.length) legs[legs.length - 1] += " +" + p; else legs.push(p);
  }
  const res = legs.map((l) => leg(l, g));
  if (res.some((r) => r === false)) return false;
  if (res.some((r) => r === null)) return null;
  return true;
};

const sideOf = (name: string, g: Game): Side | null => {
  const h = Math.max(...g.home.map((n) => sim(name, n))), a = Math.max(...g.away.map((n) => sim(name, n)));
  if (Math.max(h, a) < 0.5 || Math.abs(h - a) < 0.15) return null;
  return h > a ? "home" : "away";
};

const leg = (raw: string, g: Game): boolean | null => {
  const s = norm(raw.replace(/\((incl|1x|x2|12)[^)]*\)/gi, ""));
  const total = g.hs + g.as;
  const num = (x: string) => parseFloat(x.replace(",", "."));
  let m: RegExpMatchArray | null;
  if (/^ambas marcam(: ?sim)?$/.test(s)) return g.hs > 0 && g.as > 0;
  if (/^ambas marcam: ?nao$/.test(s)) return !(g.hs > 0 && g.as > 0);
  if ((m = s.match(/^(mais|menos) de (\d+(?:[.,]\d+)?)/))) {
    const line = num(m[2]);
    if (Number.isInteger(line)) return null; // linha inteira pode dar reembolso: fica para o admin
    return m[1] === "mais" ? total > line : total < line;
  }
  if (/^empate$/.test(s)) return g.hs === g.as;
  const mine = (side: Side) => (side === "home" ? g.hs : g.as);
  const theirs = (side: Side) => (side === "home" ? g.as : g.hs);
  if ((m = s.match(/^(.+?) (vence|ganha)$/)) || (m = s.match(/^vitoria d[oae] (.+)$/))) {
    const side = sideOf(m[1], g); if (!side) return null;
    return mine(side) > theirs(side);
  }
  if ((m = s.match(/^(.+?) (nao perde|ou empate)$/))) {
    const side = sideOf(m[1], g); if (!side) return null;
    return mine(side) >= theirs(side);
  }
  if ((m = s.match(/^(.+?) ([+-]\d+(?:[.,]\d+)?)$/))) {
    const h = num(m[2]); if (Number.isInteger(h)) return null;
    const side = sideOf(m[1], g); if (!side) return null;
    return mine(side) + h > theirs(side);
  }
  return null;
};

const ymd = (d: Date) => d.toISOString().slice(0, 10);
const cache = new Map<string, Game[]>();
const notes: string[] = [];
const num0 = (x: unknown) => (x === null || x === undefined ? NaN : Number(x));

// Uma só chamada para os últimos dias (o plano grátis permite 10 chamadas por minuto).
const fetchFootball = async (): Promise<Game[]> => {
  const from = ymd(new Date(Date.now() - 5 * 86400000)), to = ymd(new Date(Date.now() + 86400000));
  const r = await fetch(`https://api.football-data.org/v4/matches?dateFrom=${from}&dateTo=${to}`, {
    headers: { "X-Auth-Token": Deno.env.get("FOOTBALL_DATA_KEY") ?? "" },
  });
  if (!r.ok) { notes.push(`football-data: HTTP ${r.status}`); return []; }
  const j = await r.json();
  notes.push(`football-data ${from}..${to}: ${j.resultSet?.count ?? 0} jogos (${(j.resultSet?.competitions ?? "")})`);
  return (j.matches ?? []).map((m: any) => {
    // Apostas de futebol contam os 90 minutos: se houve prolongamento, usa o resultado do tempo regulamentar.
    const sc = m.score?.regularTime ?? m.score?.fullTime ?? {};
    const names = (t: any) => [t?.name, t?.shortName, t?.tla].filter(Boolean);
    return { home: names(m.homeTeam), away: names(m.awayTeam), hs: num0(sc.home), as: num0(sc.away), final: m.status === "FINISHED" };
  });
};

const fetchNhl = async (day: string): Promise<Game[]> => {
  const r = await fetch(`https://api-web.nhle.com/v1/score/${day}`);
  if (!r.ok) { notes.push(`nhl ${day}: HTTP ${r.status}`); return []; }
  const j = await r.json();
  const names = (t: any) => [t?.name?.default, t?.placeName?.default && `${t.placeName.default} ${t?.name?.default ?? ""}`, t?.commonName?.default, t?.abbrev].filter(Boolean);
  return (j.games ?? []).map((g: any) => ({
    home: names(g.homeTeam), away: names(g.awayTeam), hs: num0(g.homeTeam?.score), as: num0(g.awayTeam?.score),
    final: g.gameState === "OFF" || g.gameState === "FINAL",
  }));
};

const games = async (src: Source, day: string): Promise<Game[]> => {
  const key = src === "football" ? "football" : src + day;
  if (cache.has(key)) return cache.get(key)!;
  let out: Game[] = [];
  try { out = src === "football" ? await fetchFootball() : await fetchNhl(day); }
  catch (e) { notes.push(`${src} ${day}: ${(e as Error).message}`); }
  cache.set(key, out);
  return out;
};

const findGame = async (src: Source, starts: Date, home: string, away: string): Promise<Game | null> => {
  const days = [-1, 0, 1].map((o) => ymd(new Date(starts.getTime() + o * 86400000)));
  let best: Game | null = null, bestScore = 0;
  for (const d of days) {
    for (const g of await games(src, d)) {
      const sh = Math.max(...g.home.map((n) => sim(home, n))), sa = Math.max(...g.away.map((n) => sim(away, n)));
      const score = Math.min(sh, sa);
      if (score > bestScore) { best = g; bestScore = score; }
    }
  }
  return bestScore >= 0.5 ? best : null;
};

Deno.serve(async () => {
  const now = Date.now();
  const { data: tips, error } = await db.from("tips").select("id,sport,league,home,away,starts_at,legs,tip_secrets(pick)")
    .eq("status", "pendente").or("source_id.is.null,source_id.not.like.hl:*").lt("starts_at", new Date(now - 2.5 * 3600000).toISOString())
    .gt("starts_at", new Date(now - 4 * 86400000).toISOString()).limit(100);
  if (error) return new Response(error.message, { status: 500 });
  const done: string[] = [], skipped: string[] = [];
  for (const t of tips ?? []) {
    // Combinada: ganha se todos os jogos ganharem, perde se um perder.
    if ((t as any).legs?.length) {
      const { data: ls } = await db.from("tips").select("status").in("id", (t as any).legs);
      const st = (ls ?? []).map((x) => x.status);
      const res = st.includes("perdeu") ? "perdeu" : st.length === (t as any).legs.length && st.every((x) => x === "ganhou") ? "ganhou" : null;
      if (!res) { skipped.push(`Combinada ${t.starts_at.slice(0, 10)}: à espera dos jogos`); continue; }
      await db.from("tips").update({ status: res }).eq("id", t.id).eq("status", "pendente");
      done.push(`Combinada ${t.starts_at.slice(0, 10)} ${res}`);
      continue;
    }
    const path = sourceFor(t.sport, t.league ?? "");
    const pick = (t as any).tip_secrets?.pick ?? (t as any).tip_secrets?.[0]?.pick;
    const name = `${t.home}-${t.away}`;
    if (!path || !pick) { skipped.push(`${name}: ${!path ? "liga sem cobertura" : "sem palpite"}`); continue; }
    const g = await findGame(path, new Date(t.starts_at), t.home, t.away);
    if (!g) { skipped.push(`${name}: jogo não encontrado`); continue; }
    if (!g.final || Number.isNaN(g.hs) || Number.isNaN(g.as)) { skipped.push(`${name}: ainda não acabou`); continue; }
    const won = judge(pick, g);
    const upd: Record<string, unknown> = { score: `${g.hs}-${g.as}` };
    if (won !== null) upd.status = won ? "ganhou" : "perdeu";
    await db.from("tips").update(upd).eq("id", t.id).eq("status", "pendente");
    done.push(`${t.home}-${t.away} ${g.hs}-${g.as} ${won === null ? "?" : won ? "ganhou" : "perdeu"}`);
  }
  return new Response(JSON.stringify({ checked: tips?.length ?? 0, done, skipped, sources: [...cache.entries()].map(([k, v]) => `${k}: ${v.length}`), notes }), { headers: { "Content-Type": "application/json" } });
});
