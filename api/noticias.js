// Lista das notícias do TipsPro para a página inicial. São escritas pela função "noticias" do Supabase
// com os dados oficiais dos jogos e abrem sempre dentro do site.
const DB = 'https://ueulmxornbtwnyhtaafk.supabase.co/rest/v1/';
const KEY = 'sb_publishable_ZEFZ6XbFauZp4NYFf9gnow_bU0KgWB1'; // chave pública, a mesma do site

module.exports = async (req, res) => {
  try {
    const r = await fetch(`${DB}noticias?select=slug,title,league,image,published_at,kind&order=published_at.desc&limit=150`, { headers: { apikey: KEY }, signal: AbortSignal.timeout(7000) });
    if (!r.ok) throw new Error(`base de dados: ${r.status}`);
    const itens = (await r.json()).map(n => ({ t: n.title, u: `/noticia/${n.slug}`, f: n.league, d: n.published_at, i: n.image, k: n.kind }));
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=300, stale-while-revalidate=86400, stale-if-error=86400');
    res.status(200).json({ em: new Date().toISOString(), itens });
  } catch (e) {
    console.error('noticias', e); res.setHeader('Cache-Control', 'no-store'); res.status(502).json({ erro: 'sem notícias' });
  }
};
