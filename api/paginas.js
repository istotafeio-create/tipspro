// Páginas que o Google lê: uma por liga, uma por jogo e o mapa do site.
// Usa só dados públicos. O palpite aparece apenas depois de o jogo acabar, tal como no histórico.
const SITE = 'https://www.tipsprobet.com';
const DB = 'https://ueulmxornbtwnyhtaafk.supabase.co/rest/v1/';
const KEY = 'sb_publishable_ZEFZ6XbFauZp4NYFf9gnow_bU0KgWB1'; // chave pública, a mesma do site
const TZ = 'Europe/Lisbon';

const LIGAS = {
  'liga-portugal': { n: 'Liga Portugal', t: 'O campeonato português junta Benfica, FC Porto e Sporting a equipas que pontuam muito em casa. O fator casa pesa, por isso o modelo olha em separado para os golos marcados e sofridos em casa e fora.' },
  'premier-league': { n: 'Premier League', t: 'A primeira divisão inglesa tem 20 equipas e jogos muito equilibrados. Mesmo os favoritos perdem pontos fora, e é por isso que cada prognóstico mostra o nível de confiança.' },
  'laliga': { n: 'LaLiga', t: 'A primeira divisão espanhola, com Real Madrid, Barcelona e Atlético de Madrid. A diferença entre o topo e o fundo da tabela costuma notar-se mais nos jogos em casa.' },
  'serie-a': { n: 'Serie A', t: 'A primeira divisão italiana, conhecida pela organização defensiva. Aqui o modelo compara os golos sofridos de cada equipa com a média da liga antes de escolher entre vitória e número de golos.' },
  'bundesliga': { n: 'Bundesliga', t: 'A primeira divisão alemã tem 18 equipas e costuma ser uma das grandes ligas europeias com mais golos por jogo, o que favorece os prognósticos de mais de 2,5 golos.' },
  'ligue-1': { n: 'Ligue 1', t: 'A primeira divisão francesa, com 18 equipas. O PSG domina, mas os jogos entre equipas do meio da tabela são muito disputados e pedem atenção à forma em casa e fora.' },
  'eredivisie': { n: 'Eredivisie', t: 'A primeira divisão dos Países Baixos, com Ajax, PSV e Feyenoord. É um campeonato aberto e ofensivo, onde as duas equipas marcam com frequência.' },
  'championship': { n: 'Championship', t: 'A segunda divisão inglesa tem 24 equipas e 46 jornadas. É longa e imprevisível, por isso o modelo só escolhe os jogos em que encontra uma vantagem clara.' },
  'liga-dos-campeoes': { n: 'Liga dos Campeões', t: 'A principal prova europeia de clubes. Há menos jogos por equipa do que num campeonato, por isso o modelo é mais prudente e puxa os números para a média da competição.' },
  'nhl': { n: 'NHL', h: 1, t: 'A liga norte-americana de hóquei no gelo tem jogos quase todos os dias. Os prognósticos de vitória contam com o prolongamento, e os de golos usam a linha de 5,5.' },
};
const slugDe = Object.fromEntries(Object.entries(LIGAS).map(([s, l]) => [l.n, s]));

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const slug = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const data = (d, o) => new Intl.DateTimeFormat('pt-PT', { timeZone: TZ, ...o }).format(new Date(d));
const dia = d => data(d, { day: 'numeric', month: 'long', year: 'numeric' });
const diaHora = d => `${data(d, { weekday: 'long', day: 'numeric', month: 'long' })}, ${data(d, { hour: '2-digit', minute: '2-digit' })}`;
const ymd = d => new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(new Date(d));
const urlJogo = t => `/prognostico/${slug(`${t.home} ${t.away}`)}-${ymd(t.starts_at)}-${t.id.slice(0, 8)}`;
const json = o => JSON.stringify(o).replace(/</g, '\\u003c');
const segredo = t => (Array.isArray(t.tip_secrets) ? t.tip_secrets[0] : t.tip_secrets) || null;

