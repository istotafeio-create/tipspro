// TipsPro: jogos de todos os países (Highlightly, segredo HIGHLIGHTLY_KEY).
// O pg_cron chama-a todos os minutos; ela própria espaça os pedidos para a quota do dia chegar até à meia-noite.
// Com o plano grátis (100 pedidos/dia) atualiza de tempos a tempos; com um plano maior fica mais rápida sozinha.
// Também faz prognósticos para mais ligas, marca esses resultados e escreve um resumo por liga no fim do dia.
// As ligas principais continuam na função "direto" (football-data.org).
import { createClient } from "npm:@supabase/supabase-js@2";

// >>> lógica pura (testada fora do Supabase)
const VIVO: Record<string, string> = {
  "First half": "IN_PLAY", "Second half": "IN_PLAY", "In progress": "IN_PLAY", "Half time": "PAUSED", "Break time": "PAUSED",
  "Extra time": "EXTRA_TIME", "Penalties": "PENALTY_SHOOTOUT", "Suspended": "SUSPENDED", "Interrupted": "SUSPENDED",
};
const ESTADO: Record<string, string> = {
  ...VIVO, "Not started": "TIMED", "To be announced": "SCHEDULED", "Finished": "FINISHED", "Finished after penalties": "FINISHED",
  "Finished after extra time": "FINISHED", "Postponed": "POSTPONED", "Cancelled": "CANCELLED", "Abandoned": "CANCELLED", "Awarded": "AWARDED",
};
// Provas que já vêm da função "direto": não se repetem aqui.
const PRINCIPAIS = new Set(["PT|primeira liga", "PT|liga portugal", "ES|la liga", "ES|laliga", "IT|serie a", "DE|bundesliga", "FR|ligue 1", "NL|eredivisie", "BR|serie a", "BR|brasileirao"]);
const limpo = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
const ING = /^(GB|GB-ENG|EN)$/;
const principal = (cod: string, pais: string, liga: string) => {
  const l = limpo(liga);
  if (/^uefa champions league$/.test(l)) return true;
  if (ING.test(cod) || limpo(pais) === "england") return l === "premier league" || l === "championship";
  return PRINCIPAIS.has(`${cod}|${l}`);
};
const PAISES: Record<string, string> = {
  england: "Inglaterra", scotland: "Escócia", wales: "País de Gales", "northern ireland": "Irlanda do Norte", world: "Internacional", europe: "Europa",
  africa: "África", asia: "Ásia", "south america": "América do Sul", "north america": "América do Norte", oceania: "Oceânia", usa: "Estados Unidos", kosovo: "Kosovo",
};
const nomes = new Intl.DisplayNames(["pt-PT"], { type: "region" });
export const pais = (cod: string, nome: string) => {
  const k = limpo(nome || ""); if (PAISES[k]) return PAISES[k];
  if (/^[A-Z]{2}$/.test(cod || "")) { try { const n = nomes.of(cod); if (n && n !== cod) return n; } catch (_) { /* código desconhecido */ } }
  return nome || "Internacional";
};
const par = (s: unknown) => { const m = String(s ?? "").match(/^\s*(\d+)\s*-\s*(\d+)\s*$/); return m ? [Number(m[1]), Number(m[2])] : null; };
export const jogo = (m: any) => {
  const cod = String(m.country?.code ?? "").toUpperCase(), np = String(m.country?.name ?? ""), liga = String(m.league?.name ?? "").trim();
  if (!m.id || !m.date || !liga || !m.homeTeam?.name || !m.awayTeam?.name || principal(cod, np, liga)) return null;
  const s = ESTADO[m.state?.description] ?? "SCHEDULED", g = par(m.state?.score?.current), p = par(m.state?.score?.penalties);
  return {
    id: m.id, d: new Date(m.date).toISOString(), pais: pais(cod, np), liga, liga_id: m.league.id, epoca: m.league.season ?? null, ronda: m.round ?? null,
    c: m.homeTeam.name.trim(), f: m.awayTeam.name.trim(), cid: m.homeTeam.id, fid: m.awayTeam.id, s,
    m: VIVO[m.state?.description] === "IN_PLAY" && Number.isFinite(m.state?.clock) ? m.state.clock : null,
    gh: s === "TIMED" || s === "SCHEDULED" ? null : g?.[0] ?? null, ga: s === "TIMED" || s === "SCHEDULED" ? null : g?.[1] ?? null, ph: p?.[0] ?? null, pa: p?.[1] ?? null,
    extra: /extra time|penalties/i.test(m.state?.description ?? ""),
  };
};
// Minutos a esperar entre duas voltas completas, para a quota durar até à meia-noite (UTC).
export const ritmo = (restantes: number, custo: number, reserva: number, minAteMeiaNoite: number) => {
  const voltas = Math.floor((restantes - reserva) / Math.max(1, custo));
  return voltas < 1 ? Infinity : Math.max(1, Math.ceil(minAteMeiaNoite / voltas));
};

