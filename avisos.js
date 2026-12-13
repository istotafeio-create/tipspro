// Avisos no telemóvel (#avisos): escolher equipas e ligar as notificações do navegador. Não precisa de conta.
// Quem envia é a função "avisos" do Supabase (supabase/functions/avisos), e quem mostra é o sw.js.
(function(){
const css=`.av{max-width:760px;margin-bottom:34px}.avc{padding:18px;border:1px solid var(--line2);border-radius:18px;background:var(--card);margin:0 0 18px}.avc p{margin:0 0 12px;line-height:1.5}.avc p:last-child{margin:0}.avc.on{border-color:rgba(46,232,143,.55);background:linear-gradient(100deg,rgba(46,232,143,.14),rgba(46,232,143,.03))}.avc h2{margin:0 0 8px;font-size:20px}.avc .btn,.avc .ghost{min-height:50px;justify-content:center;width:100%}
.av .avd{display:flex;flex-direction:row;justify-content:flex-start;gap:12px;align-items:center;min-height:48px;cursor:pointer;font-weight:600}.av .avd input{width:24px;height:24px;flex:none;accent-color:var(--acc)}.ave{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 14px}.ave button{min-height:44px;padding:8px 14px;border-radius:99px;background:var(--card2);border:1px solid var(--line2);color:var(--ink);font-size:15px;font-weight:600;touch-action:manipulation}.ave button[aria-pressed=true]{background:var(--acc);border-color:var(--acc);color:#04130b}.ave button[aria-pressed=true]::before{content:"✓ "}
.av details{border-top:1px solid var(--line)}.av summary{display:flex;align-items:center;min-height:50px;font-weight:700;cursor:pointer}.av input[type=search]{width:100%;margin:0 0 12px}.av [hidden]{display:none!important}`;
const LIGAS=[['PPL','Liga Portugal'],['CL','Liga dos Campeões'],['PL','Premier League'],['PD','LaLiga'],['SA','Serie A'],['BL1','Bundesliga'],['FL1','Ligue 1'],['DED','Eredivisie'],['ELC','Championship'],['BSA','Brasileirão']];
let el=null,x=null,chave=null,equipas=null,sub,ocupado=false,relogio=0;
const le=()=>{try{return{eq:[],dicas:true,...JSON.parse(localStorage.tpAvisos||'{}')}}catch(e){return{eq:[],dicas:true}}};
const poe=v=>{try{localStorage.tpAvisos=JSON.stringify(v)}catch(e){}};
const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||/Mac/.test(navigator.platform)&&navigator.maxTouchPoints>1,instalada=navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
const pode='serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
const lingua=()=>(document.documentElement.lang||'pt').slice(0,2).toLowerCase();
const bytes=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const reg=()=>Promise.race([navigator.serviceWorker.ready,new Promise((_,r)=>setTimeout(()=>r(Error('sw')),8000))]);
const dados=async()=>{if(chave&&equipas)return;const{data,error}=await x.sb.rpc('avisos_dados');if(error)throw error;chave=data.chave;equipas=data.equipas||[]};
const envia=async()=>{const v=le(),{error}=await x.sb.rpc('avisos_guardar',{p_endpoint:sub.endpoint,p_p256dh:b64(sub.getKey('p256dh')),p_auth:b64(sub.getKey('auth')),p_lingua:lingua(),p_equipas:v.eq.slice(0,30),p_dicas:!!v.dicas});if(error)throw error};
const estado=async()=>{if(!pode){sub=null;return}try{sub=Notification.permission==='granted'?await(await reg()).pushManager.getSubscription():null}catch(e){sub=null}};
const liga=async()=>{if(ocupado)return;ocupado=true;desenha();
 try{const p=await Notification.requestPermission();if(p==='granted'){await dados();if(!chave)throw Error('chave');const r=await reg();sub=await r.pushManager.getSubscription();
   if(sub&&b64(sub.options.applicationServerKey||new Uint8Array())!==chave){await sub.unsubscribe();sub=null}
   sub=sub||await r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:bytes(chave)});
   try{await envia()}catch(e){await sub.unsubscribe();sub=null;throw e}
   poe({...le(),on:1});x.toast('Avisos ligados. O primeiro chega dentro de um minuto.')}}
 catch(e){x.toast('Não foi possível ligar os avisos')}ocupado=false;desenha()};
const desliga=async()=>{if(ocupado||!sub)return;ocupado=true;desenha();const e=sub.endpoint;
 try{await x.sb.rpc('avisos_apagar',{p_endpoint:e});await sub.unsubscribe();sub=null;poe({...le(),on:0});x.toast('Avisos desligados')}catch(q){x.toast('Não foi possível desligar os avisos')}ocupado=false;desenha()};