const CAMPOS = 'id,sport,league,home,away,starts_at,type,conf,status,score,preview,created_at,tip_secrets(pick,why)';
const ler = async q => {
  const r = await fetch(`${DB}tips?select=${CAMPOS}&published=eq.true&legs=is.null&source_id=not.is.null&${q}`, { headers: { apikey: KEY } });
  if (!r.ok) throw new Error(`base de dados: ${r.status}`);
  return r.json();
};

const CSS = `:root{color-scheme:dark}*{box-sizing:border-box}html{background:#060a13}body::before{content:"";position:fixed;z-index:-1;inset:0;height:100vh;height:100lvh;background:linear-gradient(180deg,rgba(5,9,18,.45) 0%,rgba(5,9,18,.76) 45%,rgba(5,9,18,.86) 100%),url(/fundo/estadio.webp) center/cover no-repeat;pointer-events:none}@media(max-width:700px){body::before{background-image:linear-gradient(180deg,rgba(5,9,18,.45) 0%,rgba(5,9,18,.76) 45%,rgba(5,9,18,.86) 100%),url(/fundo/estadio-m.webp)}}body{margin:0;color:#eef4ff;font:16px/1.6 Inter,system-ui,-apple-system,"Segoe UI",sans-serif}a{color:#2ee88f}header{border-bottom:1px solid #1d2a44}header div,main,footer div{max-width:860px;margin:auto;padding:16px max(4vw,16px)}header div{display:flex;justify-content:space-between;align-items:center;gap:12px}.logo{font-weight:800;font-size:22px;color:#eef4ff;text-decoration:none}.logo b{color:#2ee88f}.btn{display:inline-block;background:linear-gradient(135deg,#2ee88f,#16c2a3);color:#04130b;font-weight:700;text-decoration:none;padding:11px 18px;border-radius:12px}.abas{display:flex;gap:4px}.abas a{display:flex;align-items:center;gap:7px;color:#9fb0cc;text-decoration:none;font-weight:600;font-size:14.5px;padding:9px 11px;border-radius:10px;white-space:nowrap}.abas svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex:none}.abas a:hover,.abas a[aria-current]{color:#eef4ff}.abas a[aria-current]{background:rgba(46,232,143,.12);box-shadow:inset 0 0 0 1px rgba(46,232,143,.28)}@media(max-width:760px){body{padding-bottom:76px}.abas{position:fixed;left:0;right:0;bottom:0;z-index:9;background:#060a13;border-top:1px solid #1d2a44;padding:6px 6px calc(6px + env(safe-area-inset-bottom))}.abas a{flex:1 1 auto;flex-direction:column;gap:3px;font-size:10px;line-height:1.5;padding:6px 1px}.abas svg{width:22px;height:22px}}nav.mig{font-size:14px;color:#9fb0cc;margin:8px 0}h1{font-size:clamp(27px,5vw,40px);line-height:1.15;margin:10px 0 12px}h2{font-size:23px;margin:34px 0 10px}.m{color:#9fb0cc}.c{display:block;background:#0f1930;border:1px solid #1d2a44;border-radius:16px;padding:16px 18px;margin:0 0 12px}a.c{color:inherit;text-decoration:none}a.c:hover{border-color:#2ee88f}.c b{font-size:18px}.ok{color:#2ee88f;font-weight:700}.ko{color:#ff7a80;font-weight:700}.ligas{display:flex;flex-wrap:wrap;gap:8px;padding:0;list-style:none}.ligas a{display:block;padding:9px 14px;border:1px solid #1d2a44;border-radius:999px;text-decoration:none;background:#0f1930}.foto{display:block;width:100%;height:auto;aspect-ratio:16/9;object-fit:cover;border-radius:16px;margin:14px 0 4px;background:#0f1930}.leg{font-size:13px;color:#9fb0cc;margin:0 0 18px}.placar{display:flex;align-items:center;justify-content:center;gap:14px;text-align:center;background:#0f1930;border:1px solid #1d2a44;border-radius:16px;padding:18px 14px;margin:20px 0}.placar span{flex:1;font-weight:700;font-size:18px}.placar b{font-size:38px;color:#2ee88f;white-space:nowrap;line-height:1.1}.placar small{display:block;font-size:13px;color:#9fb0cc;font-weight:400}table{width:100%;border-collapse:collapse;font-size:15px;margin:8px 0 18px}th,td{padding:9px 8px;border-bottom:1px solid #1d2a44;text-align:right}th{color:#9fb0cc;font-weight:500;font-size:13px}th.e,td.e{text-align:left}tr.on td{background:#12243a;font-weight:700}.ns{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,360px),1fr));gap:12px}a.n{display:flex;background:#0f1930;border:1px solid #1d2a44;border-radius:14px;overflow:hidden;color:inherit;text-decoration:none;min-height:104px}a.n:hover{border-color:#2ee88f}a.n img{width:118px;height:auto;align-self:stretch;object-fit:cover;flex:none}a.n span{padding:12px 14px;font-weight:600;line-height:1.35}a.n small{display:block;color:#9fb0cc;font-weight:400;margin-top:6px}footer{border-top:1px solid #1d2a44;margin-top:40px;font-size:14px;color:#9fb0cc}`;

