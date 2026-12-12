// TipsPro: guarda os jogos de ontem, hoje e dos próximos dois dias, com os resultados que forem chegando.
// O pg_cron chama esta função todos os minutos (ver supabase/direto.sql). Só pede dados à fonte quando há
// jogos a decorrer ou prestes a começar; fora disso basta de 20 em 20 minutos.
// Fonte: football-data.org. No plano grátis os resultados chegam com atraso; no plano "Livescores" chegam na hora.
import { createClient } from "npm:@supabase/supabase-js@2";

const LIGAS: Record<string, string> = {
  PPL: "Liga Portugal", CL: "Liga dos Campeões", PD: "LaLiga", PL: "Premier League", SA: "Serie A", BL1: "Bundesliga",
  FL1: "Ligue 1", DED: "Eredivisie", BSA: "Brasileirão", ELC: "Championship", WC: "Mundial", EC: "Europeu",
};
// Igual à lista da função "noticias".
const NOMES: Record<string, string> = {
  "Barça": "Barcelona", "Atleti": "Atlético de Madrid", "Athletic": "Athletic Bilbao", "Sevilla FC": "Sevilha", "Sevilla": "Sevilha", "Valencia": "Valência",
  "Man City": "Manchester City", "Man United": "Manchester United", "Nottingham": "Nottingham Forest", "Brighton Hove": "Brighton", "Wolverhampton": "Wolverhampton",
  "Bayern": "Bayern Munique", "Dortmund": "Borussia Dortmund", "Leverkusen": "Bayer Leverkusen", "M'gladbach": "Borussia Mönchengladbach", "Frankfurt": "Eintracht Frankfurt", "Bremen": "Werder Bremen", "1. FC Köln": "Colónia", "Köln": "Colónia", "Freiburg": "Friburgo", "Augsburg": "Augsburgo", "Stuttgart": "Estugarda", "Union Berlin": "Union Berlim", "HSV": "Hamburgo",
  "Milan": "AC Milan", "Inter": "Inter de Milão", "Napoli": "Nápoles", "Bologna": "Bolonha", "Torino": "Torino", "Genoa": "Génova",
  "PSG": "PSG", "Marseille": "Marselha", "Olympique Lyon": "Lyon", "Monaco": "Mónaco", "Lille": "Lille", "Stade Rennais": "Rennes", "Strasbourg": "Estrasburgo",
  "Porto": "FC Porto", "Braga": "SC Braga", "SC Braga": "SC Braga", "Sporting CP": "Sporting", "Sporting Braga": "SC Braga", "AVS": "AVS", "Como 1907": "Como", "Venezia FC": "Veneza", "Angers SCO": "Angers", "SC Paderborn": "Paderborn", "Estoril Praia": "Estoril", "Gil Vicente": "Gil Vicente", "Preston NE": "Preston", "Sheffield Utd": "Sheffield United", "Leeds United": "Leeds", "Rayo Vallecano": "Rayo Vallecano", "RC Lens": "Lens", "Real Betis": "Betis", "Racing": "Racing Santander",
  "Ajax": "Ajax", "PSV": "PSV",
};
const nome = (t: any) => { const s = String(t?.shortName || t?.name || "").trim(); return NOMES[s] ?? (s || "A definir"); };
const VIVO = new Set(["IN_PLAY", "PAUSED", "EXTRA_TIME", "PENALTY_SHOOTOUT", "SUSPENDED"]);

const secretKey = (() => {
  try { const k = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}"); if (k.default) return k.default as string; } catch (_) { /* usa a chave antiga */ }
  return Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
})();
const db = createClient(Deno.env.get("SUPABASE_URL")!, secretKey, { auth: { persistSession: false } });
const json = (o: unknown) => new Response(JSON.stringify(o), { headers: { "Content-Type": "application/json" } });

Deno.serve(async () => {
  const now = Date.now();
  const { data: a, error } = await db.from("direto").select("em,jogos").eq("id", 1).maybeSingle();
  if (error) return new Response(error.message, { status: 500 });
  const idade = a ? now - Date.parse(a.em) : Infinity;
  // Um jogo conta como "a decorrer" desde 2 minutos antes da hora até a fonte o dar como acabado (no máximo 4 horas).
  const ativo = ((a?.jogos ?? []) as any[]).some((j) => VIVO.has(j.s) || (/TIMED|SCHEDULED/.test(j.s) && now > Date.parse(j.d) - 120000 && now < Date.parse(j.d) + 4 * 3600000));
  if (idade < 50000 || (!ativo && idade < 20 * 60000)) return json({ saltou: true, ativo });

  const d = (n: number) => new Date(now + n * 86400000).toISOString().slice(0, 10);
  const r = await fetch(`https://api.football-data.org/v4/matches?dateFrom=${d(-1)}&dateTo=${d(3)}`, { headers: { "X-Auth-Token": Deno.env.get("FOOTBALL_DATA_KEY") ?? "" } });
  if (!r.ok) return json({ erro: `fonte: HTTP ${r.status}` }); // fica o que já havia
  const ms = ((await r.json()).matches ?? []) as any[];
  const jogos = ms.filter((m) => LIGAS[m.competition?.code]).map((m) => {
    const f = m.score?.fullTime ?? {}, p = m.score?.duration === "PENALTY_SHOOTOUT" ? m.score.penalties : null, i = m.score?.halfTime ?? {};
    const tem = Number.isInteger(f.home) && Number.isInteger(f.away);
    return {
      id: m.id, l: m.competition.code, n: LIGAS[m.competition.code], d: m.utcDate, s: m.status, c: nome(m.homeTeam), f: nome(m.awayTeam),
      g: tem ? [f.home - (p?.home ?? 0), f.away - (p?.away ?? 0)] : null, i: Number.isInteger(i.home) && Number.isInteger(i.away) ? [i.home, i.away] : null,
      p: p ? [p.home, p.away] : null, m: m.minute ?? null, u: m.lastUpdated ?? null,
    };
  });
  // Às vezes a fonte volta atrás por uns minutos e dá como "por começar" um jogo que já decorria: fica o que tínhamos.
  const antes = new Map(((a?.jogos ?? []) as any[]).map((j) => [j.id, j]));
  for (let k = 0; k < jogos.length; k++) {
    const j = jogos[k], p = antes.get(j.id);
    if (p && /TIMED|SCHEDULED/.test(j.s) && (VIVO.has(p.s) || p.s === "FINISHED") && j.d === p.d && now > Date.parse(j.d) && now < Date.parse(j.d) + 4 * 3600000) jogos[k] = p;
  }
  const { error: e } = await db.from("direto").upsert({ id: 1, em: new Date(now).toISOString(), jogos });
  return json({ jogos: jogos.length, aDecorrer: jogos.filter((j) => VIVO.has(j.s)).length, erro: e?.message });
});
