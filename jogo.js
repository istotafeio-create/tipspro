// Minijogos (separador #jogo): jogos de desporto (mais em jogos2.js, jogos3.js, jogos3d.js e jogos4.js). Carregado só quando se abre a página.
// O index.html passa as ferramentas em Jogo.montar(caixa, x, qual). Sem "qual" mostra a lista dos jogos.
// Cada jogo é uma função cria(k) que devolve {comeca, passo(dt), pinta, toca(x,y), move(x,y), larga(), tecla(codigo)}.
// k: {g,W,H,T,s:{pts,f,rem},ponto(n),falha(),fim()}. Todos acabam à terceira falha. Limites iguais em supabase/jogo.sql (tabela jogo_regras).
(function(){
let ativo=false,pausa=false,raf=0;
const fundo=new Image;
// ---- desenho partilhado ----
const bola=(g,px,py,r,a)=>{g.save();g.translate(px,py);g.rotate(a);g.fillStyle='#fff';g.beginPath();g.arc(0,0,r,0,7);g.fill();g.clip();g.fillStyle='#141c2c';
  for(let i=-1;i<5;i++){const q=i*Math.PI*2/5,R=i<0?0:r*.86;g.beginPath();for(let k=0;k<5;k++){const w=k*Math.PI*2/5-Math.PI/2+(i<0?0:q),z=r*.34;g.lineTo(Math.cos(q)*R+Math.cos(w)*z,Math.sin(q)*R+Math.sin(w)*z)}g.fill()}g.restore()};
const estadio=(k,by)=>{const{g,W,H}=k;g.fillStyle='#0a1426';g.fillRect(0,0,W,H);
 if(fundo.naturalWidth){const z=Math.max(W/fundo.naturalWidth,by/fundo.naturalHeight)*1.05;g.globalAlpha=.75;g.drawImage(fundo,(W-fundo.naturalWidth*z)/2,0,fundo.naturalWidth*z,fundo.naturalHeight*z);g.globalAlpha=1}
 const rl=g.createLinearGradient(0,by,0,H);rl.addColorStop(0,'#12683a');rl.addColorStop(1,'#0c4526');g.fillStyle=rl;g.fillRect(0,by-2,W,H);
 g.fillStyle='rgba(255,255,255,.05)';for(let i=0;i<4;i+=2)g.fillRect(0,by+(H-by)*i/4,W,(H-by)/4)};
const esc=(k,s,y,tam,cor,x)=>{const g=k.g;g.textAlign='center';g.direction=document.documentElement.lang==='ar'?'rtl':'ltr';g.font=`800 ${tam}px "Barlow Condensed",Inter,sans-serif`;g.lineWidth=tam*.16;g.strokeStyle='rgba(4,8,16,.85)';g.lineJoin='round';g.strokeText(s,x??k.W/2,y);g.fillStyle=cor;g.fillText(s,x??k.W/2,y)};
// Jogador de pé; u é a altura total, p o passo da corrida (0 a 1), costas mostra a nuca.
const boneco=(g,x,y,u,cor,calcao,p,costas)=>{const a=Math.sin(p*2*Math.PI);g.save();g.translate(x,y);u/=1.85;g.lineCap='round';
 g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(0,1,u*.42,u*.1,0,0,7);g.fill();
 g.strokeStyle='#d9a27a';g.lineWidth=u*.15;g.beginPath();g.moveTo(-u*.12,-u*.7);g.lineTo(-u*.15,-u*(.08+.22*Math.max(0,a)));g.moveTo(u*.12,-u*.7);g.lineTo(u*.15,-u*(.08+.22*Math.max(0,-a)));g.stroke();
 g.strokeStyle=cor;g.lineWidth=u*.15;g.beginPath();g.moveTo(-u*.22,-u*1.3);g.lineTo(-u*.42,-u*(.9+.1*a));g.moveTo(u*.22,-u*1.3);g.lineTo(u*.42,-u*(.9-.1*a));g.stroke();
 g.fillStyle=calcao;g.beginPath();g.roundRect(-u*.25,-u*.86,u*.5,u*.3,u*.06);g.fill();
 g.fillStyle=cor;g.beginPath();g.roundRect(-u*.28,-u*1.44,u*.56,u*.66,u*.12);g.fill();
 g.fillStyle='#e5b48c';g.beginPath();g.arc(0,-u*1.65,u*.19,0,7);g.fill();g.fillStyle='#2a1c14';g.beginPath();costas?g.arc(0,-u*1.67,u*.19,0,7):g.arc(0,-u*1.69,u*.19,Math.PI,0);g.fill();g.restore()};
// ---- penáltis ----
const BOLA_V=.5;                       // segundos que a bola demora a chegar à baliza
// Regras (sem sorte): x de -1 a 1 entre os postes, y de 0 (relva) a 1 (barra).
const regra=(x,y,kx,nivel)=>{
 const ax=Math.abs(x);
 if((ax>.965&&ax<1.035&&y<1.03)||(y>.95&&y<1.05&&ax<1.03))return{t:'Ao poste!',p:0};
 if(ax>=1||y>=1)return{t:'Para fora!',p:0};
 const anda=Math.min(.62,.26+nivel*.025),dx=Math.max(0,Math.abs(x-kx)-anda);
 if((dx/.24)**2+((y-.4)/.5)**2<1)return{t:'Defendeu!',p:0,def:true};
 return ax>.7&&y>.64?{t:'Na gaveta!',p:3}:{t:'Golo!',p:ax>.7||y>.7?2:1}};
const volta=n=>Math.max(.95,2.1-n*.07);  // segundos de uma passagem completa da mira
const penaltis=k=>{const g=k.g;let W=k.W,H=k.H,msg=null;
 const novo=f=>({fase:f,golos:0,t:0,kt:Math.random()*6,mx:0,my:0,tx:0,ty:0,kx:0,dir:0});let j=novo('espera');
 const geo=()=>{const gw=Math.min(W*.8,H*1.36),gh=gw/2.75,by=H*.62;return{gw,gh,by,cx:W/2,X:v=>W/2+v*gw/2,Y:v=>by-v*gh}};
 const remata=()=>{if(j.fase==='x'){j.tx=j.mx;j.fase='y';j.t=0;return}
  if(j.fase!=='y')return;j.ty=j.my;j.fase='bola';j.t=0;j.k0=j.kx;j.r=regra(j.tx,j.ty,j.kx,j.golos);
  // O desenho segue a regra: as luvas chegam exatamente até onde o guarda-redes consegue defender.
  const chega=Math.min(.62,.26+j.golos*.025)+.2,dif=j.tx-j.kx,vai=Math.min(Math.abs(dif),chega);j.dir=Math.sign(dif);j.ang=Math.min(1,vai/.5)*1.15;j.k1=j.kx+j.dir*Math.max(0,vai-.52);
  const mao=2.05*Math.cos(j.ang)/2.44,alvo=j.r.def?j.ty:Math.min(.8,j.ty-.24);j.baixo=j.ang<.6&&alvo<.45;j.sobe=j.baixo?0:Math.max(0,Math.min(.4,alvo-mao))};
 const resolve=()=>{const r=j.r;k.s.rem++;j.fase='mostra';j.t=0;msg=r;
  if(r.p){k.ponto(r.p);j.golos++}else k.falha()};
 const passo=dt=>{j.t+=dt;j.kt+=dt;
  const n=j.golos;
  if(j.fase==='x'||j.fase==='y'||j.fase==='espera')j.kx=Math.sin(j.kt*(1.5+Math.min(1.6,n*.07)))*.42;
  if(j.fase==='x')j.mx=Math.sin(j.t/volta(n)*2*Math.PI)*1.12;
  else if(j.fase==='y')j.my=.58-Math.cos(j.t/volta(n)*2*Math.PI)*.56;
  else if(j.fase==='bola'&&j.t>=BOLA_V)resolve();
  else if(j.fase==='mostra'&&j.t>1.1){msg=null;if(k.s.f>=3){j.fase='fim';k.fim()}else{j.fase='x';j.t=0;j.kt=Math.asin(Math.max(-1,Math.min(1,j.kx/.42)))/(1.5+Math.min(1.6,j.golos*.07));j.dir=0}}};
 const guarda=(o,kx,e)=>{// e: 0 de pé, 1 esticado
  const u=o.gh/2.44,cx=o.X(kx),s=j.dir;
  g.save();g.translate(cx,o.by-e*(j.sobe||0)*o.gh);g.rotate(s*e*(j.ang||0));
  g.lineCap='round';g.fillStyle='rgba(0,0,0,.35)';if(!e){g.beginPath();g.ellipse(0,1,u*.5,u*.09,0,0,7);g.fill()}
  g.strokeStyle='#111a2c';g.lineWidth=u*.2;g.beginPath();g.moveTo(-u*.12,-u*.78);g.lineTo(-u*.2,-u*.08);g.moveTo(u*.12,-u*.78);g.lineTo(u*.2,-u*.08);g.stroke();
  g.strokeStyle='#ffc940';g.lineWidth=u*.17;const by=-u*1.32,mao=e?j.baixo?-u*(.95-.6*e):-u*(.95+1.1*Math.min(1,e*2)):-u*.95,mx=e?.2:.52;g.beginPath();g.moveTo(-u*.2,by);g.lineTo(-u*mx,mao);g.moveTo(u*.2,by);g.lineTo(u*mx,mao);g.stroke();
  g.fillStyle='#ffc940';g.beginPath();g.roundRect(-u*.27,-u*1.45,u*.54,u*.75,u*.12);g.fill();
  g.fillStyle='#fff';g.beginPath();g.arc(-u*mx,mao,u*.11,0,7);g.arc(u*mx,mao,u*.11,0,7);g.fill();
  g.fillStyle='#e5b48c';g.beginPath();g.arc(0,-u*1.67,u*.18,0,7);g.fill();g.fillStyle='#2a1c14';g.beginPath();g.arc(0,-u*1.71,u*.18,Math.PI,0);g.fill();g.restore()};
 const pinta=()=>{W=k.W;H=k.H;const o=geo();
  estadio(k,o.by);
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
   if(!tb){g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(px,py+r*.9,r,r*.25,0,0,7);g.fill()}bola(g,px,py,r,a)};
  if(atras)desenhaBola();
  guarda(o,e?j.k0+(j.k1-j.k0)*e:j.kx,e);
  g.strokeStyle='#fff';g.lineWidth=Math.max(5,o.gw*.016);g.lineJoin='round';g.beginPath();g.moveTo(o.X(-1),o.by);g.lineTo(o.X(-1),o.Y(1));g.lineTo(o.X(1),o.Y(1));g.lineTo(o.X(1),o.by);g.stroke();
  if(!atras)desenhaBola();
  const mira=(v,h)=>{g.strokeStyle='#2ee88f';g.lineWidth=3;g.setLineDash([7,6]);g.beginPath();g.moveTo(o.X(v),o.by);g.lineTo(o.X(v),o.Y(1.16));g.stroke();g.setLineDash([]);if(h!=null){g.fillStyle='rgba(46,232,143,.25)';g.beginPath();g.arc(o.X(v),o.Y(h),15,0,7);g.fill();g.stroke();g.fillStyle='#2ee88f';g.beginPath();g.arc(o.X(v),o.Y(h),4,0,7);g.fill()}};
  if(j.fase==='x')mira(j.mx);if(j.fase==='y')mira(j.tx,j.my);
  if(j.fase==='x')esc(k,k.T('Escolhe o lado'),o.by+(H-o.by)*.42,Math.max(19,W*.034),'#eaf0fa');
  if(j.fase==='y')esc(k,k.T('Escolhe a altura'),o.by+(H-o.by)*.42,Math.max(19,W*.034),'#eaf0fa');
  if(msg)esc(k,k.T(msg.t)+(msg.p?'  +'+msg.p:''),o.by+(H-o.by)*.5,Math.max(34,W*.075),msg.p?'#2ee88f':'#ff6b72')}; return{comeca(){j=novo('x');msg=null},passo,pinta,toca:remata,tecla:c=>c==='Space'&&(remata(),1),carrega:remata,get j(){return j}}};
// ---- toques: a bola cai, um toque manda-a para cima; tocar de lado fá-la fugir para o outro lado ----
const toques=k=>{const g=k.g,ALT=.56,CHAO=.9;let b=novo('espera');
 // Distâncias em alturas do campo, para o jogo ser igual em qualquer ecrã.
 function novo(f){return{fase:f,n:0,t:0,x:0,y:.42,vx:0,vy:0,a:0,anel:null,msg:null}}
 const grav=()=>1.25+Math.min(3.4,b.n*.026),raio=()=>Math.max(.045,.078-b.n*.0005),lado=()=>k.W/k.H/2;
 const larga=()=>{b.fase='pausa';b.t=0;b.x=0;b.y=.3;b.vx=0;b.vy=0};
 const toca=(px,py)=>{if(b.fase!=='ar'||px==null||b.vy<=0||b.y<.4)return;const dx=px/k.H-lado()-b.x,dy=py/k.H-b.y,r=raio();
  if(Math.hypot(dx,dy)>Math.max(r*1.5,34/k.H))return;
  const baixo=b.y>.7,p=baixo?2:1;b.anel={x:b.x,y:b.y,t:0,p};b.vy=-Math.sqrt(2*grav()*(b.y-(CHAO-ALT-.2)));
  b.vx=b.vx*.35-Math.max(-1,Math.min(1,dx/r))*.34+(Math.random()-.5)*Math.min(.9,.08+b.n*.012);b.n++;k.s.rem++;k.ponto(p)};
 const passo=dt=>{b.t+=dt;if(b.anel&&(b.anel.t+=dt)>.6)b.anel=null;
  if(b.fase==='pausa'&&b.t>.7){b.fase='ar';b.msg=null}
  else if(b.fase==='ar'){const r=raio(),m=lado()-r;b.vy+=grav()*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.a+=b.vx*dt*9;if(Math.abs(b.x)>m){b.x=Math.sign(b.x)*m;b.vx=-Math.sign(b.x)*Math.abs(b.vx)*.8}
   if(b.y>CHAO-r){b.y=CHAO-r;b.fase='caiu';b.t=0;b.msg='Caiu!';k.falha()}}
  else if(b.fase==='caiu'){b.y=CHAO-raio()-Math.abs(Math.sin(b.t*9))*.07*Math.exp(-b.t*4);if(b.t>1){b.msg=null;if(k.s.f>=3){b.fase='fim';k.fim()}else larga()}}};
 const pinta=()=>{const{W,H}=k,by=H*.8,r=raio()*H,X=v=>(v+lado())*H;estadio(k,by);
  g.fillStyle='rgba(255,201,64,.1)';g.fillRect(0,H*.7,W,H*(CHAO-.7));g.strokeStyle='rgba(255,201,64,.55)';g.lineWidth=2;g.setLineDash([8,8]);g.beginPath();g.moveTo(0,H*.7);g.lineTo(W,H*.7);g.stroke();g.setLineDash([]);
  esc(k,'+2',H*.7+26,20,'#ffc940',W-28);
  const q=Math.max(.25,b.y/CHAO);g.fillStyle='rgba(0,0,0,.4)';g.beginPath();g.ellipse(X(b.x),H*CHAO+3,r*q,r*.22*q,0,0,7);g.fill();
  bola(g,X(b.x),b.y*H,r,b.a);
  if(b.anel){const t=b.anel.t/.6;g.globalAlpha=1-t;g.strokeStyle='#2ee88f';g.lineWidth=4;g.beginPath();g.arc(X(b.anel.x),b.anel.y*H,r*(1+t*1.2),0,7);g.stroke();esc(k,'+'+b.anel.p,b.anel.y*H-r-10-t*26,30,b.anel.p>1?'#ffc940':'#2ee88f',Math.max(30,Math.min(W-30,X(b.anel.x)+r)));g.globalAlpha=1}
  if(b.msg)esc(k,k.T(b.msg),H*.42,Math.max(34,W*.075),'#ff6b72')};
 return{comeca(){b=novo();larga()},passo,pinta,toca,get j(){return b}}};
// ---- fintas: três faixas, os defesas vêm de cima ----
const fintas=k=>{const g=k.g,PY=.84;let j=novo('espera');
 function novo(f){return{fase:f,n:0,t:0,prox:.5,faixa:1,x:1,inv:0,l:f==='espera'?[{y:.5,d:[0,1],e:2},{y:.22,d:[2],e:-1}]:[],msg:null,mt:0,p:0,cam:0}}
 const vel=()=>.5+Math.min(.85,j.n*.012),gap=()=>Math.max(.64,1.25-j.n*.014);
 const muda=v=>{if(j.fase==='corre')j.faixa=Math.max(0,Math.min(2,j.faixa+v))};
 const cria=()=>{const dois=Math.random()<Math.min(.7,.2+j.n*.02),a=Math.floor(Math.random()*3),d=dois?[0,1,2].filter(i=>i!==a):[a],livres=[0,1,2].filter(i=>!d.includes(i));
  j.l.push({y:-.08,d,e:Math.random()<.28?livres[Math.floor(Math.random()*livres.length)]:-1})};
 const passo=dt=>{j.t+=dt;if(j.mt>0)j.mt-=dt;else j.msg=null;if(j.fase==='acabou'){if(j.t>1){j.fase='fim';k.fim()}return}if(j.fase!=='corre')return;
  const v=vel();j.cam+=v*dt;j.p+=dt*2.4;j.inv=Math.max(0,j.inv-dt);const ant=j.x;j.x+=Math.sign(j.faixa-j.x)*Math.min(Math.abs(j.faixa-j.x),dt*9);
  j.prox-=dt;if(j.prox<=0){cria();j.prox+=gap()}
  for(const l of j.l){l.y+=v*dt;if(l.ok)continue;
   const perto=l.y>PY-.05&&l.y<PY+.035;
   if(perto&&l.e>=0&&Math.abs(l.e-j.x)<.5){l.e=-1;k.ponto(2);j.msg='+2';j.mt=.6;j.bom=1}
   if(perto&&!j.inv&&l.d.some(i=>Math.abs(i-j.x)<.5)){l.ok=l.mau=1;k.s.rem++;j.inv=1.2;j.msg='Perdeste a bola!';j.mt=.9;j.bom=0;k.falha();if(k.s.f>=3){j.fase='acabou';j.t=0;return}}
   else if(l.y>=PY+.035){l.ok=1;k.s.rem++;j.n++;k.ponto(1)}}
  j.l=j.l.filter(l=>l.y<1.3)};
 const pinta=()=>{const{W,H}=k,lw=Math.min(W/3,H*.36),x0=W/2-lw*1.5,X=i=>x0+lw*(i+.5),u=Math.min(lw*.95,H*.21);
  g.fillStyle='#0f5a32';g.fillRect(0,0,W,H);const fa=H*.14,de=(j.cam*H)%(fa*2);g.fillStyle='rgba(255,255,255,.055)';for(let y=-fa*2+de;y<H;y+=fa*2)g.fillRect(0,y,W,fa);
  g.fillStyle='rgba(0,0,0,.28)';g.fillRect(0,0,x0,H);g.fillRect(x0+lw*3,0,W,H);
  g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=3;g.beginPath();g.moveTo(x0+1,0);g.lineTo(x0+1,H);g.moveTo(x0+lw*3-1,0);g.lineTo(x0+lw*3-1,H);g.stroke();
  g.strokeStyle='rgba(255,255,255,.22)';g.lineWidth=2;g.setLineDash([14,16]);g.lineDashOffset=-j.cam*H%30;g.beginPath();for(const i of[1,2]){g.moveTo(x0+lw*i,0);g.lineTo(x0+lw*i,H)}g.stroke();g.setLineDash([]);g.lineDashOffset=0;
  const eu=()=>{if(j.inv&&Math.floor(j.inv*10)%2&&j.fase==='corre')return;const x=X(j.x),y=H*PY;boneco(g,x,y,u,'#2ee88f','#0a1426',j.p,1);const r=u*.13;bola(g,x+u*.17,y-r*.6+Math.abs(Math.sin(j.p*6.3))*3,r,j.p*6)};
  let feito=0;for(const l of[...j.l].sort((a,b)=>a.y-b.y)){if(!feito&&l.y>PY){eu();feito=1}
   for(const i of l.d)boneco(g,X(i),l.y*H,u,'#e0454f','#fff',j.fase==='espera'?.2:j.p+i*.3,0);
   if(l.e>=0){const s=u*.24,x=X(l.e),y=l.y*H-u*.4;g.fillStyle='#ffc940';g.strokeStyle='rgba(4,8,16,.6)';g.lineWidth=3;g.beginPath();for(let q=0;q<10;q++){const w=q*Math.PI/5-Math.PI/2,z=q%2?s*.45:s;g.lineTo(x+Math.cos(w)*z,y+Math.sin(w)*z)}g.closePath();g.stroke();g.fill()}}
  if(!feito)eu();
  if(j.msg)esc(k,k.T(j.msg),H*.45,Math.max(32,W*.065),j.bom?'#ffc940':'#ff8a90')};
 return{comeca(){j=novo('corre')},passo,pinta,toca:px=>{if(px!=null)muda(px<k.W/2?-1:1)},tecla:c=>c==='ArrowLeft'?(muda(-1),1):c==='ArrowRight'?(muda(1),1):0,carrega:v=>muda(+v),get j(){return j}}};
// ---- camisolas: decorar a ordem e repetir; cada ronda junta mais uma ----
const CORES=[['#e0454f','#fff'],['#ffc940','#141c2c'],['#3d8bff','#fff'],['#f2f5fb','#141c2c'],['#2ee88f','#06301c'],['#a56bff','#fff']];
const camisolas=k=>{const g=k.g;let j=novo('espera');
 function novo(f){return{fase:f,seq:[],i:0,t:0,luz:-1,lt:0,msg:null,n:0}}
 const junta=()=>{let v;do v=Math.floor(Math.random()*6);while(v===j.seq.at(-1));j.seq.push(v)};
 const mostra=()=>{j.fase='mostra';j.i=0;j.t=-.7;j.luz=-1;j.msg=null},ritmo=()=>Math.max(.46,.78-j.n*.03);
 const caixas=()=>{const{W,H}=k,c=W>H*1.25?3:W>H*.8?3:2,l=6/c,m=H*.17,s=Math.min(W*.94/c,(H-m-H*.03)/l),x=(W-s*c)/2,y=m+(H-m-H*.03-s*l)/2;return CORES.map((_,i)=>({x:x+s*(i%c+.5),y:y+s*(Math.floor(i/c)+.5),s}))};
 const errou=()=>{k.falha();j.fase='erro';j.t=0;j.msg='Errado!';j.luz=j.seq[j.i];j.lt=1};
 const escolhe=v=>{if(j.fase!=='joga')return;if(v!==j.seq[j.i]){errou();return}j.luz=v;j.lt=.22;j.i++;j.t=0;if(j.i===j.seq.length){j.fase='certo';j.n++;k.s.rem++;k.ponto(j.seq.length);j.msg='Certo!'}};
 const passo=dt=>{j.t+=dt;if(j.lt>0&&(j.lt-=dt)<=0)j.luz=-1;
  if(j.fase==='mostra'){if(j.t>=0){if(j.i===j.seq.length){j.fase='joga';j.i=0;j.t=0;return}j.luz=j.seq[j.i++];j.lt=ritmo()*.72;j.t=-ritmo()}}
  else if(j.fase==='joga'){if(j.t>7)errou()}
  else if(j.fase==='certo'){if(j.t>.8){junta();mostra()}}
  else if(j.fase==='erro'&&j.t>1.2){if(k.s.f>=3){j.fase='fim';j.msg=null;k.fim()}else mostra()}};
 const pinta=()=>{const{W,H}=k;estadio(k,H*1.1);g.fillStyle='rgba(6,10,19,.45)';g.fillRect(0,0,W,H);
  caixas().forEach((c,i)=>{const on=j.luz===i,[cor,tx]=CORES[i],u=c.s*(on?.47:.4),ap=j.fase==='mostra'||j.fase==='erro';g.save();g.translate(c.x,c.y);g.globalAlpha=on||!ap?1:.42;
   if(on){g.shadowColor=cor;g.shadowBlur=34}
   g.fillStyle=cor;g.strokeStyle=on?'#fff':'rgba(4,8,16,.5)';g.lineWidth=on?5:2;g.lineJoin='round';g.beginPath();g.moveTo(-u*.32,-u*.88);g.quadraticCurveTo(0,-u*.6,u*.32,-u*.88);g.lineTo(u*.62,-u*.76);g.lineTo(u*1,-u*.22);g.lineTo(u*.66,-u*.02);g.lineTo(u*.56,-u*.18);g.lineTo(u*.56,u*.9);g.lineTo(-u*.56,u*.9);g.lineTo(-u*.56,-u*.18);g.lineTo(-u*.66,-u*.02);g.lineTo(-u*1,-u*.22);g.lineTo(-u*.62,-u*.76);g.closePath();g.fill();g.shadowBlur=0;g.stroke();
   g.fillStyle=tx;g.textAlign='center';g.direction='ltr';g.font=`800 ${u*.95}px "Barlow Condensed",Inter,sans-serif`;g.fillText(i+1,0,u*.52);g.restore()});
  const m=j.msg?j.msg:j.fase==='mostra'?'Decora':j.fase==='joga'?'Agora tu!':'';
  if(m)esc(k,k.T(m)+(j.fase==='certo'?'  +'+j.seq.length:j.fase==='joga'?'  '+j.i+'/'+j.seq.length:''),H*.125,Math.max(26,Math.min(W*.07,H*.09)),j.fase==='erro'?'#ff6b72':j.fase==='mostra'?'#ffc940':'#2ee88f')};
 return{comeca(){j=novo();junta();junta();mostra()},passo,pinta,toca:(px,py)=>{if(px==null)return;const i=caixas().findIndex(c=>Math.abs(px-c.x)<c.s*.48&&Math.abs(py-c.y)<c.s*.48);if(i>=0)escolhe(i)},tecla:c=>{const m=/^(?:Digit|Numpad)([1-6])$/.exec(c);if(m)escolhe(m[1]-1);return m},get j(){return j}}};
// ---- base dos outros desportos: rondas, mensagens e falhas ----
const lim=(v,a,b)=>Math.max(a,Math.min(b,v)),ale=(a,b)=>a+Math.random()*(b-a),vaivem=t=>1-Math.abs(1-(t%2)),TAU=Math.PI*2; // vaivem: 0..1..0
// Rondas: nova() prepara uma tentativa; ok/mau acabam-na, mostram a mensagem e começa a seguinte.
// Jogos sem pausa usam mais()/erro(): a mensagem aparece por cima e o jogo continua.
const base=(k,nova,dur=.9)=>{const b={n:0,fase:'espera',t:0,msg:null,p:0,mt:0,inv:0,
 comeca(){b.n=0;b.fase='joga';b.t=0;b.msg=null;b.inv=0;nova()},
 diz(m,p,t=.75){b.msg=m;b.p=p;b.mt=t},
 ok(p,m){k.s.rem++;k.ponto(p);b.n++;b.fase='mostra';b.t=0;b.diz(m||(p>1?'Perfeito!':'Boa!'),p,dur)},
 mau(m){k.s.rem++;k.falha();b.fase='mostra';b.t=0;b.diz(m||'Falhou!',0,dur)},
 mais(p){k.s.rem++;k.ponto(p);b.n++;b.diz('',p)},
 erro(m){k.s.rem++;k.falha();b.diz(m||'Falhou!',0);b.inv=1.1;if(k.s.f>=3){b.fase='acabou';b.t=0}},
 passo(dt){b.t+=dt;b.inv=Math.max(0,b.inv-dt);if(b.mt>0&&(b.mt-=dt)<=0)b.msg=null;
  if((b.fase==='mostra'&&b.t>dur&&k.s.f>=3)||(b.fase==='acabou'&&b.t>.9)){b.fase='fim';b.msg=null;k.fim()}
  else if(b.fase==='mostra'&&b.t>dur){b.fase='joga';b.t=0;nova()}},
 pisca(){return b.inv&&Math.floor(b.inv*10)%2&&b.fase==='joga'},
 texto(y=.46){if(b.msg!=null)esc(k,(b.msg?k.T(b.msg)+'  ':'')+(b.p?'+'+b.p:''),k.H*y,Math.max(28,Math.min(46,k.W*.075)),b.p>1?'#ffc940':b.p?'#2ee88f':'#ff8a90')}};return b};
const ceu=(k,a,b,y=1)=>{const g=k.g,l=g.createLinearGradient(0,0,0,k.H*y);l.addColorStop(0,a);l.addColorStop(1,b);g.fillStyle=l;g.fillRect(0,0,k.W,k.H)};
const circ=(g,x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,Math.max(0,r),0,7);g.fill()};
const linha=(g,x,y,a,b,c,w)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.stroke()};
const caixa=(g,x,y,w,h,r,c)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,Math.max(0,w),Math.max(0,h),r);g.fill()};
const sombra=(g,x,y,r)=>{g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(x,y,r,r*.28,0,0,7);g.fill()};
const forca=(k,v)=>{const g=k.g,h=k.H*.5,x=16,y=k.H*.2;caixa(g,x,y,16,h,8,'rgba(4,8,16,.7)');caixa(g,x+3,y+3+(h-6)*(1-v),10,(h-6)*v,5,v>.85?'#ff6b72':v>.55?'#ffc940':'#2ee88f')}; // barra de força, v de 0 a 1
const BOLAS=['futebol','basquete','tenis','volei','bowling','basebol'];
const bolaDe=(g,t,x,y,r,a=0)=>{if(t==='futebol')return bola(g,x,y,r,a);g.save();g.translate(x,y);g.rotate(a);
 circ(g,0,0,r,{basquete:'#ee7b2d',tenis:'#cfe83a',volei:'#f6f1dc',bowling:'#3552c9',basebol:'#f7f5ef'}[t]);g.beginPath();g.arc(0,0,r,0,7);g.clip();
 const curva=(cx,rr,c,w)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(cx,0,rr,0,7);g.stroke()};
 if(t==='basquete'){linha(g,-r,0,r,0,'#2a1508',r*.1);linha(g,0,-r,0,r,'#2a1508',r*.1);curva(-r*1.25,r*.9,'#2a1508',r*.1);curva(r*1.25,r*.9,'#2a1508',r*.1)}
 else if(t==='tenis'){curva(-r*1.2,r*.85,'#fff',r*.13);curva(r*1.2,r*.85,'#fff',r*.13)}
 else if(t==='basebol'){curva(-r*1.2,r*.75,'#d23c3c',r*.1);curva(r*1.2,r*.75,'#d23c3c',r*.1)}
 else if(t==='volei')for(let i=0;i<3;i++){g.rotate(TAU/3);g.fillStyle=i%2?'#2f6fe0':'#f2c230';g.beginPath();g.moveTo(0,0);g.arc(0,0,r,-.5,.35);g.fill();linha(g,0,0,r,0,'#33415e',r*.06)}
 else{circ(g,-r*.15,-r*.4,r*.13,'#0b1228');circ(g,r*.2,-r*.45,r*.13,'#0b1228');circ(g,r*.05,-r*.12,r*.13,'#0b1228')}
 g.restore()};
