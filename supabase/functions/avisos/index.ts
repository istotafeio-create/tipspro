// TipsPro: avisos no telemóvel. O pg_cron chama esta função de minuto a minuto (ver supabase/avisos.sql).
// Compara os jogos da tabela "direto" com o que já tinha visto e avisa quem segue essas equipas:
// jogo quase a começar, golo e fim do jogo. Uma vez por dia avisa dos prognósticos novos.
// Cada aviso é cifrado para o aparelho (RFC 8291) e assinado com a chave do site (VAPID, RFC 8292).
import { createClient } from "npm:@supabase/supabase-js@2";

// ---- cifra e assinatura ----
const te = new TextEncoder();
const b64 = (b: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(b as ArrayBuffer))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const de64 = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
const junta = (...p: Uint8Array[]) => { const r = new Uint8Array(p.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of p) { r.set(x, i); i += x.length; } return r; };
const hkdf = async (sal: Uint8Array, chave: Uint8Array, info: Uint8Array, n: number) =>
  new Uint8Array(await crypto.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt: sal, info }, await crypto.subtle.importKey("raw", chave, "HKDF", false, ["deriveBits"]), n * 8));
const EC = { name: "ECDH", namedCurve: "P-256" }, ES = { name: "ECDSA", namedCurve: "P-256" };
async function cifra(texto: string, p256dh: string, auth: string) {
  const dele = de64(p256dh), par = await crypto.subtle.generateKey(EC, true, ["deriveBits"]) as CryptoKeyPair, meu = new Uint8Array(await crypto.subtle.exportKey("raw", par.publicKey));
  const comum = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: await crypto.subtle.importKey("raw", dele, EC, false, []) }, par.privateKey, 256));
  const ikm = await hkdf(de64(auth), comum, junta(te.encode("WebPush: info\0"), dele, meu), 32), sal = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(sal, ikm, te.encode("Content-Encoding: aes128gcm\0"), 16), iv = await hkdf(sal, ikm, te.encode("Content-Encoding: nonce\0"), 12);
  const c = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await crypto.subtle.importKey("raw", cek, "AES-GCM", false, ["encrypt"]), junta(te.encode(texto), new Uint8Array([2]))));
  return junta(sal, new Uint8Array([0, 0, 16, 0, meu.length]), meu, c);
}
async function assina(origem: string, privada: JsonWebKey, publica: string) {
  const corpo = b64(te.encode(JSON.stringify({ typ: "JWT", alg: "ES256" }))) + "." + b64(te.encode(JSON.stringify({ aud: origem, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: "https://www.tipsprobet.com" })));
  const k = await crypto.subtle.importKey("jwk", privada, ES, false, ["sign"]);
  return `vapid t=${corpo}.${b64(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, k, te.encode(corpo)))}, k=${publica}`;
}
// ---- textos: quase a começar, golo, fim do jogo, prognósticos (título e texto), avisos ligados (título e texto) ----
const TX: Record<string, string[]> = {
  pt: ["Começa daqui a pouco", "Golo!", "Fim do jogo", "Prognósticos de hoje", "Já há prognósticos novos para veres.", "Avisos ligados", "É assim que vais receber os avisos do TipsPro."],
  es: ["Empieza dentro de poco", "¡Gol!", "Final del partido", "Pronósticos de hoy", "Ya hay pronósticos nuevos.", "Avisos activados", "Así recibirás los avisos de TipsPro."],
  fr: ["Ça commence bientôt", "But !", "Fin du match", "Pronostics du jour", "De nouveaux pronostics sont disponibles.", "Notifications activées", "Voilà comment tu recevras les notifications de TipsPro."],
  en: ["Starting soon", "Goal!", "Full time", "Today's tips", "New tips are ready for you.", "Notifications on", "This is how TipsPro notifications will look."],
  de: ["Beginnt gleich", "Tor!", "Spielende", "Tipps für heute", "Neue Tipps sind da.", "Benachrichtigungen an", "So sehen die Benachrichtigungen von TipsPro aus."],
  it: ["Inizia tra poco", "Gol!", "Fine partita", "Pronostici di oggi", "Ci sono nuovi pronostici.", "Notifiche attivate", "Così riceverai le notifiche di TipsPro."],
  nl: ["Begint zo", "Doelpunt!", "Einde wedstrijd", "Tips van vandaag", "Er zijn nieuwe tips.", "Meldingen aan", "Zo zien de meldingen van TipsPro eruit."],
  pl: ["Zaraz się zaczyna", "Gol!", "Koniec meczu", "Typy na dziś", "Są już nowe typy.", "Powiadomienia włączone", "Tak będą wyglądać powiadomienia TipsPro."],
  ro: ["Începe în curând", "Gol!", "Final de meci", "Pronosticurile de azi", "Sunt pronosticuri noi.", "Notificări activate", "Așa vei primi notificările TipsPro."],
  tr: ["Birazdan başlıyor", "Gol!", "Maç bitti", "Bugünün tahminleri", "Yeni tahminler hazır.", "Bildirimler açık", "TipsPro bildirimleri böyle görünecek."],
  ru: ["Скоро начало", "Гол!", "Матч окончен", "Прогнозы на сегодня", "Появились новые прогнозы.", "Уведомления включены", "Так будут выглядеть уведомления TipsPro."],
  zh: ["即将开始", "进球！", "比赛结束", "今日预测", "新的预测已发布。", "通知已开启", "TipsPro 的通知会这样显示。"],
  ar: ["تبدأ بعد قليل", "هدف!", "نهاية المباراة", "توقعات اليوم", "توجد توقعات جديدة.", "تم تفعيل الإشعارات", "هكذا ستصلك إشعارات TipsPro."],
};
const VIVO = /^(IN_PLAY|PAUSED|EXTRA_TIME|PENALTY_SHOOTOUT|SUSPENDED)$/;
type Visto = { g: number[] | null; s: string; a?: number };
type Aviso = { tipo: number; j: any };
// O que mudou desde a última vez. Sem memória recente do jogo não há aviso, para nunca avisar de coisas antigas.
function novidades(jogos: any[], antes: Record<string, Visto>, agora: number) {
  const depois: Record<string, Visto> = {}, avisos: Aviso[] = [];
  for (const j of jogos) {
    const p = antes[j.id], v: Visto = { g: j.g, s: j.s, a: p?.a }, falta = Date.parse(j.d) - agora;
    if (p) {
      if (!p.a && /TIMED|SCHEDULED/.test(j.s) && falta > 0 && falta <= 15 * 60000) { avisos.push({ tipo: 0, j }); v.a = 1; }
      const soma = (g: number[] | null) => g ? g[0] + g[1] : 0;
      if (j.s === "FINISHED" && p.s !== "FINISHED") { if (j.g && VIVO.test(p.s) || j.g && agora - Date.parse(j.d) < 5 * 3600000) avisos.push({ tipo: 2, j }); }
      else if (VIVO.test(j.s) && soma(j.g) > soma(p.g)) avisos.push({ tipo: 1, j });
    } else if (falta > 0 && falta <= 15 * 60000) v.a = 1;
    depois[j.id] = v;
  }
  return { depois, avisos };
}
const mensagem = (a: Aviso, l: string) => {
  const t = TX[l] ?? TX.en, { j } = a, r = j.g ? `${j.c} ${j.g[0]}-${j.g[1]} ${j.f}` : `${j.c} - ${j.f}`;
  return { t: a.tipo === 1 ? `${t[1]} ${r}` : r, b: a.tipo === 1 ? String(j.n ?? "") : a.tipo === 0 ? t[0] : t[2] + (j.p ? ` (${j.p[0]}-${j.p[1]} pen.)` : ""), u: "/#golopro", k: "jogo-" + j.id };
};

