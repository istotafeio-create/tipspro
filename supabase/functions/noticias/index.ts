// TipsPro: escreve sozinho notícias próprias com os dados oficiais dos jogos (football-data.org).
// Crónica de cada jogo acabado, agenda do dia por liga e lista de marcadores à segunda-feira.
// Só afirma o que está nos dados: resultado, intervalo, classificação, forma e próximos jogos.
// Corre de 15 em 15 minutos (pg_cron, ver supabase/noticias.sql). Não copia textos de ninguém.
import { createClient } from "npm:@supabase/supabase-js@2";

// >>> lógica pura (testada fora do Supabase)
type Art = { source_id: string; slug: string; kind: string; league: string; title: string; summary: string; body: any[]; image?: string; published_at: string };
type L = { nome: string; em: string; de: string; a: string };
const LIGAS: Record<string, L> = {
  PPL: { nome: "Liga Portugal", em: "na Liga Portugal", de: "da Liga Portugal", a: "a Liga Portugal" },
  CL: { nome: "Liga dos Campeões", em: "na Liga dos Campeões", de: "da Liga dos Campeões", a: "a Liga dos Campeões" },
  PD: { nome: "LaLiga", em: "na LaLiga", de: "da LaLiga", a: "a LaLiga" },
  PL: { nome: "Premier League", em: "na Premier League", de: "da Premier League", a: "a Premier League" },
  SA: { nome: "Serie A", em: "na Serie A italiana", de: "da Serie A italiana", a: "a Serie A italiana" },
  BL1: { nome: "Bundesliga", em: "na Bundesliga", de: "da Bundesliga", a: "a Bundesliga" },
  FL1: { nome: "Ligue 1", em: "na Ligue 1", de: "da Ligue 1", a: "a Ligue 1" },
  DED: { nome: "Eredivisie", em: "na Eredivisie", de: "da Eredivisie", a: "a Eredivisie" },
};
const NOMES: Record<string, string> = {
  "Barça": "Barcelona", "Atleti": "Atlético de Madrid", "Athletic": "Athletic Bilbao", "Sevilla FC": "Sevilha", "Sevilla": "Sevilha", "Valencia": "Valência",
  "Man City": "Manchester City", "Man United": "Manchester United", "Nottingham": "Nottingham Forest", "Brighton Hove": "Brighton", "Wolverhampton": "Wolverhampton",
  "Bayern": "Bayern Munique", "Dortmund": "Borussia Dortmund", "Leverkusen": "Bayer Leverkusen", "M'gladbach": "Borussia Mönchengladbach", "Frankfurt": "Eintracht Frankfurt", "Bremen": "Werder Bremen", "1. FC Köln": "Colónia", "Köln": "Colónia", "Freiburg": "Friburgo", "Augsburg": "Augsburgo", "Stuttgart": "Estugarda", "Union Berlin": "Union Berlim", "HSV": "Hamburgo",
  "Milan": "AC Milan", "Inter": "Inter de Milão", "Napoli": "Nápoles", "Bologna": "Bolonha", "Torino": "Torino", "Genoa": "Génova",
  "PSG": "PSG", "Marseille": "Marselha", "Olympique Lyon": "Lyon", "Monaco": "Mónaco", "Lille": "Lille", "Stade Rennais": "Rennes", "Strasbourg": "Estrasburgo",
  "Porto": "FC Porto", "Braga": "SC Braga", "SC Braga": "SC Braga", "Sporting CP": "Sporting", "Sporting Braga": "SC Braga", "AVS": "AVS", "Como 1907": "Como", "Venezia FC": "Veneza", "Angers SCO": "Angers", "SC Paderborn": "Paderborn", "Estoril Praia": "Estoril", "Gil Vicente": "Gil Vicente", "Preston NE": "Preston", "Sheffield Utd": "Sheffield United", "Leeds United": "Leeds", "Rayo Vallecano": "Rayo Vallecano", "RC Lens": "Lens", "Real Betis": "Betis", "Racing": "Racing Santander",
  "Ajax": "Ajax", "PSV": "PSV",
};
const FEM = new Set(["Roma", "Juventus", "Lazio", "Fiorentina", "Atalanta", "Udinese", "Cremonese", "Real Sociedad", "Sampdoria", "Salernitana", "Académica"]);
const nome = (t: any) => { const s = String(t?.shortName || t?.name || "").trim(); return NOMES[s] ?? s; };
const o = (n: string) => (FEM.has(n) ? "a " : "o ") + n;
const O = (n: string) => (FEM.has(n) ? "A " : "O ") + n;
const ao = (n: string) => (FEM.has(n) ? "à " : "ao ") + n;
const doo = (n: string) => (FEM.has(n) ? "da " : "do ") + n;
const pelo = (n: string) => (FEM.has(n) ? "pela " : "pelo ") + n;
const g = (n: number) => (n === 1 ? "1 golo" : `${n} golos`);
const pt = (n: number) => (n === 1 ? "1 ponto" : `${n} pontos`);
const ORD = ["", "primeira", "segunda", "terceira", "quarta", "quinta", "sexta", "sétima", "oitava", "nona", "décima"];
const ord = (n: number) => ORD[n] ?? `${n}.ª`;
const CARD = ["zero", "um", "dois", "três", "quatro", "cinco", "seis", "sete", "oito", "nove", "dez"];
const num = (n: number) => CARD[n] ?? String(n);
const TZ = "Europe/Lisbon";
const fd = (d: any, op: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("pt-PT", { timeZone: TZ, ...op }).format(new Date(d));
const ymd = (d: any) => new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(new Date(d));
const dia = (d: any) => fd(d, { weekday: "long", day: "numeric", month: "long" });
const hora = (d: any) => fd(d, { hour: "2-digit", minute: "2-digit" });
const neste = (d: any) => { const w = fd(d, { weekday: "long" }); return (/sábado|domingo/.test(w) ? "neste " : "nesta ") + w; };
const slug = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 90);
const hash = (s: string) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
const um = <T,>(id: any, sal: string, l: T[]): T => l[hash(`${id}:${sal}`) % l.length];