// ---- basquetebol: carregar, ver a curva e largar ----
const basquete=k=>{const g=k.g,DUR=.95,SX=.13,SY=.8,AY=.36;let d=.68,f=0,seg=false,v=0,r=null;
 const b=base(k,()=>{const a=d;do d=ale(.5,.88);while(Math.abs(d-a)<.07);seg=false;f=0;r=null});
 const cai=q=>.36+.66*q,tol=()=>Math.max(.028,.05-b.n*.0012);
 const pos=(q,t)=>[SX+(cai(q)-SX)*t,SY+(AY-SY)*t-1.18*t*(1-t)];
 const toca=()=>{if(b.fase==='joga'&&!r&&!seg){seg=true;f=0}};
 return{comeca:b.comeca,toca,tecla:c=>c==='Space'&&(toca(),1),
  larga(){if(!seg||r)return;seg=false;if(b.fase!=='joga')return;v=vaivem(f);const e=cai(v)-d;r={t:0,e,ok:Math.abs(e)<tol(),per:Math.abs(e)<tol()*.38}},
  passo(dt){b.passo(dt);if(b.fase!=='joga')return;if(seg)f+=dt*Math.min(1.7,.85+b.n*.025);if(r&&(r.t+=dt/DUR)>=1){r.t=1;r.ok?b.ok(r.per?3:2,r.per?'Perfeito!':'Boa!'):b.mau()}},
  pinta(){const{W,H}=k;ceu(k,'#1a1230','#3a2148');g.fillStyle='#b9783f';g.fillRect(0,H*.86,W,H);for(let i=0;i<9;i++)linha(g,W*i/8,H*.86,W*(i/8*1.5-.25),H,'rgba(70,35,10,.35)',2);
   const R=Math.max(13,H*.042),hx=d*W,hy=AY*H,aw=R*1.75;linha(g,hx+aw+12,hy-H*.02,hx+aw+12,H*.88,'#78839c',7);caixa(g,hx+aw+3,hy-H*.2,8,H*.22,3,'#eef2fa');
   boneco(g,SX*W-R*.6,H*.95,H*.26,'#2ee88f','#0a1426',0,0);
   let x=SX*W,y=SY*H-R,a=0;if(r){const q=pos(v,r.t);x=q[0]*W;y=q[1]*H-(1-r.t)*R;a=r.t*9;if(b.fase!=='joga'){const w=Math.min(1.2,b.t*1.8);if(r.ok){x=hx;y=hy+w*H*.4}else{x+=Math.sign(r.e)*w*W*.12;y+=w*w*H*.42}}}
   if(seg)for(let i=1;i<9;i++){const q=pos(vaivem(f),i*.055);circ(g,q[0]*W,q[1]*H-R,3,'rgba(255,255,255,.75)')}
   linha(g,hx-aw,hy,hx+aw,hy,'#a43a12',6);bolaDe(g,'basquete',x,y,R,a);
   g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=1.5;g.beginPath();for(let i=0;i<=5;i++){const t=hx-aw+aw*2*i/5;g.moveTo(t,hy);g.lineTo(hx-aw*.6+aw*1.2*Math.min(5,i+1)/5,hy+R*2.1);g.moveTo(t,hy);g.lineTo(hx-aw*.6+aw*1.2*Math.max(0,i-1)/5,hy+R*2.1)}g.stroke();linha(g,hx-aw,hy+2,hx+aw,hy+2,'#ff6a2b',4);
   if(seg)forca(k,vaivem(f));b.texto(.2)},get j(){return{b,d,f,seg,r,cai}}}};
