// Resumos em vídeo dos jogos acabados, juntos pela função "videos" do Supabase. O vídeo abre no leitor oficial do YouTube.
const DB = 'https://ueulmxornbtwnyhtaafk.supabase.co/rest/v1/';
const KEY = 'sb_publishable_ZEFZ6XbFauZp4NYFf9gnow_bU0KgWB1'; // chave pública, a mesma do site

module.exports = async (req, res) => {
  try {
    const r = await fetch(`${DB}videos?select=v,jogo,canal,liga,c,f,gh,ga,d&order=d.desc,pub.desc&limit=120`, { headers: { apikey: KEY }, signal: AbortSignal.timeout(7000) });
    if (!r.ok) throw new Error(`base de dados: ${r.status}`);
    const videos = (await r.json()).map(x => ({ v: x.v, j: x.jogo, k: x.canal, n: x.liga, c: x.c, f: x.f, g: [x.gh, x.ga], d: x.d }));
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=120, stale-while-revalidate=600, stale-if-error=86400');
    res.status(200).json({ videos });
  } catch (e) {
    console.error('videos', e); res.setHeader('Cache-Control', 'no-store'); res.status(502).json({ erro: 'sem vídeos' });
  }
};