// O mesmo menu da página inicial, para o leitor andar sempre dentro do site.
const ABAS = [
  ['/#prognosticos', 'Prognósticos', 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8l3.8 2.8-1.5 4.4H9.7l-1.5-4.4z'],
  ['/#golopro', 'GoloPro', 'M5.6 5.6a9 9 0 0 0 0 12.8M18.4 5.6a9 9 0 0 1 0 12.8M8.5 8.5a5 5 0 0 0 0 7M15.5 8.5a5 5 0 0 1 0 7M12 11.5v1'],
  ['/#ver', 'Em direto', 'M4 5h16a1.500 1.500 0 0 1 1.500 1.500v9a1.500 1.500 0 0 1-1.500 1.500H4a1.500 1.500 0 0 1-1.500-1.500v-9A1.500 1.500 0 0 1 4 5zM8.500 20.500h7M10 8.200v5.600l4.800-2.800z'],
  ['/#noticias', 'Notícias', 'M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-2 2M7.5 9h6M7.5 12.5h6M7.5 16h4'],
  ['/#historico', 'Histórico', 'M5 20v-8M12 20V4M19 20v-11'],
  ['/#jogo', 'Minijogos', 'M7 7h10a5 5 0 0 1 5 5v2.500a3 3 0 0 1-5.400 1.800L15.500 15h-7l-1.100 1.300A3 3 0 0 1 2 14.500V12a5 5 0 0 1 5-5zM8 9.500v4M6 11.500h4M16.500 11.500h.010'],
  ['/#moedas', 'Moedas', 'M3 7h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 7l12-3v3M16.5 13.5h.500'],
];
const pagina = ({ titulo, desc, caminho, corpo, ld = [], indexar = true }) => `<!DOCTYPE html>
<html lang="pt-PT"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="google-adsense-account" content="ca-pub-1038089328883522">
<script src="/idioma.js?v=15"></script><title>${esc(titulo)}</title><meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${SITE}${esc(caminho)}"><meta name="robots" content="${indexar ? 'index, follow, max-image-preview:large' : 'noindex, follow'}">
<meta property="og:type" content="website"><meta property="og:site_name" content="TipsPro"><meta property="og:locale" content="pt_PT"><meta property="og:url" content="${SITE}${esc(caminho)}"><meta property="og:title" content="${esc(titulo)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${SITE}/og-image.png"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/icon.svg" type="image/svg+xml"><meta name="theme-color" content="#060a13"><style>${CSS}</style>
${ld.map(o => `<script type="application/ld+json">${json({ '@context': 'https://schema.org', ...o })}</script>`).join('')}</head>
<body><header><div><a class="logo" href="/">Tips<b>Pro</b></a><nav class="abas" aria-label="Secções">${ABAS.map(([u, t, i]) => `<a href="${u}"${/^\/notici/.test(caminho) && t === 'Notícias' || /^\/prognostico/.test(caminho) && t === 'Prognósticos' ? ' aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${i}"/></svg>${t}</a>`).join('')}</nav><span data-lingua></span></div></header><main>${corpo}</main>
<footer><div><p><b>18+ | Joga com responsabilidade.</b> Os prognósticos são opiniões baseadas em estatística e não garantem resultados. O TipsPro não aceita apostas nem tem ligação a casas de apostas. Ajuda: em França, Joueurs Info Service, 09 74 75 13 13; em Portugal, SICAD, linha 1414.</p><p><a href="/noticias">Notícias</a> · <a href="/prognosticos">Prognósticos por liga</a> · <a href="/#historico">Histórico</a> · <a href="/privacidade.html">Privacidade</a></p></div></footer></body></html>`;

const migalhas = itens => ({
  html: `<nav class="mig" aria-label="Caminho">${itens.map(([n, u], i) => i < itens.length - 1 ? `<a href="${u}">${esc(n)}</a> › ` : esc(n)).join('')}</nav>`,
  ld: { '@type': 'BreadcrumbList', itemListElement: itens.map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: SITE + u })) },
});
const listaLigas = () => `<ul class="ligas">${Object.entries(LIGAS).map(([s, l]) => `<li><a href="/prognosticos/${s}">${l.n}</a></li>`).join('')}</ul>`;
const cartao = t => `<a class="c" href="${urlJogo(t)}"><b>${esc(t.home)} x ${esc(t.away)}</b><br><span class="m">${esc(t.league)} · ${esc(diaHora(t.starts_at))} · Confiança ${t.conf}/5</span></a>`;
const resultado = t => {
  const s = segredo(t);
  return `<a class="c" href="${urlJogo(t)}"><b>${esc(t.home)} ${esc((t.score || '').replace('-', ' - ') || 'x')} ${esc(t.away)}</b><br><span class="m">${esc(dia(t.starts_at))}${s ? ` · Prognóstico: ${esc(s.pick)}` : ''} · </span><span class="${t.status === 'ganhou' ? 'ok' : 'ko'}">${t.status === 'ganhou' ? 'Acertou' : 'Falhou'}</span></a>`;
};
const naoHa = () => ({ codigo: 404, html: pagina({ titulo: 'Página não encontrada | TipsPro', desc: 'Esta página não existe.', caminho: '/prognosticos', indexar: false, corpo: `<h1>Página não encontrada</h1><p>Este prognóstico já não existe. Vê os jogos de cada liga:</p>${listaLigas()}` }) });
const futuros = () => `status=eq.pendente&starts_at=gt.${new Date().toISOString()}&order=starts_at.asc`;

const ligas = async () => {
  const jogos = await ler(`${futuros()}&limit=60`), m = migalhas([['TipsPro', '/'], ['Prognósticos por liga', '/prognosticos']]);
  return { html: pagina({
    titulo: 'Prognósticos de futebol por liga: hoje e amanhã | TipsPro',
    desc: 'Prognósticos de futebol e NHL por liga: Liga Portugal, Premier League, LaLiga, Serie A, Bundesliga, Ligue 1 e mais. Atualizados todos os dias às 8h.',
    caminho: '/prognosticos', ld: [m.ld],
    corpo: `${m.html}<h1>Prognósticos de futebol por liga</h1><p>O TipsPro publica todos os dias às 8h (hora de França) prognósticos para os jogos de hoje e de amanhã. Cada escolha vem de um modelo estatístico que compara os golos marcados e sofridos em casa e fora. Todos os resultados ficam num histórico público, com os acertos e as falhas.</p>${listaLigas()}<h2>Próximos jogos</h2>${jogos.map(cartao).join('') || '<p>Os próximos prognósticos saem às 8h.</p>'}`,
  }) };
};

const liga = async s => {
  const l = Object.hasOwn(LIGAS, s) ? LIGAS[s] : null; if (!l) return naoHa();
  const f = `league=eq.${encodeURIComponent(l.n)}`;
  const [prox, fim] = await Promise.all([ler(`${f}&${futuros()}&limit=30`), ler(`${f}&status=neq.pendente&order=starts_at.desc&limit=40`)]);
  const g = fim.filter(t => t.status === 'ganhou').length;
  const m = migalhas([['TipsPro', '/'], ['Prognósticos por liga', '/prognosticos'], [l.n, `/prognosticos/${s}`]]);
  return { html: pagina({
    titulo: `Prognósticos ${l.n}: hoje e amanhã | TipsPro`,
    desc: `Prognósticos ${l.n} para os jogos de hoje e de amanhã, com estatísticas das equipas, nível de confiança e histórico público de resultados.`,
    caminho: `/prognosticos/${s}`, ld: [m.ld],
    corpo: `${m.html}<h1>Prognósticos ${esc(l.n)}</h1><p>${esc(l.t)}</p><h2>Próximos jogos</h2>${prox.map(cartao).join('') || `<p>Não há prognósticos ativos para ${esc(l.n)}. Os novos saem todos os dias às 8h, quando o modelo encontra jogos com vantagem.</p>`}${fim.length ? `<h2>Últimos resultados</h2><p>${g} de ${fim.length} ${fim.length === 1 ? 'prognóstico certo' : 'prognósticos certos'} nos últimos jogos fechados.</p>${fim.slice(0, 15).map(resultado).join('')}` : ''}<h2>Como são feitos</h2><p>O modelo usa a distribuição de Poisson sobre os golos que cada equipa marca e sofre ${l.h ? 'em casa e fora' : 'em casa e fora, com mais prudência quando há poucos jogos'}. Só entram os jogos em que a probabilidade passa um mínimo. Nenhum modelo garante resultados.</p><h2>Outras ligas</h2>${listaLigas()}`,
  }) };
};

const jogo = async s => {
  const x = /-([0-9a-f]{8})$/.exec(s || ''); if (!x) return naoHa();
  const [t] = await ler(`id=gte.${x[1]}-0000-0000-0000-000000000000&id=lte.${x[1]}-ffff-ffff-ffff-ffffffffffff&limit=1`);
  if (!t) return naoHa();
  const u = urlJogo(t); if (u !== `/prognostico/${s}`) return { para: u };
  const ls = slugDe[t.league], fim = t.status !== 'pendente', sec = fim ? segredo(t) : null, n = `${t.home} x ${t.away}`;
  const outros = ls ? (await ler(`league=eq.${encodeURIComponent(t.league)}&${futuros()}&id=neq.${t.id}&limit=5`)) : [];
  const m = migalhas([['TipsPro', '/'], ['Prognósticos por liga', '/prognosticos'], ...(ls ? [[t.league, `/prognosticos/${ls}`]] : []), [n, u]]);
  const recente = Date.now() - new Date(t.starts_at) < 30 * 86400000;
  return { html: pagina({
    titulo: fim ? `${n}: resultado ${t.score || ''} e prognóstico | TipsPro` : `Prognóstico ${n} (${data(t.starts_at, { day: 'numeric', month: 'long' })}) | TipsPro`,
    desc: fim ? `${n}, ${t.league}, ${dia(t.starts_at)}: resultado, prognóstico do TipsPro e análise estatística.` : `Prognóstico ${n} para ${t.league}, ${diaHora(t.starts_at)}. Golos marcados e sofridos, posição na tabela e nível de confiança.`,
    caminho: u, indexar: !!t.preview && recente,
    ld: [m.ld, { '@type': 'SportsEvent', name: n, startDate: t.starts_at, sport: ({ hoquei: 'Ice hockey', basquetebol: 'Basketball', tenis: 'Tennis', andebol: 'Handball', americano: 'American football', basebol: 'Baseball', raguebi: 'Rugby' })[t.sport] || 'Soccer', homeTeam: { '@type': 'SportsTeam', name: t.home }, awayTeam: { '@type': 'SportsTeam', name: t.away } }],
    corpo: `${m.html}<h1>${fim ? `${esc(n)}: resultado e prognóstico` : `Prognóstico ${esc(n)}`}</h1><p class="m">${esc(t.league)} · ${esc(diaHora(t.starts_at))} (hora de Portugal)</p>
${fim ? `<div class="c"><b>Resultado: ${esc(t.score || 'por confirmar')}</b><br>${sec ? `Prognóstico: ${esc(sec.pick)} · ` : ''}<span class="${t.status === 'ganhou' ? 'ok' : 'ko'}">${t.status === 'ganhou' ? 'Acertou' : 'Falhou'}</span></div>` : ''}
<h2>Estatísticas das equipas</h2><p>${esc(t.preview || 'A análise deste jogo está na app.')}</p>${sec && sec.why ? `<h2>O que dizia o modelo</h2><p>${esc(t.preview ? sec.why.replace(t.preview, '').trim() : sec.why)}</p>` : ''}
${fim ? '' : `<h2>O nosso prognóstico</h2><div class="c"><b>Confiança ${t.conf} de 5</b><p>O palpite e a probabilidade estão na app. Cria uma conta grátis e recebe 5 moedas para abrir prognósticos.</p><a class="btn" href="/">Ver o prognóstico</a></div>`}
${outros.length ? `<h2>Mais jogos: ${esc(t.league)}</h2>${outros.map(cartao).join('')}` : ''}${ls ? `<p><a href="/prognosticos/${ls}">Todos os prognósticos ${esc(t.league)}</a></p>` : ''}`,
  }) };
};

// ---------- Notícias ----------
const lerNoticias = async q => {
  const r = await fetch(`${DB}noticias?${q}`, { headers: { apikey: KEY } });
  if (!r.ok) throw new Error(`base de dados: ${r.status}`);
  return r.json();
};
const img = i => (/^[a-z0-9]+$/.test(i || '') ? `/noticias/${i}.webp` : '/noticias/geral1.webp');
const cartaoN = n => `<a class="n" href="/noticia/${esc(n.slug)}"><img src="${img(n.image)}" alt="" width="720" height="405" loading="lazy"><span>${esc(n.title)}<small>${esc(n.league)} · ${esc(data(n.published_at, { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }))}</small></span></a>`;
const bloco = b => {
  if (b.t === 'p') return `<p>${esc(b.x)}</p>`;
  if (b.t === 'h') return `<h2>${esc(b.x)}</h2>`;
  if (b.t === 'placar') return `<div class="placar"><span>${esc(b.casa)}</span><b>${+b.g[0]} - ${+b.g[1]}<small>${b.int ? `Intervalo: ${+b.int[0]}-${+b.int[1]}` : ''}${b.pen ? `Penáltis: ${+b.pen[0]}-${+b.pen[1]}` : ''}</small></b><span>${esc(b.fora)}</span></div>`;
  if (b.t === 'tabela') return `<h2>${esc(b.titulo)}</h2><table><thead><tr><th>#</th><th class="e">Equipa</th><th>Jogos</th><th>Golos +/-</th><th>Pontos</th></tr></thead><tbody>${b.linhas.map(l => `<tr${l.on ? ' class="on"' : ''}><td>${+l.p}</td><td class="e">${esc(l.n)}</td><td>${+l.j}</td><td>${+l.dg > 0 ? '+' : ''}${+l.dg}</td><td>${+l.pts}</td></tr>`).join('')}</tbody></table>`;
  if (b.t === 'jogos') return `<table><thead><tr><th class="e">Hora</th><th class="e">Jogo</th></tr></thead><tbody>${b.itens.map(j => `<tr><td class="e">${esc(j.h)}</td><td class="e">${esc(j.c)}${j.pc ? ` <span class="m">(${+j.pc}.º)</span>` : ''} x ${esc(j.f)}${j.pf ? ` <span class="m">(${+j.pf}.º)</span>` : ''}</td></tr>`).join('')}</tbody></table>`;
  if (b.t === 'marcadores') return `<table><thead><tr><th class="e">Jogador</th><th class="e">Equipa</th><th>Golos</th></tr></thead><tbody>${b.itens.map(x => `<tr><td class="e">${esc(x.n)}</td><td class="e">${esc(x.e)}</td><td>${+x.g}</td></tr>`).join('')}</tbody></table>`;
  if (b.t === 'resultados') return `<table><thead><tr><th class="e">Casa</th><th>Resultado</th><th class="e">Fora</th></tr></thead><tbody>${b.itens.map(j => `<tr><td class="e">${esc(j.c)}</td><td style="white-space:nowrap"><b>${+j.g[0]} - ${+j.g[1]}</b>${j.p ? ` <span class="m">(${+j.p[0]}-${+j.p[1]} pen.)</span>` : ''}</td><td class="e">${esc(j.f)}</td></tr>`).join('')}</tbody></table>`;
  return '';
};
// Resumo oficial do jogo, no leitor do YouTube. Só contacta o YouTube quando a pessoa carrega no botão.
const videoDe = async id => {
  try { const r = await fetch(`${DB}videos?select=v,canal&jogo=eq.${id}&canal=not.in.(%22sport%20tv%22,LALIGA)&limit=1`, { headers: { apikey: KEY }, signal: AbortSignal.timeout(4000) }); const [x] = r.ok ? await r.json() : []; return x && /^[\w-]{11}$/.test(x.v) ? x : null; } catch { return null; }
};
const blocoVideo = x => `<div style="margin:18px 0"><button class="btn" type="button" style="border:0;cursor:pointer;font:inherit;font-weight:700" onclick="var f=document.createElement('iframe');f.src='https://www.youtube-nocookie.com/embed/${x.v}?autoplay=1&amp;playsinline=1&amp;rel=0&amp;hl='+(window.LANG||'pt');f.title='Resumo em vídeo';f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';f.style.cssText='display:block;width:100%;aspect-ratio:16/9;border:0;border-radius:14px;background:#000';this.replaceWith(f)">▶ Ver o resumo do jogo em vídeo</button><p class="leg">Vídeo oficial de ${esc(x.canal)}, no YouTube.</p></div>`;
const noticia = async s => {
  if (!/^[a-z0-9-]{3,120}$/.test(s)) return naoHa();
  const [n] = await lerNoticias(`select=*&slug=eq.${s}&limit=1`);
  if (!n) return naoHa();
  const mais = await lerNoticias(`select=slug,title,league,image,published_at&slug=neq.${s}&order=published_at.desc&limit=6`);
  const jid = (String(n.source_id).match(/^jogo:(\d+)$/) || [])[1], vid = jid ? await videoDe(jid) : null;
  const ls = slugDe[n.league], u = `/noticia/${s}`, m = migalhas([['TipsPro', '/'], ['Notícias', '/noticias'], [n.title, u]]);
  return { html: pagina({
    titulo: `${n.title} | TipsPro`, desc: n.summary, caminho: u, indexar: n.kind === 'cronica',
    ld: [m.ld, { '@type': 'NewsArticle', headline: n.title.slice(0, 110), description: n.summary, datePublished: n.published_at, inLanguage: 'pt-PT', image: [SITE + img(n.image)], mainEntityOfPage: SITE + u, author: { '@type': 'Organization', name: 'TipsPro', url: SITE }, publisher: { '@type': 'Organization', name: 'TipsPro', logo: { '@type': 'ImageObject', url: `${SITE}/icon-512.png` } } }],
    corpo: `${m.html}<article><h1>${esc(n.title)}</h1><p class="m">${esc(n.league)} · ${esc(diaHora(n.published_at))} (hora de Portugal) · TipsPro</p><img class="foto" src="${img(n.image)}" alt="" width="720" height="405"><p class="leg">Fotografia ilustrativa. <a href="/creditos-fotos.html">Créditos</a></p>${vid ? blocoVideo(vid) : ''}${(n.body || []).map(bloco).join('')}<p class="leg">Notícia escrita automaticamente pelo TipsPro com dados dos jogos.${n.kind === 'resumo' ? '' : ' Classificação à hora da notícia. Football data provided by the Football-Data.org API.'}</p></article>${ls ? `<p><a class="btn" href="/prognosticos/${ls}">Prognósticos ${esc(n.league)}</a></p>` : ''}${mais.length ? `<h2>Mais notícias</h2><div class="ns">${mais.map(cartaoN).join('')}</div>` : ''}`,
  }) };
};
const noticias = async () => {
  const l = await lerNoticias('select=slug,title,league,image,published_at&order=published_at.desc&limit=60'), m = migalhas([['TipsPro', '/'], ['Notícias', '/noticias']]);
  return { html: pagina({
    titulo: 'Notícias de futebol: resultados, classificações e jogos de hoje | TipsPro', desc: 'Notícias de futebol do TipsPro: crónicas dos jogos, classificações, jogos do dia e melhores marcadores das principais ligas.', caminho: '/noticias', ld: [m.ld],
    corpo: `${m.html}<h1>Notícias de futebol</h1><p>Resultados, classificações, jogos do dia e marcadores e resumos de todos os países.</p>${l.length ? `<div class="ns">${l.map(cartaoN).join('')}</div>` : '<p>As próximas notícias saem quando acabarem os jogos.</p>'}<p class="leg" style="margin-top:22px">Fotografias ilustrativas. <a href="/creditos-fotos.html">Créditos</a></p>`,
  }) };
};

const sitemap = async () => {
  const cron = await lerNoticias('select=slug,published_at&kind=eq.cronica&order=published_at.desc&limit=800').catch(() => []);
  const jogos = await ler(`preview=not.is.null&starts_at=gt.${new Date(Date.now() - 29 * 86400000).toISOString()}&order=starts_at.desc&limit=1000`);
  const hoje = ymd(Date.now());
  const l = [['/', hoje], ['/prognosticos', hoje], ['/noticias', hoje], ...cron.map(n => [`/noticia/${n.slug}`, ymd(n.published_at)]), ...Object.keys(LIGAS).map(s => [`/prognosticos/${s}`, hoje]),
    ...jogos.map(t => [urlJogo(t), ymd(t.status === 'pendente' ? t.created_at : t.starts_at)]), ['/privacidade.html', '2026-12-13']];
  return { tipo: 'application/xml; charset=utf-8', html: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${l.map(([u, d]) => `<url><loc>${SITE}${esc(u)}</loc><lastmod>${d}</lastmod></url>`).join('\n')}\n</urlset>` };
};

module.exports = async (req, res) => {
  const q = new URL(req.url, SITE).searchParams, p = q.get('p'), s = q.get('s') || '';
  try {
    const r = p === 'sitemap' ? await sitemap() : p === 'ligas' ? await ligas() : p === 'liga' ? await liga(s) : p === 'jogo' ? await jogo(s) : p === 'noticia' ? await noticia(s) : p === 'noticias' ? await noticias() : naoHa();
    if (r.para) { res.statusCode = 301; res.setHeader('Location', r.para); return res.end(); }
    res.statusCode = r.codigo || 200;
    res.setHeader('Content-Type', r.tipo || 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=600, stale-while-revalidate=3600');
    res.end(r.html);
  } catch (e) {
    console.error(e); res.statusCode = 503; res.setHeader('Retry-After', '300'); res.setHeader('Content-Type', 'text/plain; charset=utf-8'); res.end('Volta a tentar daqui a pouco.');
  }
};
