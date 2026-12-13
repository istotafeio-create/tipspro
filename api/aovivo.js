// Jogos em direto nos canais oficiais do YouTube, juntos pela função "aovivo" do Supabase.
const DB = 'https://ueulmxornbtwnyhtaafk.supabase.co/rest/v1/';
const KEY = 'sb_publishable_ZEFZ6XbFauZp4NYFf9gnow_bU0KgWB1'; // chave pública, a mesma do site

// Países onde o canal não deixa ver (confirmado a 13/12/2026). Nos outros canais dá em todo o lado.
const FECHADO = { "Barclays Women's Super League": 'AE,AT,AU,BD,BH,BN,BR,CA,CH,CN,DE,DJ,DK,DZ,EG,ER,ET,GB,HK,ID,IE,IN,IQ,JO,JP,KH,KM,KW,LA,LB,LI,LK,LY,MA,MR,MV,MY,NO,NP,NZ,OM,PH,PS,QA,SA,SD,SE,SG,SO,SS,SY,TH,TL,TN,US,YE' };

// Canais com os direitos das grandes ligas: só dão nestes países (confirmado a 13/12/2026).
const SO = { 'LiveModeTV': 'PT', 'CazéTV': 'BR', 'Zack Nani': 'AQ,BE,BL,CA,FR,GF,GP,LU,MC,MF,MQ,NC,PF,PM,RE,WF,YT' };

module.exports = async (req, res) => {
  try {
    const pais = String(req.headers['x-vercel-ip-country'] || '');
    const r = await fetch(`${DB}aovivo?select=v,canal,liga,c,f,d&d=gt.${new Date(Date.now() - 140 * 60000).toISOString()}&order=d.asc&limit=60`, { headers: { apikey: KEY }, signal: AbortSignal.timeout(7000) });
    if (!r.ok) throw new Error(`base de dados: ${r.status}`);
    const jogos = (await r.json()).filter(x => !SO[x.canal] || SO[x.canal].split(',').includes(pais)).filter(x => !(FECHADO[x.canal] || '').split(',').includes(pais || '-')).map(x => ({ v: x.v, k: x.canal, n: x.liga, c: x.c, f: x.f, d: x.d, ...(SO[x.canal] && { g: 1 }) })).sort((a, b) => Date.parse(a.d) - Date.parse(b.d) || (b.g || 0) - (a.g || 0));
    res.setHeader('Vary', 'X-Vercel-IP-Country');
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=60, stale-while-revalidate=120');
    res.status(200).json({ jogos });
  } catch (e) {
    console.error('aovivo', e); res.setHeader('Cache-Control', 'no-store'); res.status(502).json({ erro: 'sem diretos' });
  }
};
