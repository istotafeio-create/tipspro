// Notícias de futebol: só título, fonte, hora e link para o jornal. Nunca textos nem imagens.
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
  res.status(200).json({ em: new Date().toISOString(), itens });
};
module.exports.ler = ler;
