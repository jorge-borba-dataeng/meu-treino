/* Página de permissão do assistente de IA (fase 3). Usa a mesma sessão do app (storageKey meutreino.auth). */
(function () {
  'use strict';
  if (window.MT_FRAMED) return;
  // ícones da página (só desenho)
  var icone = function (n, t) { return window.MTI && MTI[n] ? '<svg class="ic" width="' + t + '" height="' + t + '" viewBox="0 0 256 256"><path d="' + MTI[n] + '"/></svg>' : ''; };
  document.getElementById('ic1').innerHTML = icone('arrows-left-right', 26);
  document.getElementById('ic2').innerHTML = icone('chat-circle-dots.r', 44);
  document.querySelectorAll('.ck').forEach(function (e) { e.innerHTML = icone('check', 16); });
  var msg = document.getElementById('msg');
  var say = function (t) { msg.textContent = t; };
  var id = new URLSearchParams(location.search).get('authorization_id') || '';
  if (!/^[A-Za-z0-9_-]{1,128}$/.test(id)) { say('Link de autorização inválido. Tente conectar de novo pelo seu assistente de IA.'); return; }
  var cf = window.MT_CONFIG || {};
  if (!window.supabase || !cf.SUPABASE_URL) { say('Não consegui carregar a página. Confira a internet e tente de novo.'); return; }
  var sb = window.supabase.createClient(cf.SUPABASE_URL, cf.SUPABASE_ANON_KEY, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, storageKey: 'meutreino.auth' }
  });
  // Sem login: o app pede o e-mail e o código, e volta para cá sozinho.
  var irEntrar = function () { location.replace('../?conectar=' + encodeURIComponent(id)); };
  var host = function (u) { try { return new URL(u).host; } catch (e) { return ''; } };
  var ir = function (u) { if (/^https?:\/\//i.test(u || '')) location.replace(u); else say('Resposta inesperada. Tente conectar de novo pelo seu assistente de IA.'); };

  sb.auth.getSession().then(function (r) {
    var s = r.data && r.data.session;
    if (!s) { irEntrar(); return; }
    return sb.auth.oauth.getAuthorizationDetails(id).then(function (res) {
      if (res.error || !res.data) { say('Não consegui abrir este pedido. Ele pode ter vencido: tente conectar de novo pelo seu assistente de IA.'); return; }
      var d = res.data;
      if (!d.authorization_id) { ir(d.redirect_url); return; } // já autorizado antes
      document.getElementById('cliente').textContent = (d.client && (d.client.name || d.client.client_name)) || 'seu assistente';
      var h = host(d.redirect_uri);
      if (h) document.getElementById('destino').textContent = 'Depois de permitir, você volta para ' + h + '.';
      say('Você está entrando como ' + (s.user && s.user.email || '') + '.');
      document.getElementById('acoes').hidden = false;
      var busy = false;
      var responder = function (aprova) {
        if (busy) return; busy = true;
        say(aprova ? 'Liberando o acesso…' : 'Recusando…');
        (aprova ? sb.auth.oauth.approveAuthorization(id) : sb.auth.oauth.denyAuthorization(id)).then(function (x) {
          busy = false;
          if (x.error || !x.data) { say('Algo deu errado. Tente de novo.'); return; }
          ir(x.data.redirect_url);
        }).catch(function () { busy = false; say('Sem conexão agora. Tente de novo.'); });
      };
      document.getElementById('ok').onclick = function () { responder(true); };
      document.getElementById('nao').onclick = function () { responder(false); };
      document.getElementById('outro').onclick = function () {
        sb.auth.signOut().catch(function () {}).then(irEntrar);
      };
    });
  }).catch(function () { say('Sem conexão agora. Confira a internet e tente de novo.'); });
})();
