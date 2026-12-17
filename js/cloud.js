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
  var pending={};       // path -> gravações em andamento
  var ver={};           // path -> updated_at da última versão que este aparelho já tem
  var channel=null;

  /* Economia: os documentos não usam tempo real (o aparelho não recebe de volta o que ele mesmo gravou).
     Ao voltar para o app, uma consulta pequena compara as versões e só baixa o que mudou em outro lugar
     (outro aparelho ou a IA pelo MCP). As sessões de treino seguem no tempo real, chegando uma a uma. */
  function emitDoc(path,row){(docL[path]||[]).slice().forEach(function(f){try{f(snap(path,row))}catch(e){}})}
  function fetchDoc(path){
    return sb.from('docs').select('data,updated_at').eq('path',path).maybeSingle().then(function(r){
      if(r.error)throw r.error;ver[path]=r.data?r.data.updated_at:null;return r.data;
    });
  }
  function refreshDocs(){
    var ps=Object.keys(docL).filter(function(p){return docL[p].length&&!pending[p]});
    if(!ps.length)return Promise.resolve();
    return sb.from('docs').select('path,updated_at').in('path',ps).then(function(r){
      if(r.error)throw r.error;
      var now={};(r.data||[]).forEach(function(x){now[x.path]=x.updated_at});
      ps.forEach(function(p){
        var v=now.hasOwnProperty(p)?now[p]:null;
        if(v!==ver[p]&&!pending[p])fetchDoc(p).then(function(row){emitDoc(p,row)},function(){});
      });
    }).catch(function(){});
  }
  function sesWrap(arr){return {docs:arr.map(function(x){return {id:x.id,data:function(){return x.data}}})}}
  function fetchSessions(perfil,limit){
    return sb.from('sessions').select('id,d,data').eq('perfil',perfil).order('d',{ascending:false}).limit(limit).then(function(r){
      if(r.error)throw r.error;return r.data||[];
    });
  }
  function loadL(perfil,l){return fetchSessions(perfil,l.limit).then(function(a){l.rows=a;l.cb(sesWrap(a))},l.er||function(){})}
  /* ao voltar para o app: confere só os ids; baixa as sessões de novo apenas se algo mudou */
  function checkSessions(perfil){
    var ls=(sesL[perfil]||[]).slice();if(!ls.length)return;
    var lim=Math.max.apply(null,ls.map(function(l){return l.limit}));
    sb.from('sessions').select('id').eq('perfil',perfil).order('d',{ascending:false}).limit(lim).then(function(r){
      if(r.error)return;
      var ids=(r.data||[]).map(function(x){return x.id});
      ls.forEach(function(l){
        var a=ids.slice(0,l.limit).join(','),b=(l.rows||[]).map(function(x){return x.id}).join(',');
        if(a!==b)loadL(perfil,l);
      });
    },function(){});
  }
  function onSes(ev){
    var n=ev.new||{},o=ev.old||{},p=n.perfil||o.perfil;
    var per=p?[p]:Object.keys(sesL);
    per.forEach(function(pf){
      (sesL[pf]||[]).slice().forEach(function(l){
        if(ev.eventType==='INSERT'&&n.id&&n.data&&l.rows){
          if(l.rows.some(function(x){return x.id===n.id}))return;
          l.rows=l.rows.concat([{id:n.id,d:n.d,data:n.data}]).sort(function(a,b){return (b.d||0)-(a.d||0)}).slice(0,l.limit);
          try{l.cb(sesWrap(l.rows))}catch(e){}
        }else loadL(pf,l);
      });
    });
  }
  function refreshAll(){refreshDocs();Object.keys(sesL).forEach(checkSessions)}
  function ensureChannel(){
    if(channel||document.visibilityState==='hidden'||!Object.keys(sesL).some(function(p){return sesL[p].length}))return;
    channel=sb.channel('mt-'+uid)
      .on('postgres_changes',{event:'*',schema:'public',table:'sessions',filter:'user_id=eq.'+uid},onSes)
      .subscribe(function(st){if(st==='SUBSCRIBED')Object.keys(sesL).forEach(checkSessions)});
  }
  function dropChannel(){if(channel){var ch=channel;channel=null;try{sb.removeChannel(ch)}catch(e){}}}

  function coll(perfil){
    var q={limit:30};
    var api={
      add:function(rec){
        var d=+rec.d||Date.now();
        /* reenviar o mesmo treino (fila offline) não duplica: o banco ignora o repetido */
        return sb.from('sessions').upsert({user_id:uid,perfil:perfil,d:d,data:rec},{onConflict:'user_id,perfil,d',ignoreDuplicates:true}).select('id').then(function(r){if(r.error)throw r.error;var x=(r.data||[])[0];return {id:x?x.id:null}});
      },
      orderBy:function(){return api},
      limit:function(n){q.limit=Math.max(1,Math.min(200,n|0));return api},
      doc:function(id){return {delete:function(){return sb.from('sessions').delete().eq('id',id).then(function(r){if(r.error)throw r.error})}}},
      get:function(){return fetchSessions(perfil,q.limit)},
      onSnapshot:function(cb,er){
        var l={limit:q.limit,cb:cb,er:er,rows:null};(sesL[perfil]=sesL[perfil]||[]).push(l);
        ensureChannel();loadL(perfil,l);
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
        return sb.from('docs').upsert({user_id:uid,path:path,data:data},{onConflict:'user_id,path'}).select('updated_at').then(function(r){
          pending[path]--;if(r.error)throw r.error;
          var x=(r.data||[])[0];if(x&&x.updated_at)ver[path]=x.updated_at;
        },function(e){pending[path]--;throw e});
      },
      delete:function(){return sb.from('docs').delete().eq('path',path).then(function(r){if(r.error)throw r.error})},
      get:function(){return fetchDoc(path).then(function(row){return snap(path,row)})},
      onSnapshot:function(cb,er){
        (docL[path]=docL[path]||[]).push(cb);
        fetchDoc(path).then(function(row){cb(snap(path,row))},er||function(){});
        return function(){var a=docL[path]||[],i=a.indexOf(cb);if(i>=0)a.splice(i,1)};
      }
    };
  }

  /* em segundo plano a conexão de tempo real fecha; ao voltar, reabre e confere o que mudou */
  function onVis(){
    if(document.visibilityState==='hidden'){dropChannel();return}
    refreshDocs();if(channel)Object.keys(sesL).forEach(checkSessions);else ensureChannel();
  }
  document.addEventListener('visibilitychange',onVis);

  return {
    uid:uid,
    doc:doc,
    refresh:refreshAll,
    /* histórico dos treinos e dietas montados: o atual e os 5 anteriores (por perfil).
       de = id da versão anterior que a pessoa trouxe de volta (sai da lista e volta ao topo) */
    registrarTreino:function(perfil,origem,plano,de){var a={p_perfil:perfil,p_origem:origem,p_plano:plano};if(de)a.p_de=de;return sb.rpc('registrar_treino',a).then(function(r){if(r.error)throw r.error;return r.data})},
    registrarDieta:function(perfil,origem,dieta,de){var a={p_perfil:perfil,p_origem:origem,p_dieta:dieta};if(de)a.p_de=de;return sb.rpc('registrar_dieta',a).then(function(r){if(r.error)throw r.error;return r.data})},
    /* só lê quando a pessoa abre a lista; 6 linhas no máximo */
    listarTreinos:function(perfil){return sb.from('workout_plans').select('id,origem,plano,criado_em').eq('perfil',perfil).order('criado_em',{ascending:false}).limit(6).then(function(r){if(r.error)throw r.error;return r.data||[]})},
    listarDietas:function(perfil){return sb.from('diet_plans').select('id,origem,dieta,criado_em').eq('perfil',perfil).order('criado_em',{ascending:false}).limit(6).then(function(r){if(r.error)throw r.error;return r.data||[]})},
    /* troca as sessões de um perfil na nuvem pelas deste aparelho */
    substituirSessoes:function(perfil,recs){
      return sb.from('sessions').delete().eq('perfil',perfil).then(function(r){
        if(r.error)throw r.error;
        var seen={},rows=(recs||[]).filter(function(x){return x&&typeof x==='object'}).slice(0,200).map(function(x){return {user_id:uid,perfil:perfil,d:+x.d||Date.now(),data:x}}).filter(function(x){if(seen[x.d])return false;seen[x.d]=1;return true});
        if(!rows.length)return;
        return sb.from('sessions').insert(rows).then(function(r2){if(r2.error)throw r2.error});
      });
    },
    apagarPerfil:function(perfil){return sb.rpc('apagar_perfil',{p_perfil:perfil}).then(function(r){if(r.error)throw r.error})},
    /* existe algo desta conta na nuvem? */
    temDados:function(){return sb.from('docs').select('path',{count:'exact',head:true}).then(function(r){if(r.error)throw r.error;return (r.count||0)>0})},
    close:function(){
      document.removeEventListener('visibilitychange',onVis);
      docL={};sesL={};dropChannel();
    }
  };
}

window.MTCloud={create:create};
})();
