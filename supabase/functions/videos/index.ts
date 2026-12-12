// TipsPro: junta a cada jogo acabado o resumo em vídeo do canal oficial (liga ou televisão com os direitos).
// Lê a lista pública de vídeos (RSS) de cada canal no YouTube. Não copia vídeos: o site mostra-os no leitor do YouTube.
// Só entram canais que deixam mostrar os vídeos noutros sites em Portugal e França (confirmado a 12/12/2026).
// Corre de 10 em 10 minutos (pg_cron, ver supabase/videos.sql).
import { createClient } from "npm:@supabase/supabase-js@2";

// >>> lógica pura (testada fora do Supabase)
type Jogo = { id: string; d: string; l: string; pais: string; liga: string; c: string; f: string; g: [number, number] | null };
type Lido = { c: string; f: string; g?: [number, number]; ok: (j: Jogo) => boolean };
const em = (l: string) => (j: Jogo) => j.l === l;
const la = (pais: string, liga: RegExp) => (j: Jogo) => j.pais === pais && liga.test(j.liga);
const com = (m: RegExpMatchArray | null, ok: (j: Jogo) => boolean): Lido | null =>
  !m ? null : m.length >= 5 ? { c: m[1], g: [Number(m[2]), Number(m[3])], f: m[4], ok } : { c: m[1], f: m[2], ok };