const mudou=()=>{clearTimeout(relogio);if(!sub)return;relogio=setTimeout(()=>envia().then(()=>x.toast('Escolhas guardadas'),()=>x.toast('Não foi possível guardar as escolhas')),900)};
const cartao=()=>{
 if(ios&&!instalada)return`<div class="avc"><h2>Primeiro, põe o TipsPro no ecrã principal</h2><p>No iPhone, os avisos só funcionam com a app no ecrã principal.</p><p>No iPhone, abre o site no <b>Safari</b>, carrega em <b>Partilhar</b> (o quadrado com a seta para cima) e depois em <b>Adicionar ao ecrã principal</b>.</p><p>Depois abre o TipsPro pelo ícone novo e volta a esta página para ligar os avisos.</p></div>`;
 if(!pode)return'<div class="avc"><p>Este navegador não recebe avisos. Experimenta no Chrome, no Edge ou no Firefox.</p></div>';
 if(Notification.permission==='denied')return'<div class="avc"><p>Os avisos do TipsPro estão bloqueados neste aparelho. Autoriza-os nas definições e volta a esta página.</p></div>';
 if(sub===undefined)return'<div class="avc"><p>A carregar…</p></div>';
 return sub?`<div class="avc on"><h2>Avisos ligados neste aparelho</h2><p>Podes mudar as equipas quando quiseres. Fica tudo guardado sozinho.</p><button type="button" class="ghost" data-v="0"${ocupado?' disabled':''}>Desligar avisos</button></div>`
  :`<div class="avc"><h2>Avisos desligados</h2><p>Escolhe as tuas equipas e carrega no botão. O telemóvel pergunta se autorizas.</p><button type="button" class="btn big" data-v="1"${ocupado?' disabled':''}>Ligar avisos</button></div>`};
const bt=(n,on)=>`<button type="button" data-e="${x.esc(n)}" aria-pressed="${on}">${x.esc(n)}</button>`;
const desenha=()=>{if(!el||!el.isConnected)return;const v=le(),ab=new Set([...el.querySelectorAll('details[open]')].map(d=>d.dataset.l)),primeira=!el.querySelector('details'),busca=el.querySelector('input[type=search]')?.value||'';
 const f=document.activeElement,fe=el.contains(f)?f.dataset.e:'';
 el.innerHTML=`<a class="jgv avv" href="#golopro">GoloPro</a><div class="head"><h1>Avisos no telemóvel</h1><span class="note">Sabe quando as tuas equipas jogam e marcam, mesmo com a app fechada. É grátis.</span></div><div class="av">${cartao()}
<div class="avc"><h2>O que queres receber</h2><label class="avd"><input type="checkbox" data-c="1"${v.dicas?' checked':''}><span>Prognósticos novos, uma vez por dia</span></label><p class="note">Das equipas que escolheres: jogo quase a começar, golos e resultado final. Os golos podem chegar com alguns minutos de atraso.</p></div>
<h2 class="sec">As minhas equipas</h2><div class="ave" data-m="1">${v.eq.map(n=>bt(n,true)).join('')||'<span class="note">Ainda não escolheste nenhuma equipa.</span>'}</div>
${equipas?`<input type="search" placeholder="Procurar equipa" aria-label="Procurar equipa" autocomplete="off" value="${x.esc(busca)}">${LIGAS.map(([l,n],i)=>{const q=equipas.filter(e=>e[1]===l);return q.length?`<details data-l="${l}"${ab.has(l)||primeira&&!i?' open':''}><summary>${n}</summary><div class="ave">${q.map(e=>bt(e[0],v.eq.includes(e[0]))).join('')}</div></details>`:''}).join('')}`:'<p class="note">A carregar as equipas…</p>'}</div>`;
 if(busca)filtra(busca);if(fe)[...el.querySelectorAll('[data-e]')].find(b=>b.dataset.e===fe)?.focus({preventScroll:true})};
const simples=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
const filtra=t=>{const q=simples(t.trim());el.querySelectorAll('details').forEach(d=>{let n=0;d.querySelectorAll('button').forEach(b=>{const s=!q||simples(b.dataset.e+' '+b.textContent).includes(q);b.hidden=!s;n+=s});d.hidden=!n;if(q)d.open=!!n})};
const clique=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.v){b.dataset.v==='1'?liga():desliga();return}
 const n=b.dataset.e;if(!n)return;const v=le(),i=v.eq.indexOf(n);if(i>=0)v.eq.splice(i,1);else{if(v.eq.length>29){x.toast('Podes escolher até 30 equipas');return}v.eq.push(n)}poe(v);desenha();mudou()};
const ouve=()=>{el.addEventListener('click',clique);el.addEventListener('input',e=>{if(e.target.type==='search')filtra(e.target.value)});el.addEventListener('change',e=>{if(e.target.dataset.c){poe({...le(),dicas:e.target.checked});mudou()}})};
async function montar(caixa,ferramentas){x=ferramentas;el=caixa;if(!document.getElementById('avCss')){const s=document.createElement('style');s.id='avCss';s.textContent=css+'.avv{display:inline-flex;align-items:center;gap:8px;min-height:44px;color:var(--acc);font-weight:700;text-decoration:none}.avv::before{content:"";width:9px;height:9px;border:solid currentColor;border-width:0 0 2px 2px;transform:rotate(45deg)}[dir=rtl] .avv::before{transform:rotate(225deg)}';document.head.append(s)}
 desenha();ouve();await Promise.all([dados().catch(()=>{equipas=equipas||[]}),estado()]);desenha()}
// Ao abrir a app: se os avisos estavam ligados, confirma que o endereço e a língua continuam certos.
async function renova(ferramentas){x=x||ferramentas;if(!pode||Notification.permission!=='granted'||!le().on)return;
 try{await dados();const r=await reg();sub=await r.pushManager.getSubscription()||await r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:bytes(chave)});await envia()}catch(e){}}
window.Avisos={montar,renova};
})();