// ---- ténis: arrastar a raquete ----
const tenis=k=>{const g=k.g,M=.13;let x=.5,al=.5,B,ad=.5,golpe=0;
 const saque=()=>{B={x:ale(.35,.65),y:.16,vx:ale(-.25,.25),vy:1,a:0};ad=B.x};
 const b=base(k,saque),vel=()=>Math.min(1.35,.55+b.n*.022),meia=()=>Math.max(.085,.125-b.n*.0012);
 saque();B.y=.45;const vai=px=>{if(px!=null&&b.fase!=='espera')al=lim(px/k.W,M,1-M)};
 return{comeca(){x=al=.5;b.comeca()},toca:vai,move:vai,tecla(c){const s=c==='ArrowLeft'?-1:c==='ArrowRight'?1:0;if(s)al=lim(al+s*.17,M,1-M);return s},
  passo(dt){b.passo(dt);x+=(al-x)*Math.min(1,dt*22);golpe=Math.max(0,golpe-dt*4);if(b.fase!=='joga')return;const v=vel();B.a+=dt*9;B.x+=B.vx*dt;B.y+=B.vy*v*dt;
   if(B.x<.09&&B.vx<0||B.x>.91&&B.vx>0)B.vx*=-1;ad+=lim(B.x-ad,-dt*1.3,dt*1.3);
   if(B.vy<0&&B.y<.14){B.y=.14;B.vy=1;B.vx=lim((ale(.14,.86)-B.x)/(.72/v),-.95,.95)}
   else if(B.vy>0&&B.y>.84&&B.y<.92&&Math.abs(B.x-x)<meia()+.03){B.y=.84;B.vy=-1;B.vx=lim((B.x-x)/meia()*.4,-.5,.5);golpe=1;b.mais(1)}
   else if(B.y>1.03)b.mau()},
  pinta(){const{W,H}=k;g.fillStyle='#1d5c8f';g.fillRect(0,0,W,H);const P=(u,v)=>[W*(.5+(u-.5)*(.78+v*.2)),v*H];g.fillStyle='#2b7bb9';g.beginPath();g.moveTo(...P(.06,.08));g.lineTo(...P(.94,.08));g.lineTo(...P(.94,.95));g.lineTo(...P(.06,.95));g.fill();
   const L=(a,c,e,f)=>linha(g,...P(a,c),...P(e,f),'rgba(255,255,255,.8)',3);L(.06,.08,.94,.08);L(.06,.95,.94,.95);L(.06,.08,.06,.95);L(.94,.08,.94,.95);L(.06,.3,.94,.3);L(.06,.72,.94,.72);L(.5,.3,.5,.72);
   boneco(g,P(ad,.1)[0],H*.16,H*.14,'#e0454f','#fff',0,0);
   g.fillStyle='rgba(255,255,255,.16)';g.fillRect(W*.04,H*.455,W*.92,H*.055);linha(g,W*.04,H*.455,W*.96,H*.455,'#fff',4);
   const mw=meia()*W,nh=Math.min(mw*.62,H*.06);g.save();g.translate(P(x,.88)[0],H*.88-golpe*8);g.rotate(golpe*-.25);caixa(g,-5,nh*.9,10,H*.08,4,'#c98b4b');g.fillStyle='rgba(255,255,255,.22)';g.strokeStyle='#2ee88f';g.lineWidth=6;g.beginPath();g.ellipse(0,0,mw,nh,0,0,7);g.fill();g.stroke();g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=1;g.beginPath();for(let i=-3;i<4;i++){const q=i/4,s=Math.sqrt(1-q*q);g.moveTo(q*mw,-s*nh);g.lineTo(q*mw,s*nh);g.moveTo(-s*mw,q*nh);g.lineTo(s*mw,q*nh)}g.stroke();g.restore();
   const bx=P(B.x,B.y)[0],r=Math.max(8,H*.02)*(1+B.y*.5);sombra(g,bx+4,B.y*H+r*1.6,r);bolaDe(g,'tenis',bx,B.y*H,r,B.a);b.texto(.42)},get j(){return{b,B,al}}}};
// ---- golfe: puxar para trás e largar ----
const golfe=k=>{const g=k.g,A=1.15,R=.024;let B={x:-.08,y:.8,vx:0,vy:0},C={x:.1,y:.3},Z=[{x:-.16,y:.42,r:.08}],puxa=null,rola=0,foi=0;// unidades: alturas do campo, x a partir do centro
 const meio=()=>k.W/k.H/2;
 const b=base(k,()=>{const m=meio()-.09;B={x:ale(-m*.6,m*.6),y:.82,vx:0,vy:0};C={x:ale(-m,m),y:b.n<3?ale(.35,.5):ale(.14,.48)};foi=0;puxa=null;rola=0;
  Z=b.n<4?[]:Array.from({length:Math.min(3,1+Math.floor((b.n-4)/6))},()=>({x:ale(-m,m),y:ale(.22,.62),r:ale(.055,.085)})).filter(z=>Math.hypot(z.x-C.x,z.y-C.y)>z.r+.07)});
 const copo=()=>Math.max(.03,.042-b.n*.0006);
 const mira=()=>{const dx=(puxa.x-puxa.a)/k.H,dy=(puxa.y-puxa.b)/k.H,d=Math.hypot(dx,dy)||1e-9;return[dx/d,dy/d,Math.min(.42,d)]};
 return{comeca:b.comeca,toca(px,py){if(b.fase==='joga'&&!foi&&px!=null)puxa={x:px,y:py,a:px,b:py}},move(px,py){if(puxa){puxa.a=px;puxa.b=py}},
  larga(){if(!puxa)return;const[dx,dy,d]=mira();puxa=null;if(d<.04||b.fase!=='joga')return;const v=Math.sqrt(2*A*d*2.5);B.vx=dx*v;B.vy=dy*v;foi=1},
  passo(dt){b.passo(dt);if(b.fase!=='joga'||!foi)return;for(let i=0;i<4;i++){const h=dt/4,v=Math.hypot(B.vx,B.vy),a=Z.some(z=>Math.hypot(z.x-B.x,z.y-B.y)<z.r)?A*4:A,q=Math.max(0,v-a*h)/(v||1);B.vx*=q;B.vy*=q;B.x+=B.vx*h;B.y+=B.vy*h;rola+=v*h*20;
    const m=meio()-.055;if(Math.abs(B.x)>m){B.x=Math.sign(B.x)*m;B.vx*=-.75}if(B.y<.06&&B.vy<0||B.y>.94&&B.vy>0)B.vy*=-.75;
    if(Math.hypot(B.x-C.x,B.y-C.y)<copo()&&v<1.15){B.x=C.x;B.y=C.y;b.ok(C.y<.28||Z.length?2:1,'Boa!');return}
    if(v-a*h<=0){b.mau();return}}},
  pinta(){const{W,H}=k,X=v=>W/2+v*H,Y=v=>v*H;g.fillStyle='#0c4526';g.fillRect(0,0,W,H);caixa(g,10,10,W-20,H-20,26,'#1c7d46');g.fillStyle='rgba(255,255,255,.05)';for(let i=1;i<7;i+=2)g.fillRect(10,10+(H-20)*i/8,W-20,(H-20)/8);
   for(const z of Z){circ(g,X(z.x),Y(z.y),z.r*H,'#c9ab6a');circ(g,X(z.x),Y(z.y),z.r*H*.86,'#e6cd92')}
   const cx=X(C.x),cy=Y(C.y);circ(g,cx,cy,copo()*H,'#07140c');linha(g,cx,cy,cx,cy-H*.12,'#f4f6fb',3);g.fillStyle='#e0454f';g.beginPath();g.moveTo(cx,cy-H*.12);g.lineTo(cx+H*.065,cy-H*.1);g.lineTo(cx,cy-H*.075);g.fill();
   if(puxa){const[dx,dy,d]=mira();for(let i=1;i<9;i++)circ(g,X(B.x+dx*d*.17*i),Y(B.y+dy*d*.17*i),4-i*.25,'rgba(255,255,255,.8)');forca(k,d/.42);linha(g,X(B.x),Y(B.y),X(B.x-dx*d*.5),Y(B.y-dy*d*.5),'#ffc940',4)}
   const r=R*H*(b.fase==='mostra'&&b.p?Math.max(0,1-b.t*2.5):1);if(r>0){sombra(g,X(B.x)+2,Y(B.y)+r*.8,r);circ(g,X(B.x),Y(B.y),r,'#fff');circ(g,X(B.x)+Math.cos(rola)*r*.4,Y(B.y)+Math.sin(rola)*r*.4,r*.16,'#b9c2d4')}
   b.texto(.64)},get j(){return{b,B,C,Z,foi}}}};
