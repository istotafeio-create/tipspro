// Minijogos (separador #jogo): penáltis, toques, fintas e camisolas. Carregado só quando se abre a página.
// O index.html passa as ferramentas em Jogo.montar(caixa, x, qual). Sem "qual" mostra a lista dos jogos.
// Cada jogo é uma função cria(k) que devolve {comeca, passo(dt), pinta, toca(x,y), tecla(codigo)}.
// k: {g,W,H,T,s:{pts,f,rem},ponto(n),falha(),fim()}. Todos acabam à terceira falha. Limites iguais em supabase/jogo.sql.
(function(){
let ativo=false,raf=0;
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
  como:['Vê as camisolas que acendem e toca nelas pela mesma ordem.','Cada ronda junta mais uma camisola e vale tantos pontos como as camisolas que tem.']}};
const pagina=q=>`<a class="jgv" href="#jogo">Todos os minijogos</a><div class="head"><h1>${q.nome}</h1><span class="note">${q.nota}</span></div>
<div class="jg"><div class="jgq"><div class="jgp" aria-live="polite"><span><small>Pontos</small><b id="jgPts">0</b></span><span id="jgTreino" hidden>Treino</span><span><small>Falhas</small><b id="jgF">○○○</b></span></div>
<canvas id="jgC" role="img" aria-label="${q.nome}"></canvas>
<div class="jgm" id="jgM"></div>
<div class="jgb" id="jgB" hidden>${q.bot}</div></div>
<aside><h2 class="sec">Os melhores da semana</h2><ol class="jgt" id="jgT"></ol>
<h2 class="sec">Como se joga</h2>${q.como.map(t=>`<p class="note">${t}</p>`).join('')}<p class="note">O jogo é só por diversão: não dá moedas nem prémios. A classificação recomeça todas as segundas-feiras.</p></aside></div>`;
const lista=()=>`<div class="head"><h1>Minijogos</h1><span class="note">Escolhe um jogo. O treino é grátis e cada jogo a contar custa 1 moeda.</span></div>
<div class="jgl">${Object.entries(JOGOS).map(([i,q])=>`<a href="#jogo-${i}"><canvas data-m="${i}" aria-hidden="true"></canvas><div><h2>${q.nome}</h2><p class="note">${q.nota}</p><span class="btn">Jogar</span></div></a>`).join('')}</div>`;
const css=`.jg{display:grid;grid-template-columns:minmax(0,1.7fr) minmax(260px,1fr);gap:26px;align-items:start;margin-bottom:34px}.jgq{position:relative;border:1px solid var(--line2);border-radius:20px;overflow:hidden;background:#07101f}
.jgq canvas{display:block;width:100%;touch-action:manipulation;cursor:pointer;user-select:none;-webkit-user-select:none}.jgp{display:flex;justify-content:space-between;align-items:center;padding:10px 14px;gap:6px;white-space:nowrap}.jgp>span{flex:none}.jgp small{color:var(--mute);margin-inline-end:6px}#jgF{font-size:20px!important}.jgp b{font:800 26px/1 "Barlow Condensed",Inter}#jgF{color:var(--loss);letter-spacing:2px}#jgTreino{font-size:12px;font-weight:700;color:#04130b;background:var(--acc);border-radius:99px;padding:3px 8px}
.jgb{display:flex;gap:10px;margin:12px}.jgb:empty{display:none}.jgb button{flex:1;justify-content:center;min-height:58px;font-size:20px;touch-action:manipulation;user-select:none;-webkit-user-select:none}.jgb svg{width:28px;height:28px}.jgq.fim .jgb[hidden]{visibility:hidden}.jgq:not(.fim) .jgb[hidden],#jgTreino[hidden],.jgm[hidden]{display:none}.jgm{position:absolute;inset:48px 0 0;display:flex;flex-direction:column;gap:12px;align-items:center;justify-content:center;background:rgba(5,9,18,.72);text-align:center;padding:16px}.jgm b{font:800 40px/1 "Barlow Condensed",Inter}.jgm button{justify-content:center;text-align:center;min-width:min(100%,270px);min-height:52px}.jgm .pt{font:800 62px/.9 "Barlow Condensed",Inter;color:var(--acc)}
.jgq canvas.on{touch-action:none}.jgl{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,255px),1fr));gap:18px;margin-bottom:34px}.jgl a{display:flex;flex-direction:column;border:1px solid var(--line2);border-radius:20px;overflow:hidden;background:var(--card);color:inherit;text-decoration:none;transition:border-color .2s,transform .2s}.jgl a:hover,.jgl a:focus-visible{border-color:var(--acc);transform:translateY(-3px)}.jgl canvas{display:block;width:100%;height:170px}.jgl div{display:flex;flex-direction:column;gap:8px;padding:16px;flex:1}.jgl h2{margin:0;font:800 26px/1 "Barlow Condensed",Inter}.jgl p{margin:0 0 6px}.jgl .btn{margin-top:auto;align-self:stretch;display:flex;align-items:center;justify-content:center;min-height:48px;border-radius:13px;font-weight:700}.jgv{display:inline-flex;align-items:center;gap:8px;min-height:44px;color:var(--acc);font-weight:700;text-decoration:none}.jgv::before{content:"";width:9px;height:9px;border:solid currentColor;border-width:0 0 2px 2px;transform:rotate(45deg)}[dir=rtl] .jgv::before{transform:rotate(225deg)}
.jgt{list-style:none;margin:0 0 28px;padding:0;display:grid;gap:6px}.jgt li{display:flex;gap:12px;align-items:center;padding:10px 14px;border:1px solid var(--line);border-radius:12px;background:var(--card)}.jgt li>i{font:800 20px/1 "Barlow Condensed",Inter;width:22px;color:var(--gold);font-style:normal}.jgt li>b{margin-inline-start:auto;font:800 22px/1 "Barlow Condensed",Inter}.jgt li.eu{border-color:var(--acc);background:rgba(46,232,143,.1)}
@media(max-width:820px){.jg{grid-template-columns:minmax(0,1fr)}}`;
const tela=(cv,H,T)=>{const d=Math.min(2,devicePixelRatio||1),k={g:cv.getContext('2d'),W:340,H:300,d,T,s:{pts:0,f:0,rem:0}};k.mede=()=>{k.W=cv.clientWidth||340;k.H=H(k.W);cv.width=k.W*d;cv.height=k.H*d};k.mede();return k};
const limpa=k=>{k.g.setTransform(k.d,0,0,k.d,0,0);k.g.clearRect(0,0,k.W,k.H)};
function montar(el,x,qual){
 if(!document.getElementById('jgCss')){const s=document.createElement('style');s.id='jgCss';s.textContent=css;document.head.append(s)}
 cancelAnimationFrame(raf);ativo=false;const T=x.T,q=JOGOS[qual];
 if(!fundo.src)fundo.src='/fundo/estadio-m.webp';
 if(!q){el.innerHTML=lista();const l=[...el.querySelectorAll('canvas')].map(cv=>{const k=tela(cv,()=>170,T);return{cv,k,j:JOGOS[cv.dataset.m].cria(k)}});
  const p=()=>l.forEach(m=>{if(!m.cv.isConnected)return;m.k.mede();limpa(m.k);m.j.pinta()});p();fundo.decode().then(p,()=>{});document.fonts.load('800 40px "Barlow Condensed"').then(p,()=>{});
  const ro=new ResizeObserver(()=>{if(!l[0].cv.isConnected)ro.disconnect();else if(l.some(m=>m.cv.clientWidth!==m.k.W))p()});ro.observe(el);return}
 el.innerHTML=pagina(q);
 const $=i=>document.getElementById(i),cv=$('jgC'),k=tela(cv,W=>{const h=q.alto?Math.max(360,Math.min(W*.8,480,innerHeight*.62)):Math.round(Math.max(270,Math.min(W*.68,440)));cv.style.height=h+'px';return h},T);
 const ro=new ResizeObserver(()=>{if(cv.clientWidth!==k.W)k.mede()});ro.observe(cv);
 let id=null;
 const placar=()=>{$('jgPts').textContent=k.s.pts;$('jgF').textContent=[0,1,2].map(i=>i<k.s.f?'●':'○').join('')};
 const treme=v=>{try{navigator.vibrate&&navigator.vibrate(v)}catch(e){}};
 k.ponto=n=>{k.s.pts+=n;treme(n>2?[40,40,80]:25);placar()};k.falha=()=>{k.s.f++;treme(90);placar()};
 const mesa=(h,fim)=>{const m=$('jgM');m.parentNode.classList.toggle('fim',!!fim);m.hidden=!h;m.innerHTML=h||'';$('jgB').hidden=!!h;cv.classList.toggle('on',!h)};
 const botoes='<button type="button" class="btn big" id="jgPaga">Jogar a sério · 1 moeda</button><button type="button" class="ghost" id="jgLivre">Treinar grátis</button>';
 const jogo=q.cria(k);
 const arranca=i=>{id=i;k.s={pts:0,f:0,rem:0};ativo=true;$('jgTreino').hidden=!!i;placar();mesa('');jogo.comeca();cv.parentNode.scrollIntoView({block:'center',behavior:'smooth'})};
 k.fim=async()=>{const f=k.s,i=id;ativo=false;mesa(`<b>Fim do jogo</b><span class="pt">${f.pts}</span><span class="note">${i?'Pontos':'Treino: os pontos não contam para a classificação.'}</span>${botoes}`,1);
  if(i){const{error}=await x.sb.rpc('jogo_acabar',{p_id:i,p_pontos:f.pts,p_remates:f.rem});if(error)x.toast('Não foi possível guardar os pontos');top()}};
 const top=async()=>{const{data,error}=await x.sb.rpc('jogo_top',{p_jogo:qual});const l=$('jgT');if(!l||!cv.isConnected)return;
  l.innerHTML=(!error&&data||[]).map((r,i)=>`<li class="${r.eu?'eu':''}"><i>${i+1}</i><span>${r.eu?'<span>Tu</span> · ':''}<span>Craque</span> ${+r.n}</span><b>${+r.pontos}</b></li>`).join('')||'<li class="note">Ainda ninguém jogou esta semana.</li>'};
 let antes=0;const ciclo=t=>{if(!cv.isConnected){ro.disconnect();document.removeEventListener('keydown',tecla);return}const dt=Math.min(.05,(t-antes)/1000||0);antes=t;if(ativo||qual==='penaltis')jogo.passo(dt);limpa(k);jogo.pinta();raf=requestAnimationFrame(ciclo)};
 const tecla=e=>{if(!ativo||e.repeat||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)||e.code==='Space'&&e.target.tagName==='BUTTON')return;if(jogo.tecla&&jogo.tecla(e.code))e.preventDefault()};document.addEventListener('keydown',tecla);
 cv.addEventListener('pointerdown',e=>{if(!ativo)return;e.preventDefault();const r=cv.getBoundingClientRect();jogo.toca((e.clientX-r.left)*k.W/r.width,(e.clientY-r.top)*k.H/r.height)});
 $('jgB').addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(b&&ativo){e.preventDefault();jogo.carrega(b.dataset.k)}});
 $('jgB').addEventListener('click',e=>{const b=e.target.closest('button');if(b&&ativo&&e.detail===0)jogo.carrega(b.dataset.k)});
 $('jgM').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;
  if(b.id==='jgLivre')arranca(null);
  else if(b.id==='jgPaga'){if(!x.S.user){x.login();return}if(x.moedas()<1){x.semMoedas();return}
   b.disabled=true;const{data,error}=await x.sb.rpc('jogo_comecar',{p_jogo:qual});b.disabled=false;
   if(error){x.toast(/not_enough/.test(error.message)?'Não tens moedas suficientes':'Não foi possível começar o jogo');return}
   x.gasta(data.coins);if(cv.isConnected)arranca(data.id)}});
 mesa(botoes);placar();top();raf=requestAnimationFrame(ciclo);
 Jogo._={jogo,k};
}
window.Jogo={montar,regra,volta,lista:Object.keys(JOGOS),get ativo(){return ativo}};
})();
