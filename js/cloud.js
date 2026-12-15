/* Meu Treino: ponte entre o app e o Supabase.
   Imita a pequena parte da API de documentos que o app já usava
   (doc().set/get/delete/onSnapshot e a coleção de sessões), gravando
   nas tabelas public.docs e public.sessions. Quem protege os dados é o RLS
   do banco: cada conta só lê e grava as próprias linhas. */
(function(){
'use strict';
var PATH=/^(meta|(prof|plan|wt|last|nut)_[a-z0-9]{1,24})$/;
var HIST=/^hist_([a-z0-9]{1,24})$/;

function snap(path,row){
  return {id:path,exists:!!row,data:function(){return row?row.data:undefined},metadata:{fromCache:false}};
}

function create(sb,uid){
  var docL={};          // path -> [callbacks]
  var sesL={};          // perfil -> [{limit,cb}]
  var pending={};       // path -> gravações em andamento (ignora o eco do tempo real)
  var channel=null;

  function emitDoc(path,row){(docL[path]||[]).slice().forEach(function(f){try{f(snap(path,row))}catch(e){}})}
  function fetchDoc(path){
    return sb.from('docs').select('data').eq('path',path).maybeSingle().then(function(r){if(r.error)throw r.error;return r.data});
  }
  function fetchSessions(perfil,limit){
    return sb.from('sessions').select('id,data').eq('perfil',perfil).order('d',{ascending:false}).limit(limit).then(function(r){
      if(r.error)throw r.error;
      return {docs:(r.data||[]).map(function(x){return {id:x.id,data:function(){return x.data}}})};
    });
  }
  function refreshSessions(perfil){
    (sesL[perfil]||[]).slice().forEach(function(l){fetchSessions(perfil,l.limit).then(l.cb,l.er||function(){})});
  }
  function refreshAll(){
    Object.keys(docL).forEach(function(p){if(docL[p].length&&!pending[p])fetchDoc(p).then(function(row){emitDoc(p,row)},function(){})});
    Object.keys(sesL).forEach(refreshSessions);
  }
  function ensureChannel(){
    if(channel)return;
    channel=sb.channel('mt-'+uid)
      .on('postgres_changes',{event:'*',schema:'public',table:'docs',filter:'user_id=eq.'+uid},function(ev){
        var row=ev.eventType==='DELETE'?null:ev.new,path=(ev.new&&ev.new.path)||(ev.old&&ev.old.path);
        if(!path||pending[path])return;
        if(ev.eventType==='DELETE'||!row||row.data===undefined)fetchDoc(path).then(function(r){emitDoc(path,r)},function(){});
        else emitDoc(path,row);
      })
      .on('postgres_changes',{event:'*',schema:'public',table:'sessions',filter:'user_id=eq.'+uid},function(ev){
        var p=(ev.new&&ev.new.perfil)||(ev.old&&ev.old.perfil);
        if(p)refreshSessions(p);else Object.keys(sesL).forEach(refreshSessions);
      })
      .subscribe(function(st){if(st==='SUBSCRIBED')refreshAll()});
  }

  function coll(perfil){
    var q={limit:30};
    var api={
      add:function(rec){
        var d=+rec.d||Date.now();
        return sb.from('sessions').insert({user_id:uid,perfil:perfil,d:d,data:rec}).select('id').single().then(function(r){if(r.error)throw r.error;return {id:r.data.id}});
      },
      orderBy:function(){return api},
      limit:function(n){q.limit=Math.max(1,Math.min(200,n|0));return api},
      doc:function(id){return {delete:function(){return sb.from('sessions').delete().eq('id',id).then(function(r){if(r.error)throw r.error})}}},
      get:function(){return fetchSessions(perfil,q.limit)},
      onSnapshot:function(cb,er){
        var l={limit:q.limit,cb:cb,er:er};(sesL[perfil]=sesL[perfil]||[]).push(l);
        ensureChannel();fetchSessions(perfil,l.limit).then(cb,er||function(){});
        return function(){var a=sesL[perfil]||[],i=a.indexOf(l);if(i>=0)a.splice(i,1)};
      }
    };
    return api;
  }

  function doc(path){
    var h=HIST.exec(path);
    if(h)return {collection:function(){return coll(h[1])}};
    if(!PATH.test(path))throw new Error('caminho inválido: '+path);
    return {
      set:function(data){
        pending[path]=(pending[path]||0)+1;
        return sb.from('docs').upsert({user_id:uid,path:path,data:data},{onConflict:'user_id,path'}).then(function(r){
          pending[path]--;if(r.error)throw r.error;
        },function(e){pending[path]--;throw e});
      },
      delete:function(){return sb.from('docs').delete().eq('path',path).then(function(r){if(r.error)throw r.error})},
      get:function(){return fetchDoc(path).then(function(row){return snap(path,row)})},
      onSnapshot:function(cb,er){
        (docL[path]=docL[path]||[]).push(cb);
        ensureChannel();fetchDoc(path).then(function(row){cb(snap(path,row))},er||function(){});
        return function(){var a=docL[path]||[],i=a.indexOf(cb);if(i>=0)a.splice(i,1)};
      }
    };
  }

  function onVis(){if(document.visibilityState==='visible')refreshAll()}
  document.addEventListener('visibilitychange',onVis);

  return {
    uid:uid,
    doc:doc,
    refresh:refreshAll,
    /* histórico dos 3 últimos treinos montados (por perfil) */
    registrarTreino:function(perfil,origem,plano){return sb.rpc('registrar_treino',{p_perfil:perfil,p_origem:origem,p_plano:plano}).then(function(r){if(r.error)throw r.error;return r.data})},
    /* troca as sessões de um perfil na nuvem pelas deste aparelho */
    substituirSessoes:function(perfil,recs){
      return sb.from('sessions').delete().eq('perfil',perfil).then(function(r){
        if(r.error)throw r.error;
        var rows=(recs||[]).filter(function(x){return x&&typeof x==='object'}).slice(0,200).map(function(x){return {user_id:uid,perfil:perfil,d:+x.d||Date.now(),data:x}});
        if(!rows.length)return;
        return sb.from('sessions').insert(rows).then(function(r2){if(r2.error)throw r2.error});
      });
    },
    apagarPerfil:function(perfil){return sb.rpc('apagar_perfil',{p_perfil:perfil}).then(function(r){if(r.error)throw r.error})},
    /* existe algo desta conta na nuvem? */
    temDados:function(){return sb.from('docs').select('path',{count:'exact',head:true}).then(function(r){if(r.error)throw r.error;return (r.count||0)>0})},
    close:function(){
      document.removeEventListener('visibilitychange',onVis);
      docL={};sesL={};
      if(channel){try{sb.removeChannel(channel)}catch(e){}channel=null}
    }
  };
}

window.MTCloud={create:create};
})();
