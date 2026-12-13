// O meu craque (#jogo-craque): gastar moedas para evoluir o equipamento e escolher as cores nos minijogos.
// Preços fixos e sempre à vista, sem sorte nem prémios. Os preços são iguais aos de supabase/evoluir.sql, que é quem cobra.
(function(){
const K=JogoKit,PRECO=[2,4,8,12,18];
const EV=[['botas','livres','Botas','O guarda-redes rival chega a menos bolas nos livres.'],['luvas','guarda','Luvas','Defendes bolas que passam mais longe das mãos.'],['bola','basket','Bola de basquete','O lançamento perdoa mais os erros de força e de pontaria.'],['tenis','corrida','Sapatilhas','Ficas protegido mais tempo depois de um choque e a velocidade sobe mais devagar.'],['carro','carros','Carro','Passas em espaços mais apertados e ficas protegido mais tempo depois de um choque.'],['mao','torre','Mão firme','É mais fácil acertar um bloco perfeito.'],['talento','carreira','Talento','Começas a carreira com mais remate, velocidade e técnica.'],['forca','ringue','Força','Começas no ringue com mais força e mais vida.'],['molas','percurso','Molas','Saltas mais alto e mais longe nos Mundos 3D.']];
const CO=[['verde','Verde',0],['azul','Azul',5],['vermelho','Vermelho',5],['amarelo','Amarelo',5],['roxo','Roxo',5],['branco','Branco',5],['preto','Preto',5],['ouro','Dourado',15]];
const css=`.cq{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,270px),1fr));gap:16px;margin:0 0 30px;padding:0;list-style:none}.cq li{display:flex;flex-direction:column;border:1px solid var(--line2);border-radius:18px;overflow:hidden;background:var(--card)}.cq canvas{display:block;width:100%;height:120px}.cq li>div{display:flex;flex-direction:column;gap:9px;padding:14px;flex:1}.cq h3{margin:0;font:800 25px/1 "Barlow Condensed",Inter}.cq p{margin:0}.cqn{display:flex;align-items:center;gap:5px;font-size:14px;color:var(--mute)}.cqn i{flex:1;height:9px;border-radius:9px;background:rgba(255,255,255,.13)}.cqn i.on{background:var(--acc)}.cqn b{color:var(--ink);margin-inline-end:6px}
.cqb{display:flex;gap:8px;margin-top:auto}.cqb>*{flex:1;min-height:48px;display:flex;align-items:center;justify-content:center;gap:5px;text-align:center;text-decoration:none;border-radius:13px;font-weight:700}.cqb .btn{flex:1.7}.cq .sim{background:linear-gradient(135deg,#ffc940,#ff9d1f);color:#1d1200}.cq .max{color:var(--acc);border:1px solid rgba(46,232,143,.4)}
.cqc{display:grid;grid-template-columns:repeat(auto-fill,minmax(148px,1fr));gap:12px;margin:0 0 24px;padding:0;list-style:none}.cqc li{display:flex;flex-direction:column;align-items:center;gap:9px;padding:14px 10px;border:1px solid var(--line2);border-radius:16px;background:var(--card)}.cqc li.on{border-color:var(--acc)}.cqc svg{width:64px;height:58px}.cqc button{width:100%;min-height:46px;justify-content:center;display:flex;align-items:center;gap:5px}@media(max-width:560px){.cq{grid-template-columns:1fr}.cqc{grid-template-columns:1fr 1fr}}`;
const moedas=n=>`<span>${n}</span> <span>moedas</span>`;
let certo='';
const camisola=c=>`<svg viewBox="0 0 64 58" aria-hidden="true"><path d="M21 4 4 13l6 14 8-4v31h28V23l8 4 6-14L43 4c-2 5-6 7-11 7S23 9 21 4Z" fill="${K.CORES[c]}" stroke="rgba(255,255,255,.45)" stroke-width="2" stroke-linejoin="round"/><text x="32" y="43" text-anchor="middle" font-family="Barlow Condensed,Inter,sans-serif" font-weight="800" font-size="20" fill="${/branco|amarelo|ouro/.test(c)?'#0a1426':'#fff'}">10</text></svg>`;
const montar=(el,x,voltar)=>{
 if(!document.getElementById('cqCss')){const s=document.createElement('style');s.id='cqCss';s.textContent=css;document.head.append(s)}
 const botao=(id,txt,p,cls='btn')=>certo===id?`<button type="button" dir="auto" class="btn sim" data-cq="${id}"><span>Confirmar</span> · ${moedas(p)}</button>`:`<button type="button" dir="auto" class="${cls}" data-cq="${id}"><span>${txt}</span> · ${moedas(p)}</button>`;
 const desenha=()=>{const f=el.contains(document.activeElement)?document.activeElement.dataset.cq:'';
  el.innerHTML=`<a class="jgv" href="#jogo">Todos os minijogos</a><div class="head"><h1>O meu craque</h1><span class="note">Evolui o teu equipamento e fica mais forte nos jogos.</span></div>${x.S.user?'':'<div class="vipbar palbar"><div><b>Entra na tua conta para evoluir o teu craque.</b></div><button type="button" class="btn" data-entra>Entrar</button></div>'}
<h2 class="sec">Evoluir</h2><ul class="cq">${EV.map(([i,j,n,d])=>{const v=K.nv(i);return `<li><canvas data-m="${j}" aria-hidden="true"></canvas><div><h3>${n}</h3><p class="note">${d}</p><div class="cqn" dir="auto"><span>Nível</span> <b>${v}/5</b>${PRECO.map((_,q)=>`<i class="${q<v?'on':''}"></i>`).join('')}</div><div class="cqb">${v<5?botao(i,'Evoluir',PRECO[v]):'<span class="max">No máximo</span>'}<a class="ghost" href="#jogo-${j}">Jogar</a></div></div></li>`}).join('')}</ul>
<h2 class="sec">As tuas cores</h2><p class="note">Para a camisola e o carro dos jogos 3D.</p><ul class="cqc">${CO.map(([c,n,p])=>{const tem=!p||K.nv('cor_'+c),on=K.corId()===c;return `<li class="${on?'on':''}">${camisola(c)}<b>${n}</b>${on?'<button type="button" class="ghost" disabled>A usar</button>':tem?`<button type="button" class="ghost" data-usa="${c}">Usar</button>`:botao('cor_'+c,'Comprar',p,'ghost')}</li>`}).join('')}</ul>
<p class="note">O preço é sempre o que vês no botão, sem sorte nem surpresas. O que compras fica na tua conta, vale no treino e nas partidas a sério, e não se troca por moedas nem por dinheiro.</p>${x.loja?'<p class="note">No pacote mais pequeno, 1 moeda custa cerca de 0,10 €.</p>':''}`;
  if(f)el.querySelector(`[data-cq="${f}"]`)?.focus({preventScroll:true});voltar(el)};
 desenha();
 el.onclick=async e=>{const b=e.target.closest('button');if(!b||!el.querySelector('.cq'))return;
  if('entra'in b.dataset){x.login();return}
  if(b.dataset.usa){try{localStorage.tpCor=b.dataset.usa}catch(q){}desenha();return}
  const id=b.dataset.cq;if(!id)return;if(!x.S.user){x.login();return}
  const n=K.nv(id),p=id.startsWith('cor_')?CO.find(c=>'cor_'+c[0]===id)[2]:PRECO[n];
  if(x.moedas()<p){x.semMoedas('Não tens moedas suficientes para esta compra.');return}
  if(certo!==id){certo=id;desenha();return}
  certo='';b.disabled=true;const{data,error}=await x.sb.rpc('jogo_evoluir',{p_item:id,p_nivel:n});
  if(error){x.toast(/not_enough/.test(error.message)?'Não tens moedas suficientes':'Não foi possível comprar');await K.le(x,true)}
  else{K.N[id]=data.nivel;if(id.startsWith('cor_'))try{localStorage.tpCor=id.slice(4)}catch(q){}x.gasta(data.coins);x.toast(id.startsWith('cor_')?'Cor nova!':'Subiste de nível!')}
  if(el.querySelector('.cq'))desenha()}};
K.craque=montar;
})();