// ---- bowling: um toque para o sítio, outro para a direção ----
const bowling=k=>{const g=k.g,LG=1.05,RB=.108,RP=.06;let est='x',px=0,ang=0,B=null,P=[],T=0,q10=null;// metros; y cresce para o fundo
 const monta=()=>{P=[];for(let f=0;f<4;f++)for(let i=0;i<=f;i++)P.push({x:(i-f/2)*.305,y:3.4+f*.264,vx:0,vy:0,cai:0})};
 const b=base(k,()=>{est='x';T=ale(0,2);B=null;px=ang=0;q10=null;monta()},1.2);monta();
 const toca=()=>{if(b.fase!=='joga')return;if(est==='x'){est='a';T=ale(0,2)}else if(est==='a'){est='rola';T=0;B={x:px,y:0,vx:Math.sin(ang)*4.6,vy:Math.cos(ang)*4.6,a:0}}};
 const choque=(a,c,d0,ma,mc)=>{const dx=c.x-a.x,dy=c.y-a.y,d=Math.hypot(dx,dy);if(d>=d0||!d)return false;const nx=dx/d,ny=dy/d,v=(a.vx-c.vx)*nx+(a.vy-c.vy)*ny;if(v<=0)return false;const j=1.75*v/(1/ma+1/mc);a.vx-=j*nx/ma;a.vy-=j*ny/ma;c.vx+=j*nx/mc;c.vy+=j*ny/mc;return true};
 return{comeca:b.comeca,toca,tecla:c=>c==='Space'&&(toca(),1),
  passo(dt){b.passo(dt);if(b.fase!=='joga')return;T+=dt;const r=Math.min(3,.9+b.n*.07);if(est==='x')px=Math.sin(T*r*2)*.42;else if(est==='a')ang=Math.sin(T*r*2.3)*.17;
   else{for(let i=0;i<8;i++){const h=dt/8;B.x+=B.vx*h;B.y+=B.vy*h;B.a+=h*9;if(Math.abs(B.x)>LG/2&&!B.fora){B.fora=1;B.vx=0}if(!B.fora)for(const p of P)if(choque(B,p,RB+RP,7,1.5))p.cai=p.cai||.001;
     for(const p of P)if(p.cai){p.x+=p.vx*h;p.y+=p.vy*h;p.vx*=1-h*1.1;p.vy*=1-h*1.1;p.cai+=h;for(const q of P)if(q!==p&&choque(p,q,RP*(p.cai>.05?2.75:2),1.5,1.5))q.cai=q.cai||.001}}
    if(T>1.9){const n=q10=P.filter(p=>p.cai).length;n===10?b.ok(3,'Strike!'):n>=8?b.ok(2,'Boa!'):n>=6?b.ok(1,'Boa!'):b.mau()}}},
  pinta(){const{W,H}=k;ceu(k,'#0d1226','#1a1f3d');const Y0=H*.9,Y1=H*.2,S=y=>1/(1+y*.3),YY=y=>Y1+(Y0-Y1)*(S(y)-S(4.6))/(1-S(4.6)),E=Math.min(W*.8,H*.85)/LG,X=(x,y)=>W/2+x*E*S(y);
   const pista=(l,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(X(-l,-.4),YY(-.4));g.lineTo(X(l,-.4),YY(-.4));g.lineTo(X(l,4.6),YY(4.6));g.lineTo(X(-l,4.6),YY(4.6));g.fill()};pista(LG/2+.16,'#0a0d1a');pista(LG/2,'#d9a866');for(let i=-3;i<4;i++)linha(g,X(i*.13,-.4),YY(-.4),X(i*.13,4.6),YY(4.6),'rgba(110,65,20,.3)',1.5);
   const bx=B?B.x:px,by=B?B.y:0;
   if(est==='a'&&b.fase==='joga')for(let i=1;i<9;i++){const y=i*.22;circ(g,X(bx+Math.tan(ang)*y,y),YY(y),5-i*.3,'#0b7a48')}
   const pino=p=>{if(p.cai>1)return;const u=E*S(p.y)*.27;g.save();g.translate(X(p.x,p.y),YY(p.y));if(p.cai)g.rotate(lim(p.cai*7,0,1.5)*(p.vx<0?-1:1));g.globalAlpha=p.cai?Math.max(0,1-p.cai):1;g.fillStyle='#f7f8fc';g.beginPath();g.ellipse(0,-u*.36,u*.2,u*.36,0,0,7);g.fill();caixa(g,-u*.09,-u*.95,u*.18,u*.5,4,'#f7f8fc');circ(g,0,-u*.95,u*.13,'#f7f8fc');g.fillStyle='#e0454f';g.fillRect(-u*.1,-u*.8,u*.2,u*.07);g.restore()};
   const esf=()=>{if(B&&B.y>4.5)return;const r=RB*E*S(by);sombra(g,X(bx,by),YY(by)+2,r);bolaDe(g,'bowling',X(bx,by),YY(by)-r*.8,r,B?B.a:0)};
   let f=0;for(const p of[...P].sort((a,c)=>c.y-a.y)){if(!f&&p.y<by){esf();f=1}pino(p)}if(!f)esf();
   if(q10!=null)esc(k,q10+'/10',H*.64,30,'#eaf0fa');b.texto(.52)},get j(){return{b,est,px,ang,P,q10}}}};
// ---- voleibol: tocar na bola quando o aro lhe chega ----
const volei=k=>{const g=k.g;let A={x:.5,y:.5,t:.55},u=null;
 const b=base(k,()=>{const a=A;do A={x:ale(.17,.83),y:ale(.24,.74),t:0};while(Math.hypot(A.x-a.x,A.y-a.y)<.2)},.45),dur=()=>Math.max(.62,1.35-b.n*.018),jan=()=>Math.max(.12,.21-b.n*.0016);
 return{comeca:b.comeca,toca(px,py){if(b.fase!=='joga'||px==null)return;if(Math.hypot(px-A.x*k.W,py-A.y*k.H)>Math.max(34,k.H*.09)*1.5)return;const e=A.t-dur();u=A;if(Math.abs(e)<jan()*.42)b.ok(2);else if(Math.abs(e)<jan())b.ok(1);else b.mau(e<0?'Cedo demais!':'Tarde demais!')},
  passo(dt){b.passo(dt);if(b.fase==='joga'&&(A.t+=dt)>dur()+jan())b.mau('Tarde demais!')},
  pinta(){const{W,H}=k;ceu(k,'#123a63','#2d6f9e');g.fillStyle='#e2914c';g.fillRect(0,H*.82,W,H);linha(g,0,H*.82,W,H*.82,'#fff',3);g.strokeStyle='rgba(255,255,255,.17)';g.lineWidth=1.5;g.beginPath();for(let i=0;i<=16;i++){g.moveTo(W*i/16,H*.3);g.lineTo(W*i/16,H*.62)}for(let i=0;i<=6;i++){g.moveTo(0,H*(.3+i*.053));g.lineTo(W,H*(.3+i*.053))}g.stroke();linha(g,0,H*.3,W,H*.3,'rgba(255,255,255,.85)',6);
   const r=Math.max(26,H*.07),x=A.x*W,y=A.y*H;if(b.fase==='joga'||b.fase==='espera'){const q=lim(1-A.t/dur(),-.3,1);bolaDe(g,'volei',x,y,r,A.t*2);g.strokeStyle=Math.abs(A.t-dur())<jan()?'#2ee88f':'#ffc940';g.lineWidth=5;g.beginPath();g.arc(x,y,Math.max(4,r+q*r*2.1),0,7);g.stroke()}
   else if(u===A&&k.s.rem&&b.p){const q=b.t/.45;bolaDe(g,'volei',x+(W/2-x)*q,y-q*H*.5,r*Math.max(.2,1-q*.6),q*9)}
   else if(b.fase==='mostra')bolaDe(g,'volei',x,y+b.t*b.t*H*1.6,r,b.t*4);b.texto(.2)},get j(){return{b,A,dur:dur()}}}};
// ---- râguebi: pontapé aos postes, com vento ----
const raguebi=k=>{const g=k.g;let m=.35,w=.14,T=0,px=.5,r=null;// m: mira, w: desvio do vento (em larguras do campo)
 const b=base(k,()=>{px=ale(.3,.7);w=b.n<2?0:(Math.random()<.5?-1:1)*ale(.04,Math.min(.27,.1+b.n*.012));T=ale(0,2);r=null}),larg=()=>Math.max(.085,.15-b.n*.003);
 const toca=()=>{if(b.fase!=='joga'||r)return;const x=m+w,e=Math.abs(x-px),l=larg();r={t:0,p:e<l*.3?3:e<l*.9?2:0,poste:e>=l*.9&&e<l*1.1}};
 return{comeca:b.comeca,toca,carrega:toca,tecla:c=>c==='Space'&&(toca(),1),
  passo(dt){b.passo(dt);if(b.fase!=='joga')return;T+=dt;if(!r)m=.5+Math.sin(T*Math.min(3.6,1.7+b.n*.07))*.46;else if((r.t+=dt/.95)>=1){r.t=1;r.p?b.ok(r.p,r.p>2?'Perfeito!':'Boa!'):b.mau(r.poste?'Ao poste!':'Para fora!')}},
  pinta(){const{W,H}=k,by=H*.6;estadio(k,by);const x=px*W,l=larg()*W,h=H*.46;linha(g,0,by,W,by,'rgba(255,255,255,.7)',2);
   for(const s of[-1,1])linha(g,x+s*l,by,x+s*l,by-h,'#f4f6fb',6);linha(g,x-l,by-h*.4,x+l,by-h*.4,'#f4f6fb',6);for(const s of[-1,1])caixa(g,x+s*l-6,by-h*.2,12,h*.2,4,'#e0454f');
   const sx=W/2,sy=H*.9,fy=by-h*.68;if(!r&&b.fase!=='fim'){g.setLineDash([7,7]);linha(g,sx,sy-14,m*W,fy,'#2ee88f',3);g.setLineDash([]);circ(g,m*W,fy,7,'#2ee88f')}
   const vw=Math.round(Math.abs(w)*100),s=Math.sign(w);caixa(g,W/2-62,8,124,34,17,'rgba(4,8,16,.75)');if(vw){linha(g,W/2-30-s*18,25,W/2-30+s*10,25,'#ffc940',4);g.fillStyle='#ffc940';g.beginPath();g.moveTo(W/2-30+s*22,25);g.lineTo(W/2-30+s*8,16);g.lineTo(W/2-30+s*8,34);g.fill()}esc(k,String(vw),33,22,'#ffc940',W/2+30);
   const t=r?r.t:0,ax=m+(r?w*t*t:0),bx=r?sx+(ax*W-sx)*t:sx,yy=r?sy+(fy-sy)*t-Math.sin(t*Math.PI)*H*.12:sy,q=r&&b.fase!=='joga'?b.t:0,R=Math.max(13,H*.04)*(1-.55*t);
   if(!r){sombra(g,sx,sy+R*1.1,R);boneco(g,sx-W*.14,H*.97,H*.23,'#3d8bff','#fff',0,1)}
   g.save();g.translate(bx,yy+q*q*H*.35);g.rotate(r?t*14:0);g.fillStyle='#b5622d';g.beginPath();g.ellipse(0,0,R*.68,R,0,0,7);g.fill();linha(g,0,-R*.5,0,R*.5,'#fff',2);linha(g,-R*.2,0,R*.2,0,'#fff',2);g.restore();b.texto(.74)},get j(){return{b,m,w,px,r,l:larg()}}}};
// ---- bola diferente: encontrar a que não é igual ----
const bolas=k=>{const g=k.g;let c=3,A='volei',D='basquete',i=4,T=0,viu=-1;
 const b=base(k,()=>{c=b.n<4?3:b.n<10?4:b.n<20?5:6;[A,D]=[...BOLAS].sort(()=>Math.random()-.5);i=Math.floor(Math.random()*c*c);T=0;viu=-1},.55);
 const tempo=()=>Math.max(1.6,5-b.n*.13),cx=()=>{const{W,H}=k,s=Math.min(W*.94,H*.82)/c;return{s,x:(W-s*c)/2,y:H*.14+(H*.84-s*c)/2}};
 return{comeca:b.comeca,toca(px,py){if(b.fase!=='joga'||px==null)return;const o=cx(),a=Math.floor((px-o.x)/o.s),e=Math.floor((py-o.y)/o.s);if(a<0||e<0||a>=c||e>=c)return;viu=i;a+e*c===i?b.ok(T<tempo()*.35?2:1):b.mau()},
  passo(dt){b.passo(dt);if(b.fase==='joga'&&(T+=dt)>tempo()){viu=i;b.mau('Tarde demais!')}},
  pinta(){const{W,H}=k;ceu(k,'#1b2d52','#0d1830');const o=cx(),q=lim(1-T/tempo(),.02,1);caixa(g,W*.06,H*.06,W*.88,10,5,'rgba(255,255,255,.12)');caixa(g,W*.06,H*.06,W*.88*q,10,5,q<.3?'#ff6b72':'#2ee88f');
   for(let n=0;n<c*c;n++){const x=o.x+o.s*(n%c+.5),y=o.y+o.s*(Math.floor(n/c)+.5);if(viu===n)circ(g,x,y,o.s*.5,b.p?'rgba(46,232,143,.6)':'rgba(255,107,114,.65)');bolaDe(g,n===i?D:A,x,y,o.s*.38,0)}b.texto(.55)},get j(){return{b,i,c,o:cx()}}}};
