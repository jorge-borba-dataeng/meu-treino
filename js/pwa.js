/* Instalação do app e aviso de versão nova. Não mexe nos dados do treino. */
(function () {
  'use strict';
  var bar = null;
  function toast(text, sub, icon, label, onClick) {
    if (bar) bar.remove();
    bar = document.createElement('div');
    bar.className = 'pwa-toast';
    bar.setAttribute('role', 'status');
    var ic = document.createElement('span'); ic.className = 'pic'; ic.setAttribute('aria-hidden', 'true');
    if (window.MTI && MTI[icon]) ic.innerHTML = '<svg class="ic" width="23" height="23" viewBox="0 0 256 256"><path d="' + MTI[icon] + '"/></svg>';
    var p = document.createElement('div'); p.className = 'tx';
    var t1 = document.createElement('b'); t1.textContent = text;
    var t2 = document.createElement('span'); t2.textContent = sub;
    p.appendChild(t1); p.appendChild(t2);
    var b = document.createElement('button'); b.className = 'btn s pri'; b.textContent = label;
    var x = document.createElement('button'); x.className = 'btn s'; x.textContent = 'Agora não';
    b.addEventListener('click', function () { onClick(); bar.remove(); bar = null; });
    x.addEventListener('click', function () { bar.remove(); bar = null; });
    bar.appendChild(ic); bar.appendChild(p); bar.appendChild(b); bar.appendChild(x);
    document.body.appendChild(bar);
  }

  // Botão de instalar (Android/Chrome). No iPhone a instalação é pelo menu Compartilhar.
  var deferred = null;
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault(); deferred = e;
    try { if (localStorage.getItem('meutreino.install-dismissed')) return; } catch (err) {}
    toast('Instale o Meu Treino na tela inicial', 'Abre mais rápido e funciona sem internet.', 'device-mobile.f', 'Instalar', function () {
      if (!deferred) return;
      deferred.prompt();
      deferred.userChoice.then(function (c) {
        if (c.outcome !== 'accepted') { try { localStorage.setItem('meutreino.install-dismissed', '1'); } catch (err) {} }
        deferred = null;
      });
    });
  });

  if (!('serviceWorker' in navigator)) return;
  var reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', function () {
    if (reloading) return; reloading = true; location.reload();
  });
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('sw.js').then(function (reg) {
      function offer(w) {
        toast('Tem uma versão nova do app', 'Leva um segundo.', 'arrows-clockwise.f', 'Atualizar', function () { w.postMessage('SKIP_WAITING'); });
      }
      if (reg.waiting && navigator.serviceWorker.controller) offer(reg.waiting);
      reg.addEventListener('updatefound', function () {
        var w = reg.installing; if (!w) return;
        w.addEventListener('statechange', function () {
          if (w.state === 'installed' && navigator.serviceWorker.controller) offer(w);
        });
      });
      // Confere se há versão nova quando o app volta para a frente.
      document.addEventListener('visibilitychange', function () { if (!document.hidden) reg.update().catch(function () {}); });
    }).catch(function () {});
  });
})();
