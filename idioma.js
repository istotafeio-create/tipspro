// Língua do site: português, espanhol, francês ou inglês, conforme a língua do telemóvel ou computador.
// Os textos estão em textos.js e só são carregados quando a língua não é o português.
(function(){
var L=['pt','es','fr','en'],N={pt:'Português',es:'Español',fr:'Français',en:'English'},g=null;
try{var q=new URLSearchParams(location.search).get('lang');if(L.indexOf(q)>=0)localStorage.setItem('tp-lang',q);g=localStorage.getItem('tp-lang')}catch(e){}
if(L.indexOf(g)<0){g='pt';
 // Os motores de busca leem sempre a versão original, em português.
 if(!/bot|crawl|spider|slurp|mediapartners|google-|facebookexternal/i.test(navigator.userAgent)){
  var p=(navigator.languages&&navigator.languages[0]||navigator.language||'pt').slice(0,2).toLowerCase();
  g=L.indexOf(p)>=0?p:/^(ca|gl|eu)$/.test(p)?'es':/^(oc|br|co)$/.test(p)?'fr':'en'}}
window.LANG=g;window.T=function(s){return s};
document.documentElement.lang=g==='pt'?'pt-PT':g;
function menu(){document.querySelectorAll('[data-lingua]').forEach(function(b){if(b.firstChild)return;
 var s=document.createElement('select');s.setAttribute('aria-label',{pt:'Língua',es:'Idioma',fr:'Langue',en:'Language'}[g]);
 L.forEach(function(l){var o=document.createElement('option');o.value=l;o.textContent=N[l];if(l===g)o.selected=true;s.appendChild(o)});
 s.style.cssText='font:600 14px/1 Inter,system-ui,sans-serif;color:#eef4ff;background:#0f1930;border:1px solid #2b3b5c;border-radius:10px;min-height:40px;padding:0 8px;cursor:pointer;width:auto';
 s.onchange=function(){try{localStorage.setItem('tp-lang',s.value)}catch(e){}var u=new URL(location.href);u.searchParams.delete('lang');if(u.href===location.href)location.reload();else location.replace(u.href)};
 b.appendChild(s)})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',menu);else menu();
if(g!=='pt')document.write('<script src="/textos.js?v=1"><\/script>');
})();