// ---- hóquei no gelo: defender a baliza ----
const hoquei=k=>{const g=k.g;let z=2,T=.6,foi=-1,ced=false,lu={x:0,y:.6};// z: zona de 0 a 5 (3 colunas, 2 linhas)
 const b=base(k,()=>{z=Math.floor(Math.random()*6);T=0;foi=-1;ced=false},.5),dur=()=>Math.max(.5,1.15-b.n*.016);
 const geo=()=>{const{W,H}=k,w=Math.min(W*.9,H*1.15);return{x:(W-w)/2,y:H*.36,w,h:H*.56}},alvo=n=>[n%3-1,Math.floor(n/3)];
 const vai=n=>{if(b.fase==='joga'&&foi<0){foi=n;ced=T<dur()*.55}};
 return{comeca:b.comeca,toca(px,py){if(px==null)return;const o=geo();vai(lim(Math.floor((px-o.x)/o.w*3),0,2)+3*lim(Math.floor((py-o.y)/o.h*2),0,1))},
  tecla(c){const m=/^(?:Digit|Numpad)([1-6])$/.exec(c);if(m)vai(m[1]-1);return m},
  passo(dt){b.passo(dt);const[ax,ay]=foi>=0?alvo(foi):[0,.6],q=Math.min(1,dt*18);lu.x+=(ax-lu.x)*q;lu.y+=(ay-lu.y)*q;if(b.fase==='joga'&&(T+=dt)>=dur()){T=dur();foi===z?b.ok(ced?2:1,'Defendeu!'):b.mau('Golo!')}},
  pinta(){const{W,H}=k;ceu(k,'#16365c','#5d8fbd',.4);g.fillStyle='#e8f4fd';g.fillRect(0,H*.3,W,H);linha(g,0,H*.3,W,H*.3,'#e0454f',5);const o=geo();
   const vx=W/2,vy=H*.31;boneco(g,vx,vy,H*.2,'#3d8bff','#142038',0,0);linha(g,vx+H*.04,vy-H*.09,vx+H*.08,vy,'#8a5a2b',4);
   const[zx,zy]=alvo(z),q=T/dur(),px=vx+H*.08+(o.x+o.w*(zx+1.5)/3-vx-H*.08)*q,py=vy+(o.y+o.h*(zy+.5)/2-vy)*q,r=5+q*q*H*.05;
   g.strokeStyle='rgba(60,90,130,.28)';g.lineWidth=1;g.beginPath();for(let i=0;i<=15;i++){g.moveTo(o.x+o.w*i/15,o.y);g.lineTo(o.x+o.w*i/15,o.y+o.h)}for(let i=0;i<=9;i++){g.moveTo(o.x,o.y+o.h*i/9);g.lineTo(o.x+o.w,o.y+o.h*i/9)}g.stroke();
   g.setLineDash([6,8]);for(const i of[1,2])linha(g,o.x+o.w*i/3,o.y,o.x+o.w*i/3,o.y+o.h,'rgba(224,69,79,.45)',2);linha(g,o.x,o.y+o.h/2,o.x+o.w,o.y+o.h/2,'rgba(224,69,79,.45)',2);g.setLineDash([]);
   g.strokeStyle='#d62f3b';g.lineWidth=9;g.lineJoin='round';g.beginPath();g.moveTo(o.x,o.y+o.h);g.lineTo(o.x,o.y);g.lineTo(o.x+o.w,o.y);g.lineTo(o.x+o.w,o.y+o.h);g.stroke();
   const lx=o.x+o.w*(lu.x+1.5)/3,ly=o.y+o.h*(lu.y+.5)/2,u=H*.09,disco=()=>{g.fillStyle='#10151f';g.beginPath();g.ellipse(px,py,r,r*.62,0,0,7);g.fill();g.fillStyle='#39445a';g.beginPath();g.ellipse(px,py-r*.18,r*.92,r*.5,0,0,7);g.fill()};
   caixa(g,lx-u*.75,ly-u*.8,u*1.5,u*1.5,u*.4,'#7a4a20');caixa(g,lx-u*.6,ly-u*.65,u*1.2,u*1.2,u*.35,'#a3672f');circ(g,lx+u*.7,ly-u*.2,u*.36,'#7a4a20');linha(g,lx-u*.3,ly-u*.5,lx-u*.3,ly+u*.3,'#7a4a20',3);linha(g,lx+u*.1,ly-u*.5,lx+u*.1,ly+u*.3,'#7a4a20',3);disco();b.texto(.33)},get j(){return{b,z,T,foi,dur:dur(),o:geo()}}}};
// ---- barreiras: saltar a tempo ----
const barreiras=k=>{const g=k.g,PX=.2,SALTO=.66;let L=[{x:.62},{x:1.2}],prox=1,s=0,cam=0,p=0;
 const b=base(k,()=>{L=[];prox=.9;s=0;cam=0}),vel=()=>Math.min(1.75,.72+b.n*.018),alt=()=>s>0?Math.sin(Math.PI*(1-s/SALTO)):0;
 const toca=()=>{if(b.fase==='joga'&&s<=0)s=SALTO};
 return{comeca:b.comeca,toca,tecla:c=>(c==='Space'||c==='ArrowUp')&&(toca(),1),
  passo(dt){b.passo(dt);if(b.fase!=='joga')return;const v=vel();cam+=v*dt;p+=dt*2.6;s=Math.max(0,s-dt);if((prox-=dt)<=0){L.push({x:1.12});prox=ale(1,1.75)*Math.max(.82,1.12-b.n*.006)}
   for(const h of L){h.x-=v*dt;if(h.f)continue;if(!b.inv&&Math.abs(h.x-PX)<.028&&alt()<.5){h.f=h.c=1;b.erro();if(b.fase!=='joga')return}else if(h.x<PX-.045){h.f=1;if(!b.inv)b.mais(1)}}L=L.filter(h=>h.x>-.2)},
  pinta(){const{W,H}=k,by=H*.74;estadio(k,by-H*.1);g.fillStyle='#b5482f';g.fillRect(0,by-H*.1,W,H);for(let i=0;i<4;i++)linha(g,0,by-H*.1+i*H*.11,W,by-H*.1+i*H*.11,'rgba(255,255,255,.65)',2);const u=H*.28,hb=H*.125;
   for(let x=-(cam*W)%90;x<W+90;x+=90)linha(g,x,by+H*.18,x-22,by+H*.18+16,'rgba(255,255,255,.35)',4);
   for(const h of L){g.save();g.translate(h.x*W,by+H*.05);if(h.c)g.rotate(1.2);linha(g,-7,0,-7,-hb,'#dfe6f2',4);linha(g,11,-6,11,-hb-6,'#dfe6f2',4);g.fillStyle='#fff';g.beginPath();g.moveTo(-12,-hb);g.lineTo(15,-hb-8);g.lineTo(15,-hb+7);g.lineTo(-12,-hb+15);g.fill();g.fillStyle='#e0454f';g.beginPath();g.moveTo(-3,-hb-2.5);g.lineTo(6,-hb-5);g.lineTo(6,-hb+9.5);g.lineTo(-3,-hb+12);g.fill();g.restore()}
   if(!b.pisca()){sombra(g,PX*W,by+H*.05,u*.2);g.save();g.translate(PX*W,by+H*.045-alt()*H*.23);if(s>0)g.rotate(.2);boneco(g,0,0,u,'#2ee88f','#0a1426',s>0?.22:p,0);g.restore()}b.texto(.24)},get j(){return{b,L,s,PX,SALTO,vel:vel()}}}};
// ---- natação: braçada certa no momento certo ----
const natacao=k=>{const g=k.g,LY=.76;let N=[{y:.14,l:0},{y:.36,l:1},{y:.56,l:0}],prox=.5,ul=1,br=[.4,0],cam=0;
 const b=base(k,()=>{N=[];prox=.5;cam=0;br=[0,0]}),vel=()=>Math.min(1.15,.5+b.n*.0085),jan=()=>Math.max(.062,.085-b.n*.0003);
 const bate=l=>{if(b.fase!=='joga')return;br[l]=1;const a=N.filter(n=>!n.f).sort((p,q)=>q.y-p.y)[0];if(!a||a.y<LY-.2)return;const e=Math.abs(a.y-LY);a.f=1;if(a.l!==l||e>jan()){a.m=1;b.erro(a.l!==l?'Falhou!':a.y<LY?'Cedo demais!':'Tarde demais!')}else{a.ok=1;b.mais(e<jan()*.4?2:1)}};
 return{comeca:b.comeca,toca(px){if(px!=null)bate(px<k.W/2?0:1)},carrega:v=>bate(v<0?0:1),tecla:c=>c==='ArrowLeft'?(bate(0),1):c==='ArrowRight'?(bate(1),1):0,
  passo(dt){b.passo(dt);br=br.map(v=>Math.max(0,v-dt*3.2));if(b.fase!=='joga')return;const v=vel();cam+=v*dt;if((prox-=dt)<=0){ul=Math.random()<Math.min(.4,.1+b.n*.006)?ul:1-ul;N.push({y:-.06,l:ul});prox=Math.max(.46,.95-b.n*.009)}
   for(const n of N){n.y+=v*dt;if(!n.f&&n.y>LY+jan()){n.f=n.m=1;b.erro('Tarde demais!');if(b.fase!=='joga')return}}N=N.filter(n=>n.y<1.1&&!n.ok)},
  pinta(){const{W,H}=k;ceu(k,'#1792c9','#0d6ea6');g.strokeStyle='rgba(255,255,255,.14)';g.lineWidth=3;for(let i=-1;i<9;i++){const y=(i/8+(cam%.125))*H;g.beginPath();for(let x=0;x<=W;x+=12)g.lineTo(x,y+Math.sin(x*.035+i*2)*5);g.stroke()}
   for(const x of[.04,.96])for(let i=-2;i<15;i++)circ(g,W*x,((i+cam*14%2)/14)*H,7,(i&1)?'#e0454f':'#fff');
   const X=l=>W*(l?.77:.23),yy=LY*H;g.fillStyle='rgba(255,255,255,.14)';g.fillRect(W*.08,yy-jan()*H,W*.84,jan()*H*2);linha(g,W*.08,yy,W*.92,yy,'rgba(255,255,255,.6)',2);
   const u=H*.07;g.lineCap='round';for(const l of[0,1]){const s=l?1:-1,a=br[l];linha(g,W/2+s*u*.5,yy+u*.3,W/2+s*u*(1+a*.55),yy-u*(.1+a*1.3),'#e5b48c',u*.34)}g.lineCap='butt';caixa(g,W/2-u*.55,yy,u*1.1,u*2.1,u*.4,'#e5b48c');caixa(g,W/2-u*.5,yy+u*1.4,u,u*.8,u*.25,'#1b2540');circ(g,W/2,yy-u*.25,u*.46,'#ffc940');
   for(const n of N){const r=H*.05,s=n.l?1:-1,y=n.y*H;circ(g,X(n.l),y,r,n.m?'#8793a8':n.l?'#ffc940':'#2ee88f');g.strokeStyle='#08131f';g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(X(n.l)-s*r*.2,y-r*.45);g.lineTo(X(n.l)+s*r*.28,y);g.lineTo(X(n.l)-s*r*.2,y+r*.45);g.stroke();g.lineCap='butt'}b.texto(.3)},get j(){return{b,N,LY,vel:vel()}}}};
// ---- tiro com arco ----
const arco=k=>{const g=k.g;let T=0,f1=0,m={x:.3,y:-.25},r=null;// em raios do alvo
 const b=base(k,()=>{T=0;f1=ale(0,TAU);r=null}),raio=()=>Math.max(.17,.34-b.n*.005),rit=()=>Math.min(3.4,1.15+b.n*.055);
 const toca=()=>{if(b.fase==='joga'&&!r)r={x:m.x,y:m.y,t:0}};
 return{comeca:b.comeca,toca,carrega:toca,tecla:c=>c==='Space'&&(toca(),1),
  passo(dt){b.passo(dt);if(b.fase!=='joga')return;if(!r){if(b.t>7){b.mau('Tarde demais!');return}T+=dt*rit();m.x=Math.sin(T*1.7+f1)*1.15;m.y=Math.sin(T*2.3+f1*1.7)*1.05}else if((r.t+=dt/.28)>=1){r.t=1;const d=Math.hypot(r.x,r.y);d<.3?b.ok(3):d<.62?b.ok(2,'Boa!'):d<1?b.ok(1):b.mau('Para fora!')}},
  pinta(){const{W,H}=k,cx=W/2,cy=H*.46,R=raio()*Math.min(H,W);ceu(k,'#7cc0ea','#d8eefb',.6);g.fillStyle='#3d8f4e';g.fillRect(0,H*.66,W,H);g.fillStyle='#347d43';g.fillRect(0,H*.8,W,H);linha(g,cx-R*.5,cy,cx-R*.85,H*.9,'#8a5a2b',8);linha(g,cx+R*.5,cy,cx+R*.85,H*.9,'#8a5a2b',8);
   [['#f4f6fb',1],['#3d8bff',.81],['#e0454f',.62],['#ffc940',.3]].forEach(([c,q])=>{circ(g,cx,cy,R*q,c);g.strokeStyle='rgba(10,18,34,.35)';g.lineWidth=1.5;g.stroke()});circ(g,cx,cy,3,'#0a1426');
   if(r){const s=1-r.t,fx=cx+r.x*R,fy=cy+r.y*R,ax=fx+(cx-fx)*s,ay=fy+(H*1.05-fy)*s,l=H*(.07+.2*s);linha(g,ax,ay,ax+l*.12,ay+l,'#5b3a1c',4);linha(g,ax+l*.09,ay+l*.8,ax+l*.12-7,ay+l+4,'#e0454f',4);linha(g,ax+l*.09,ay+l*.8,ax+l*.12+9,ay+l+2,'#e0454f',4)}
   else if(b.fase!=='fim'){const x=cx+m.x*R,y=cy+m.y*R,c=()=>{g.beginPath();g.arc(x,y,15,0,7);g.moveTo(x-24,y);g.lineTo(x-6,y);g.moveTo(x+6,y);g.lineTo(x+24,y);g.moveTo(x,y-24);g.lineTo(x,y-6);g.moveTo(x,y+6);g.lineTo(x,y+24);g.stroke()};g.strokeStyle='#0a1426';g.lineWidth=6;c();g.strokeStyle='#2ee88f';g.lineWidth=2.5;c()}b.texto(.92)},get j(){return{b,m,r}}}};
// ---- boxe: acertar nas luvas amarelas, deixar as vermelhas ----
const boxe=k=>{const g=k.g;let L=[{i:1,t:.2,d:1},{i:3,t:.2,d:1,m:1},{i:5,t:.4,d:1}],prox=.5,ba=null;// 6 sítios
 const b=base(k,()=>{L=[];prox=.4}),dur=()=>Math.max(.55,1.25-b.n*.012);
 const pos=i=>[(.2+.3*(i%3))*k.W,(.34+.38*Math.floor(i/3))*k.H],R=()=>Math.min(k.W*.125,k.H*.135);
 const bate=i=>{if(b.fase!=='joga')return;const a=L.find(q=>q.i===i);if(!a)return;L=L.filter(q=>q!==a);ba={i,t:.25,m:a.m};a.m?b.erro():b.mais(1)};
 return{comeca(){ba=null;b.comeca()},toca(px,py){if(px!=null)for(let i=0;i<6;i++){const[x,y]=pos(i);if(Math.hypot(px-x,py-y)<R()*1.25)return bate(i)}},tecla(c){const m=/^(?:Digit|Numpad)([1-6])$/.exec(c);if(m)bate(m[1]-1);return m},
  passo(dt){b.passo(dt);if(ba&&(ba.t-=dt)<=0)ba=null;if(b.fase!=='joga')return;for(const a of[...L])if((a.t+=dt)>a.d){L=L.filter(q=>q!==a);if(!a.m){b.erro('Tarde demais!');if(b.fase!=='joga')return}}
   if((prox-=dt)<=0&&L.length<3){const v=[0,1,2,3,4,5].filter(i=>!L.some(a=>a.i===i));L.push({i:v[Math.floor(Math.random()*v.length)],t:0,d:dur(),m:b.n>2&&Math.random()<.26?1:0});prox=dur()*ale(.5,.8)}},
  pinta(){const{W,H}=k;ceu(k,'#4a1a35','#1a0e22');g.fillStyle='#3a5f9e';g.beginPath();g.moveTo(W*.1,H*.9);g.lineTo(W*.9,H*.9);g.lineTo(W*1.1,H);g.lineTo(-W*.1,H);g.fill();linha(g,0,H*.14,W,H*.14,'#e0454f',6);linha(g,0,H*.53,W,H*.53,'#f4f6fb',6);for(const x of[.03,.97])caixa(g,W*x-8,H*.08,16,H*.84,6,'#c9d2e3');
   const r=R();for(let i=0;i<6;i++)circ(g,...pos(i),r,'rgba(255,255,255,.08)');
   const luva=(x,y,c,e)=>{g.save();g.translate(x,y);g.scale(e,e);circ(g,-r*.66,r*.12,r*.34,c);caixa(g,-r*.5,r*.5,r,r*.42,6,'#f4f6fb');circ(g,0,-r*.08,r*.82,c);g.strokeStyle='rgba(0,0,0,.28)';g.lineWidth=3;g.beginPath();g.arc(-r*.2,r*.1,r*.45,-.6,1.1);g.stroke();g.restore()};
   for(const a of L){const[x,y]=pos(a.i);luva(x,y,a.m?'#e0343f':'#ffc940',Math.min(1,.4+a.t*7));if(a.m){linha(g,x-r*.3,y-r*.4,x+r*.3,y+r*.2,'#fff',6);linha(g,x+r*.3,y-r*.4,x-r*.3,y+r*.2,'#fff',6)}else{g.strokeStyle='#2ee88f';g.lineWidth=5;g.beginPath();g.arc(x,y,r*1.12,-Math.PI/2,-Math.PI/2+TAU*Math.max(0,1-a.t/a.d));g.stroke()}}
   if(ba){const[x,y]=pos(ba.i),q=1-ba.t*2;g.strokeStyle=ba.m?'#ff6b72':'#fff';g.lineWidth=5;g.beginPath();for(let i=0;i<8;i++){const a=i*TAU/8;g.moveTo(x+Math.cos(a)*r*q,y+Math.sin(a)*r*q);g.lineTo(x+Math.cos(a)*r*(q+.5),y+Math.sin(a)*r*(q+.5))}g.stroke()}b.texto(.1)},get j(){return{b,L,pos}}}};