const acabado = (m: any) => m.status === "FINISHED" && Number.isInteger(m.score?.fullTime?.home) && Number.isInteger(m.score?.fullTime?.away);
// Golos dos 90 minutos + prolongamento; no desempate por penáltis a fonte soma-os ao resultado.
const golos = (m: any) => {
  const f = m.score.fullTime, p = m.score.duration === "PENALTY_SHOOTOUT" ? m.score.penalties : null;
  return { h: f.home - (p?.home ?? 0), a: f.away - (p?.away ?? 0), p };
};
type Jogo = { r: "V" | "E" | "D"; casa: boolean; m: any };
// Jogos acabados da equipa até este, do mais recente para o mais antigo.
const forma = (id: number, m: any, todos: any[]): Jogo[] =>
  todos.filter((x) => acabado(x) && (x.homeTeam.id === id || x.awayTeam.id === id) && (x.id === m.id || x.utcDate < m.utcDate))
    .sort((x, y) => y.utcDate.localeCompare(x.utcDate)).map((x) => {
      const casa = x.homeTeam.id === id, s = golos(x), d = casa ? s.h - s.a : s.a - s.h;
      return { r: d > 0 ? "V" : d < 0 ? "D" : "E", casa, m: x };
    });
const serie = (f: Jogo[], ok: (j: Jogo) => boolean) => { let n = 0; for (const j of f) { if (!ok(j)) break; n++; } return n; };
const contas = (f: Jogo[]) => {
  const c = { V: 0, E: 0, D: 0 }; for (const j of f) c[j.r]++;
  const t = [c.V && `${c.V} ${c.V > 1 ? "vitórias" : "vitória"}`, c.E && `${c.E} ${c.E > 1 ? "empates" : "empate"}`, c.D && `${c.D} ${c.D > 1 ? "derrotas" : "derrota"}`].filter(Boolean) as string[];
  return t.length > 1 ? `${t.slice(0, -1).join(", ")} e ${t.at(-1)}` : t[0] ?? "";
};
const lista = (l: string[]) => (l.length > 1 ? `${l.slice(0, -1).join(", ")} e ${l.at(-1)}` : l[0] ?? "");