const secretKey = (() => {
  try { const k = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}"); if (k.default) return k.default as string; } catch (_) { /* usa a chave antiga */ }
  return Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
})();
const db = createClient(Deno.env.get("SUPABASE_URL")!, secretKey, { auth: { persistSession: false } });
const json = (o: unknown) => new Response(JSON.stringify(o), { headers: { "Content-Type": "application/json" } });

Deno.serve(async () => {
  const agora = Date.now(), iso = new Date(agora).toISOString();
  let { data: ch } = await db.from("avisos_chave").select("publica,privada").eq("id", 1).maybeSingle();
  if (!ch) {
    const par = await crypto.subtle.generateKey(ES, true, ["sign", "verify"]) as CryptoKeyPair;
    await db.from("avisos_chave").insert({ id: 1, publica: b64(await crypto.subtle.exportKey("raw", par.publicKey)), privada: await crypto.subtle.exportKey("jwk", par.privateKey) });
    ch = (await db.from("avisos_chave").select("publica,privada").eq("id", 1).single()).data;
  }
  const { data: di } = await db.from("direto").select("jogos").eq("id", 1).maybeSingle();
  const jogos = ((di?.jogos ?? []) as any[]).filter((j) => j.c !== "A definir" && j.f !== "A definir");
  const { data: es, error } = await db.from("avisos_estado").select("em,jogos,dia").eq("id", 1).maybeSingle();
  if (error || !ch) return json({ erro: error?.message ?? "sem chave" });
  const recente = es && agora - Date.parse(es.em) < 10 * 60000;
  const { depois, avisos } = novidades(jogos, recente ? es.jogos : {}, agora);
  // Uma vez por dia, depois de saírem os prognósticos da manhã.
  const hoje = iso.slice(0, 10);
  let dicas = false;
  if (es?.dia !== hoje && iso.slice(11, 16) >= "07:10" && iso.slice(11, 13) < "20") {
    const { count } = await db.from("tips").select("id", { count: "exact", head: true }).eq("published", true).gte("created_at", hoje + "T06:30:00Z");
    dicas = !!count;
  }
  // Guarda antes de enviar: se algo falhar a meio, ninguém recebe o mesmo aviso duas vezes.
  const { error: eg } = await db.from("avisos_estado").upsert({ id: 1, em: iso, jogos: depois, dia: dicas ? hoje : es?.dia ?? null });
  if (eg) return json({ erro: eg.message });
  if (new Date(agora).getUTCMinutes() === 0) {
    const eq = new Map<string, any>();
    for (const j of jogos) for (const n of [j.c, j.f]) if (!eq.has(n) || j.l !== "CL") eq.set(n, { nome: n, liga: j.l, em: iso });
    const { data: ha } = await db.from("avisos_equipas").select("nome,liga");
    const tem = new Map((ha ?? []).map((e) => [e.nome, e.liga]));
    await db.from("avisos_equipas").upsert([...eq.values()].map((e) => e.liga === "CL" && tem.has(e.nome) ? { ...e, liga: tem.get(e.nome) } : e));
  }

  const env: { s: any; m: { t: string; b: string; u: string; k: string } }[] = [];
  const CAMPOS = "endpoint,p256dh,auth,lingua,equipas,dicas,novo";
  const { data: novos } = await db.from("avisos").update({ novo: false }).eq("novo", true).select(CAMPOS);
  for (const s of novos ?? []) { const t = TX[s.lingua] ?? TX.en; env.push({ s, m: { t: t[5], b: t[6], u: "/#avisos", k: "ligado" } }); }
  if (avisos.length) {
    const nomes = [...new Set(avisos.flatMap((a) => [a.j.c, a.j.f]))];
    for (let de = 0; ; de += 1000) {
      const { data } = await db.from("avisos").select(CAMPOS).overlaps("equipas", nomes).order("endpoint").range(de, de + 999);
      for (const s of data ?? []) for (const a of avisos) if (s.equipas.includes(a.j.c) || s.equipas.includes(a.j.f)) env.push({ s, m: mensagem(a, s.lingua) });
      if ((data?.length ?? 0) < 1000) break;
    }
  }
  if (dicas) for (let de = 0; ; de += 1000) {
    const { data } = await db.from("avisos").select(CAMPOS).eq("dicas", true).order("endpoint").range(de, de + 999);
    for (const s of data ?? []) { const t = TX[s.lingua] ?? TX.en; env.push({ s, m: { t: t[3], b: t[4], u: "/#prognosticos", k: "dicas" } }); }
    if ((data?.length ?? 0) < 1000) break;
  }

  const ass = new Map<string, Promise<string>>(), mortos = new Set<string>(), erros: Record<string, number> = {};
  let ok = 0, i = 0;
  const envia = async () => {
    while (i < env.length) {
      const { s, m } = env[i++], o = new URL(s.endpoint).origin;
      if (!ass.has(o)) ass.set(o, assina(o, ch!.privada, ch!.publica));
      try {
        const r = await fetch(s.endpoint, { method: "POST", redirect: "manual", signal: AbortSignal.timeout(10000), body: await cifra(JSON.stringify(m), s.p256dh, s.auth),
          headers: { Authorization: await ass.get(o)!, "Content-Encoding": "aes128gcm", "Content-Type": "application/octet-stream", TTL: m.k === "dicas" ? "28800" : "1800", Urgency: m.k === "dicas" ? "normal" : "high" } });
        await r.body?.cancel();
        if (r.ok) ok++; else { erros[r.status] = (erros[r.status] ?? 0) + 1; if (r.status === 404 || r.status === 410) mortos.add(s.endpoint); }
      } catch (_) { erros.rede = (erros.rede ?? 0) + 1; }
    }
  };
  await Promise.all(Array.from({ length: 20 }, envia));
  // Aparelhos que desligaram os avisos ou apagaram a app.
  for (const e of mortos) await db.from("avisos").delete().eq("endpoint", e);
  return json({ jogos: jogos.length, avisos: avisos.length, dicas, enviados: ok, apagados: mortos.size, erros });
});