export const CANAIS: { id: string; nome: string; le: (t: string) => Lido | null }[] = [
  { id: "UCINrlkmrXi4a-kOl6unb51A", nome: "sport tv", le: (t) => {
    const m = t.match(/^Resumo: (.+?) (\d+)-(\d+) (.+?) - (.+?)\s*\|/); if (!m) return null;
    return com(m, /Liga Portugal Betclic/i.test(m[5]) ? em("PPL") : /Meu Super|Liga Portugal 2/i.test(m[5]) ? la("Portugal", /^Liga Portugal 2$/) : (j) => /^UEFA/.test(j.liga) || j.pais === "Portugal" || j.l === "CL");
  } },
  { id: "UCTv-XvfzLX3i4IGWAm4sbmA", nome: "LALIGA", le: (t) =>
    com(t.match(/^(.+?) (\d+) ?- ?(\d+) (.+?) \| RESUMEN LALIGA EA SPORTS/i), em("PD")) ?? com(t.match(/^(.+?) (\d+) ?- ?(\d+) (.+?) \| RESUMEN LALIGA HYPERMOTION/i), la("Espanha", /^Segunda División$/)) },
  // A versão em italiano ("SERIE A ENILIVE") só abre em Itália.
  { id: "UCBJeMCIeLQos7wacox4hmLQ", nome: "Serie A", le: (t) => com(t.match(/\| ([^|]+?) ?- ?([^|]+?) \| HIGHLIGHTS \| Serie A \d/), em("SA")) },
  { id: "UC6UL29enLNe4mqwTfAyeNuw", nome: "Bundesliga", le: (t) =>
    com(t.match(/\| ([^|]+?) [-–] ([^|]+?) \| Highlights \| (?:MD|Matchday) \d+\s*[–-]\s*Bundesliga(?! 2\b(?!\d|0))/i), em("BL1")) ?? com(t.match(/\| ([^|]+?) [-–] ([^|]+?) \| Highlights \| (?:MD|Matchday) \d+\s*[–-]\s*Bundesliga 2\b/i), la("Alemanha", /^2\. Bundesliga$/)) },
  { id: "UCXnPiEv1DoUCDAqDUXT9shQ", nome: "ESPN NL", le: (t) => com(t.match(/Samenvatting ([^|]+?) - ([^|]+?)$/), (j) => j.l === "DED" || /^Eerste Divisie$/.test(j.liga)) },
  { id: "UCZYeLruZnUvYvO6QRTiy88Q", nome: "Pro League", le: (t) => com(t.match(/^Résumé \| ([^|]+?)\s+-\s+([^|]+?)\s+-\s+20\d\d/), la("Bélgica", /Pro League$/)) },
  { id: "UCPe9vNjHF1kEExT5kHwc7aw", nome: "beIN SPORTS Türkiye", le: (t) => {
    const m = t.match(/^([^|]+?) - ([^|]+?)(?: - Highlights\/Özet| \| \d+\. Hafta MAÇ ÖZET[İI]) \| Trendyol (Süper Lig|1\. Lig)/i); return m && com([m[0], m[1], m[2]] as any, la("Turquia", /^S/i.test(m[3]) ? /^Süper Lig$/ : /^1\. Lig$/));
  } },
  { id: "UCzRogd_oK3bzKvAW-4aLuPQ", nome: "A-Leagues", le: (t) => com(t.match(/^([^|]+?) v ([^|]+?) \| [^|]*HIGHLIGHTS \| [^|]*A-League Men/i), la("Austrália", /^A-League$/)) },
  { id: "UCakRszbIjjGYtFrDPeg5Ieg", nome: "SPFL", le: (t) => com(t.match(/^([^|]+?) (\d+)-(\d+) ([^|]+?) \| HIGHLIGHTS \|/), (j) => j.pais === "Escócia") },
  { id: "UCq8BPLXtFeiSFOvmJrknWGg", nome: "LIGA BBVA MX", le: (t) => com(t.match(/^([^|]+?) (\d+) ?- ?(\d+) ([^|]+?) \|/), la("México", /^Liga MX$/)) },
];
const ALIAS: Record<string, string> = {
  estugarda: "stuttgart", colonia: "koln", hamburgo: "hamburger", gladbach: "monchengladbach", mgladbach: "monchengladbach", munchen: "munich", munique: "munich", friburgo: "freiburg", mogucia: "mainz",
  veneza: "venezia", napoles: "napoli", bolonha: "bologna", genova: "genoa", florenca: "fiorentina", milao: "", hellas: "", verona: "verona", sevilha: "sevilla", racing: "santander", bilbao: "", hearts: "midlothian",
  viseu: "academico", acad: "academico", academico: "academico", vitoria: "guimaraes", utd: "united", st: "saint", ajaccio: "ajaccio", chivas: "guadalajara", crusaders: "crusaders",
};
// Palavras que aparecem em muitas equipas: sozinhas não provam nada.
const FRACAS = new Set(["real", "club", "sporting", "united", "athletic", "atletico", "deportivo", "deportiva", "city", "jong", "racing", "saint", "union", "borussia", "royal", "inter", "calcio", "futebol", "football", "hertha", "academica", "young"]);
const pal = (s: string) => s.replace(/&#39;|['’.]/g, "").replace(/&amp;/g, " ").replace(/ı/g, "i").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9 ]+/g, " ").split(/\s+/)
  .filter((w) => w && !/^(fc|cf|sc|ac|afc|as|ss|us|ud|cd|rcd|rc|sv|sk|fk|rb|bb|tsg|vfb|vfl|fsv|kv|krc|kas|rsc|raal|ca|r|de|da|do|del|di|the|vs|sportif|of|\d+)$/.test(w)).map((w) => ALIAS[w] ?? w).filter(Boolean);
const bi = (s: string) => { const r: string[] = []; for (let i = 0; i < s.length - 1; i++) r.push(s.slice(i, i + 2)); return r; };
const dice = (a: string, b: string) => { const p = bi(a), q = bi(b), l = [...q]; let n = 0; for (const g of p) { const i = l.indexOf(g); if (i >= 0) { n++; l.splice(i, 1); } } return (2 * n) / (p.length + q.length || 1); };
export const parecidas = (x: string, y: string) => {
  const a = pal(x), b = pal(y); if (!a.length || !b.length) return 0;
  if (a.join(" ") === b.join(" ")) return 1;
  const forte = a.some((w) => w.length > 3 && !FRACAS.has(w) && b.some((v) => v === w || (w.length > 5 && v.length > 5 && dice(w, v) > 0.8)));
  return Math.max(forte ? 0.9 : 0, dice(a.join(" "), b.join(" ")) * 0.85);
};
// O jogo do vídeo: mesma prova, acabado há menos de 3 dias, as duas equipas parecidas e o resultado igual quando vem no título.
export const jogoDe = (v: Lido, pub: string, js: Jogo[]): Jogo | null => {
  const t = Date.parse(pub);
  const r = js.filter((j) => j.g && v.ok(j) && !/femen|femin|women|frauen|\bu\d\d\b|youth|reserv/i.test(`${j.liga} ${j.c} ${j.f}`) && t - Date.parse(j.d) > 80 * 60000 && t - Date.parse(j.d) < 72 * 3600000)
    .filter((j) => !v.g || (j.g![0] === v.g[0] && j.g![1] === v.g[1]))
    .map((j) => { const a = parecidas(v.c, j.c), b = parecidas(v.f, j.f); return { j, s: a + b, ok: Math.min(a, b) >= 0.5 || (Math.max(a, b) >= 0.9 && Math.min(a, b) >= (v.g ? 0.1 : 0.25)) }; })
    .filter((x) => x.ok).sort((x, y) => y.s - x.s);
  return r.length && (r.length === 1 || r[0].s - r[1].s > 0.15) ? r[0].j : null;
};
const ent = (s: string) => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
export const entradas = (x: string) => [...x.matchAll(/<entry>[\s\S]*?<yt:videoId>([\w-]{11})<[\s\S]*?<title>([^<]*)<[\s\S]*?<published>([^<]*)</g)].map((m) => ({ v: m[1], t: ent(m[2]).trim(), p: m[3] }));
// <<< fim da lógica pura

const secretKey = (() => {
  try { const k = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}"); if (k.default) return k.default as string; } catch (_) { /* usa a chave antiga */ }
  return Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
})();
const db = createClient(Deno.env.get("SUPABASE_URL")!, secretKey, { auth: { persistSession: false } });
const espera = (ms: number) => new Promise((r) => setTimeout(r, ms));

Deno.serve(async () => {
  const now = Date.now(), notes: string[] = [], novos: any[] = [], sem: string[] = [];
  const { data: dir, error } = await db.from("direto").select("jogos").eq("id", 1).maybeSingle();
  if (error) return new Response(error.message, { status: 500 });
  const js: Jogo[] = ((dir?.jogos ?? []) as any[]).filter((j) => j.s === "FINISHED").map((j) => ({ id: String(j.id), d: j.d, l: j.l, pais: "", liga: j.n, c: j.c, f: j.f, g: j.g }));
  for (let o = 0; o < 6000; o += 1000) {
    const { data, error: e } = await db.from("mundo_jogos").select("id,d,pais,liga,c,f,gh,ga").eq("s", "FINISHED").not("gh", "is", null).in("pais", ["Portugal", "Espanha", "Alemanha", "Internacional", "Europa", "Países Baixos", "Bélgica", "Turquia", "Austrália", "Escócia", "México"]).order("id").range(o, o + 999);
    if (e) { notes.push(e.message); break; }
    js.push(...data.map((m: any) => ({ id: `m${m.id}`, d: m.d, l: "", pais: m.pais, liga: m.liga, c: m.c, f: m.f, g: [m.gh, m.ga] as [number, number] }))); if (data.length < 1000) break;
  }
  const { data: ja, error: e2 } = await db.from("videos").select("v,jogo").gte("pub", new Date(now - 10 * 86400000).toISOString()).limit(1000);
  if (e2) return new Response(e2.message, { status: 500 });
  const vv = new Set((ja ?? []).map((x: any) => x.v)), vj = new Set((ja ?? []).map((x: any) => x.jogo));
  for (const c of CANAIS) {
    let x = ""; // o YouTube às vezes falha à primeira
    for (let i = 0; i < 3 && !x; i++) { if (i) await espera(800); try { const r = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${c.id}`, { signal: AbortSignal.timeout(8000) }); if (r.ok) x = await r.text(); else { await r.body?.cancel(); if (i === 2) notes.push(`${c.nome}: HTTP ${r.status}`); } } catch (e) { if (i === 2) notes.push(`${c.nome}: ${(e as Error).message}`); } }
    for (const n of entradas(x)) {
      if (vv.has(n.v) || now - Date.parse(n.p) > 4 * 86400000) continue;
      const l = c.le(n.t); if (!l) continue;
      const j = jogoDe(l, n.p, js); if (!j) { sem.push(`${c.nome}: ${n.t}`); continue; }
      if (vj.has(j.id)) continue;
      // Confirma que o vídeo existe e pode ser mostrado noutros sites.
      const r = await fetch(`https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v=${n.v}`).catch(() => null); await r?.body?.cancel(); if (!r?.ok) { notes.push(`${n.v}: oembed ${r?.status}`); continue; }
      novos.push({ v: n.v, jogo: j.id, canal: c.nome, liga: j.pais ? `${j.liga} (${j.pais})` : j.liga, c: j.c, f: j.f, gh: j.g![0], ga: j.g![1], d: j.d, pub: n.p }); vj.add(j.id); vv.add(n.v);
    }
  }
  if (novos.length) { const { error: e } = await db.from("videos").upsert(novos, { onConflict: "v", ignoreDuplicates: true }); if (e) notes.push(e.message); }
  await db.from("videos").delete().lt("pub", new Date(now - 30 * 86400000).toISOString());
  return new Response(JSON.stringify({ jogos: js.length, novos: novos.map((n) => `${n.canal}: ${n.c} ${n.gh}-${n.ga} ${n.f}`), semJogo: sem, notes }), { headers: { "Content-Type": "application/json" } });
});