const linha = (tab: any[] | null, id: number) => tab?.find((r: any) => r.team?.id === id) ?? null;
const tabela = (tab: any[], ids: number[]) => ({
  t: "tabela", titulo: "Classificação",
  linhas: tab.map((r: any) => ({ p: r.position, n: nome(r.team), j: r.playedGames, pts: r.points, dg: r.goalDifference, on: ids.includes(r.team.id) }))
    .filter((r: any, i: number) => i < 5 || r.on || (tab[i + 1] && ids.includes(tab[i + 1].team.id)) || (tab[i - 1] && ids.includes(tab[i - 1].team.id))),
});
const lugar = (tab: any[], r: any, sing = false) => {
  const n = nome(r.team), lider = tab[0], seg = tab[1];
  if (r.position === 1 && seg) {
    const d = r.points - seg.points;
    return `${sing ? "lidera" : `${O(n)} lidera`} a classificação com ${pt(r.points)} em ${r.playedGames} jogos${d > 0 ? `, mais ${d} do que ${o(nome(seg.team))}` : `, os mesmos ${pt(seg.points).replace(/^\d+ /, "")} ${doo(nome(seg.team))}`}`;
  }
  const d = lider ? lider.points - r.points : 0;
  return `${sing ? "está" : `${O(n)} está`} no ${r.position}.º lugar, com ${pt(r.points)} em ${r.playedGames} jogos${d > 0 && r.position <= 6 ? `, a ${d} do líder, ${o(nome(lider.team))}` : ""}`;
};