// ---- semáforo de corrida: reagir quando as luzes se apagam ----
const semaforo=k=>{const g=k.g;let T=2.3,ap=9,ms=0;
 const b=base(k,()=>{T=0;ap=5*.55+ale(.5,2.6);ms=0},1.3),max=()=>Math.max(.4,.75-b.n*.022);
 const toca=()=>{if(b.fase!=='joga')return;const e=T-ap;if(e<0){b.mau('Cedo demais!');return}ms=Math.max(1,Math.round(e*1000));e<.27?b.ok(3):e<.36?b.ok(2,'Boa!'):b.ok(1)};
 return{comeca:b.comeca,toca,carrega:toca,tecla:c=>c==='Space'&&(toca(),1),
  passo(dt){b.passo(dt);if(b.fase==='joga'&&(T+=dt)>ap+max())b.mau('Tarde demais!')},
  pinta(){const{W,H}=k;ceu(k,'#16213c','#3d4c70',.6);g.fillStyle='#1e7a42';g.fillRect(0,H*.52,W,H);g.fillStyle='#2b2f3a';g.beginPath();g.moveTo(W*.4,H*.52);g.lineTo(W*.6,H*.52);g.lineTo(W*1.05,H);g.lineTo(-W*.05,H);g.fill();for(let i=0;i<5;i++){const a=.53+i*i*.028;linha(g,W/2,H*a,W/2,H*(a+.012+i*.011),'#f4f6fb',2+i*2.5)}
   const n=T<ap&&b.fase!=='mostra'&&b.fase!=='fim'?Math.min(5,Math.floor(T/.55)):0,r=Math.min(W*.07,H*.06);linha(g,W*.06,H*.02,W*.06,H*.52,'#8b95a8',6);linha(g,W*.94,H*.02,W*.94,H*.52,'#8b95a8',6);caixa(g,W*.06,H*.12,W*.88,r*3.1,12,'#0b0f18');for(let i=0;i<5;i++){const on=i<n;if(on){g.shadowColor='#ff2d3a';g.shadowBlur=24}circ(g,W*(.17+i*.165),H*.12+r*1.55,r,on?'#ff2d3a':'#2a1216');g.shadowBlur=0}
   const q=ms&&b.fase==='mostra'?b.t:0,y=H*(.95-.36*Math.min(1,q*1.1)),u=Math.min(W*.2,H*.2)*(1-Math.min(.75,q*.75));g.save();g.translate(W/2,y);caixa(g,-u*.98,-u*.55,u*.42,u*.62,6,'#0d0f14');caixa(g,u*.56,-u*.55,u*.42,u*.62,6,'#0d0f14');caixa(g,-u*.3,-u*.95,u*.6,u*.95,u*.2,'#2ee88f');caixa(g,-u*.8,-u*.98,u*1.6,u*.2,4,'#12a862');circ(g,0,-u*.62,u*.16,'#ffc940');g.restore();
   if(ms&&b.fase==='mostra')esc(k,(ms/1000).toFixed(3)+' s',H*.5,30,'#eaf0fa');b.texto(.41)},get j(){return{b,T,ap}}}};
// ---- esqui: passar entre as bandeiras ----
const esqui=k=>{const g=k.g,SY=.26;let x=.5,al=.5,P=[{x:.6,y:.5,c:1},{x:.35,y:.88}],prox=0,cam=0,vira=0,ult=.5,rasto=[];
 const b=base(k,()=>{P=[];prox=.3;ult=.5}),vel=()=>Math.min(1.15,.42+b.n*.013),meia=()=>Math.max(.088,.15-b.n*.0016),vai=px=>{if(px!=null&&b.fase!=='espera')al=lim(px/k.W,.06,.94)};
 return{comeca(){x=al=.5;rasto=[];b.comeca()},toca:vai,move:vai,tecla(c){const s=c==='ArrowLeft'?-1:c==='ArrowRight'?1:0;if(s)al=lim(al+s*.16,.06,.94);return s},
  passo(dt){b.passo(dt);if(b.fase!=='joga'||!dt)return;const v=vel(),a=x;cam+=v*dt;x+=lim((al-x)*9,-1.25,1.25)*dt;vira+=((x-a)/dt*.5-vira)*Math.min(1,dt*12);rasto.push({x,y:SY});for(const r of rasto)r.y-=v*dt;rasto=rasto.filter(r=>r.y>-.02);
   if((prox-=v*dt)<=0){let s=ult+ale(.16,.42)*(Math.random()<.5?-1:1);if(s<.17||s>.83)s=2*ult-s;ult=lim(s,.17,.83);P.push({x:ult,y:1.1,c:P.length&&P[P.length-1].c?0:1});prox=.46}
   for(const p of P){p.y-=v*dt;if(!p.f&&p.y<=SY){p.f=1;if(Math.abs(x-p.x)<meia()){p.ok=1;b.mais(1)}else{b.erro();if(b.fase!=='joga')return}}}P=P.filter(p=>p.y>-.15)},
  pinta(){const{W,H}=k;ceu(k,'#eaf4fd','#cfe4f6');for(let i=0;i<14;i++){g.fillStyle='rgba(120,160,200,.22)';g.beginPath();g.ellipse(((i*.373)%1)*W,(((i*.211-cam)%1+1)%1)*H,16,4,0,0,7);g.fill()}
   for(let i=0;i<8;i++){const l=i%2,ty=(((i*.29-cam)%1.2+1.2)%1.2)*H,tx=l?W*(.985-(i%3)*.012):W*(.015+(i%3)*.012),u=H*.06;g.fillStyle='#2f7d4f';g.beginPath();g.moveTo(tx,ty-u*1.5);g.lineTo(tx+u*.55,ty);g.lineTo(tx-u*.55,ty);g.fill()}
   g.strokeStyle='rgba(110,150,195,.5)';g.lineWidth=3;for(const s of[-5,5]){g.beginPath();rasto.forEach(r=>g.lineTo(r.x*W+s,r.y*H));g.stroke()}
   for(const p of P){const l=meia()*W,c=p.f&&!p.ok?'#8793a8':p.c?'#e0343f':'#2b62d6',y=p.y*H;for(const s of[-1,1]){const bx=p.x*W+s*l;linha(g,bx,y,bx,y-H*.1,'#39445a',4);g.fillStyle=c;g.beginPath();g.moveTo(bx,y-H*.1);g.lineTo(bx-s*24,y-H*.08);g.lineTo(bx,y-H*.055);g.fill()}}
   if(!b.pisca()){const u=H*.17;g.save();g.translate(x*W,SY*H);g.rotate(lim(-vira,-.5,.5));for(const s of[-6,6])caixa(g,s-3,-u*.22,6,u*.5,3,'#ff8a1f');boneco(g,0,0,u,'#e0343f','#142038',.08,0);g.restore()}b.texto(.62)},get j(){return{b,P,x,al,SY}}}};
// ---- halterofilia: aguentar a barra direita ----
const halteres=k=>{const g=k.g;let a=.12,w=0,s=0,f=0;
 const b=base(k,()=>{a=ale(.03,.07)*(Math.random()<.5?-1:1);w=0;s=0;f=0},1),ins=()=>Math.min(13,3+b.n*.16);
 const puxa=v=>{if(b.fase==='joga')w+=v*Math.min(1.5,.75+b.n*.012)};
 return{comeca:b.comeca,toca(px){if(px!=null)puxa(px<k.W/2?-1:1)},carrega:v=>puxa(+v),tecla:c=>c==='ArrowLeft'?(puxa(-1),1):c==='ArrowRight'?(puxa(1),1):0,
  passo(dt){b.passo(dt);if(b.fase==='mostra'&&Math.abs(a)<1.1)a+=Math.sign(a)*dt*1.4;if(b.fase!=='joga')return;f+=dt;w+=(ins()*a+Math.sin(f*1.9)*.35+ale(-1,1)*1.6)*dt;w*=1-dt*.9;a+=w*dt;if(Math.abs(a)>.55){b.mau('Caiu!');return}if((s+=dt)>=1){s-=1;b.mais(1)}},
  pinta(){const{W,H}=k;ceu(k,'#2a3560','#0d1222');g.fillStyle='#4a3322';g.fillRect(0,H*.82,W,H);caixa(g,W*.1,H*.8,W*.8,H*.06,6,'#8a5a2b');const u=H*.5,cx=W/2,y=H*.82,my=y-u*.98,z=u/1.85;
   const cor=Math.abs(a)>.38?'#ff6b72':Math.abs(a)>.2?'#ffc940':'#2ee88f';g.lineWidth=10;g.strokeStyle='rgba(255,255,255,.16)';g.beginPath();g.arc(cx,H*.21,H*.12,-Math.PI/2-.55,-Math.PI/2+.55);g.stroke();const q=-Math.PI/2+lim(a,-.55,.55);g.strokeStyle=cor;g.beginPath();g.arc(cx,H*.21,H*.12,q-.05,q+.05);g.stroke();
   g.lineCap='round';for(const i of[-1,1])linha(g,cx+i*z*.24,y-z*1.3,cx+i*u*.3*Math.cos(a),my+i*u*.3*Math.sin(a),'#d9a27a',z*.15);linha(g,cx-z*.14,y-z*.7,cx-z*.26,y-z*.05,'#d9a27a',z*.18);linha(g,cx+z*.14,y-z*.7,cx+z*.26,y-z*.05,'#d9a27a',z*.18);g.lineCap='butt';
   caixa(g,cx-z*.3,y-z*1.42,z*.6,z*.82,z*.12,'#2b62d6');circ(g,cx,y-z*1.62,z*.19,'#e5b48c');g.fillStyle='#2a1c14';g.beginPath();g.arc(cx,y-z*1.66,z*.19,Math.PI,0);g.fill();
   const L=Math.min(W*.4,H*.48);g.save();g.translate(cx,my);g.rotate(a);linha(g,-L,0,L,0,'#dfe6f2',6);for(const i of[-1,1]){caixa(g,i*L*.86-8,-u*.2,16,u*.4,5,'#e0343f');caixa(g,i*L*.97-6,-u*.15,12,u*.3,4,'#ffc940')}g.restore();b.texto(.62)},get j(){return{b,a,w}}}};
// ---- surf: carregar para subir a onda, largar para descer ----
const surf=k=>{const g=k.g,PX=.24,r=.03;let y=.5,v=0,seg=false,L=[{x:.72,c:.45}],prox=1,cam=0,ult=.5;
 const b=base(k,()=>{y=.5;v=0;L=[];prox=.5;ult=.5}),vel=()=>Math.min(.85,.4+b.n*.0085),vao=()=>Math.max(.15,.235-b.n*.0016);
 return{comeca(){seg=false;b.comeca()},toca(){seg=true},larga(){seg=false},tecla(c){if(c==='Space'||c==='ArrowUp'){seg=true;return 1}},
  passo(dt){b.passo(dt);if(b.fase!=='joga')return;const q=vel();cam+=q*dt;v=lim(v+(seg?-2.1:1.9)*dt,-.62,.62);y+=v*dt;if(y<.12){y=.12;v=0}if(y>.9){y=.9;v=0}
   if((prox-=q*dt)<=0){ult=lim(ult+ale(-.3,.3),.3,.74);L.push({x:1.12,c:ult});prox=.62-Math.min(.1,b.n*.001)}
   for(const o of L){o.x-=q*dt;if(o.f)continue;if(!b.inv&&Math.abs(o.x-PX)<.045&&Math.abs(y-o.c)>vao()-r){o.f=o.m=1;b.erro();if(b.fase!=='joga')return}else if(o.x<PX-.06){o.f=1;if(!b.inv)b.mais(1)}}L=L.filter(o=>o.x>-.15)},
  pinta(){const{W,H}=k;g.fillStyle='#1586b3';g.fillRect(0,0,W,H);for(let i=0;i<10;i++){g.fillStyle=i%2?'rgba(255,255,255,.06)':'rgba(4,50,90,.13)';g.beginPath();g.moveTo(0,H);for(let x=0;x<=W+12;x+=12)g.lineTo(x,H*i*.1+Math.sin(x*.02+cam*9+i*1.3)*7);g.lineTo(W+12,H);g.fill()}
   for(const o of L){const x=o.x*W,w=Math.max(16,W*.045),s=vao()*H,rocha=(a,c)=>{caixa(g,x-w,a,w*2,c-a,w*.7,o.m?'#7a4450':'#414c60');caixa(g,x-w*.7,a+6,w*.6,c-a-14,w*.3,'rgba(255,255,255,.14)')};rocha(-40,o.c*H-s);rocha(o.c*H+s,H+40)}
   const X=PX*W,Y=y*H,u=H*.15;g.strokeStyle='rgba(255,255,255,.6)';g.lineWidth=4;g.beginPath();for(let i=0;i<12;i++)g.lineTo(X-i*9,Y+6-v*i*i*1.2+Math.sin(i+cam*30)*2);g.stroke();
   if(!b.pisca()){g.save();g.translate(X,Y+u*.35);g.rotate(lim(v*.7,-.45,.45));boneco(g,0,2,u,'#ffc940','#e0343f',.12,0);g.fillStyle='#fff';g.beginPath();g.ellipse(0,5,u*.5,u*.09,0,0,7);g.fill();g.fillStyle='#e0343f';g.beginPath();g.ellipse(0,5,u*.5,u*.035,0,0,7);g.fill();g.restore()}b.texto(.2)},get j(){return{b,L,y,v,seg,PX,vel:vel(),vao:vao()}}}};
