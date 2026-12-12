// Notícias de futebol: só título, fonte, hora e link para o jornal. Nunca textos nem imagens do jornal.
// Fontes com feed RSS público. A RTP, o Record e o zerozero ficaram de fora pelas regras de uso deles.
// A rede da Vercel guarda a resposta 10 minutos, por isso cada jornal recebe poucos pedidos.
const FONTES = [
  { nome: 'Maisfutebol', url: 'https://www.maisfutebol.iol.pt/rss.xml', host: /(^|\.)iol\.pt$/ },
  { nome: 'Bola na Rede', url: 'https://bolanarede.pt/feed/', host: /(^|\.)bolanarede\.pt$/ },
];
const MAX = 24, DIAS = 3;

const NOMES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', laquo: '«', raquo: '»', ndash: '–', mdash: '—', hellip: '…', lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”' };
const entidades = s => s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
  if (e[0] !== '#') return NOMES[e.toLowerCase()] ?? m;
  const n = /^#x/i.test(e) ? parseInt(e.slice(2), 16) : Number(e.slice(1));
  return n > 31 && n < 0x110000 ? String.fromCodePoint(n) : '';
});
const campo = (item, nome) => {
  const m = item.match(new RegExp(`<${nome}(?:\\s[^>]*)?>([\\s\\S]*?)</${nome}>`, 'i'));
  const bruto = m ? m[1] : '', cd = bruto.match(/<!\[CDATA\[([\s\S]*?)\]\]>/);
  return entidades(cd ? cd[1] : bruto).replace(/\s+/g, ' ').trim();
};
const ler = (xml, fonte, agora = Date.now()) => (xml.match(/<item[\s>][\s\S]*?<\/item>/gi) || []).map(i => {
  const t = campo(i, 'title'), d = Date.parse(campo(i, 'pubDate'));
  let u; try { u = new URL(campo(i, 'link')) } catch { return null }
  if (!t || !d || d > agora + 36e5 || d < agora - DIAS * 864e5 || !/^https?:$/.test(u.protocol) || !fonte.host.test(u.hostname)) return null;
  u.protocol = 'https:';
  return { t: t.slice(0, 220), u: u.href, f: fonte.nome, d: new Date(d).toISOString() };
}).filter(Boolean);

// Fotografias livres (Wikimedia Commons, ver creditos-fotos.html), escolhidas pelo clube que aparece primeiro no título.
// São ilustrativas: mostram o estádio do clube, não o momento da notícia.
const FOTOS = [
  [/\bBarcelona\b|\bBarça\b/, ['barcelona']],
  [/\bReal Madrid\b|\bmerengues\b/, ['realmadrid', 'realmadrid2']],
  [/\b(Atlético|Atl\.?) (de )?Madrid\b|\bcolchoneros\b/, ['atletico']],
  [/\bBenfica\b|\bencarnad[oa]s?\b|\báguias\b/, ['benfica', 'benfica2']],
  [/\bFC Porto\b|\bPorto\b(?! (Alegre|Santo|Rico))|\bdragões\b|\bportistas?\b/, ['porto', 'porto2']],
  [/\bSporting\b(?! (de )?(Gijón|Kansas|Braga|Covilhã))|\bAlvalade\b|\bleões\b/, ['sporting', 'sporting2']],
  [/\bBraga\b/, ['braga']],
  [/\bGuimarães\b|\bVitória SC\b|\bvimaranenses?\b/, ['guimaraes']],
  [/\bMan(chester|\.)? City\b/, ['mancity']],
  [/\bMan(chester|\.)? (United|Utd)\b/, ['manunited']],
  [/\bLiverpool\b/, ['liverpool', 'liverpool2']],
  [/\bChelsea\b/, ['chelsea']],
  [/\bArsenal\b/, ['arsenal']],
  [/\bTottenham\b|\bSpurs\b/, ['tottenham']],
  [/\bPSG\b|\bParis Saint-Germain\b|\bParis SG\b/, ['psg']],
  [/\bBayern\b/, ['bayern']],
  [/\bDortmund\b/, ['dortmund']],
  [/\bJuventus\b|\bJuve\b/, ['juventus']],
  [/\bInter\b(?! (Miami|de ))|\bAC Milan\b|\bMilan\b/, ['milao']],
  [/\bRoma\b|\bLazio\b/, ['roma']],
  [/\bNápoles\b|\bNapoli\b/, ['napoles']],
];
// Clube pela morada da notícia, quando o título não o diz.
const MORADA = { benfica: 3, 'fc-porto': 4, sporting: 5, 'sporting-cp': 5, 'sc-braga': 6, 'vitoria-sc': 7 };
const GERAIS = ['geral1', 'geral2', 'geral3', 'geral4', 'geral5', 'geral6', 'geral7'];
const OUTROS = /futsal|andebol|basquetebol|hóquei|voleibol|râguebi/i;
const ilustrar = lista => {
  const usadas = [];
  return lista.map(n => {
    let achada = null, pos = Infinity;
    if (!OUTROS.test(n.t)) {
      for (const [re, fotos] of FOTOS) { const p = n.t.search(re); if (p >= 0 && p < pos) { pos = p; achada = fotos } }
      if (!achada) for (const parte of new URL(n.u).pathname.split('/')) if (Object.hasOwn(MORADA, parte)) { achada = FOTOS[MORADA[parte]][1]; break }
    }
    // Começa por uma posição fixa por notícia e evita repetir uma fotografia usada há pouco.
    const opcoes = achada || GERAIS, h = [...n.u].reduce((s, c) => (s * 31 + c.charCodeAt(0)) >>> 0, 7);
    let i = h % opcoes.length;
    for (let k = 0; k < opcoes.length; k++) { const j = (h + k) % opcoes.length; if (!usadas.slice(-4).includes(opcoes[j])) { i = j; break } }
    usadas.push(opcoes[i]);
    return { ...n, i: opcoes[i] };
  });
};

const buscar = async f => {
  const r = await fetch(f.url, { signal: AbortSignal.timeout(7000), headers: { 'User-Agent': 'Mozilla/5.0 (compatible; leitor-rss/1.0)', Accept: 'application/rss+xml, application/xml' } });
  if (!r.ok) throw new Error(`${f.nome}: ${r.status}`);
  return ler(await r.text(), f);
};

module.exports = async (req, res) => {
  const partes = await Promise.allSettled(FONTES.map(buscar));
  partes.forEach(p => p.status === 'rejected' && console.error('noticias', p.reason?.message));
  const vistos = new Set();
  const itens = partes.flatMap(p => p.value || []).sort((a, b) => b.d.localeCompare(a.d))
    .filter(n => !vistos.has(n.u) && vistos.add(n.u)).slice(0, MAX);
  // Sem notícias devolve erro, para a rede continuar a servir a última lista boa.
  if (!itens.length) { res.setHeader('Cache-Control', 'no-store'); return res.status(502).json({ erro: 'sem notícias' }) }
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=600, stale-while-revalidate=86400, stale-if-error=86400');
  res.status(200).json({ em: new Date().toISOString(), itens: ilustrar(itens) });
};
module.exports.ler = ler;
module.exports.ilustrar = ilustrar;