// tab: classificação geral (ou null quando não existe ou ainda não conta este jogo).
export const cronica = (m: any, c: string, todos: any[], tab: any[] | null): Art => {
  const l = LIGAS[c], H = nome(m.homeTeam), A = nome(m.awayTeam), s = golos(m), id = m.id;
  const hi = m.score.halfTime?.home, ai = m.score.halfTime?.away, temInt = Number.isInteger(hi) && Number.isInteger(ai) && m.score.duration !== "PENALTY_SHOOTOUT";
  const fh = forma(m.homeTeam.id, m, todos), fa = forma(m.awayTeam.id, m, todos);
  const rh = linha(tab, m.homeTeam.id), ra = linha(tab, m.awayTeam.id);
  const extra = m.score.duration === "EXTRA_TIME", ps: string[] = [];
  const onde = m.stage === "REGULAR_SEASON" || m.stage === "LEAGUE_STAGE" || !m.stage ? (m.matchday ? `, na ${m.matchday}.ª jornada ${l.de}` : `, ${l.em}`) : `, ${l.em}`;
  let title: string, summary: string;

  if (s.h === s.a) {
    const como = s.h === 0 ? "sem golos" : `${s.h}-${s.a}`;
    title = s.p ? `${s.p.home > s.p.away ? H : A} elimina ${o(s.p.home > s.p.away ? A : H)} nos penáltis`
      : s.h === 0 ? um(id, "t", [`${H} e ${A} empatam sem golos`, `${H} e ${A} não saem do nulo`])
      : s.h >= 3 ? `${H} e ${A} empatam ${s.h}-${s.a} num jogo com ${s.h + s.a} golos` : um(id, "t", [`${H} e ${A} dividem os pontos (${s.h}-${s.a})`, `${H} e ${A} empatam ${s.h}-${s.a}`]);
    if (s.p || (m.stage && !/REGULAR|LEAGUE_STAGE/.test(m.stage))) title = title.replace("dividem os pontos (" + s.h + "-" + s.a + ")", `empatam ${s.h}-${s.a}`);
    summary = `${O(H)} e ${o(A)} empataram ${como === "sem golos" ? como : `por ${como}`} ${neste(m.utcDate)}${onde}.`;
    ps.push(summary + (s.p ? ` Nos penáltis, ${o(s.p.home > s.p.away ? H : A)} foi mais forte e ganhou por ${Math.max(s.p.home, s.p.away)}-${Math.min(s.p.home, s.p.away)}.` : ""));
    if (temInt && s.h > 0) {
      if (hi === ai) ps.push(hi === 0 ? `Ao intervalo ainda não havia golos. ${s.h === 1 ? "Os dois golos apareceram" : `Os ${s.h + s.a} golos apareceram todos`} na segunda parte.`
        : hi === s.h ? `Os golos marcaram-se todos na primeira parte: o ${hi}-${ai} do intervalo já não mudou até ao fim.` : `O jogo já estava empatado ao intervalo, com ${hi}-${ai}, e a segunda parte trouxe mais um golo para cada lado${s.h - hi > 1 ? " e nova igualdade" : ""}.`.replace("mais um golo", s.h - hi > 1 ? `mais ${num(s.h - hi)} golos` : "mais um golo"));
      else { const v = hi > ai ? H : A, p = hi > ai ? A : H; ps.push(`${O(v)} foi para o intervalo a vencer por ${Math.max(hi, ai)}-${Math.min(hi, ai)}, mas ${o(p)} conseguiu recuperar na segunda parte e chegou ao empate.`); }
    }
  } else {
    const casa = s.h > s.a, V = casa ? H : A, D = casa ? A : H, gv = Math.max(s.h, s.a), gd = Math.min(s.h, s.a), fv = casa ? fh : fa, fp = casa ? fa : fh;
    const virou = temInt && (casa ? hi < ai : ai < hi), dif = gv - gd, r = `${gv}-${gd}`;
    const sv = serie(fv, (j) => j.r === "V"), rv = casa ? rh : ra, sd = serie(fp, (j) => j.r === "D");
    title = dif >= 3 && gv >= 4 ? um(id, "t", [`${V} goleia ${o(D)} por ${r}`, `${V} goleia ${D} (${r})`])
      : virou ? um(id, "t", [`${V} dá a volta e vence ${o(D)} por ${r}`, `Reviravolta ${doo(V)}: ${r} frente ${ao(D)}`])
      : sv >= 3 ? `${V} vence ${o(D)} e soma a ${ord(sv)} vitória seguida`
      : rv?.position === 1 ? `Líder ${V} vence ${o(D)} por ${r}`
      : !casa ? um(id, "t", [`${V} vence em casa ${doo(D)} por ${r}`, `${V} ganha ${r} no terreno ${doo(D)}`])
      : sd >= 3 ? `${V} vence ${o(D)}, que soma a ${ord(sd)} derrota seguida`
      : um(id, "t", [`${V} vence ${o(D)} por ${r}`, `${V} bate ${o(D)} por ${r}`]);
    summary = `${O(V)} ${dif >= 3 && gv >= 4 ? "goleou" : "venceu"} ${o(D)} por ${r}${casa ? "" : ", fora de casa,"} ${neste(m.utcDate)}${onde}${extra ? ", depois do prolongamento" : ""}.`.replace(",,", ",");
    ps.push(summary);
    if (temInt) {
      const iv = casa ? hi : ai, id2 = casa ? ai : hi, t2 = gv + gd - hi - ai;
      if (virou) ps.push(`${O(D)} chegou ao intervalo em vantagem, por ${id2}-${iv}. A reviravolta veio depois do descanso, com ${g(gv - iv)} ${doo(V)}.`);
      else if (hi === 0 && ai === 0) ps.push(gv + gd === 1 ? `A primeira parte acabou sem golos. O único golo do encontro apareceu depois do intervalo e deu os três pontos ${ao(V)}.`.replace("deu os três pontos", m.stage && !/REGULAR|LEAGUE_STAGE/.test(m.stage) ? "deu a vitória" : "deu os três pontos") : `A primeira parte acabou sem golos. Os ${gv + gd} golos apareceram todos depois do intervalo.`);
      else if (t2 === 0) ps.push(`Ficou tudo decidido na primeira parte: ${o(V)} já vencia por ${r} ao intervalo e o resultado não mudou.`);
      else if (iv === id2) ps.push(`Ao intervalo havia empate, ${hi}-${ai}. Na segunda parte ${o(V)} marcou ${gv - iv === 1 ? "o golo" : `${gv - iv} golos`} que ${gv - iv === 1 ? "fez" : "fizeram"} a diferença${gd > id2 ? `, contra ${g(gd - id2)} ${doo(D)}` : ""}.`);
      else ps.push(`${O(V)} já vencia por ${iv}-${id2} ao intervalo${gd > id2 && gv === iv ? ` e segurou a vantagem, apesar de ${o(D)} ainda ter marcado na segunda parte` : gv > iv && gd === id2 ? ` e aumentou a vantagem na segunda parte` : `, e a segunda parte trouxe mais ${g(t2)}`}.`);
    }
  }
  // Forma e classificação de cada equipa, sempre da casa para fora.
  const par = (n: string, f: Jogo[], r: any) => {
    const p: string[] = [], ult = f.slice(0, 5), v = serie(f, (j) => j.r === "V"), d = serie(f, (j) => j.r === "D"), inv = serie(f, (j) => j.r !== "D"), jej = serie(f, (j) => j.r !== "V");
    if (r && tab) p.push(`${lugar(tab, r)}.`);
    if (f.length >= 3) {
      if (v >= 2) p.push(`${r ? "Soma" : `${O(n)} soma`} ${num(v).replace("dois", "duas")} vitórias seguidas ${l.em}.`);
      else if (inv >= 4) p.push(`${r ? "Não perde" : `${O(n)} não perde`} há ${num(inv)} jogos ${l.em}.`);
      else if (d >= 2) p.push(`${r ? "Perdeu" : `${O(n)} perdeu`} os últimos ${num(d)} jogos ${l.em}.`);
      else if (jej >= 4) p.push(`${r ? "Não ganha" : `${O(n)} não ganha`} há ${num(jej)} jogos ${l.em}.`);
      if (ult.length === 5) p.push(p.length ? `Nos últimos cinco jogos da prova tem ${contas(ult)}.` : `Nos últimos cinco jogos da prova, ${o(n)} tem ${contas(ult)}.`);
    }
    if (r) p.push(`No campeonato já marcou ${g(r.goalsFor)} e sofreu ${r.goalsAgainst}.`.replace("No campeonato", c === "CL" ? "Na competição" : "No campeonato"));
    return p.join(" ");
  };
  const ph = par(H, fh, rh), pa = par(A, fa, ra);
  const prox = (id2: number, n: string) => {
    const x = todos.filter((y) => /TIMED|SCHEDULED/.test(y.status) && (y.homeTeam.id === id2 || y.awayTeam.id === id2) && y.utcDate > m.utcDate).sort((y, z) => y.utcDate.localeCompare(z.utcDate))[0];
    if (!x) return ""; const emCasa = x.homeTeam.id === id2, adv = nome(emCasa ? x.awayTeam : x.homeTeam);
    return `${o(n)} ${emCasa ? `recebe ${o(adv)}` : `joga em casa ${doo(adv)}`} (${fd(x.utcDate, { day: "numeric", month: "long" })})`;
  };
  const px = [prox(m.homeTeam.id, H), prox(m.awayTeam.id, A)].filter(Boolean);
  const body: any[] = ps.map((x) => ({ t: "p", x }));
  body.push({ t: "placar", casa: H, fora: A, g: [s.h, s.a], int: temInt ? [hi, ai] : null, pen: s.p ? [s.p.home, s.p.away] : null });
  if (ph || pa) { body.push({ t: "h", x: tab ? "Como ficam as equipas" : "A forma das equipas" }); for (const x of [ph, pa]) if (x) body.push({ t: "p", x }); }
  if (tab && rh && ra) body.push(tabela(tab, [m.homeTeam.id, m.awayTeam.id]));
  if (px.length) body.push({ t: "h", x: "O que vem a seguir" }, { t: "p", x: `No próximo jogo ${l.de}, ${lista(px)}.` });
  const fim = Math.min(Date.now(), Date.parse(m.utcDate) + (m.score.duration === "REGULAR" ? 115 : 160) * 60000);
  return { source_id: `jogo:${m.id}`, slug: `${slug(`${H} ${A} ${s.h} ${s.a}`)}-${ymd(m.utcDate)}`, kind: "cronica", league: l.nome, title, summary, body, published_at: new Date(fim).toISOString() };
};

