// Língua do site, conforme a língua do telemóvel ou computador.
// Os textos estão em textos.js e só são carregados quando a língua não é o português.
(function(){
var L=['pt','es','fr','en','de','it','nl','pl','ro','tr','ru','zh','ar'],N={pt:'Português',es:'Español',fr:'Français',en:'English',de:'Deutsch',it:'Italiano',nl:'Nederlands',pl:'Polski',ro:'Română',tr:'Türkçe',ru:'Русский',zh:'中文',ar:'العربية'},g=null;
try{var q=new URLSearchParams(location.search).get('lang');if(L.indexOf(q)>=0)localStorage.setItem('tp-lang',q);g=localStorage.getItem('tp-lang')}catch(e){}
if(L.indexOf(g)<0){g='pt';
 // Os motores de busca leem sempre a versão original, em português.
 if(!/bot|crawl|spider|slurp|mediapartners|google-|facebookexternal/i.test(navigator.userAgent)){
  var p=(navigator.languages&&navigator.languages[0]||navigator.language||'pt').slice(0,2).toLowerCase();
  g=L.indexOf(p)>=0?p:/^(ca|gl|eu)$/.test(p)?'es':/^(oc|br|co)$/.test(p)?'fr':/^(gs|lb)$/.test(p)?'de':p==='fy'?'nl':p==='mo'?'ro':'en'}}
window.LANG=g;window.T=function(s){return s};
document.documentElement.lang=g==='pt'?'pt-PT':g==='zh'?'zh-Hans':g;
// Noutras línguas os botões do topo são mais largos: aperta os espaços nos telemóveis.
// Árabe: cada texto corre da direita para a esquerda, mas a página mantém a mesma arrumação.
if(g!=='pt'){var c=document.createElement('style');c.textContent='@media(max-width:420px){body .bar{padding-left:12px;padding-right:12px;gap:6px}body .bar .logo{gap:7px}body .bar .mark{width:30px;height:30px}body .bar .acct{padding:0 9px}body .bar #buyBtn{padding:0 8px}}'+(g==='ar'?'body *{unicode-bidi:plaintext}':'');document.head.appendChild(c)}
function menu(){document.querySelectorAll('[data-lingua]').forEach(function(b){if(b.firstChild)return;
 var s=document.createElement('select');s.setAttribute('aria-label',{pt:'Língua',es:'Idioma',fr:'Langue'}[g]||'Language');
 L.forEach(function(l){var o=document.createElement('option');o.value=l;o.textContent=N[l];if(l===g)o.selected=true;s.appendChild(o)});
 s.style.cssText='font:600 14px/1 Inter,system-ui,sans-serif;color:#eef4ff;background:#0f1930;border:1px solid #2b3b5c;border-radius:10px;min-height:40px;padding:0 8px;cursor:pointer;width:auto';
 s.onchange=function(){try{localStorage.setItem('tp-lang',s.value)}catch(e){}var u=new URL(location.href);u.searchParams.delete('lang');if(u.href===location.href)location.reload();else location.replace(u.href)};
 b.appendChild(s)})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',menu);else menu();
if(g!=='pt')document.write('<script src="'+(/es|fr|en/.test(g)?'/textos.js':'/linguas/'+g+'.js')+'?v=14"><\/script>');
})();
