// Minijogos maiores: aventura, gestão, cartas e tabuleiro. Usa as ferramentas de jogo.js (JogoKit) e junta-se à lista.
// Os jogos com painel têm html() (botões com data-a) e ato(a); k.painel() volta a desenhar os botões.
(function(){
const{esc,boneco,lim,ale,ceu,circ,linha,caixa,sombra,bolaDe,estadio,forca,BOLAS,junta}=JogoKit,TAU=Math.PI*2,rnd=n=>Math.floor(Math.random()*n);
const mistura=a=>{for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const fixo=t=>`<span translate="no">${t}</span>`,bt=(a,t,x='',d='')=>`<button type="button" data-a="${a}"${d?' disabled':''}>${t}${x?`<small>${x}</small>`:''}</button>`;
const nivelB=(t,v,m=100,c='')=>`<div class="jxb ${c}"><span>${t}</span><b>${Math.round(v)}</b><i style="--v:${lim(v/m*100,0,100)}%"></i></div>`;
const APELIDOS=['Silva','Rossi','Müller','Kim','Dubois','Novak','Costa','Ivanov','Okoro','Jansen','Yilmaz','Berg','Lopez','Nowak','Haddad','Tanaka','Brown','Moreau','Santos','Popescu'];
const CLUBES=['FC Aurora','Real Nova','Atlas FC','Vulcano SC','Delta United','Olimpo AC','Meteor FC'];
// ---- carreira de craque (RPG) ----
const carreira=k=>{const g=k.g;let S,f='espera',tr=0,bonus=0,an=null,msg='',depois=null;
 const novo=()=>({ep:0,j:0,oc:0,niv:1,rem:42+2*JogoKit.nv('talento'),vel:42+2*JogoKit.nv('talento'),tec:42+2*JogoKit.nv('talento'),ene:100,gols:0,ass:0,pe:0});S=novo();
 const dif=()=>32+S.niv*10,pr=(s,b)=>lim(b+(S[s]-dif())*.009+(S.ene-60)*.0025,.08,.93),pc=p=>Math.round(p*100)+'%';
 const marca=p=>{k.ponto(p);S.pe+=p};
 const passa=(m,tipo,ir)=>{msg=m;an={t:0,tipo};f='anima';depois=ir;k.painel()};
 const segue=()=>{bonus=0;S.oc++;if(S.oc<3){f='jogo';return}S.oc=0;S.j++;S.ene=Math.max(5,S.ene-12);f=S.j<5?'treino':'epoca';if(f==='epoca'){S.sobe=S.pe>=8+S.niv*3;if(S.sobe){k.s.rem++;k.ponto(5)}}};
 return{comeca(){S=novo();f='treino';an=null;msg='';k.painel()},
  ato(a){
   if(f==='treino'){if(a==='desc')S.ene=Math.min(100,S.ene+38);else{S[a]=Math.min(99,S[a]+4+rnd(4));S.ene=Math.max(5,S.ene-13)}f='jogo';msg='';k.painel()}
   else if(f==='jogo'){const c=Math.random();
    if(a==='rem'){k.s.rem++;if(c<pr('rem',.4+bonus)){marca(1+S.niv);S.gols++;passa('Golo!','golo',segue)}else passa(c>.8?'Ao poste!':'Para fora!','fora',segue)}
    else if(a==='tec'){k.s.rem++;if(c<pr('tec',.58+bonus*.5)){marca(1);S.ass++;passa('Assistência!','golo',segue)}else passa('Passe cortado!','corte',segue)}
    else if(a==='vel'&&!bonus){if(c<pr('vel',.6))passa('Passaste por ele!','finta',()=>{bonus=.3;f='jogo'});else{k.s.rem++;passa('Perdeste a bola!','corte',segue)}}}
   else if(f==='epoca'){if(S.sobe)S.niv++;S[a]=Math.min(99,S[a]+9);S.ene=100;S.pe=0;S.j=0;S.ep++;if(S.ep>2){f='fim';k.painel();k.fim()}else{f='treino';k.painel()}}},
  passo(dt){tr+=dt;if(an&&f==='anima'){an.t+=dt;if(an.t>1.15){an=null;msg='';depois();k.painel()}}},
  html(){const st=`<div class="jxs">${nivelB('Remate',S.rem)}${nivelB('Velocidade',S.vel)}${nivelB('Técnica',S.tec)}${nivelB('Energia',S.ene,100,S.ene<35?'mau':'')}</div>`,
    topo=`<div class="jxt"><span>Época <b>${Math.min(3,S.ep+1)}/3</b></span><span>Jogo <b>${Math.min(5,S.j+1)}/5</b></span><span>Clube <b>${'★'.repeat(S.niv)}</b></span><span>Golos <b>${S.gols}</b></span><span>Assistências <b>${S.ass}</b></span></div>`;
   if(f==='treino')return topo+st+`<p>O que treinas antes do jogo?</p><div class="jxo">${bt('rem','Treinar remate')}${bt('vel','Treinar velocidade')}${bt('tec','Treinar técnica')}${bt('desc','Descansar')}</div>`;
   if(f==='epoca')return topo+st+`<p><b>${S.sobe?'Subiste para um clube maior!':'Fim da época. Escolhe uma ajuda.'}</b></p><div class="jxo">${bt('rem','Botas novas','+9')}${bt('vel','Ginásio','+9')}${bt('tec','Treinador pessoal','+9')}</div>`;
   const d=f!=='jogo';return topo+st+`<p>${bonus?'Estás sozinho à frente da baliza!':'Tens a bola. O que fazes?'}</p><div class="jxo">${bt('rem','Rematar',pc(pr('rem',.4+bonus)),d)}${bt('vel','Fintar',bonus?'':pc(pr('vel',.6)),d||bonus)}${bt('tec','Passar',pc(pr('tec',.58+bonus*.5)),d)}</div>`},
  pinta(){const{W,H}=k,by=H*.5;estadio(k,by);const gx=W*.8,gw=H*.5;linha(g,gx,by+H*.12,gx,by-H*.24,'#f4f6fb',5);linha(g,gx,by-H*.24,gx+gw*.5,by-H*.17,'#f4f6fb',5);linha(g,gx+gw*.5,by-H*.17,gx+gw*.5,by+H*.2,'#f4f6fb',5);
   const q=an?Math.min(1,an.t/.7):0,t=an?.tipo,px=W*(.2+(t==='finta'?q*.25:bonus?.25:0)),cor=['#2ee88f','#3d8bff','#e0454f','#ffc940'][S.niv-1];
   boneco(g,W*.55,by+H*.26,H*.4,'#e0454f','#fff',t==='corte'?q*2:0,0);boneco(g,px,by+H*.4,H*.5,cor,'#0a1426',t==='finta'?q*4:0,0);
   let bx=px+H*.16,yy=by+H*.36;if(t==='golo'){bx+=(gx+gw*.25-bx)*q;yy+=(by-H*.02-yy)*q-Math.sin(q*3.1)*H*.2}else if(t==='fora'){bx+=(gx+gw*.3-bx)*q;yy+=(by-H*.45-yy)*q}else if(t==='corte'){bx+=(W*.53-bx)*q}
   sombra(g,bx,by+H*.42,H*.06);bolaDe(g,'futebol',bx,yy,H*.065,q*9);if(msg)esc(k,k.T(msg),H*.22,Math.min(38,W*.085),/Golo|Assis|Passaste/.test(msg)?'#2ee88f':'#ff8a90')},get j(){return{S,f,pr,bonus}}}};
// ---- campeão do ringue (RPG por turnos) ----
const ringue=k=>{const g=k.g;let E,R,f='espera',an=0,notas=[],t=0;
 const ini=()=>{const n=JogoKit.nv('forca');E={v:100+n*6,m:100+n*6,fo:12+n,de:3,ar:4,cura:2,n:0}};
 const rival=()=>{const n=E.n;R={m:48+n*17,v:48+n*17,fo:9+n*2.3,nome:APELIDOS[(n*7+3)%APELIDOS.length],cor:['#e0454f','#ffc940','#b06cff','#3d8bff','#ff8a1f'][n%5]};E.cura=2;E.ar=4;plano()};
 const plano=()=>{const c=Math.random();R.p=c<.52?'jab':c<.78?'gancho':'defende'};ini();rival();
 const dano=()=>Math.max(2,Math.round(R.fo*(R.p==='gancho'?2:1)-E.de));
 const nota=(x,m,c)=>notas.push({x,m,c,t:0});
 return{comeca(){ini();rival();notas=[];f='luta';k.painel()},
  ato(a){if(f==='melhora'){if(a==='fo')E.fo+=4;else if(a==='de')E.de+=3;else{E.m+=25;E.v+=25}E.v=Math.min(E.m,E.v+Math.round(E.m*.45));E.n++;rival();f='luta';k.painel();return}
   if(f!=='luta'||a==='gancho'&&E.ar<3||a==='jab'&&E.ar<1||a==='cura'&&(!E.cura||E.v>=E.m))return;k.s.rem++;let gu=1;
   if(a==='jab'||a==='gancho'){const gr=a==='gancho';E.ar-=gr?3:1;if(Math.random()<(gr?.72:.93)){const d=Math.round(E.fo*(gr?2.4:1)*ale(.85,1.15)*(R.p==='defende'?.5:1));R.v=Math.max(0,R.v-d);nota(.7,'-'+d,'#ffc940')}else nota(.7,'Falhou!','#b9c6de')}
   else if(a==='guarda'){gu=.3;E.ar+=2}else{E.cura--;const c=Math.round(E.m*.32);E.v=Math.min(E.m,E.v+c);nota(.3,'+'+c,'#2ee88f')}
   E.ar=Math.min(6,E.ar+1);f='anima';an=0;E.gu=gu;E.a=a;k.painel()},
  passo(dt){t+=dt;notas=notas.filter(n=>(n.t+=dt)<1.1);if(f!=='anima'&&f!=='cai')return;const x=an;an+=dt;
   if(f==='anima'&&x<.5&&an>=.5){if(R.v<=0){k.ponto(3);f='melhora';k.painel();return}
    if(R.p!=='defende'){if(R.p==='gancho'&&Math.random()<.25)nota(.3,'Falhou!','#b9c6de');else{const d=Math.max(1,Math.round(dano()*E.gu*ale(.9,1.1)));E.v=Math.max(0,E.v-d);nota(.3,'-'+d,'#ff8a90')}}}
   if(f==='anima'&&an>1){if(E.v<=0){f='cai';an=0;return}plano();f='luta';k.painel()}
   if(f==='cai'&&an>1){f='fim';k.painel();k.fim()}},
  html(){const ar='●'.repeat(E.ar)+'○'.repeat(6-E.ar),d=f!=='luta';
   if(f==='melhora')return`<p><b>Venceste o combate!</b></p><p>Escolhe uma melhoria.</p><div class="jxo">${bt('fo','Mais força','+4')}${bt('de','Mais defesa','+3')}${bt('vi','Mais vida','+25')}</div>`;
   return`<div class="jxt"><span>Combate <b>${E.n+1}</b></span><span>Força <b>${E.fo}</b></span><span>Defesa <b>${E.de}</b></span><span>Fôlego <b>${ar}</b></span></div>
<p><span>O rival vai</span> <b>${R.p==='jab'?'dar um soco':R.p==='gancho'?'dar um gancho':'defender-se'}</b>${R.p==='defende'?'':` <b class="mau">-${dano()}</b>`}</p><div class="jxo">${bt('jab','Soco','●',d||E.ar<1)}${bt('gancho','Gancho','●●●',d||E.ar<3)}${bt('guarda','Defender','+2 ●',d)}${bt('cura','Recuperar','×'+E.cura,d||!E.cura||E.v>=E.m)}</div>`},
  pinta(){const{W,H}=k;ceu(k,'#4a1a35','#1a0e22');g.fillStyle='#3a5f9e';g.fillRect(0,H*.84,W,H);linha(g,0,H*.5,W,H*.5,'#e0454f',4);linha(g,0,H*.66,W,H*.66,'#f4f6fb',4);
   const u=H*.52,at=f==='anima'&&an<.35&&/jab|gancho/.test(E.a),ra=f==='anima'&&an>.5&&an<.85&&R.p!=='defende',x1=W*.34+(at?W*.12:0),x2=W*.66-(ra?W*.12:0);
   const lut=(x,cor,s,ata,def,ko)=>{g.save();g.translate(x,H*.92);if(ko)g.rotate(-s*1.35);boneco(g,0,0,u,cor,'#0a1426',Math.sin(t*5)*.04,0);const l=ata?u*.62:u*.26,y=-u*(def?.78:.56);circ(g,s*l,y,u*.11,'#ff5a62');circ(g,s*l*.72,y+u*.05,u*.11,'#c73640');g.restore()};
   lut(x1,'#2ee88f',1,at,E.a==='guarda'&&f==='anima',f==='cai'||f==='fim');if(R.v>0||f!=='melhora')lut(x2,R.cor,-1,ra,R.p==='defende',R.v<=0);else lut(x2,R.cor,-1,0,0,1);
   const vida=(x,v,m,c)=>{const w=W*.38;caixa(g,x,H*.07,w,13,7,'rgba(4,8,16,.75)');caixa(g,x+2,H*.07+2,(w-4)*v/m,9,5,c);g.fillStyle='#eaf0fa';g.font='700 12px Inter,sans-serif';g.textAlign='left';g.fillText(Math.round(v)+'/'+m,x,H*.07+28)};vida(W*.05,E.v,E.m,'#2ee88f');vida(W*.57,R.v,R.m,'#ff6b72');g.textAlign='right';g.fillText(R.nome,W*.95,H*.07+28);g.textAlign='left';
   for(const n of notas)esc(k,/\d/.test(n.m)?n.m:k.T(n.m),H*(.42-n.t*.14),Math.min(30,W*.07),n.c,W*n.x)},get j(){return{E,R,f}}}};
// ---- treinador: uma época de 14 jornadas ----
const treinador=k=>{const g=k.g;let T,n=0,f='espera',eu,din=8,of=[],J=null,ult=null;
 const pois=l=>{let p=Math.exp(-l),c=p,i=0;const u=Math.random();while(u>c&&i<9){i++;p*=l/i;c+=p}return i};
 const ini=()=>{n=0;din=8;eu={nome:'',d:50,m:50,a:50,p:0,dg:0};T=[eu,...mistura([...CLUBES]).map((nome,i)=>({nome,d:42+i*4+rnd(5),m:42+i*4+rnd(5),a:42+i*4+rnd(5),p:0,dg:0}))];ofertas()};
 const ofertas=()=>{of=mistura(['d','m','a']).map(s=>{const v=3+rnd(6);return{s,v,c:Math.max(2,Math.round(v*1.25+rnd(3)-1)),nome:APELIDOS[rnd(APELIDOS.length)]}})};
 const jogos=r=>{const l=[1,2,3,4,5,6,7],q=r%7,v=l.map((_,i)=>l[(i+q)%7]),p=[[0,v[0]],[v[1],v[6]],[v[2],v[5]],[v[3],v[4]]];return r>6?p.map(([a,b])=>[b,a]):p};
 const gols=(a,b,ca,ta=[0,0],tb=[0,0])=>{const mm=(a.m-b.m)/60;return[pois(lim(1.3*Math.exp((a.a+ta[0]-b.d-tb[1])/30+mm)*(ca?1.1:.95),.15,5)),pois(lim(1.2*Math.exp((b.a+tb[0]-a.d-ta[1])/30-mm),.15,5))]};
 const TAT={atacar:[11,-9],normal:[2,2],defender:[-9,11]},soma=(x,y,r)=>{x.dg+=r[0]-r[1];y.dg+=r[1]-r[0];if(r[0]>r[1])x.p+=3;else if(r[0]<r[1])y.p+=3;else{x.p++;y.p++}};
 const tab=()=>[...T].sort((a,b)=>b.p-a.p||b.dg-a.dg),adv=()=>T[jogos(n)[0].find(i=>i)];ini();
 return{comeca(){ini();f='plano';k.painel()},
  ato(a){if(f==='plano'){if(a[0]==='c'){const o=of[+a[1]];if(o&&!o.ok&&din>=o.c){din-=o.c;eu[o.s]=Math.min(99,eu[o.s]+o.v);o.ok=1;k.painel()}return}
    if(!TAT[a])return;const ps=jogos(n);for(const[x,y]of ps.slice(1))soma(T[x],T[y],gols(T[x],T[y],1));const o=adv(),casa=ps[0][0]===0,r=gols(eu,o,casa,TAT[a],[0,0]);soma(eu,o,r);J={t:0,r,o,m:[...Array(r[0]).fill(0),...Array(r[1]).fill(1)].map(e=>({e,m:2+rnd(88)})).sort((x,y)=>x.m-y.m)};f='jogo';k.painel()}
   else if(f==='res'){if(n>13){const l=tab().indexOf(eu),b=[10,6,3][l]||0;if(b)k.ponto(b);f='fim';k.painel();k.fim();return}ofertas();f='plano';J=null;k.painel()}},
  passo(dt){if(f!=='jogo')return;J.t+=dt*28;if(J.t>=93){const[a,b]=J.r;k.s.rem++;const p=a>b?3:a===b?1:0;if(p)k.ponto(p);din+=a>b?6:a===b?4:2;n++;f='res';k.painel()}},
  html(){const t=tab(),o=f==='plano'?adv():J?.o,S={d:'Defesa',m:'Meio-campo',a:'Ataque'},cmp=s=>`<div class="jxc"><b>${eu[s]}</b><span>${S[s]}</span><b>${o?o[s]:''}</b></div>`;
   const topo=`<div class="jxt"><span>Jornada <b>${Math.min(14,f==='plano'||f==='jogo'?n+1:n)}/14</b></span><span>Dinheiro <b>${din} M</b></span><span>Lugar <b>${t.indexOf(eu)+1}/8</b></span></div>`;
   const tb=`<ol class="jxl">${t.map(x=>`<li${x===eu?' class="eu"':''}>${x===eu?'<span>A tua equipa</span>':fixo(x.nome)}<b>${x.p}</b></li>`).join('')}</ol>`;
   if(f==='plano')return topo+`<div class="jxv"><span>A tua equipa</span>${fixo(o.nome)}</div>${cmp('d')}${cmp('m')}${cmp('a')}<p>Reforços para a equipa</p><div class="jxo">${of.map((q,i)=>`<button type="button" data-a="c${i}"${q.ok||din<q.c?' disabled':''}>${fixo(q.nome)}<small><span>${S[q.s]}</span> +${q.v} · ${q.ok?'✓':q.c+' M'}</small></button>`).join('')}</div><p>Escolhe a tática para começar o jogo.</p><div class="jxo">${bt('atacar','Atacar')}${bt('normal','Equilibrar')}${bt('defender','Defender')}</div>`+tb;
   return topo+(f==='jogo'?'<p>O jogo está a decorrer…</p>':`<p><b>${!J?'':J.r[0]>J.r[1]?'Vitória!':J.r[0]===J.r[1]?'Empate!':'Derrota!'}</b></p><div class="jxo">${bt('segue',n>13?'Ver o fim da época':'Próxima jornada')}</div>`)+tb},
  pinta(){const{W,H}=k;g.fillStyle='#17713c';g.fillRect(0,0,W,H);g.fillStyle='rgba(255,255,255,.05)';for(let i=0;i<8;i+=2)g.fillRect(W*i/8,0,W/8,H);const L=(a,b,c,d)=>linha(g,W*a,H*b,W*c,H*d,'rgba(255,255,255,.65)',2);L(.03,.06,.97,.06);L(.03,.94,.97,.94);L(.03,.06,.03,.94);L(.97,.06,.97,.94);L(.5,.06,.5,.94);g.beginPath();g.arc(W/2,H/2,H*.16,0,7);g.stroke();
   const t=J?J.t:0,o=J?Math.sin(t*.31)*.3+Math.sin(t*.13)*.12:0;for(let s=0;s<2;s++)[[.08,.5],[.22,.25],[.22,.5],[.22,.75],[.38,.35],[.38,.65]].forEach(([x,y],i)=>{const q=i?o*.45+Math.sin(t*.2+i*2)*.02:0,xx=(s?1-x:x)+q;circ(g,W*lim(xx,.05,.95),H*(y+Math.sin(t*.17+i+s)*.04),H*.04,s?'#e0454f':'#2ee88f');g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=1.5;g.stroke()});
   bolaDe(g,'futebol',W*(.5+o),H*(.5+Math.sin(t*.23)*.25),H*.035,t*.3);
   if(J){const a=J.m.filter(x=>x.m<=t),r=[0,1].map(e=>a.filter(x=>x.e===e).length),l=a[a.length-1];esc(k,r[0]+' - '+r[1],H*.2,H*.2,'#fff');esc(k,Math.min(90,Math.floor(t))+"'",H*.88,H*.1,'#ffc940');if(l&&t-l.m<14&&f==='jogo')esc(k,k.T('Golo!'),H*.55,H*.22,l.e?'#ff8a90':'#2ee88f')}},get j(){return{f,n,eu,of,din,T,o:f==='plano'?adv():0}}}};
// ---- duelo de cartas ----
const AT=['Remate','Velocidade','Técnica','Defesa'];
const duelo=k=>{const g=k.g;let M=[],R,f='espera',n=0,t=0,u=null;
 const carta=()=>{const b=ale(46,66)+Math.min(10,n*.3),o=Math.random()<.14,v=AT.map(()=>Math.round(lim(b+ale(-18,18)+(o?14:0),20,99)));v[rnd(4)]=Math.round(ale(72,97));return{v,o,nome:APELIDOS[rnd(APELIDOS.length)],b:BOLAS[rnd(6)]}};
 const ronda=()=>{const a=rnd(4),v=Math.round(lim(ale(40,76)+n*1.1,30,97)),i=rnd(17);R={a,v,de:Math.max(10,v-i),ate:Math.min(99,v+16-i),nome:APELIDOS[rnd(APELIDOS.length)],b:BOLAS[rnd(6)]};u=null};
 M=[carta(),carta(),carta(),carta()];ronda();
 const des=(x,y,w,h,c,v,ver)=>{caixa(g,x-w/2,y-h/2,w,h,w*.1,c?.o?'#b98512':ver?'#15264a':'#16794a');g.strokeStyle=c?.o?'#ffe08a':'rgba(255,255,255,.55)';g.lineWidth=2.5;g.beginPath();g.roundRect(x-w/2,y-h/2,w,h,w*.1);g.stroke();if(!ver){esc(k,'TP',y+h*.1,w*.42,'#eafff4',x);return}bolaDe(g,c.b,x,y-h*.14,w*.24,0);esc(k,String(v),y+h*.36,w*.4,'#fff',x)};
 return{comeca(){n=0;M=[carta(),carta(),carta(),carta()];ronda();f='escolhe';k.painel()},
  ato(a){if(f!=='escolhe')return;const i=+a,c=M[i];if(!c)return;const v=c.v[R.a];u={c,v,i,d:v-R.v};f='mostra';t=0;k.painel()},
  passo(dt){if(f!=='mostra')return;const x=t;t+=dt;if(x<.6&&t>=.6){k.s.rem++;if(u.d>0){k.ponto(u.d>=20?2:1);n++}else if(u.d<0)k.falha()}if(t>1.9){if(k.s.f>=3){f='fim';k.painel();k.fim();return}M[u.i]=carta();ronda();f='escolhe';k.painel()}},
  html(){return`<p><span>Nesta ronda conta</span> <b>${AT[R.a]}</b>. <span>A carta do rival tem entre</span> <b>${R.de}</b> <span>e</span> <b>${R.ate}</b>.</p><div class="jxk">${M.map((c,i)=>`<button type="button" data-a="${i}" class="${c.o?'ouro':''}${u&&u.i===i?' usa':''}"${f!=='escolhe'?' disabled':''}><strong translate="no">${c.nome}</strong>${c.v.map((v,q)=>`<span${q===R.a?' class="on"':''}><i>${AT[q]}</i><b>${v}</b></span>`).join('')}</button>`).join('')}</div>`},
  pinta(){const{W,H}=k;ceu(k,'#14305c','#0a1530');const h=H*.8,w=h*.68,q=u?Math.min(1,t/.35):0,ver=u&&t>.6;des(W*.7,H*.5,w,h,R,R.v,ver);if(u)des(W*.3,H*(1.5-q),w,h,u.c,u.v,1);else{g.setLineDash([7,7]);g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=2;g.beginPath();g.roundRect(W*.3-w/2,H*.1,w,h,w*.1);g.stroke();g.setLineDash([]);if(f==='espera')des(W*.3,H*.5,w,h,M[0],M[0].v[R.a],1)}
   esc(k,'VS',H*.56,H*.17,'#ffc940');if(ver)esc(k,k.T(u.d>0?'Ganhaste!':u.d<0?'Perdeste!':'Empate!')+(u.d>0?' +'+(u.d>=20?2:1):''),H*.3,Math.min(34,W*.08),u.d>0?'#2ee88f':u.d<0?'#ff8a90':'#fff')},get j(){return{f,M,R}}}};
junta({
 carreira:{g:'Aventura e gestão',nome:'Carreira de craque',nota:'Treina, joga e chega a um clube maior em três épocas.',cria:carreira,palco:W=>Math.min(250,W*.5),livre:1,como:['Antes de cada jogo escolhes o que treinar. Nos jogos decides se rematas, fintas ou passas.','Os golos valem mais nos clubes maiores. Uma assistência vale 1 ponto e subir de clube vale 5.']},
 ringue:{g:'Aventura e gestão',nome:'Campeão do ringue',nota:'Combates por turnos, com um lutador que vai ficando mais forte.',cria:ringue,palco:W=>Math.min(260,W*.58),livre:1,como:['Vês sempre o que o rival vai fazer a seguir. Ataca, defende ou recupera na altura certa.','Cada combate ganho vale 3 pontos e dá uma melhoria. O jogo acaba quando ficas sem vida.']},
 treinador:{g:'Aventura e gestão',nome:'Treinador',nota:'Compra reforços, escolhe a tática e ganha o campeonato.',cria:treinador,palco:W=>Math.min(260,W*.5),livre:1,como:['São 14 jornadas contra 7 equipas. Com as vitórias ganhas dinheiro para reforçar a equipa.','Contam os pontos do campeonato. O campeão recebe mais 10, o segundo mais 6 e o terceiro mais 3.']},
 duelo:{g:'Cartas e tabuleiro',nome:'Duelo de cartas',nota:'Escolhe a melhor carta para bater o rival.',cria:duelo,palco:W=>Math.min(230,W*.5),como:['Cada ronda conta uma qualidade diferente. Joga uma carta com um número maior do que a do rival.','Ganhar vale 1 ponto, ou 2 se for por 20 ou mais. À terceira derrota o jogo acaba.']}});
})();