export const agenda = (c: string, hoje: string, todos: any[], tab: any[] | null): Art | null => {
  const l = LIGAS[c], js = todos.filter((m) => /TIMED|SCHEDULED/.test(m.status) && ymd(m.utcDate) === hoje && m.homeTeam?.id && m.awayTeam?.id).sort((x, y) => x.utcDate.localeCompare(y.utcDate));
  if (js.length < 2) return null;
  const pos = (t: any) => linha(tab, t.id)?.position ?? null, nota = (m: any) => (pos(m.homeTeam) ?? 50) + (pos(m.awayTeam) ?? 50);
  const top = tab ? [...js].sort((x, y) => nota(x) - nota(y))[0] : js[0], H = nome(top.homeTeam), A = nome(top.awayTeam);
  const title = `${l.nome}: ${H} x ${A} em destaque nos ${js.length} jogos de hoje`;
  const summary = `Há ${js.length} jogos ${l.de} ${neste(top.utcDate)}. O primeiro começa às ${hora(js[0].utcDate)}, hora de Portugal.`;
  const body: any[] = [{ t: "p", x: summary }];
  const rh = linha(tab, top.homeTeam.id), ra = linha(tab, top.awayTeam.id);
  if (tab && rh && ra) {
    body.push({ t: "p", x: `O jogo com as equipas mais bem classificadas é ${H} x ${A}, às ${hora(top.utcDate)}. ${lugar(tab, rh)}. ${lugar(tab, ra)}.` });
    const fh = forma(top.homeTeam.id, top, todos).slice(0, 5), fa = forma(top.awayTeam.id, top, todos).slice(0, 5);
    if (fh.length === 5 && fa.length === 5) body.push({ t: "p", x: `Nos últimos cinco jogos da prova, ${o(H)} tem ${contas(fh)}. ${O(A)} tem ${contas(fa)}.` });
  }
  body.push({ t: "h", x: "Todos os jogos e horas" }, { t: "jogos", itens: js.map((m) => ({ h: hora(m.utcDate), c: nome(m.homeTeam), f: nome(m.awayTeam), pc: pos(m.homeTeam), pf: pos(m.awayTeam) })) });
  if (tab && rh && ra) body.push(tabela(tab, [top.homeTeam.id, top.awayTeam.id]));
  return { source_id: `agenda:${c}:${hoje}`, slug: `${slug(`${l.nome} jogos de hoje`)}-${hoje}`, kind: "agenda", league: l.nome, title, summary, body, published_at: new Date().toISOString() };
};

