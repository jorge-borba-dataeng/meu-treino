/* Tema claro, escuro ou automático. A escolha fica só neste aparelho (localStorage), nada vai para a nuvem. */
(function(){
  var K='mt-theme';
  function get(){try{var v=localStorage.getItem(K);return v==='light'||v==='dark'?v:'auto'}catch(e){return 'auto'}}
  function apply(v){
    var r=document.documentElement;
    if(v==='light'||v==='dark')r.setAttribute('data-theme',v);else r.removeAttribute('data-theme');
    var light=v==='light'||(v==='auto'&&window.matchMedia&&matchMedia('(prefers-color-scheme: light)').matches);
    var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content',light?'#ffc9ba':'#45140f');
  }
  window.MTTheme={get:get,set:function(v){v=v==='light'||v==='dark'?v:'auto';try{if(v==='auto')localStorage.removeItem(K);else localStorage.setItem(K,v)}catch(e){}apply(v)}};
  apply(get());
  if(window.matchMedia){var q=matchMedia('(prefers-color-scheme: light)');var f=function(){if(get()==='auto')apply('auto')};if(q.addEventListener)q.addEventListener('change',f);else if(q.addListener)q.addListener(f)}
})();
