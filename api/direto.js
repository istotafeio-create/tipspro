// Jogos de ontem, hoje e próximos dias, com os resultados que a função "direto" do Supabase vai guardando.
const DB = 'https://ueulmxornbtwnyhtaafk.supabase.co/rest/v1/';
const KEY = 'sb_publishable_ZEFZ6XbFauZp4NYFf9gnow_bU0KgWB1'; // chave pública, a mesma do site

module.exports = async (req, res) => {
  try {
    const r = await fetch(`${DB}direto?select=em,jogos&id=eq.1`, { headers: { apikey: KEY }, signal: AbortSignal.timeout(7000) });
    if (!r.ok) throw new Error(`base de dados: ${r.status}`);
    const [d] = await r.json();
    if (!d) throw new Error('sem dados');
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=20, stale-while-revalidate=20, stale-if-error=600');
    res.status(200).json(d);
  } catch (e) {
    console.error('direto', e); res.setHeader('Cache-Control', 'no-store'); res.status(502).json({ erro: 'sem jogos' });
  }
};