export const marcadores = (c: string, hoje: string, sc: any[]): Art | null => {
  const l = LIGAS[c], s = sc.filter((x) => x.player?.name && x.goals > 0).slice(0, 10); if (s.length < 5) return null;
  const n = (x: any) => x.player.name, [p, q] = s, frente = s.filter((x) => x.goals === p.goals);
  const title = frente.length > 1 ? `${frente.length === 2 ? `${n(p)} e ${n(q)}` : `${frente.length} jogadores`} dividem a liderança dos marcadores ${l.de}` : `${n(p)} lidera os marcadores ${l.de} com ${p.goals} golos`;
  const summary = frente.length > 1 ? `Há ${frente.length} jogadores com ${p.goals} golos no topo da lista de marcadores ${l.de}.` : `${n(p)}, ${doo(nome(p.team))}, tem ${p.goals} golos ${l.em}, mais ${p.goals - q.goals} do que ${n(q)}.`;
  const body: any[] = [{ t: "p", x: summary }];
  const eq: Record<string, number> = {}; for (const x of s) { const k = nome(x.team); eq[k] = (eq[k] ?? 0) + 1; }
  const [te, tn] = Object.entries(eq).sort((x, y) => y[1] - x[1])[0]; if (tn > 1) body.push({ t: "p", x: `${O(te)} é a equipa com mais jogadores entre os dez melhores: tem ${num(tn)}.` });
  const pen = s.filter((x) => x.penalties > 0).sort((x, y) => y.penalties - x.penalties)[0]; if (pen) body.push({ t: "p", x: `${n(pen)} é quem mais marcou de penálti neste grupo, com ${g(pen.penalties)} dessa forma.` });
  body.push({ t: "h", x: "Os dez melhores marcadores" }, { t: "marcadores", itens: s.map((x) => ({ n: n(x), e: nome(x.team), g: x.goals, j: x.playedMatches ?? null })) });
  return { source_id: `marcadores:${c}:${hoje}`, slug: `${slug(`melhores marcadores ${l.nome}`)}-${hoje}`, kind: "marcadores", league: l.nome, title, summary, body, published_at: new Date().toISOString() };
};

