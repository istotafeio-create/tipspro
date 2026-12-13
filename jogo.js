// Jogo dos penáltis. Carregado só quando se abre a página #jogo. O index.html passa as ferramentas em Jogo.montar(caixa, x).
(function(){
const BOLA_V=.5;                       // segundos que a bola demora a chegar à baliza
let ativo=false,ganhou=null,raf=0;
// Regras (sem sorte): x de -1 a 1 entre os postes, y de 0 (relva) a 1 (barra).
const regra=(x,y,kx,nivel)=>{
 const ax=Math.abs(x);
 if((ax>.965&&ax<1.035&&y<1.03)||(y>.95&&y<1.05&&ax<1.03))return{t:'Ao poste!',p:0};
 if(ax>=1||y>=1)return{t:'Para fora!',p:0};
 const anda=Math.min(.62,.26+nivel*.025),dx=Math.max(0,Math.abs(x-kx)-anda);
 if((dx/.24)**2+((y-.4)/.5)**2<1)return{t:'Defendeu!',p:0,def:true};
 return ax>.7&&y>.64?{t:'Na gaveta!',p:3}:{t:'Golo!',p:ax>.7||y>.7?2:1}};
const volta=n=>Math.max(.95,2.1-n*.07);  // segundos de uma passagem completa da mira
const html=`<div class="head"><h1>Jogo dos penáltis</h1><span class="note">Três falhas e acaba. Quanto mais marcas, mais rápido fica.</span></div>
<div class="jg"><div class="jgq"><div class="jgp" aria-live="polite"><span><small>Pontos</small><b id="jgPts">0</b></span><span id="jgTreino" hidden>Treino</span><span><small>Falhas</small><b id="jgF">○○○</b></span></div>
<canvas id="jgC" role="img" aria-label="Jogo dos penáltis"></canvas>
<div class="jgm" id="jgM"></div>
<button type="button" class="btn big" id="jgR" hidden>Rematar</button></div>
<aside><h2 class="sec">Os melhores da semana</h2><ol class="jgt" id="jgT"></ol>
<h2 class="sec">Como se joga</h2><p class="note">Carrega uma vez para parar a mira no lado e outra vez para parar na altura.</p><p class="note">Um golo vale 1 ponto. Junto ao poste ou à barra vale 2. No canto de cima vale 3.</p><p class="note">O jogo é só por diversão: não dá moedas nem prémios. A classificação recomeça todas as segundas-feiras.</p></aside></div>`;
const css=`.jg{display:grid;grid-template-columns:minmax(0,1.7fr) minmax(260px,1fr);gap:26px;align-items:start;margin-bottom:34px}.jgq{position:relative;border:1px solid var(--line2);border-radius:20px;overflow:hidden;background:#07101f}
.jgq canvas{display:block;width:100%;touch-action:manipulation;cursor:pointer;user-select:none;-webkit-user-select:none}.jgp{display:flex;justify-content:space-between;align-items:center;padding:10px 14px;gap:6px;white-space:nowrap}.jgp>span{flex:none}.jgp small{color:var(--mute);margin-inline-end:6px}#jgF{font-size:20px!important}.jgp b{font:800 26px/1 "Barlow Condensed",Inter}#jgF{color:var(--loss);letter-spacing:2px}#jgTreino{font-size:12px;font-weight:700;color:#04130b;background:var(--acc);border-radius:99px;padding:3px 8px}
#jgR{display:block;width:calc(100% - 24px);margin:12px;min-height:58px;font-size:20px}.jgq.fim #jgR[hidden]{display:block;visibility:hidden}.jgq:not(.fim) #jgR[hidden],#jgTreino[hidden],.jgm[hidden]{display:none}.jgm{position:absolute;inset:48px 0 0;display:flex;flex-direction:column;gap:12px;align-items:center;justify-content:center;background:rgba(5,9,18,.72);text-align:center;padding:16px}.jgm b{font:800 40px/1 "Barlow Condensed",Inter}.jgm button{justify-content:center;text-align:center;min-width:min(100%,270px);min-height:52px}.jgm .pt{font:800 62px/.9 "Barlow Condensed",Inter;color:var(--acc)}
.jgt{list-style:none;margin:0 0 28px;padding:0;display:grid;gap:6px}.jgt li{display:flex;gap:12px;align-items:center;padding:10px 14px;border:1px solid var(--line);border-radius:12px;background:var(--card)}.jgt li>i{font:800 20px/1 "Barlow Condensed",Inter;width:22px;color:var(--gold);font-style:normal}.jgt li>b{margin-inline-start:auto;font:800 22px/1 "Barlow Condensed",Inter}.jgt li.eu{border-color:var(--acc);background:rgba(46,232,143,.1)}
@media(max-width:820px){.jg{grid-template-columns:minmax(0,1fr)}}`;
function montar(el,x){
 if(!document.getElementById('jgCss')){const s=document.createElement('style');s.id='jgCss';s.textContent=css;document.head.append(s)}
 el.innerHTML=html;cancelAnimationFrame(raf);ativo=false;
 const $=i=>document.getElementById(i),cv=$('jgC'),g=cv.getContext('2d'),T=x.T;
 let W=0,H=0,d=1;const mede=()=>{d=Math.min(2,devicePixelRatio||1);W=cv.clientWidth||340;H=Math.round(Math.max(270,Math.min(W*.68,440)));cv.style.height=H+'px';cv.width=W*d;cv.height=H*d};
 mede();const ro=new ResizeObserver(()=>{if(cv.clientWidth!==W)mede()});ro.observe(cv);
 const fundo=new Image;fundo.src='/fundo/estadio-m.webp';
 let j=novo();let msg=null;
 function novo(){return{id:null,pts:0,f:0,rem:0,golos:0,fase:'espera',t:0,kt:Math.random()*6,mx:0,my:0,tx:0,ty:0,kx:0,dir:0}}
 const geo=()=>{const gw=Math.min(W*.8,H*1.36),gh=gw/2.75,by=H*.62;return{gw,gh,by,cx:W/2,X:v=>W/2+v*gw/2,Y:v=>by-v*gh}};
 const placar=()=>{$('jgPts').textContent=j.pts;$('jgF').textContent=[0,1,2].map(i=>i<j.f?'●':'○').join("")};
 const mesa=(h,fim)=>{const m=$('jgM');m.parentNode.classList.toggle('fim',!!fim);m.hidden=!h;m.innerHTML=h||'';$('jgR').hidden=!!h};
 const botoes='<button type="button" class="btn big" id="jgPaga">Jogar a sério · 1 moeda</button><button type="button" class="ghost" id="jgLivre">Treinar grátis</button>';
 const menu=()=>mesa(botoes);
 const arranca=(id)=>{j=novo();j.id=id;j.fase='x';msg=null;ativo=true;$('jgTreino').hidden=!!id;placar();mesa('');$('jgR').focus({preventScroll:true})};
 const acaba=async()=>{const f=j;f.fase='fim';ativo=false;mesa(`<b>Fim do jogo</b><span class="pt">${f.pts}</span><span class="note">${f.id?'Pontos':'Treino: os pontos não contam para a classificação.'}</span>${botoes}`,1);
  if(f.id){const{error}=await x.sb.rpc('jogo_acabar',{p_id:f.id,p_pontos:f.pts,p_remates:f.rem});if(error)x.toast('Não foi possível guardar os pontos');top()}};
 const top=async()=>{const{data,error}=await x.sb.rpc('jogo_top');const l=$('jgT');if(!l)return;
  l.innerHTML=(!error&&data||[]).map((r,i)=>`<li class="${r.eu?'eu':''}"><i>${i+1}</i><span>${r.eu?'<span>Tu</span> · ':''}<span>Craque</span> ${+r.n}</span><b>${+r.pontos}</b></li>`).join('')||'<li class="note">Ainda ninguém jogou esta semana.</li>'};
 const remata=()=>{if(j.fase==='x'){j.tx=j.mx;j.fase='y';j.t=0;return}
  if(j.fase!=='y')return;j.ty=j.my;j.fase='bola';j.t=0;j.k0=j.kx;j.r=regra(j.tx,j.ty,j.kx,j.golos);
  // O desenho segue a regra: as luvas chegam exatamente até onde o guarda-redes consegue defender.
  const chega=Math.min(.62,.26+j.golos*.025)+.2,dif=j.tx-j.kx,vai=Math.min(Math.abs(dif),chega);j.dir=Math.sign(dif);j.ang=Math.min(1,vai/.5)*1.15;j.k1=j.kx+j.dir*Math.max(0,vai-.52);
  const mao=2.05*Math.cos(j.ang)/2.44,alvo=j.r.def?j.ty:Math.min(.8,j.ty-.24);j.baixo=j.ang<.6&&alvo<.45;j.sobe=j.baixo?0:Math.max(0,Math.min(.4,alvo-mao))};
 const resolve=()=>{const r=j.r;j.rem++;j.fase='mostra';j.t=0;msg=r;
  if(r.p){j.pts+=r.p;j.golos++;try{navigator.vibrate&&navigator.vibrate(r.p>2?[40,40,80]:40)}catch(e){}}else j.f++;placar()};
 const passo=dt=>{j.t+=dt;j.kt+=dt;
  const n=j.golos;
  if(j.fase==='x'||j.fase==='y'||j.fase==='espera')j.kx=Math.sin(j.kt*(1.5+Math.min(1.6,n*.07)))*.42;
  if(j.fase==='x')j.mx=Math.sin(j.t/volta(n)*2*Math.PI)*1.12;
  else if(j.fase==='y')j.my=.58-Math.cos(j.t/volta(n)*2*Math.PI)*.56;
  else if(j.fase==='bola'&&j.t>=BOLA_V)resolve();
  else if(j.fase==='mostra'&&j.t>1.1){msg=null;if(j.f>=3)acaba();else{j.fase='x';j.t=0;j.kt=Math.asin(Math.max(-1,Math.min(1,j.kx/.42)))/(1.5+Math.min(1.6,j.golos*.07));j.dir=0}}};
 const guarda=(o,kx,e)=>{// e: 0 de pé, 1 esticado
  const u=o.gh/2.44,cx=o.X(kx),s=j.dir;
  g.save();g.translate(cx,o.by-e*(j.sobe||0)*o.gh);g.rotate(s*e*(j.ang||0));
  g.lineCap='round';g.fillStyle='rgba(0,0,0,.35)';if(!e){g.beginPath();g.ellipse(0,1,u*.5,u*.09,0,0,7);g.fill()}
  g.strokeStyle='#111a2c';g.lineWidth=u*.2;g.beginPath();g.moveTo(-u*.12,-u*.78);g.lineTo(-u*.2,-u*.08);g.moveTo(u*.12,-u*.78);g.lineTo(u*.2,-u*.08);g.stroke();
  g.strokeStyle='#ffc940';g.lineWidth=u*.17;const by=-u*1.32,mao=e?j.baixo?-u*(.95-.6*e):-u*(.95+1.1*Math.min(1,e*2)):-u*.95,mx=e?.2:.52;g.beginPath();g.moveTo(-u*.2,by);g.lineTo(-u*mx,mao);g.moveTo(u*.2,by);g.lineTo(u*mx,mao);g.stroke();
  g.fillStyle='#ffc940';g.beginPath();g.roundRect(-u*.27,-u*1.45,u*.54,u*.75,u*.12);g.fill();
  g.fillStyle='#fff';g.beginPath();g.arc(-u*mx,mao,u*.11,0,7);g.arc(u*mx,mao,u*.11,0,7);g.fill();
  g.fillStyle='#e5b48c';g.beginPath();g.arc(0,-u*1.67,u*.18,0,7);g.fill();g.fillStyle='#2a1c14';g.beginPath();g.arc(0,-u*1.71,u*.18,Math.PI,0);g.fill();g.restore()};
 const bola=(px,py,r,a)=>{g.save();g.translate(px,py);g.rotate(a);g.fillStyle='#fff';g.beginPath();g.arc(0,0,r,0,7);g.fill();g.clip();g.fillStyle='#141c2c';
  for(let i=-1;i<5;i++){const q=i*Math.PI*2/5,R=i<0?0:r*.86;g.beginPath();for(let k=0;k<5;k++){const w=k*Math.PI*2/5-Math.PI/2+(i<0?0:q),z=r*.34;g.lineTo(Math.cos(q)*R+Math.cos(w)*z,Math.sin(q)*R+Math.sin(w)*z)}g.fill()}g.restore()};
 const pinta=()=>{const o=geo();g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,W,H);
  g.fillStyle='#0a1426';g.fillRect(0,0,W,H);
  if(fundo.naturalWidth){const z=Math.max(W/fundo.naturalWidth,o.by/fundo.naturalHeight)*1.05;g.globalAlpha=.75;g.drawImage(fundo,(W-fundo.naturalWidth*z)/2,0,fundo.naturalWidth*z,fundo.naturalHeight*z);g.globalAlpha=1}
  const rl=g.createLinearGradient(0,o.by,0,H);rl.addColorStop(0,'#12683a');rl.addColorStop(1,'#0c4526');g.fillStyle=rl;g.fillRect(0,o.by-2,W,H);
  g.fillStyle='rgba(255,255,255,.05)';for(let i=0;i<4;i+=2)g.fillRect(0,o.by+(H-o.by)*i/4,W,(H-o.by)/4);
  g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=2;g.beginPath();g.moveTo(0,o.by);g.lineTo(W,o.by);g.stroke();
  const golo=j.fase==='mostra'&&msg&&msg.p,p=golo?Math.sin(Math.min(1,j.t*3)*Math.PI)*8:0;
  g.fillStyle='rgba(5,10,20,.38)';g.fillRect(o.X(-1),o.Y(1),o.gw,o.gh);
  g.strokeStyle='rgba(255,255,255,.3)';g.lineWidth=1;g.beginPath();
  const puxa=(vx,vy)=>{const a=o.X(vx),b=o.Y(vy);if(!p)return[a,b];const ex=vx-j.tx,ey=(vy-j.ty)*.4,f=Math.exp(-(ex*ex*9+ey*ey*50))*p;return[a+ex*f*2,b-f]};
  for(let i=0;i<=20;i++)for(let k=0;k<8;k++){g.moveTo(...puxa(-1+i/10,k/8));g.lineTo(...puxa(-1+i/10,(k+1)/8))}
  for(let k=0;k<=8;k++)for(let i=0;i<20;i++){g.moveTo(...puxa(-1+i/10,k/8));g.lineTo(...puxa(-1+(i+1)/10,k/8))}g.stroke();
  const tb=Math.min(1,j.fase==='bola'?j.t/BOLA_V:j.fase==='mostra'?1:0),e=j.fase==='bola'||j.fase==='mostra'?1-(1-tb)**2:0;
  const atras=j.fase==='mostra'&&golo,sx=W/2,sy=H-Math.max(26,H*.08),r0=Math.max(13,H*.045);
  const desenhaBola=()=>{let px=sx,py=sy,r=r0,a=0;
   if(tb>0){const ax=o.X(j.tx),ay=o.Y(j.ty);px=sx+(ax-sx)*tb;py=sy+(ay-sy)*tb-Math.sin(tb*Math.PI)*H*.06;r=r0*(1-.5*tb);a=tb*7;
    if(j.fase==='mostra'){const q=Math.min(1,j.t/.55);if(golo)py=ay+(o.by-r-ay)*q*q;else if(msg&&msg.def){px=ax+(ax-o.X(j.k1)>=0?1:-1)*q*o.gw*.1;py=ay+(o.by+8-ay)*q*q}else if(msg&&msg.t==='Ao poste!'){px=ax+(W/2-ax)*q*.35;py=ay+(H*.8-ay)*q}else{r*=1-q*.5;py=ay-q*14}}}
   if(!tb){g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(px,py+r*.9,r,r*.25,0,0,7);g.fill()}bola(px,py,r,a)};
  if(atras)desenhaBola();
  guarda(o,e?j.k0+(j.k1-j.k0)*e:j.kx,e);
  g.strokeStyle='#fff';g.lineWidth=Math.max(5,o.gw*.016);g.lineJoin='round';g.beginPath();g.moveTo(o.X(-1),o.by);g.lineTo(o.X(-1),o.Y(1));g.lineTo(o.X(1),o.Y(1));g.lineTo(o.X(1),o.by);g.stroke();
  if(!atras)desenhaBola();
  const mira=(v,h)=>{g.strokeStyle='#2ee88f';g.lineWidth=3;g.setLineDash([7,6]);g.beginPath();g.moveTo(o.X(v),o.by);g.lineTo(o.X(v),o.Y(1.16));g.stroke();g.setLineDash([]);if(h!=null){g.fillStyle='rgba(46,232,143,.25)';g.beginPath();g.arc(o.X(v),o.Y(h),15,0,7);g.fill();g.stroke();g.fillStyle='#2ee88f';g.beginPath();g.arc(o.X(v),o.Y(h),4,0,7);g.fill()}};
  if(j.fase==='x')mira(j.mx);if(j.fase==='y')mira(j.tx,j.my);
  g.textAlign='center';g.direction=document.documentElement.lang==='ar'?'rtl':'ltr';
  const esc=(s,y,tam,cor)=>{g.font=`800 ${tam}px "Barlow Condensed",Inter,sans-serif`;g.lineWidth=tam*.16;g.strokeStyle='rgba(4,8,16,.85)';g.lineJoin='round';g.strokeText(s,W/2,y);g.fillStyle=cor;g.fillText(s,W/2,y)};
  if(j.fase==='x')esc(T('Escolhe o lado'),o.by+(H-o.by)*.42,Math.max(19,W*.034),'#eaf0fa');
  if(j.fase==='y')esc(T('Escolhe a altura'),o.by+(H-o.by)*.42,Math.max(19,W*.034),'#eaf0fa');
  if(msg)esc(T(msg.t)+(msg.p?'  +'+msg.p:''),o.by+(H-o.by)*.5,Math.max(34,W*.075),msg.p?'#2ee88f':'#ff6b72')};
 let antes=0;const ciclo=t=>{if(!cv.isConnected){ativo=false;ro.disconnect();document.removeEventListener('keydown',tecla);return}const dt=Math.min(.05,(t-antes)/1000||0);antes=t;if(j.fase!=='fim')passo(dt);pinta();raf=requestAnimationFrame(ciclo)};
 const tecla=e=>{if(e.code==='Space'&&ativo&&!e.repeat&&e.target.id!=='jgR'&&!/INPUT|SELECT|TEXTAREA|BUTTON/.test(e.target.tagName)){e.preventDefault();remata()}};document.addEventListener('keydown',tecla);
 cv.addEventListener('pointerdown',e=>{e.preventDefault();remata()});
 $('jgR').addEventListener('pointerdown',e=>{e.preventDefault();remata()});$('jgR').addEventListener('click',e=>{if(e.detail===0)remata()});
 $('jgM').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;
  if(b.id==='jgLivre')arranca(null);
  else if(b.id==='jgPaga'){if(!x.S.user){x.login();return}if(x.moedas()<1){x.semMoedas();return}
   b.disabled=true;const{data,error}=await x.sb.rpc('jogo_comecar');b.disabled=false;
   if(error){x.toast(/not_enough/.test(error.message)?'Não tens moedas suficientes':'Não foi possível começar o jogo');return}
   x.gasta(data.coins);arranca(data.id)}});
 menu();placar();top();raf=requestAnimationFrame(ciclo);
 Jogo._j=()=>j;Jogo._r=remata;
}
window.Jogo={montar,regra,volta,get ativo(){return ativo}};
})();