type Row = { pos: number; gp: number; gf: number; ga: number };
type Table = { total: Map<number, Row>; home: Map<number, Row>; away: Map<number, Row>; H: number; A: number };
const MIN_GAMES = 5, SHRINK = 3;
const avg = (m: Map<number, Row>) => { let g = 0, n = 0; for (const r of m.values()) { g += r.gf; n += r.gp; } return n ? g / n : 0; };
export const tabela = (j: any): Table | null => {
  const g = (j?.groups ?? []).flatMap((x: any) => x.standings ?? []);
  const mapa = (k: string) => new Map<number, Row>(g.filter((r: any) => r[k]?.games > 0).map((r: any) => [r.team.id, { pos: r.position, gp: r[k].games, gf: r[k].scoredGoals, ga: r[k].receivedGoals }]));
  const total = mapa("total"); if (total.size < 6) return null;
  let home = mapa("home"), away = mapa("away"); const all = avg(total) || 1.35; let H = avg(home), A = avg(away);
  if (home.size < total.size / 2 || away.size < total.size / 2 || !H || !A) { home = total; away = total; H = all * 1.12; A = all * 0.88; }
  return { total, home, away, H, A };
};
const fact = (n: number) => { let f = 1; for (let i = 2; i <= n; i++) f *= i; return f; };
const pois = (l: number, k: number) => Math.exp(-l) * l ** k / fact(k);
const fmt1 = (x: number) => x.toFixed(1).replace(".", ",");
// O mesmo modelo da função "auto-tips".
export const analisa = (x: any, t: Table) => {
  const hT = t.total.get(x.cid), aT = t.total.get(x.fid);
  if (!hT || !aT || hT.gp < MIN_GAMES || aT.gp < MIN_GAMES) return null;
  const hH = t.home.get(x.cid) ?? hT, aA = t.away.get(x.fid) ?? aT, { H, A } = t;
  const lh = H * ((hH.gf + SHRINK * H) / (hH.gp + SHRINK) / H) * ((aA.ga + SHRINK * H) / (aA.gp + SHRINK) / H);
  const la = A * ((aA.gf + SHRINK * A) / (aA.gp + SHRINK) / A) * ((hH.ga + SHRINK * A) / (hH.gp + SHRINK) / A);
  let pH = 0, pD = 0, pA = 0, pO = 0, pB = 0;
  for (let i = 0; i <= 10; i++) for (let j = 0; j <= 10; j++) {
    const p = pois(lh, i) * pois(la, j);
    if (i > j) pH += p; else if (i === j) pD += p; else pA += p;
    if (i + j > 2.5) pO += p; if (i > 0 && j > 0) pB += p;
  }
  const b = [
    { pick: `${x.c} vence`, p: pH, min: 0.58, label: `vitória do ${x.c}` }, { pick: `${x.f} vence`, p: pA, min: 0.52, label: `vitória do ${x.f}` },
    { pick: "Mais de 2,5", p: pO, min: 0.62, label: "mais de 2,5 golos" }, { pick: "Menos de 2,5", p: 1 - pO, min: 0.64, label: "menos de 2,5 golos" },
    { pick: "Ambas marcam: Sim", p: pB, min: 0.62, label: "as duas equipas marcarem" },
    { pick: `${x.c} não perde`, p: pH + pD, min: 0.82, label: `o ${x.c} não perder` }, { pick: `${x.f} não perde`, p: pA + pD, min: 0.76, label: `o ${x.f} não perder` },
  ].map((c) => ({ ...c, edge: c.p - c.min })).filter((c) => c.edge > 0).sort((y, z) => z.edge - y.edge)[0];
  if (!b) return null;
  return {
    pick: b.pick, edge: b.edge, conf: Math.max(1, Math.min(5, Math.round(2.5 + b.edge * 15))),
    why: `${x.c} (${hT.pos}.º) em casa: marca ${fmt1(hH.gf / hH.gp)} e sofre ${fmt1(hH.ga / hH.gp)} golos por jogo. ${x.f} (${aT.pos}.º) fora: marca ${fmt1(aA.gf / aA.gp)} e sofre ${fmt1(aA.ga / aA.gp)}. ` +
      `O modelo estima ${fmt1(lh)} golos para o ${x.c} e ${fmt1(la)} para o ${x.f}, e dá ${Math.round(b.p * 100)}% de probabilidade a ${b.label}. Prognóstico estatístico, não garante ganhos.`,
  };
};
// Palpite -> ganhou, perdeu ou não sei. Jogos com prolongamento ficam para o admin (as apostas contam 90 minutos).
export const acertou = (pick: string, x: any): boolean | null => {
  if (x.extra || x.gh == null || x.ga == null) return null;
  const { gh: h, ga: a } = x;
  if (pick === `${x.c} vence`) return h > a; if (pick === `${x.f} vence`) return a > h;
  if (pick === `${x.c} não perde`) return h >= a; if (pick === `${x.f} não perde`) return a >= h;
  if (pick === "Mais de 2,5") return h + a > 2; if (pick === "Menos de 2,5") return h + a < 3; if (pick === "Ambas marcam: Sim") return h > 0 && a > 0;
  return null;
};
const slug = (s: string) => limpo(s).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);
// Resumo de uma liga num dia: só com os resultados finais.
export const resumo = (l: any[], dia: string) => {
  const f = l.filter((x) => x.s === "FINISHED" && x.gh != null).sort((x, y) => x.d.localeCompare(y.d)); if (f.length < 3) return null;
  const { pais: pa, liga } = f[0], gol = f.reduce((s, x) => s + x.gh + x.ga, 0), emp = f.filter((x) => x.gh === x.ga).length, casa = f.filter((x) => x.gh > x.ga).length, fora = f.length - emp - casa;
  const dif = [...f].sort((x, y) => Math.abs(y.gh - y.ga) - Math.abs(x.gh - x.ga) || y.gh + y.ga - x.gh - x.ga)[0], d = Math.abs(dif.gh - dif.ga);
  const v = dif.gh > dif.ga ? dif.c : dif.f, p = dif.gh > dif.ga ? dif.f : dif.c, r = `${Math.max(dif.gh, dif.ga)}-${Math.min(dif.gh, dif.ga)}`;
  const onde = `${liga} (${pa})`, quando = new Intl.DateTimeFormat("pt-PT", { timeZone: "UTC", day: "numeric", month: "long" }).format(new Date(dia + "T12:00Z"));
  const title = d >= 3 ? `${pa}: ${v} goleia ${p} por ${r}, todos os resultados da ${liga}` : `${pa}: ${gol} golos em ${f.length} jogos, os resultados da ${liga}`;
  const summary = `Jogaram-se ${f.length} jogos na prova ${onde} a ${quando}, com ${gol} ${gol === 1 ? "golo" : "golos"} no total.`;
  const n = (x: number, s: string, pl: string) => `${x} ${x === 1 ? s : pl}`;
  const body: any[] = [{ t: "p", x: summary }, { t: "p", x: `As equipas da casa somaram ${n(casa, "vitória", "vitórias")}, as de fora ${n(fora, "vitória", "vitórias")}, e houve ${n(emp, "empate", "empates")}.${d >= 2 ? ` A maior diferença foi no ${dif.c} x ${dif.f}, que acabou ${dif.gh}-${dif.ga}.` : ""}` },
    { t: "h", x: "Todos os resultados" }, { t: "resultados", itens: f.map((x) => ({ c: x.c, f: x.f, g: [x.gh, x.ga], p: x.ph != null ? [x.ph, x.pa] : null })) }];
  return { source_id: `resumo:${f[0].liga_id}:${dia}`, slug: `${slug(`${pa} ${liga} resultados`)}-${f[0].liga_id}-${dia}`, kind: "resumo", league: pa, title, summary, body };
};
// <<< fim da lógica pura

