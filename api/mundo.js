// Jogos de todos os países num dia (?dia=2026-12-12) ou a decorrer (?dia=vivo), guardados pela função "mundo" do Supabase.
const DB = 'https://ueulmxornbtwnyhtaafk.supabase.co/rest/v1/';
const KEY = 'sb_publishable_ZEFZ6XbFauZp4NYFf9gnow_bU0KgWB1'; // chave pública, a mesma do site
const VIVOS = 's=in.(IN_PLAY,PAUSED,EXTRA_TIME,PENALTY_SHOOTOUT,SUSPENDED)';

module.exports = async (req, res) => {
  const dia = new URL(req.url, 'https://x').searchParams.get('dia') || '', t = Date.parse(dia + 'T00:00:00Z'), h = 36e5;
  if (dia !== 'vivo' && !(/^\d{4}-\d\d-\d\d$/.test(dia) && Math.abs(t - Date.now()) < 8 * 24 * h)) { res.setHeader('Cache-Control', 'no-store'); return res.status(400).json({ erro: 'dia' }); }
  const iso = x => new Date(x).toISOString();
  // O dia é o de Portugal: pede uma hora a mais de cada lado e o site acerta.
  const f = dia === 'vivo' ? `${VIVOS}&upd=gte.${iso(Date.now() - 15 * 6e4)}` : `d=gte.${iso(t - h)}&d=lt.${iso(t + 25 * h)}`;
  try {
    let l = [];
    for (let o = 0; o < 6000; o += 1000) { // a base de dados dá no máximo 1000 de cada vez
      const r = await fetch(`${DB}mundo_jogos?select=id,d,pais,liga,liga_id,c,f,s,m,gh,ga,ph,pa,upd&${f}&order=d,id&limit=1000&offset=${o}`, { headers: { apikey: KEY }, signal: AbortSignal.timeout(7000) });
      if (!r.ok) throw new Error(`base de dados: ${r.status}`);
      const p = await r.json(); l = l.concat(p); if (p.length < 1000) break;
    }
    const jogos = l.map(x => ({ id: 'm' + x.id, d: x.d, k: x.pais, l: 'm' + x.liga_id, n: x.liga, c: x.c, f: x.f, s: x.s, m: x.m, g: x.gh == null ? null : [x.gh, x.ga], p: x.ph == null ? null : [x.ph, x.pa], u: x.upd }));
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=45, stale-while-revalidate=60, stale-if-error=600');
    res.status(200).json({ jogos });
  } catch (e) {
    console.error('mundo', e); res.setHeader('Cache-Control', 'no-store'); res.status(502).json({ erro: 'sem jogos' });
  }
};
