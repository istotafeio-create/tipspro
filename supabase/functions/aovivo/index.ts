// TipsPro: jogos inteiros em direto, passados de graça pelos canais oficiais das ligas no YouTube.
// Lê a lista pública (RSS) de diretos de cada canal e junta cada um ao jogo da nossa base de dados, que dá a hora e as equipas.
// O TipsPro não copia nem retransmite: o site mostra o leitor oficial do YouTube. Só entram canais oficiais ou com direitos que o permitem (confirmado a 13/12/2026).
// Corre de 10 em 10 minutos (pg_cron, ver supabase/aovivo.sql).
import { createClient } from "npm:@supabase/supabase-js@2";

// >>> lógica pura (testada fora do Supabase)
type Jogo = { id: number | string; d: string; s: string; pais: string; liga: string; c: string; f: string };
const par = (m: RegExpMatchArray | null) => m && { c: m[1].trim(), f: m[2].trim(), dia: m[5] ? `${m[5]}-${m[4]}-${m[3]}` : "" };
// O título tem de ser o de um direto marcado ou a decorrer (os jogos acabados mudam de título ou já têm visualizações).
// Os canais "grande" têm os direitos das grandes ligas só no seu país (Portugal, França, Brasil): o /api/aovivo só os mostra lá.
// Os títulos são livres ("Al-Nassr vs Al-Shabab : 988 BUTS", "AO VIVO: NICE X LENS | LIGUE 1"): procura a parte com duas equipas.
export const duas = (t: string) => {
  if (/COMPLETO|REPRISE|REACT|AQUEC|FEED|ANTEVIS|CONFER|MELHORES|RESUMO|SEM IMAGENS|P[ÓO]S-JOGO|PR[ÉE]-JOGO|SORTEIO|MODO/i.test(t)) return null;
  for (const p of t.split(/\s*\|\s*|\s*:\s+|\s+:\s*/)) { const m = p.replace(/\((?!ESP)[^)]*\)/gi, "").replace(/[^\p{L}\p{N} .'’&()-]+/gu, " ").trim().match(/^(.{2,40}?)\s+(?:x|vs?\.?)\s+(.{2,40})$/i); if (m) return { c: m[1].trim(), f: m[2].trim(), dia: "" }; }
  return null;
};
export const CANAIS: { id: string; nome: string; liga: string; grande?: boolean; ok: (j: Jogo) => boolean; le: (t: string) => { c: string; f: string; dia: string } | null }[] = [
  { id: "UCSJxne19pJyW7l7HjHM-LRg", nome: "Zack Nani", liga: "", grande: true, ok: (j) => j.pais === "Arábia Saudita" && j.liga === "Pro League", le: duas },
  { id: "UCrYhacSar0c5Oq_Qdl3SH-g", nome: "LiveModeTV", liga: "", grande: true, ok: (j) => String(j.id).startsWith("fd") || /Intercontinental Cup/.test(j.liga), le: duas },
  { id: "UCZiYbVptd3PVPf4f6eR6UaQ", nome: "CazéTV", liga: "", grande: true, ok: (j) => String(j.id).startsWith("fd") || /Intercontinental Cup/.test(j.liga), le: duas },
  { id: "UCnQpt1UxLq00NFULxTDHMww", nome: "Barclays Women's Super League", liga: "Women's Super League", ok: (j) => j.pais === "Inglaterra" && /^FA WSL$/.test(j.liga), le: (t) => par(t.match(/LIVE: (.+?) v (.+?) \|/)) },
  { id: "UCFEXRjB0HzoScUjQEwTh8Ng", nome: "Barclays Women's Super League 2", liga: "Women's Super League 2", ok: (j) => j.pais === "Inglaterra" && /WSL ?2|Women.*Championship|Super League 2/i.test(j.liga), le: (t) => par(t.match(/LIVE: (.+?) v (.+?) \|/)) },
  { id: "UCJk-aQ7NZtqYtpcqKDt_vZg", nome: "Indian Super League", liga: "Indian Super League", ok: (j) => j.pais === "Índia" && /Super League/i.test(j.liga), le: (t) => par(t.match(/LIVE ?\(English\): (.+?) vs (.+?) \|/i)) },
  { id: "UChQOxD3_an012-oameGH8Iw", nome: "Armenian Premier League", liga: "Premier League (Arménia)", ok: (j) => j.pais === "Arménia" && /^Premier League$/.test(j.liga), le: (t) => par(t.match(/Matchday \d+\. (.+?) - (.+?) \((\d\d)\.(\d\d)\.(20\d\d)\)$/)) },
  { id: "UC3fevHX27306QOtD8FcLhYg", nome: "AzPFL", liga: "Premier League (Azerbaijão)", ok: (j) => /^Azerbaijan Premier League$/.test(j.liga), le: (t) => par(t.match(/tur “(.+?)” [–-] “(.+?)”\s*$/)) },
];
const ALIAS: Record<string, string> = {
  estugarda: "stuttgart", colonia: "koln", hamburgo: "hamburger", gladbach: "monchengladbach", mgladbach: "monchengladbach", munchen: "munich", munique: "munich", friburgo: "freiburg", mogucia: "mainz",
  veneza: "venezia", napoles: "napoli", bolonha: "bologna", genova: "genoa", florenca: "fiorentina", milao: "", hellas: "", verona: "verona", sevilha: "sevilla", racing: "santander", bilbao: "", hearts: "midlothian",
  viseu: "academico", acad: "academico", academico: "academico", vitoria: "guimaraes", utd: "united", st: "saint", ajaccio: "ajaccio", chivas: "guadalajara", crusaders: "crusaders", man: "manchester", brestois: "brest", rennais: "rennes", lyonnais: "lyon", spurs: "tottenham", monaco: "monaco", marseille: "marselha",
};
// Palavras que aparecem em muitas equipas: sozinhas não provam nada.
const FRACAS = new Set(["real", "club", "sporting", "united", "athletic", "atletico", "deportivo", "deportiva", "city", "jong", "racing", "saint", "union", "borussia", "royal", "inter", "calcio", "futebol", "football", "hertha", "academica", "young"]);
const pal = (s: string) => s.replace(/&#39;|['’.]/g, "").replace(/&amp;/g, " ").replace(/ı/g, "i").replace(/[əƏ]/g, "a").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9 ]+/g, " ").split(/\s+/)
  .filter((w) => w && !/^(fc|cf|sc|ac|afc|as|ss|us|ud|cd|rcd|rc|sv|sk|fk|rb|bb|tsg|vfb|vfl|fsv|kv|krc|kas|rsc|raal|ca|r|de|da|do|del|di|the|vs|sportif|of|women|\d+)$/.test(w)).map((w) => ALIAS[w] ?? w).filter(Boolean);
const bi = (s: string) => { const r: string[] = []; for (let i = 0; i < s.length - 1; i++) r.push(s.slice(i, i + 2)); return r; };
const dice = (a: string, b: string) => { const p = bi(a), q = bi(b), l = [...q]; let n = 0; for (const g of p) { const i = l.indexOf(g); if (i >= 0) { n++; l.splice(i, 1); } } return (2 * n) / (p.length + q.length || 1); };
export const parecidas = (x: string, y: string) => {
  const a = pal(x), b = pal(y); if (!a.length || !b.length) return 0;
  if (a.join(" ") === b.join(" ")) return 1;
  const forte = a.some((w) => w.length > 3 && !FRACAS.has(w) && b.some((v) => v === w || (w.length > 5 && v.length > 5 && dice(w, v) > 0.8)));
  return Math.max(forte ? 0.9 : 0, dice(a.join(" "), b.join(" ")) * 0.85);
};
// O jogo deste direto: mesma prova, por acabar, hoje ou nos próximos dias. Se só uma equipa bater certo, tem de ser mesmo igual e não haver outro candidato.
export const jogoDe = (v: { c: string; f: string; dia: string }, js: Jogo[], agora: number, grande = false): Jogo | null => {
  const r = js.filter((j) => !/FINISHED|CANCELLED|AWARDED/.test(j.s) && Date.parse(j.d) > agora - 2.5 * 3600000 && Date.parse(j.d) < agora + 4 * 86400000 && (!v.dia || j.d.slice(0, 10) === v.dia))
    .map((j) => { const a = parecidas(v.c, j.c), b = parecidas(v.f, j.f); return { j, a, b }; })
    .filter((x) => Math.min(x.a, x.b) >= 0.5 || !grande && Math.max(x.a, x.b) >= 0.9).sort((x, y) => y.a + y.b - x.a - x.b);
  return r.length && (r.length === 1 || r[0].a + r[0].b - r[1].a - r[1].b > 0.3) ? r[0].j : null;
};
const ent = (s: string) => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
export const entradas = (x: string) => [...x.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map(([, e]) => ({ p: Date.parse(e.match(/<published>([^<]*)/)?.[1] ?? ""), v: e.match(/<yt:videoId>([\w-]{11})</)?.[1] ?? "", t: ent(e.match(/<title>([^<]*)</)?.[1] ?? "").trim(), n: Number(e.match(/views="(\d+)"/)?.[1] ?? 0) })).filter((e) => e.v);
// <<< fim da lógica pura

const secretKey = (() => {
  try { const k = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}"); if (k.default) return k.default as string; } catch (_) { /* usa a chave antiga */ }
  return Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
})();
const db = createClient(Deno.env.get("SUPABASE_URL")!, secretKey, { auth: { persistSession: false } });
const espera = (ms: number) => new Promise((r) => setTimeout(r, ms));

Deno.serve(async () => {
  const now = Date.now(), notes: string[] = [], novos: string[] = [], sem: string[] = [];
  const { data, error } = await db.from("mundo_jogos").select("id,d,s,pais,liga,c,f").gte("d", new Date(now - 6 * 3600000).toISOString()).lte("d", new Date(now + 4 * 86400000).toISOString())
    .or("liga.ilike.%WSL%,liga.ilike.%Women%,pais.eq.Índia,and(pais.eq.Arábia Saudita,liga.eq.Pro League),liga.ilike.%Intercontinental Cup%,pais.eq.Arménia,liga.eq.Azerbaijan Premier League").order("d").limit(1000);
  if (error) return new Response(error.message, { status: 500 });
  // As grandes ligas vêm da tabela "direto"; a liga saudita e a Taça Intercontinental do resto do mundo.
  const { data: dd } = await db.from("direto").select("jogos").eq("id", 1).maybeSingle();
  const js = [...(data ?? []), ...((dd?.jogos ?? []) as any[]).map((j) => ({ id: "fd" + j.id, d: j.d, s: j.s, pais: "", liga: j.n, c: j.c, f: j.f }))] as Jogo[];
  const { data: ja, error: e2 } = await db.from("aovivo").select("v,jogo,d,canal");
  if (e2) return new Response(e2.message, { status: 500 });
  const tem = new Map((ja ?? []).map((x: any) => [x.v, x])), comJogo = new Set((ja ?? []).map((x: any) => x.canal + x.jogo));
  const apaga = async (v: string, porque: string) => { await db.from("aovivo").delete().eq("v", v); tem.delete(v); notes.push(`${v}: ${porque}`); };
  for (const c of CANAIS) {
    let x = ""; // o YouTube às vezes falha à primeira
    for (let i = 0; i < 3 && !x; i++) { if (i) await espera(800); try { const r = await fetch(`https://www.youtube.com/feeds/videos.xml?playlist_id=UULV${c.id.slice(2)}`, { signal: AbortSignal.timeout(8000) }); if (r.ok) x = await r.text(); else { await r.body?.cancel(); if (i === 2) notes.push(`${c.nome}: HTTP ${r.status}`); } } catch (e) { if (i === 2) notes.push(`${c.nome}: ${(e as Error).message}`); } }
    const dele = js.filter(c.ok);
    for (const n of entradas(x)) {
      const l = c.le(n.t);
      if (tem.has(n.v)) { if (!l) await apaga(n.v, "o direto acabou"); continue; }
      if (!l || (c.grande ? !(n.p > now - 3 * 86400000) : n.n > 0)) continue;
      const j = jogoDe(l, dele, now, c.grande); if (!j) { sem.push(`${c.nome}: ${n.t}`); continue; }
      if (comJogo.has(c.nome + j.id)) continue;
      // Confirma que o direto existe e pode ser mostrado noutros sites.
      const r = await fetch(`https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v=${n.v}`).catch(() => null); await r?.body?.cancel(); if (!r?.ok) { notes.push(`${n.v}: oembed ${r?.status}`); continue; }
      const u = await db.from("aovivo").upsert({ v: n.v, jogo: String(j.id), canal: c.nome, liga: c.liga || (j.pais === "Arábia Saudita" ? "Saudi Pro League" : j.liga), c: j.c, f: j.f, d: j.d });
      if (u.error) notes.push(u.error.message); else { comJogo.add(c.nome + j.id); novos.push(`${c.nome}: ${j.c} - ${j.f} ${j.d}`); }
    }
  }
  // Acerta a hora dos jogos adiados e tira os que já acabaram.
  for (const [v, t] of tem as Map<string, any>) {
    const j = js.find((y) => String(y.id) === t.jogo);
    if (j && /FINISHED|POSTPONED|CANCELLED|AWARDED/.test(j.s)) await apaga(v, j.s);
    else if (Date.parse(j?.d ?? t.d) < now - 2.5 * 3600000) await apaga(v, "passou a hora");
    else if (j && Date.parse(j.d) !== Date.parse(t.d)) await db.from("aovivo").update({ d: j.d }).eq("v", v);
  }
  return new Response(JSON.stringify({ jogos: js.length, novos, semJogo: sem, notes }), { headers: { "Content-Type": "application/json" } });
});
