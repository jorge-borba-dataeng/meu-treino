/* Medidas e fotos do corpo: ficam só neste celular. Nada daqui vai para a nuvem, para a IA ou para qualquer servidor.
   Medidas no localStorage (separadas dos dados que sincronizam); fotos no IndexedDB, reduzidas e sem os dados
   escondidos do arquivo original (o canvas joga fora local, aparelho e horário gravados pela câmera). */
window.MTCorpo=(function(){
'use strict';
var K='meutreino.corpo',BD='meutreino-corpo',LADO=1280,db=null,urls={};
function ler(){try{var o=JSON.parse(localStorage.getItem(K));return o&&typeof o==='object'?o:{}}catch(e){return {}}}
function gravar(o){try{localStorage.setItem(K,JSON.stringify(o));return true}catch(e){return false}}
var DIA=/^\d{4}-\d\d-\d\d$/,CH=/^[a-z]{2,12}$/;
function limpa(m){
  var r={};if(!m||typeof m!=='object')return r;
  Object.keys(m).forEach(function(k){if(!CH.test(k)||!Array.isArray(m[k]))return;
    var l=m[k].filter(function(x){return Array.isArray(x)&&DIA.test(x[0])&&+x[1]>=5&&+x[1]<=300}).map(function(x){return [x[0],Math.round(+x[1]*10)/10]}).sort(function(a,b){return a[0]<b[0]?-1:a[0]>b[0]?1:0}).slice(-200);
    if(l.length)r[k]=l});
  return r;
}
function abrir(){
  if(db)return db;
  db=new Promise(function(ok,no){
    if(!window.indexedDB){no(new Error('sem indexedDB'));return}
    var r=indexedDB.open(BD,1);
    r.onupgradeneeded=function(){var s=r.result.createObjectStore('fotos',{keyPath:'id'});s.createIndex('pid','pid')};
    r.onsuccess=function(){r.result.onversionchange=function(){r.result.close();db=null};ok(r.result)};
    r.onerror=function(){no(r.error)};r.onblocked=function(){no(new Error('bloqueado'))};
  });
  db.catch(function(){db=null});return db;
}
function tx(modo,f){return abrir().then(function(d){return new Promise(function(ok,no){var t=d.transaction('fotos',modo),r=f(t.objectStore('fotos'));t.oncomplete=function(){ok(r&&r.result)};t.onerror=t.onabort=function(){no(t.error||new Error('foto'))}})})}
function reduzir(file){return new Promise(function(ok,no){
  var u=URL.createObjectURL(file),im=new Image();
  im.onload=function(){try{var s=Math.min(1,LADO/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.naturalWidth*s));c.height=Math.max(1,Math.round(im.naturalHeight*s));c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(function(b){b?ok(b):no(new Error('imagem'))},'image/jpeg',.84)}catch(e){no(e)}};
  im.onerror=function(){URL.revokeObjectURL(u);no(new Error('imagem'))};im.src=u})}
return {
  medidas:function(pid){return limpa(ler()[pid])},
  /* v: {braco:36.5,...}; grava com a data do dia, trocando a do mesmo dia */
  medir:function(pid,dia,v){var o=ler(),m=limpa(o[pid]);Object.keys(v).forEach(function(k){m[k]=(m[k]||[]).filter(function(x){return x[0]!==dia});m[k].push([dia,v[k]])});o[pid]=limpa(m);return gravar(o)},
  apagarMedidas:function(pid){var o=ler();delete o[pid];return gravar(o)},
  fotos:function(pid){return tx('readonly',function(s){return s.index('pid').getAll(pid)}).then(function(l){
    return (l||[]).sort(function(a,b){return a.d<b.d?-1:a.d>b.d?1:a.t-b.t}).map(function(f){if(!urls[f.id])urls[f.id]=URL.createObjectURL(f.b);return {id:f.id,d:f.d,url:urls[f.id]}})})},
  novaFoto:function(pid,dia,file){return reduzir(file).then(function(b){var t=Date.now();return tx('readwrite',function(s){return s.put({id:'f'+t.toString(36)+Math.random().toString(36).slice(2,6),pid:pid,d:dia,t:t,b:b})})}).then(function(){try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(function(){})}catch(e){}})},
  apagarFoto:function(id){return tx('readwrite',function(s){return s.delete(id)}).then(function(){if(urls[id]){URL.revokeObjectURL(urls[id]);delete urls[id]}})},
  apagarPerfil:function(pid){this.apagarMedidas(pid);var eu=this;return this.fotos(pid).then(function(l){return Promise.all(l.map(function(f){return eu.apagarFoto(f.id)}))}).catch(function(){})},
  /* a chave é "conta:perfil" (ou só o perfil, antes de entrar numa conta): outra pessoa que entrar neste celular não vê */
  exportar:function(ct){var o=ler(),r={},k=ct?ct+':':'';Object.keys(o).forEach(function(p){var m=limpa(o[p]);if(p.indexOf(k)===0&&p.slice(k.length).indexOf(':')<0&&Object.keys(m).length)r[p.slice(k.length)]=m});return r},
  importar:function(o,ct){var r=ler();if(o&&typeof o==='object')Object.keys(o).forEach(function(p){if(/^[a-z0-9]{1,24}$/.test(p))r[(ct?ct+':':'')+p]=limpa(o[p])});return gravar(r)},
  /* entrou numa conta pela primeira vez: o que foi anotado antes passa a ser dela */
  adotar:function(ct){
    var o=ler();Object.keys(o).forEach(function(p){if(p.indexOf(':')<0){if(!o[ct+':'+p])o[ct+':'+p]=o[p];delete o[p]}});gravar(o);
    return tx('readwrite',function(s){var q=s.openCursor();q.onsuccess=function(){var c=q.result;if(!c)return;var v=c.value;if(v.pid.indexOf(':')<0){v.pid=ct+':'+v.pid;c.update(v)}c.continue()};return q}).catch(function(){});
  }
};
})();