// Fotografias livres do site (creditos-fotos.html). São ilustrativas.
const FOTOS: Record<string, string[]> = {
  "Barcelona": ["barcelona"], "Real Madrid": ["realmadrid", "realmadrid2"], "Atlético de Madrid": ["atletico"], "Benfica": ["benfica", "benfica2"], "FC Porto": ["porto", "porto2"],
  "Sporting": ["sporting", "sporting2"], "SC Braga": ["braga"], "Vitória SC": ["guimaraes"], "Manchester City": ["mancity"], "Manchester United": ["manunited"], "Liverpool": ["liverpool", "liverpool2"],
  "Chelsea": ["chelsea"], "Arsenal": ["arsenal"], "Tottenham": ["tottenham"], "PSG": ["psg"], "Bayern Munique": ["bayern"], "Borussia Dortmund": ["dortmund"], "Juventus": ["juventus"],
  "AC Milan": ["milao"], "Inter de Milão": ["milao"], "Roma": ["roma"], "Lazio": ["roma"], "Nápoles": ["napoles"],
};
const GERAIS = ["geral1", "geral2", "geral3", "geral4", "geral5", "geral6", "geral7"];
export const foto = (a: Art, recentes: string[]) => {
  let l = GERAIS, pos = 1e9; for (const [k, v] of Object.entries(FOTOS)) { const p = a.title.indexOf(k); if (p >= 0 && p < pos) { pos = p; l = v; } }
  const h = hash(a.slug); for (let k = 0; k < l.length; k++) { const f = l[(h + k) % l.length]; if (!recentes.includes(f)) return f; } return l[h % l.length];
};
// <<< fim da lógica pura

const secretKey = (() => {
  try { const k = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}"); if (k.default) return k.default as string; } catch (_) { /* usa a chave antiga */ }
  return Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
})();
const db = createClient(Deno.env.get("SUPABASE_URL")!, secretKey, { auth: { persistSession: false } });
const PEDIDOS = 8; // a fonte aceita 10 por minuto