const secretKey = (() => {
  try { const k = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}"); if (k.default) return k.default as string; } catch (_) { /* usa a chave antiga */ }
  return Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
})();
const db = createClient(Deno.env.get("SUPABASE_URL")!, secretKey, { auth: { persistSession: false } });
const MAX_TIPS = 24, MAX_POR_LIGA = 3;
const GERAIS = ["geral1", "geral2", "geral3", "geral4", "geral5", "geral6", "geral7"];
// A base de dados devolve no máximo 1000 linhas por pedido.
const todos = async (q: () => any) => { let l: any[] = []; for (let o = 0; o < 8000; o += 1000) { const { data, error } = await q().order("id").range(o, o + 999); if (error) throw error; l = l.concat(data); if (data.length < 1000) break; } return l; };
const ymd = (t: number) => new Date(t).toISOString().slice(0, 10);

Deno.serve(async () => {
  const CHAVE = (Deno.env.get("HIGHLIGHTLY_KEY") ?? "").trim(), notes: string[] = [], now = Date.now(), hoje = ymd(now), h = new Date(now).getUTCHours();
  const json = (o: unknown) => new Response(JSON.stringify(o), { headers: { "Content-Type": "application/json" } });
  if (!CHAVE) return json({ erro: "falta HIGHLIGHTLY_KEY" });
  const { data: e0, error } = await db.from("mundo_estado").select("e").eq("id", 1).maybeSingle();
  if (error) return new Response(error.message, { status: 500 });
  const e: any = e0?.e ?? {}; if (e.dia !== hoje) { e.dia = hoje; e.rest = null; }
  const guarda = () => db.from("mundo_estado").upsert({ id: 1, e });
  if (e.trinco && now - e.trinco < 110000) return json({ saltou: "outra volta a correr" });
  if (e.espera && now < e.espera) return json({ saltou: "à espera da quota", ate: new Date(e.espera).toISOString() });

  const api = async (path: string) => {
    const r = await fetch(`https://soccer.highlightly.net/${path}`, { headers: { "x-rapidapi-key": CHAVE } });
    const q = r.headers.get("x-ratelimit-requests-remaining"), t = r.headers.get("x-ratelimit-requests-limit"); if (q) e.rest = Number(q); if (t) e.total = Number(t);
    if (r.status === 429) e.espera = now + 30 * 60000;
    if (!r.ok) { notes.push(`${path}: HTTP ${r.status} ${(await r.text()).slice(0, 120)}`); return null; }
    return await r.json();
  };
  const varre = async (dia: string) => {
    let off = 0, n = 0, pags = 0;
    while (pags < 25) {
      const j = await api(`matches?date=${dia}&timezone=Etc/UTC&limit=100&offset=${off}`); pags++;
      if (!j) return null;
      const l = (j.data ?? []).map(jogo).filter(Boolean).map((x: any) => ({ ...x, upd: new Date().toISOString() }));
      if (l.length) { const { error: er } = await db.from("mundo_jogos").upsert(l); if (er) { notes.push(er.message); return null; } }
      n += l.length; off += 100; if (off >= (j.pagination?.totalCount ?? 0) || !(j.data ?? []).length) break;
    }
    return { n, pags };
  };

  const grande = (e.total ?? 100) > 1000, reserva = (grande ? 400 : 28) * (e.tips === hoje ? 0.25 : 1), minutos = (Date.UTC(new Date(now).getUTCFullYear(), new Date(now).getUTCMonth(), new Date(now).getUTCDate() + 1) - now) / 60000;
  const espera = ritmo(e.rest ?? 100, e.custo ?? 6, reserva, minutos);
  const { count: ativos } = await db.from("mundo_jogos").select("id", { count: "exact", head: true }).gte("d", new Date(now - 3 * 3600000).toISOString()).lte("d", new Date(now + 60000).toISOString()).not("s", "in", "(FINISHED,POSTPONED,CANCELLED,AWARDED)");
  const deHoje = e.volta && ymd(e.volta) === hoje, passou = e.volta ? (now - e.volta) / 60000 : Infinity;
  const feito: any = {};
  e.trinco = now; await guarda();
  try {
    if (!deHoje || (ativos && passou >= espera)) {
      // Na primeira volta do dia fecha também os jogos de ontem.
      if (!deHoje && e.volta) feito.ontem = await varre(ymd(now - 86400000));
      const r = await varre(hoje); feito.hoje = r; if (r) { e.volta = now; e.custo = r.pags; }
    }
    if (e.amanha !== hoje && e.volta) { const r = await varre(ymd(now + 86400000)); feito.amanha = r; if (r) e.amanha = hoje; }

    // Prognósticos: uma vez por dia, a partir das 7h30 UTC (depois da função auto-tips).
    if (e.amanha === hoje && e.tips !== hoje && (h > 7 || (h === 7 && new Date(now).getUTCMinutes() >= 30))) {
      const prox = await todos(() => db.from("mundo_jogos").select("*").eq("s", "TIMED").gt("d", new Date(now + 3600000).toISOString()).lt("d", new Date(now + 40 * 3600000).toISOString()));
      const porLiga = new Map<string, any[]>();
      for (const x of prox) if (x.epoca && /regular|round|jornada|^\D*\d+$/i.test(x.ronda ?? "regular") && !/friendl|women|u\d\d|youth|reserve/i.test(`${x.liga} ${x.ronda ?? ""}`)) { const k = `${x.liga_id}|${x.epoca}`; porLiga.set(k, [...(porLiga.get(k) ?? []), x]); }
      const max = Math.min(grande ? 120 : 20, Math.max(0, (e.rest ?? 0) - 8)), ligas = [...porLiga].filter(([, l]) => l.length >= 2).sort((a, b) => b[1].length - a[1].length);
      // Um país de cada vez, para haver variedade.
      const vistos = new Map<string, number>(); ligas.forEach((l: any) => { const n = vistos.get(l[1][0].pais) ?? 0; vistos.set(l[1][0].pais, n + 1); l.v = n; }); ligas.sort((a: any, b: any) => a.v - b.v || b[1].length - a[1].length);
      const cand: any[] = [];
      for (const [k, l] of ligas.slice(0, max)) {
        const [lid, ep] = k.split("|"), t = tabela(await api(`standings?leagueId=${lid}&season=${ep}`)); if (e.espera > now) break; if (!t) continue;
        cand.push(...l.map((x) => ({ x, a: analisa(x, t) })).filter((c) => c.a).sort((p, q) => q.a!.edge - p.a!.edge).slice(0, MAX_POR_LIGA));
      }
      const { data: ja } = cand.length ? await db.from("tips").select("source_id").in("source_id", cand.map((c) => `hl:${c.x.id}`)) : { data: [] as any[] };
      const tem = new Set((ja ?? []).map((t: any) => t.source_id)), made: string[] = [];
      for (const { x, a } of cand.filter((c) => !tem.has(`hl:${c.x.id}`)).sort((p, q) => q.a.edge - p.a.edge).slice(0, MAX_TIPS)) {
        const { data: tip, error: er } = await db.from("tips").insert({ sport: "futebol", league: `${x.liga} (${x.pais})`, home: x.c, away: x.f, starts_at: x.d, type: "simples", conf: a.conf, published: true, source_id: `hl:${x.id}` }).select("id").single();
        if (er) { notes.push(er.message); continue; }
        const r = await db.from("tip_secrets").insert({ tip_id: tip.id, pick: a.pick, why: a.why });
        if (r.error) { await db.from("tips").delete().eq("id", tip.id); notes.push(r.error.message); continue; }
        made.push(`${x.pais}: ${x.c}-${x.f}`);
      }
      e.tips = hoje; feito.prognosticos = made; feito.ligas = Math.min(max, ligas.length);
    }

    // Marca os prognósticos destas ligas pelo número do jogo.
    const { data: pend } = await db.from("tips").select("id,source_id,tip_secrets(pick)").eq("status", "pendente").like("source_id", "hl:%").lt("starts_at", new Date(now - 100 * 60000).toISOString()).limit(200);
    if (pend?.length) {
      const { data: gs } = await db.from("mundo_jogos").select("*").in("id", pend.map((t: any) => Number(t.source_id.slice(3)))).eq("s", "FINISHED");
      for (const t of pend as any[]) {
        const x = gs?.find((g: any) => g.id === Number(t.source_id.slice(3))), pick = t.tip_secrets?.pick ?? t.tip_secrets?.[0]?.pick; if (!x || !pick || x.gh == null) continue;
        const ok = acertou(pick, x), u: any = { score: `${x.gh}-${x.ga}` }; if (ok !== null) u.status = ok ? "ganhou" : "perdeu";
        await db.from("tips").update(u).eq("id", t.id).eq("status", "pendente");
      }
    }

    // Resumos: ligas cujos jogos do dia já acabaram todos (no máximo 12 por corrida, as maiores primeiro).
    if (feito.hoje || feito.ontem) for (const dia of feito.ontem ? [ymd(now - 86400000), hoje] : [hoje]) {
      const js = await todos(() => db.from("mundo_jogos").select("*").gte("d", `${dia}T00:00:00Z`).lte("d", `${dia}T23:59:59Z`));
      const g = new Map<number, any[]>(); for (const x of js) g.set(x.liga_id, [...(g.get(x.liga_id) ?? []), x]);
      const prontos = [...g.values()].filter((l) => l.every((x) => /FINISHED|POSTPONED|CANCELLED|AWARDED/.test(x.s)) && !/friendl|u\d\d|youth|reserve/i.test(l[0].liga)).map((l) => resumo(l, dia)).filter(Boolean) as any[];
      if (!prontos.length) continue;
      const { data: ja } = await db.from("noticias").select("source_id").like("source_id", `resumo:%:${dia}`).limit(1000), tem = new Set((ja ?? []).map((x: any) => x.source_id));
      const novos = prontos.filter((a) => !tem.has(a.source_id)).sort((a, b) => b.body[3].itens.length - a.body[3].itens.length).slice(0, Math.min(12, Math.max(0, 40 - tem.size)));
      if (novos.length) { const { error: er } = await db.from("noticias").insert(novos.map((a, i) => ({ ...a, image: GERAIS[(i + h) % 7], published_at: new Date(now - i * 1000).toISOString() }))); if (er) notes.push(er.message); feito.noticias = (feito.noticias ?? 0) + novos.length; }
    }
    if (!deHoje) await db.from("mundo_jogos").delete().lt("d", new Date(now - 3 * 86400000).toISOString());
  } finally { e.trinco = 0; await guarda(); }
  return json({ feito, quota: `${e.rest}/${e.total}`, esperaMin: espera, notes });
});