// ---- lista dos jogos ----
const seta=(v,n)=>`<button type="button" class="btn big" data-k="${v}" aria-label="${n}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${v<0?'M15 5l-7 7 7 7':'M9 5l7 7-7 7'}"/></svg></button>`;
const JOGOS={
 penaltis:{nome:'Jogo dos penáltis',nota:'Três falhas e acaba. Quanto mais marcas, mais rápido fica.',cria:penaltis,bot:'<button type="button" class="btn big" data-k="r">Rematar</button>',
  como:['Carrega uma vez para parar a mira no lado e outra vez para parar na altura.','Um golo vale 1 ponto. Junto ao poste ou à barra vale 2. No canto de cima vale 3.']},
 toques:{nome:'Jogo dos toques',nota:'Mantém a bola no ar. Três quedas e acaba.',cria:toques,alto:1,bot:'',
  como:['Toca na bola quando ela vem a cair. Se tocares de lado, ela foge para o outro lado.','Cada toque vale 1 ponto. Um toque quase na relva vale 2.']},
 fintas:{nome:'Jogo das fintas',nota:'Passa pelos defesas sem perder a bola. Três choques e acaba.',cria:fintas,alto:1,bot:seta(-1,'Esquerda')+seta(1,'Direita'),
  como:['Usa os botões, as setas do teclado ou toca no lado do campo para onde queres ir.','Cada linha de defesas que passas vale 1 ponto. Cada estrela vale mais 2.']},
 camisolas:{nome:'Jogo das camisolas',nota:'Decora a ordem das camisolas e repete. Três erros e acaba.',cria:camisolas,alto:1,bot:'',
  como:['Vê as camisolas que acendem e toca nelas pela mesma ordem.','Cada ronda junta mais uma camisola e vale tantos pontos como as camisolas que tem.']},
 basquete:{g:'Outros desportos com bola',nome:'Basquetebol',nota:'Acerta no cesto antes de falhares três vezes.',cria:basquete,alto:1,bot:'',como:['Carrega e mantém para dar força. Larga quando a linha apontar ao cesto. Cada cesto vale 2 pontos e um perfeito vale 3.','Três falhas e o jogo acaba.']},
 tenis:{g:'Outros desportos com bola',nome:'Ténis',nota:'Devolve todas as bolas. A velocidade aumenta sempre.',cria:tenis,alto:1,bot:'',como:['Arrasta a raquete com o dedo, com o rato ou com as setas. Cada devolução vale 1 ponto.','Três falhas e o jogo acaba.']},
 golfe:{g:'Outros desportos com bola',nome:'Golfe',nota:'Mete a bola no buraco à primeira tacada.',cria:golfe,alto:1,bot:'',como:['Puxa para trás, aponta e larga. A areia trava a bola. Cada buraco vale 1 ponto e os difíceis valem 2.','Três falhas e o jogo acaba.']},
 bowling:{g:'Outros desportos com bola',nome:'Bowling',nota:'Derruba pelo menos 6 pinos em cada lançamento.',cria:bowling,alto:1,bot:'',como:['Toca uma vez para escolher o sítio e outra para a direção. De 6 a 7 pinos vale 1 ponto, 8 ou 9 vale 2 e um strike vale 3.','Três falhas e o jogo acaba.']},
 volei:{g:'Outros desportos com bola',nome:'Voleibol',nota:'Bate na bola no momento certo.',cria:volei,alto:1,bot:'',como:['Toca na bola quando o aro lhe chega. Cada toque vale 1 ponto e um perfeito vale 2.','Três falhas e o jogo acaba.']},
 raguebi:{g:'Outros desportos com bola',nome:'Râguebi',nota:'Chuta entre os postes e conta com o vento.',cria:raguebi,alto:1,bot:'',como:['O vento desvia a bola para o lado da seta. Toca quando a mira estiver no sítio certo. Cada pontapé vale 2 pontos e ao centro vale 3.','Três falhas e o jogo acaba.']},
 bolas:{g:'Outros desportos com bola',nome:'Bola diferente',nota:'Encontra a bola que não é igual às outras.',cria:bolas,alto:1,bot:'',como:['Toca na bola diferente antes de o tempo acabar. Cada uma vale 1 ponto e, se fores rápido, 2.','Três falhas e o jogo acaba.']},
 hoquei:{g:'Outros desportos',nome:'Hóquei no gelo',nota:'Defende a baliza de todos os remates.',cria:hoquei,alto:1,bot:'',como:['Toca na parte da baliza para onde vai o disco. Cada defesa vale 1 ponto e, se fores rápido, 2.','Três falhas e o jogo acaba.']},
 barreiras:{g:'Outros desportos',nome:'Corrida de barreiras',nota:'Salta todas as barreiras sem tropeçar.',cria:barreiras,alto:1,bot:'',como:['Toca no ecrã para saltar. Cada barreira vale 1 ponto e a corrida fica cada vez mais rápida.','Três falhas e o jogo acaba.']},
 natacao:{g:'Outros desportos',nome:'Natação',nota:'Dá as braçadas no ritmo certo.',cria:natacao,alto:1,bot:seta(-1,'Esquerda')+seta(1,'Direita'),como:['Toca no lado esquerdo ou direito quando a seta passar na linha. Cada braçada vale 1 ponto e uma perfeita vale 2.','Três falhas e o jogo acaba.']},
 arco:{g:'Outros desportos',nome:'Tiro com arco',nota:'Acerta no alvo com a mira sempre a mexer.',cria:arco,alto:1,bot:'',como:['Toca para disparar. O amarelo vale 3 pontos, o vermelho 2 e o resto do alvo 1.','Três falhas e o jogo acaba.']},
 boxe:{g:'Outros desportos',nome:'Boxe',nota:'Bate nas luvas amarelas e deixa as vermelhas.',cria:boxe,alto:1,bot:'',como:['Toca na luva amarela antes de o círculo acabar. Cada uma vale 1 ponto. Tocar numa vermelha é falha.','Três falhas e o jogo acaba.']},
 semaforo:{g:'Outros desportos',nome:'Partida rápida',nota:'Arranca quando as luzes se apagarem.',cria:semaforo,alto:1,bot:'',como:['Espera que as cinco luzes se apaguem e toca logo. Quanto mais rápido fores, mais pontos ganhas, até 3. Tocar antes é falha.','Três falhas e o jogo acaba.']},
 esqui:{g:'Outros desportos',nome:'Esqui',nota:'Desce a montanha e passa entre as bandeiras.',cria:esqui,alto:1,bot:'',como:['Arrasta o dedo ou o rato, ou usa as setas, para guiar. Cada porta vale 1 ponto.','Três falhas e o jogo acaba.']},
 halteres:{g:'Outros desportos',nome:'Halterofilia',nota:'Aguenta a barra direita o máximo de tempo.',cria:halteres,alto:1,bot:seta(-1,'Esquerda')+seta(1,'Direita'),como:['Toca no lado que está mais alto para o baixar. Cada segundo vale 1 ponto.','Três falhas e o jogo acaba.']},
 surf:{g:'Outros desportos',nome:'Surf',nota:'Passa entre as rochas sem bater.',cria:surf,alto:1,bot:'',como:['Carrega e mantém para subir, larga para descer. Cada passagem vale 1 ponto.','Três falhas e o jogo acaba.']}};