Deno.serve(async () => {
  const notes: string[] = [], feitas: string[] = []; let usados = 0, parar = false;
  const api = async (path: string) => {
    if (parar || usados >= PEDIDOS) return null; usados++;
    const r = await fetch(`https://api.football-data.org/v4/${path}`, { headers: { "X-Auth-Token": Deno.env.get("FOOTBALL_DATA_KEY") ?? "" } });
    if (r.status === 429) parar = true;
    if (!r.ok) { notes.push(`${path}: HTTP ${r.status}`); return null; }
    return await r.json();
  };
  const now = Date.now(), hoje = ymd(now), h = Number(hora(now).slice(0, 2));
  const { data: ult, error } = await db.from("noticias").select("source_id,image").order("published_at", { ascending: false }).limit(500);
  if (error) return new Response(error.message, { status: 500 });
  const tem = new Set((ult ?? []).map((x: any) => x.source_id)), recentes = (ult ?? []).slice(0, 4).map((x: any) => x.image);
  const guardar = async (a: Art | null) => {
    if (!a || tem.has(a.source_id)) return;
    a.image = foto(a, recentes); recentes.unshift(a.image); recentes.length = Math.min(recentes.length, 4);
    const { error: e } = await db.from("noticias").insert(a);
    if (e) notes.push(`${a.source_id}: ${e.message}`); else { tem.add(a.source_id); feitas.push(a.title); }
  };

  const d = (n: number) => new Date(now + n * 86400000).toISOString().slice(0, 10);
  const j = await api(`matches?dateFrom=${d(-2)}&dateTo=${d(1)}`);
  const ms = ((j?.matches ?? []) as any[]).filter((m) => LIGAS[m.competition?.code]);
  const est: Record<string, number> = {}; for (const m of ms) est[m.status] = (est[m.status] ?? 0) + 1;
  notes.push(`jogos: ${JSON.stringify(est)}`);
  const novos = ms.filter((m) => acabado(m) && !tem.has(`jogo:${m.id}`));
  const agendas = h >= 7 ? ms.filter((m) => /TIMED|SCHEDULED/.test(m.status) && ymd(m.utcDate) === hoje) : [];
  const ordem = Object.keys(LIGAS);
  const ligas = ordem.filter((c) => novos.some((m) => m.competition.code === c) || (!tem.has(`agenda:${c}:${hoje}`) && agendas.filter((m) => m.competition.code === c).length > 1));
  // Roda a ordem para nenhuma liga ficar sempre para trás.
  const ini = Math.floor(now / 900000) % Math.max(1, ligas.length);
  for (const c of [...ligas.slice(ini), ...ligas.slice(0, ini)]) {
    if (usados + 2 > PEDIDOS || parar) break;
    const t = await api(`competitions/${c}/matches`), st = await api(`competitions/${c}/standings`);
    const todos = (t?.matches ?? []) as any[];
    notes.push(`${c}: ${todos.length} jogos na época, ${novos.filter((x) => x.competition.code === c).length} por escrever, ${agendas.filter((x) => x.competition.code === c).length} hoje`);
    if (!todos.length || !st) continue; // sem dados completos, tenta outra vez na próxima corrida
    const tab = (st?.standings ?? []).find((s: any) => s.type === "TOTAL" && s.table?.length)?.table ?? null;
    for (const m of novos.filter((x) => x.competition.code === c).sort((x, y) => x.utcDate.localeCompare(y.utcDate))) {
      // A classificação só serve se já contar este jogo. Espera por ela até 4 horas depois do apito inicial.
      const fase = !m.stage || /REGULAR_SEASON|LEAGUE_STAGE/.test(m.stage);
      const conta = (id: number) => todos.filter((x) => acabado(x) && (!x.stage || x.stage === m.stage) && (x.homeTeam.id === id || x.awayTeam.id === id)).length;
      const certa = fase && tab && [m.homeTeam.id, m.awayTeam.id].every((id) => linha(tab, id)?.playedGames === conta(id)) && todos.some((x) => x.id === m.id && acabado(x));
      if (fase && !certa && now - Date.parse(m.utcDate) < 4 * 3600000) { notes.push(`à espera da classificação: ${nome(m.homeTeam)} x ${nome(m.awayTeam)}`); continue; }
      await guardar(cronica(m, c, todos, certa ? tab : null));
    }
    if (agendas.some((m) => m.competition.code === c)) await guardar(agenda(c, hoje, todos, tab));
  }
  // Marcadores: uma vez por semana, à segunda-feira, a partir do meio-dia.
  if (h >= 12 && new Date(now).getUTCDay() === 1) for (const c of ordem) {
    if (tem.has(`marcadores:${c}:${hoje}`) || usados >= PEDIDOS || parar) continue;
    const s = await api(`competitions/${c}/scorers?limit=10`); if (s) await guardar(marcadores(c, hoje, s.scorers ?? []));
  }
  // Guarda 60 dias.
  await db.from("noticias").delete().lt("published_at", new Date(now - 60 * 86400000).toISOString());
  return new Response(JSON.stringify({ usados, feitas, notes }), { headers: { "Content-Type": "application/json" } });
});
