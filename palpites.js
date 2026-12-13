// Liga de palpites (#palpites): adivinhar resultados, 3 pontos pelo resultado certo e 1 pelo vencedor ou empate. Grátis e sem prémios.
// Os jogos vêm da página (tabela "direto"); guardar, pontos e classificação estão em supabase/palpites.sql.
(function(){
const css=`.pl{display:grid;grid-template-columns:minmax(0,1.7fr) minmax(260px,1fr);gap:26px;align-items:start;margin-bottom:34px}.pl aside p{margin:0 0 10px}.plv{display:inline-flex;align-items:center;gap:8px;min-height:44px;color:var(--acc);font-weight:700;text-decoration:none}.plv::before{content:"";width:9px;height:9px;border:solid currentColor;border-width:0 0 2px 2px;transform:rotate(45deg)}[dir=rtl] .plv::before{transform:rotate(225deg)}
.pll{list-style:none;margin:0 0 22px;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));gap:12px}.pll li{display:flex;flex-direction:column;gap:10px;padding:14px;border:1px solid var(--line2);border-radius:16px;background:var(--card)}.pll li.ok{border-color:rgba(46,232,143,.55)}.plh{color:var(--mute);font-size:14px;font-weight:600}.ple{display:flex;align-items:center;gap:10px}.ple>b{flex:1;min-width:0;font-size:17px;line-height:1.25;overflow-wrap:anywhere}
.pls{display:flex;align-items:center;gap:4px;flex:none}.pls button{width:44px;min-height:44px;padding:0;justify-content:center;font-size:24px;line-height:1;border-radius:12px;background:var(--card2);color:var(--ink);border:1px solid var(--line2);touch-action:manipulation;user-select:none;-webkit-user-select:none}.pls button:disabled{opacity:.35}.pls output{width:34px;text-align:center;font:800 30px/1 "Barlow Condensed",Inter}.pll .btn{min-height:46px;justify-content:center;margin-top:auto}.pll .btn:disabled{background:none;color:var(--acc);border:1px solid rgba(46,232,143,.4);opacity:1}
.plm{list-style:none;margin:0 0 26px;padding:0;display:grid;gap:8px}.plm li{display:flex;align-items:center;gap:12px;padding:12px 14px;border:1px solid var(--line);border-radius:12px;background:var(--card)}.plm div{flex:1;min-width:0}.plm div>b{display:block;font-size:15.5px;line-height:1.3}.plm small{display:block;color:var(--mute);font-size:13.5px;margin-top:3px}.plm>li>span{flex:none;font-weight:800;font-size:15px;border-radius:99px;padding:6px 12px;background:var(--card2);color:var(--mute)}.plm .p3{background:var(--acc);color:#04130b}.plm .p1{background:rgba(46,232,143,.16);color:var(--acc)}
.plt{list-style:none;margin:0 0 28px;padding:0;display:grid;gap:6px}.plt li{display:flex;gap:12px;align-items:center;padding:10px 14px;border:1px solid var(--line);border-radius:12px;background:var(--card)}.plt li>i{font:800 20px/1 "Barlow Condensed",Inter;min-width:22px;color:var(--gold);font-style:normal}.plt li>b{margin-inline-start:auto;font:800 22px/1 "Barlow Condensed",Inter}.plt li.eu{border-color:var(--acc);background:rgba(46,232,143,.1)}
.ply{display:flex;gap:10px;margin:0 0 18px}.ply span{flex:1;padding:12px 14px;border:1px solid var(--line2);border-radius:14px;background:var(--card)}.ply b{display:block;font:800 30px/1 "Barlow Condensed",Inter;color:var(--acc)}.ply small{color:var(--mute);font-size:13.5px}
#plTop{scroll-margin-top:90px}.plc{display:none}@media(max-width:820px){.dias .plc{display:block}.pl{grid-template-columns:minmax(0,1fr)}}`;
const VIVO=/^(IN_PLAY|PAUSED|EXTRA_TIME|PENALTY_SHOOTOUT|SUSPENDED)$/,esboco=new Map();
let meus=new Map(),top=null,dono='',dia='',el=null,x=null,lidoEm=0,aGuardar=0;
const aberto=j=>/^(TIMED|SCHEDULED)$/.test(j.s)&&new Date(j.d)>Date.now()&&j.c!=='A definir'&&j.f!=='A definir';
const hora=d=>new Date(d).toLocaleTimeString('pt-PT',{hour:'2-digit',minute:'2-digit'});
const valor=id=>esboco.get(id)||(meus.has(id)?[meus.get(id).pc,meus.get(id).pf]:[0,0]);
const cartao=j=>{const m=meus.get(j.id),v=valor(j.id),igual=m&&m.pc===v[0]&&m.pf===v[1];
 const linha=(n,i)=>`<div class="ple"><b>${x.esc(n)}</b><span class="pls" role="group" aria-label="${x.esc(n)}"><button type="button" data-p="${j.id}:${i}:-1" aria-label="Menos um golo"${v[i]<1?' disabled':''}>−</button><output>${v[i]}</output><button type="button" data-p="${j.id}:${i}:1" aria-label="Mais um golo"${v[i]>14?' disabled':''}>+</button></span></div>`;
 return `<li${igual?' class="ok"':''}><span class="plh"><span>${x.esc(j.n)}</span> · <time>${hora(j.d)}</time></span>${linha(j.c,0)}${linha(j.f,1)}<button type="button" class="btn" data-g="${j.id}"${igual||aGuardar===j.id?' disabled':''}>${igual?'Palpite guardado':m?'Mudar palpite':'Guardar palpite'}</button></li>`};
const feito=m=>{const g=x.games().find(j=>j.id===m.jogo),s=g?g.s:m.s,r=g&&g.g?g.g:m.rc!=null?[m.rc,m.rf]:null,on=VIVO.test(s),p=m.pontos;
 const et=p!=null?`<span class="p${p}">+${p}</span>`:`<span>${s==='POSTPONED'?'Adiado':s==='CANCELLED'?'Cancelado':on?'Em jogo':'À espera'}</span>`;
 return `<li><div><b>${x.esc(m.c)} - ${x.esc(m.f)}</b><small><span>O teu palpite</span>: ${m.pc}-${m.pf}${r?` · <span>Resultado</span>: ${+r[0]}-${+r[1]}`:''}</small></div>${et}</li>`};
const html=()=>{const l=x.games().filter(aberto).sort((a,b)=>a.d.localeCompare(b.d)||x.ordem.indexOf(a.l)-x.ordem.indexOf(b.l)),dias=[...new Set(l.map(j=>x.localDay(new Date(j.d))))],tm=[...meus.values()].some(m=>new Date(m.d)<=Date.now()),d=dias.includes(dia)||dia==='meus'&&tm?dia:dias[0];
 const meusJ=[...meus.values()].filter(m=>new Date(m.d)<=Date.now()).sort((a,b)=>b.d.localeCompare(a.d)).slice(0,40),eu=(top||[]).find(r=>r.eu);
 return `<a class="plv" href="#jogo">Todos os minijogos</a><div class="head"><h1>Liga de palpites</h1><span class="note">Adivinha os resultados das grandes ligas e sobe na classificação. É grátis.</span></div>
<div class="pl"><div>${eu?`<div class="ply"><span><b>${eu.pontos}</b><small>Os teus pontos esta semana</small></span><span><b>#${eu.lugar}</b><small>O teu lugar</small></span></div>`:''}
<div class="dias" role="group" aria-label="Dia">${tm?`<button type="button" class="chip" data-d="meus" aria-pressed="${d==='meus'}">Os meus palpites</button>`:''}${dias.map(k=>`<button type="button" class="chip" data-d="${k}" aria-pressed="${k===d}">${x.esc(x.dayLabel(k))}</button>`).join('')}<button type="button" class="chip plc" data-t="1">Os melhores da semana</button></div>
${d==='meus'?`<ul class="plm">${meusJ.map(feito).join('')}</ul>`:dias.length?`<ul class="pll">${l.filter(j=>x.localDay(new Date(j.d))===d).map(cartao).join('')}</ul>`
 :`<div class="empty" style="margin-bottom:22px">${x.carregado()?'Agora não há jogos para dar palpites. Os próximos aparecem aqui sozinhos.':'A carregar os jogos…'}</div>`}</div>
<aside><h2 class="sec" id="plTop">Os melhores da semana</h2><ol class="plt">${(top||[]).map(r=>`<li class="${r.eu?'eu':''}"><i>${r.lugar}</i><span>${r.eu?'<span>Tu</span> · ':''}<span>Craque</span> ${+r.n}</span><b>${+r.pontos}</b></li>`).join('')||`<li class="note">${top?'Ainda ninguém tem pontos esta semana.':'A carregar…'}</li>`}</ol>
<h2 class="sec">Como funciona</h2><p class="note">Acertar no resultado certo vale 3 pontos. Acertar só em quem ganha, ou no empate, vale 1 ponto.</p><p class="note">Podes mudar o teu palpite até à hora do jogo.</p><p class="note">Conta o resultado no fim do jogo, com prolongamento mas sem os penáltis.</p><p class="note">É só por diversão: não dá moedas nem prémios. A classificação recomeça todas as segundas-feiras.</p></aside></div>`};
const desenha=()=>{if(!el||!el.isConnected)return;const h=html();if(el._h===h)return;const a=el.contains(document.activeElement)?document.activeElement.dataset:{},k=['p','g','d'].find(q=>q in a),sc=el.querySelector('.dias')?.scrollLeft||0;
 el.innerHTML=el._h=h;const s=el.querySelector('.dias');if(s)s.scrollLeft=sc;if(k)el.querySelector(`[data-${k}="${a[k]}"]`)?.focus({preventScroll:true})};
const le=async()=>{const u=x.S.user?.id||'';if(u!==dono){dono=u;meus=new Map();top=null}lidoEm=Date.now();
 const [m,t]=await Promise.all([u?x.sb.rpc('palpites_meus'):{data:[]},x.sb.rpc('palpites_top')]);if(dono!==(x.S.user?.id||''))return;
 if(!m.error)meus=new Map((m.data||[]).map(r=>[+r.jogo,{...r,jogo:+r.jogo}]));if(!t.error)top=t.data||[];else top=top||[];desenha()};
const guarda=async id=>{if(!x.S.user){x.login();return}if(aGuardar)return;const v=valor(id);aGuardar=id;desenha();
 const{error}=await x.sb.rpc('palpite_dar',{p_jogo:id,p_c:v[0],p_f:v[1]});aGuardar=0;
 if(error){x.toast(/match_closed/.test(error.message)?'Este jogo já começou':'Não foi possível guardar o palpite');desenha();return}
 const j=x.games().find(g=>g.id===id);if(j)meus.set(id,{jogo:id,d:j.d,c:j.c,f:j.f,s:j.s,rc:null,rf:null,pc:v[0],pf:v[1],pontos:null});esboco.delete(id);x.toast('Palpite guardado');desenha()};
const clique=e=>{const b=e.target.closest('button');if(!b)return;const{p,g,d,t}=b.dataset;
 if(t)document.getElementById('plTop').scrollIntoView({block:'center',behavior:'smooth'});else if(d){dia=d;desenha()}else if(g)guarda(+g);else if(p){const[id,i,s]=p.split(':').map(Number),v=[...valor(id)];v[i]=Math.max(0,Math.min(15,v[i]+s));esboco.set(id,v);desenha()}};
function montar(caixa,ferramentas){
 if(!document.getElementById('plCss')){const s=document.createElement('style');s.id='plCss';s.textContent=css;document.head.append(s)}
 el=caixa;x=ferramentas;if((x.S.user?.id||'')!==dono){meus=new Map();top=null}desenha();el.addEventListener('click',clique);le()}
// Sozinho: redesenha com os golos que forem chegando e volta a ler os pontos de 2 em 2 minutos.
setInterval(()=>{if(!el||!el.isConnected||document.hidden)return;desenha();if(Date.now()-lidoEm>12e4)le()},5e3);
window.Palpites={montar};
})();