const pagina=q=>`<a class="jgv" href="#jogo">Todos os minijogos</a><div class="head"><h1>${q.nome}</h1><span class="note">${q.nota}</span></div>
<div class="jgg"><div class="jgq"><div class="jgp" aria-live="polite"><span><small>Pontos</small><b id="jgPts">0</b></span><span id="jgTreino" hidden>Treino</span><span${q.livre?' hidden':''}><small>Falhas</small><b id="jgF">○○○</b></span></div>
<canvas id="jgC" role="img" aria-label="${q.nome}"></canvas>
<div class="jgm" id="jgM"></div>
<div class="jgb" id="jgB" hidden>${q.bot||''}</div>${q.palco?'<div class="jgd" id="jgD" hidden></div>':''}</div>
<aside><h2 class="sec">Os melhores da semana</h2><ol class="jgt" id="jgT"></ol>
<h2 class="sec">Como se joga</h2>${q.como.map(t=>`<p class="note">${t}</p>`).join('')}<p class="note">O jogo é só por diversão: não dá moedas nem prémios. A classificação recomeça todas as segundas-feiras.</p></aside></div>`;
// Ficheiros com mais jogos: cada um junta os seus com JogoKit.junta. Se algum falhar, ficam os outros.
const MAIS=['/jogos2.js?v=2','/jogos3.js?v=1','/jogos3d.js?v=3','/jogos4.js?v=1','/craque.js?v=2','/mundos.js?v=1'],GRUPOS=['Mundos 3D','Jogos em 3D','Jogos da moda','Aventura e gestão','Cartas e tabuleiro','Futebol','Outros desportos com bola','Outros desportos'];let grupo='Todos',mais=null;
const junta=o=>Object.assign(JOGOS,o);
// Evoluções compradas com moedas (craque.js, supabase/evoluir.sql): N tem o nível de cada uma.
const N={},CAMIS={verde:'#1fb86f',azul:'#1f6fe0',vermelho:'#d4303c',amarelo:'#ffc940',roxo:'#8a44e0',branco:'#f4f6fb',preto:'#1b2230',ouro:'#e0a613'},EVO=['livres','guarda','basket','corrida','carros','torre','carreira','ringue','percurso','lava','cores','zombies','obra'];
const nv=i=>N[i]||0,corId=()=>{let c='';try{c=localStorage.tpCor}catch(e){}return CAMIS[c]&&(c==='verde'||N['cor_'+c])?c:'verde'};let dono='';
const le=async(x,outra)=>{const u=x.S.user?.id||'';if(u===dono&&!outra)return false;if(u!==dono)for(const i in N)delete N[i];dono=u;if(!u)return true;const{data,error}=await x.sb.rpc('jogo_itens_meus');if(dono!==u)return false;if(error){dono='';return false}Object.assign(N,data||{});return true};
const minis=(el,T)=>{const l=[...el.querySelectorAll('canvas[data-m]')].map(cv=>{const k=tela(cv,()=>cv.clientHeight||170,T);return{cv,k,j:JOGOS[cv.dataset.m].cria(k)}});const p=()=>l.forEach(m=>{if(!m.cv.isConnected)return;m.k.mede();limpa(m.k);m.j.pinta()});p();return{l,p}};
const carrega=()=>mais||=Promise.all(MAIS.map(u=>new Promise(r=>{const s=document.createElement('script');s.src=u;s.async=false;s.onload=s.onerror=r;document.head.append(s)})));
const lista=()=>`<div class="head"><h1>Minijogos</h1><span class="note">Escolhe um jogo. O treino é grátis e cada jogo a contar custa 1 moeda.</span></div>
<div class="vipbar palbar"><div><b>O meu craque</b><small>Evolui as botas, as luvas, o carro e muito mais com as tuas moedas.</small></div><a class="btn" style="display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 18px;border-radius:13px;font-weight:700;text-decoration:none" href="#jogo-craque">Evoluir</a></div>
<div class="dias" role="group" aria-label="Tipo de jogo">${['Todos',...GRUPOS].map(v=>`<button type="button" class="chip" data-jg="${v}" aria-pressed="${v===grupo}">${v}</button>`).join('')}</div>
${GRUPOS.filter(v=>grupo==='Todos'||v===grupo).map(v=>`<h2 class="sec">${v}</h2><div class="jgl">${Object.entries(JOGOS).filter(([,q])=>(q.g||'Futebol')===v).map(([i,q])=>`<a href="#jogo-${i}"><canvas data-m="${i}" aria-hidden="true"></canvas><div><h3>${q.nome}</h3><p class="note">${q.nota}</p><span class="btn">Jogar</span></div></a>`).join('')}</div>`).join('')}`;
const css=`.jgg{display:grid;grid-template-columns:minmax(0,1.7fr) minmax(260px,1fr);gap:26px;align-items:start;margin-bottom:34px}.jgq{position:relative;border:1px solid var(--line2);border-radius:20px;overflow:hidden;background:#07101f}
.jgq canvas{display:block;width:100%;touch-action:manipulation;cursor:pointer;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}.jgp{display:flex;justify-content:space-between;align-items:center;padding:10px 14px;gap:6px;white-space:nowrap}.jgp>span{flex:none}.jgp small{color:var(--mute);margin-inline-end:6px}#jgF{font-size:20px!important}.jgp b{font:800 26px/1 "Barlow Condensed",Inter}#jgF{color:var(--loss);letter-spacing:2px}#jgTreino{font-size:12px;font-weight:700;color:#04130b;background:var(--acc);border-radius:99px;padding:3px 8px}
.jgb{display:flex;gap:10px;margin:12px}.jgb:empty{display:none}.jgb button{flex:1;justify-content:center;min-height:58px;font-size:20px;touch-action:manipulation;user-select:none;-webkit-user-select:none}.jgb svg{width:28px;height:28px}.jgq.fim .jgb[hidden]{visibility:hidden}.jgq:not(.fim) .jgb[hidden],#jgTreino[hidden],.jgm[hidden]{display:none}.jgm{z-index:2;position:absolute;inset:48px 0 0;display:flex;flex-direction:column;gap:12px;align-items:center;justify-content:center;background:rgba(5,9,18,.72);text-align:center;padding:16px}.jgm b{font:800 40px/1 "Barlow Condensed",Inter}.jgm button{justify-content:center;text-align:center;min-width:min(100%,270px);min-height:52px}.jgm .pt{font:800 62px/.9 "Barlow Condensed",Inter;color:var(--acc)}.jgq .jgp span[hidden]{display:none}.jgm .jgev{display:flex;align-items:center;justify-content:center;min-width:min(100%,270px);min-height:48px;text-decoration:none;font-weight:700}
.jgq canvas.on{touch-action:none}.jgl{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,255px),1fr));gap:18px;margin-bottom:34px}.jgl a{display:flex;flex-direction:column;border:1px solid var(--line2);border-radius:20px;overflow:hidden;background:var(--card);color:inherit;text-decoration:none;transition:border-color .2s,transform .2s}.jgl a:hover,.jgl a:focus-visible{border-color:var(--acc);transform:translateY(-3px)}.jgl canvas{display:block;width:100%;height:170px}.jgl div{display:flex;flex-direction:column;gap:8px;padding:16px;flex:1}.jgl h3{margin:0;font:800 26px/1 "Barlow Condensed",Inter}.jgl p{margin:0 0 6px}.jgl .btn{margin-top:auto;align-self:stretch;display:flex;align-items:center;justify-content:center;min-height:48px;border-radius:13px;font-weight:700}.jgv{display:inline-flex;align-items:center;gap:8px;min-height:44px;color:var(--acc);font-weight:700;text-decoration:none}.jgv::before{content:"";width:9px;height:9px;border:solid currentColor;border-width:0 0 2px 2px;transform:rotate(45deg)}[dir=rtl] .jgv::before{transform:rotate(225deg)}
.jgd{display:grid;gap:12px;padding:14px;border-top:1px solid var(--line2)}.jgd[hidden]{display:none}.jgq.fim:has(.jgd) .jgm{justify-content:flex-start;padding-top:26px;background:rgba(5,9,18,.9)}.jgd p{margin:0;line-height:1.45}.jgd .mau{color:#ff8a90}.jxt{display:flex;flex-wrap:wrap;gap:6px 16px;font-size:14.5px;color:var(--mute)}.jxt b{color:var(--ink);margin-inline-start:4px}.jxs{display:grid;grid-template-columns:1fr 1fr;gap:8px 16px}.jxb{display:flex;flex-wrap:wrap;justify-content:space-between;font-size:14px}.jxb i{flex:0 0 100%;height:7px;border-radius:9px;margin-top:4px;background:linear-gradient(90deg,var(--acc) var(--v),rgba(255,255,255,.12) var(--v))}.jxb.mau i{background:linear-gradient(90deg,#ff6b72 var(--v),rgba(255,255,255,.12) var(--v))}
.jxo{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(46%,140px),1fr));gap:8px}.jxo button{display:flex;flex-direction:column;gap:3px;align-items:center;justify-content:center;min-height:56px;padding:8px;border-radius:13px;background:var(--card2);border:1px solid var(--line2);color:var(--ink);font-size:16px;font-weight:700;line-height:1.2;touch-action:manipulation}.jxo button:not(:disabled):hover{border-color:var(--acc)}.jxo button small{font-size:13.5px;color:var(--acc);font-weight:600}.jxo button:disabled,.jxk button:disabled{opacity:.5}
.jxv{display:flex;justify-content:space-between;font-weight:700}.jxc{display:grid;grid-template-columns:44px 1fr 44px;text-align:center;padding:6px 0;border-top:1px solid var(--line);font-size:15px}.jxc+.jxc{margin-top:-12px}.jxc b{color:var(--acc)}.jxc b:last-child{color:#ff8a90}.jxc span{color:var(--mute)}.jxl{list-style:none;margin:0;padding:0;display:grid;font-size:14.5px;counter-reset:l}.jxl li{display:flex;gap:10px;padding:6px 8px;border-top:1px solid var(--line);counter-increment:l}.jxl li::before{content:counter(l);width:16px;color:var(--mute)}.jxl b{margin-inline-start:auto}.jxl .eu{background:rgba(46,232,143,.12);font-weight:700}
.jxk{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}.jxk button{display:grid;gap:5px;padding:10px;min-height:0;text-align:start;border-radius:14px;background:linear-gradient(160deg,#1b3566,#12213f);border:1.5px solid var(--line2);color:var(--ink);font-size:14px;touch-action:manipulation}.jxk .ouro{background:linear-gradient(160deg,#8a6410,#4d3706);border-color:#ffe08a}.jxk button:not(:disabled):hover,.jxk .usa{border-color:var(--acc)}.jxk strong{font:800 20px/1 "Barlow Condensed",Inter}.jxk span{display:flex;justify-content:space-between;gap:6px;color:#b9c6de}.jxk i{font-style:normal;overflow:hidden;text-overflow:ellipsis;font-weight:500}.jxk .on{color:#04130b;background:var(--acc);border-radius:6px;margin:0 -5px;padding:1px 5px}@media(max-width:560px){.jxk{grid-template-columns:1fr 1fr}}
.jgt{list-style:none;margin:0 0 28px;padding:0;display:grid;gap:6px}.jgt li{display:flex;gap:12px;align-items:center;padding:10px 14px;border:1px solid var(--line);border-radius:12px;background:var(--card)}.jgt li>i{font:800 20px/1 "Barlow Condensed",Inter;width:22px;color:var(--gold);font-style:normal}.jgt li>b{margin-inline-start:auto;font:800 22px/1 "Barlow Condensed",Inter}.jgt li.eu{border-color:var(--acc);background:rgba(46,232,143,.1)}
@media(max-width:560px){.jgl{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-bottom:26px}.jgl canvas{height:118px}.jgl p{display:none}.jgl div{padding:12px}.jgl h3{font-size:21px}.jgl .btn{min-height:44px}}@media(max-width:820px){.jgg{grid-template-columns:minmax(0,1fr)}}`;
const tela=(cv,H,T)=>{const d=Math.min(2,devicePixelRatio||1),k={g:cv.getContext('2d'),W:340,H:300,d,T,s:{pts:0,f:0,rem:0}};k.mede=()=>{k.W=cv.clientWidth||340;k.H=H(k.W);cv.width=k.W*d;cv.height=k.H*d};k.mede();return k};
const limpa=k=>{k.g.setTransform(k.d,0,0,k.d,0,0);k.g.clearRect(0,0,k.W,k.H);k.g.direction='ltr'};
function montar(el,x,qual){
 if(!mais||!mais.ok){if(!el.firstChild)el.innerHTML='<div class="empty">A carregar…</div>';cancelAnimationFrame(raf);ativo=false;carrega().then(()=>{mais.ok=1;if(el.isConnected)montar(el,x,location.hash.slice(6))});return}
 if(!document.getElementById('jgCss')){const s=document.createElement('style');s.id='jgCss';s.textContent=css;document.head.append(s)}
 cancelAnimationFrame(raf);ativo=false;pausa=false;const T=x.T,q=JOGOS[qual];
 if(qual==='craque'){const p=e=>{const m=minis(e,T);fundo.decode().then(m.p,()=>{})};if(!fundo.src)fundo.src='/fundo/estadio-m.webp';JogoKit.craque(el,x,p);le(x).then(m=>{if(m&&el.isConnected&&location.hash==='#jogo-craque')JogoKit.craque(el,x,p)});return}
 le(x);
 if(!fundo.src)fundo.src='/fundo/estadio-m.webp';
 if(!q){el.innerHTML=lista();const{l,p}=minis(el,T);fundo.decode().then(p,()=>{});document.fonts.load('800 40px "Barlow Condensed"').then(p,()=>{});
  const ro=new ResizeObserver(()=>{if(!l[0].cv.isConnected)ro.disconnect();else if(l.some(m=>m.cv.clientWidth!==m.k.W))p()});ro.observe(el);
  el.querySelector('.dias').addEventListener('click',e=>{const b=e.target.closest('[data-jg]');if(!b)return;const s=b.parentNode.scrollLeft;grupo=b.dataset.jg;ro.disconnect();montar(el,x,qual);const d=el.querySelector('.dias');d.scrollLeft=s;d.querySelector('[aria-pressed=true]').focus({preventScroll:true})});return}
 el.innerHTML=pagina(q);
 const $=i=>document.getElementById(i),cv=$('jgC'),k=tela(cv,W=>{const h=q.palco?q.palco(W):q.alt?q.alt(W):q.alto?Math.max(360,Math.min(W*.8,480,innerHeight*.62)):Math.round(Math.max(270,Math.min(W*.68,440)));cv.style.height=h+'px';return h},T);
 const ro=new ResizeObserver(()=>{if(cv.clientWidth!==k.W)k.mede()});ro.observe(cv);
 let id=null,vidas=0;
 const placar=()=>{$('jgPts').textContent=k.s.pts;$('jgF').textContent=[0,1,2].map(i=>i<k.s.f?'●':'○').join('')};
 const treme=v=>{try{navigator.vibrate&&navigator.vibrate(v)}catch(e){}};
 k.ponto=n=>{k.s.pts+=n;treme(n>2?[40,40,80]:25);placar()};k.falha=()=>{if(k.s.f===2&&id&&vidas<3&&x.moedas()>0){ativo=false;pausa=true;placar();$('jgF').textContent='●●●';treme(90);ofereceVida();return}k.s.f++;treme(90);placar()};
 const mesa=(h,fim)=>{const m=$('jgM');m.parentNode.classList.toggle('fim',!!fim);m.hidden=!h;m.innerHTML=h||'';$('jgB').hidden=!!h;if($('jgD'))$('jgD').hidden=!!h&&!$('jgD').innerHTML;cv.classList.toggle('on',!h)};
 // Vida extra: à última falha de uma partida a contar, a pessoa escolhe se continua por 1 moeda (até 3 vezes).
 const ofereceVida=()=>{mesa(`<b>Última falha!</b><span class="pt">${k.s.pts}</span><span class="note">Com a vida extra continuas com os mesmos pontos.</span><button type="button" class="btn big" id="jgVida" disabled>Continuar · 1 moeda</button><button type="button" class="ghost" id="jgAcaba" disabled>Terminar o jogo</button>`);setTimeout(()=>$('jgM')?.querySelectorAll('#jgVida,#jgAcaba').forEach(b=>b.disabled=false),700)};
 const botoes='<button type="button" class="btn big" id="jgPaga">Jogar a sério · 1 moeda</button><button type="button" class="ghost" id="jgLivre">Treinar grátis</button>'+(EVO.includes(qual)?'<a class="ghost jgev" href="#jogo-craque">Evoluir o craque</a>':'');
 k.painel=()=>{const d=$('jgD');if(!d||!jogo)return;const a=d.contains(document.activeElement)?document.activeElement.dataset.a:'',y=d.querySelector('.jxk')?.scrollLeft;d.innerHTML=jogo.html();if(y)d.querySelector('.jxk').scrollLeft=y;if(a)d.querySelector(`[data-a="${a}"]`)?.focus({preventScroll:true})};
 const jogo=q.cria(k);
 if(q.palco)$('jgD').addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&ativo&&!b.disabled)jogo.ato(b.dataset.a)});
 const arranca=i=>{id=i;vidas=0;k.s={pts:0,f:0,rem:0};ativo=true;$('jgTreino').hidden=!!i;placar();mesa('');jogo.comeca();cv.parentNode.scrollIntoView({block:'center',behavior:'smooth'})};
 k.fim=async()=>{const f=k.s,i=id;ativo=false;mesa(`<b>Fim do jogo</b><span class="pt">${f.pts}</span><span class="note">${i?'Pontos':'Treino: os pontos não contam para a classificação.'}</span>${botoes}`,1);
  if(i){const{error}=await x.sb.rpc('jogo_acabar',{p_id:i,p_pontos:f.pts,p_remates:f.rem});if(error)x.toast('Não foi possível guardar os pontos');top()}};
 const top=async()=>{const{data,error}=await x.sb.rpc('jogo_top',{p_jogo:qual});const l=$('jgT');if(!l||!cv.isConnected)return;
  l.innerHTML=(!error&&data||[]).map((r,i)=>`<li class="${r.eu?'eu':''}"><i>${i+1}</i><span>${r.eu?'<span>Tu</span> · ':''}<span>Craque</span> ${+r.n}</span><b>${+r.pontos}</b></li>`).join('')||'<li class="note">Ainda ninguém jogou esta semana.</li>'};
 let antes=0;const ciclo=t=>{if(!cv.isConnected){ro.disconnect();document.removeEventListener('keydown',tecla);document.removeEventListener('keyup',solta);return}const dt=Math.min(.05,(t-antes)/1000||0);antes=t;if(ativo||qual==='penaltis')jogo.passo(dt);limpa(k);jogo.pinta();raf=requestAnimationFrame(ciclo)};
 const tecla=e=>{if(!ativo||e.repeat||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)||e.code==='Space'&&e.target.tagName==='BUTTON')return;if(jogo.tecla&&jogo.tecla(e.code))e.preventDefault()};document.addEventListener('keydown',tecla);
 const solta=e=>{jogo.solta?.(e.code);if(e.code==='Space'||e.code==='ArrowUp')jogo.larga?.()};document.addEventListener('keyup',solta);
 const onde=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*k.W/r.width,(e.clientY-r.top)*k.H/r.height]};
 cv.addEventListener('pointerdown',e=>{if(!ativo)return;e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(q){}jogo.toca?.(...onde(e),e.pointerId)});
 cv.addEventListener('pointermove',e=>{if(ativo)jogo.move?.(...onde(e),e.pointerId)});for(const t of['pointerup','pointercancel'])cv.addEventListener(t,e=>{jogo.larga?.(e.pointerId)});
 $('jgB').addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(b&&ativo){e.preventDefault();jogo.carrega(b.dataset.k)}});
 $('jgB').addEventListener('click',e=>{const b=e.target.closest('button');if(b&&ativo&&e.detail===0)jogo.carrega(b.dataset.k)});
 $('jgM').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;
  if(b.id==='jgAcaba'){pausa=false;k.s.f=3;placar();k.fim()}
  else if(b.id==='jgVida'){b.disabled=true;$('jgAcaba').disabled=true;const{data,error}=await x.sb.rpc('jogo_vida',{p_id:id,p_vidas:vidas});if(!cv.isConnected)return;
   if(error){x.toast(/not_enough/.test(error.message)?'Não tens moedas suficientes':'Não foi possível comprar');$('jgAcaba').disabled=false;return}
   vidas=data.vidas;x.gasta(data.coins);pausa=false;ativo=true;placar();mesa('')}
  else if(b.id==='jgLivre')arranca(null);
  else if(b.id==='jgPaga'){if(!x.S.user){x.login();return}if(x.moedas()<1){x.semMoedas();return}
   b.disabled=true;const{data,error}=await x.sb.rpc('jogo_comecar',{p_jogo:qual});b.disabled=false;
   if(error){x.toast(/not_enough/.test(error.message)?'Não tens moedas suficientes':'Não foi possível começar o jogo');return}
   x.gasta(data.coins);if(cv.isConnected)arranca(data.id)}});
 mesa(botoes);placar();top();raf=requestAnimationFrame(ciclo);
 Jogo._={jogo,k};
}
window.JogoKit={bola,estadio,esc,boneco,lim,ale,vaivem,ceu,circ,linha,caixa,sombra,forca,bolaDe,base,seta,BOLAS,junta,N,nv,le,CORES:CAMIS,corId};
window.Jogo={montar,regra,volta,get lista(){return Object.keys(JOGOS)},get ativo(){return ativo||pausa}};
})();
