// Confere todos os bonecos do app (js/figs.js), quadro a quadro, para os erros de braço e perna não voltarem.
// Uso: node scripts/conferir-bonecos.js [id ...]      (sai com erro se algum boneco falhar)
//   1. todo exercício do catálogo tem boneco, e só os da lista IGUAIS dividem o mesmo;
//   2. cotovelo e joelho dobram só para o lado certo e dentro do que o corpo consegue;
//   3. cada osso tem sempre o mesmo tamanho, e a mão ou o pé alcança o ponto onde deveria estar;
//   4. nada dá salto de um quadro para o outro, nem na volta do ciclo;
//   5. ninguém atravessa o chão, e todo boneco se mexe;
//   6. dois exercícios nunca têm o mesmo desenho.
// Não substitui olhar: posição estranha mas possível passa aqui. Veja sempre as imagens também.
const fs = require('fs');
const path = require('path');
const raiz = path.join(__dirname, '..');
const ler = (f) => fs.readFileSync(path.join(raiz, f), 'utf8');

// Nomes diferentes para o mesmo movimento (o app mostra o mesmo boneco de propósito).
const IGUAIS = [['testa', 'testa-ez'], ['pulldown-reto', 'pullover-polia'], ['bicicleta', 'abd-bicicleta-ar'], ['abd-infra', 'abd-reverso']];
// Só o punho, a bola ou o peso se mexe: o corpo fica parado mesmo.
const PARADOS = /^(punho-|rolo-punho|aperto-)/;

const win = {};
new Function('window', ler('js/ex-extra.js'))(win);
const src = ler('js/app.js');
const { EX } = new Function('window', src.slice(src.indexOf('/* ---------- Catálogo'), src.indexOf('var EXBY')) + ';return {EX:EX};')(win);
global.document = { body: null, addEventListener() {} };
const w = { matchMedia: () => ({ matches: false }) };
new Function('window', 'document', 'matchMedia', ler('js/fig.js'))(w, document, w.matchMedia);
new Function('window', ler('js/figs.js'))(w);
w.MTFig.init({});
const { get, pose, solve, scene, geo, B } = w.MTFig._;

const N = 96, RAD = Math.PI / 180, erros = [];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], dist = (a, b) => Math.sqrt(dot(sub(a, b), sub(a, b)));
const pede = process.argv.slice(2), FIGS = w.MT_FIGS;
const ids = pede.length ? pede : EX.map((e) => e.id);

/* giro do osso de cima em volta dele mesmo, que diz para que lado a junta dobra */
function giro(R, A, sg, dir) {
  const u = [dot(A.u, R.F), dot(A.u, R.U), sg * dot(A.u, R.S)], f = [dot(A.f, R.F), dot(A.f, R.U), sg * dot(A.f, R.S)].map((v) => v * dir);
  const b = Math.asin(Math.max(-1, Math.min(1, u[2]))), a = Math.atan2(u[0], -u[1]), ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
  const e1 = [ca, sa, 0], e2 = [-sb * sa, sb * ca, cb], d3 = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
  return { a: a / RAD, b: b / RAD, r: Math.atan2(d3(f, e2), d3(f, e1)) / RAD, cb };
}
for (const id of ids) {
  const p = [], d = FIGS[id];
  const avisa = (t, ph) => { const k = t.replace(/[-\d.]+/g, '#'), v = +(t.match(/-?[\d.]+$/) || [0])[0], a = p.find((x) => x.k === k);
    const pior = /dentro do chão/.test(t) ? -v : Math.abs(v); // fica só o pior quadro de cada tipo
    if (a && pior <= a.v) return;
    const o = a || { k }; o.v = pior; o.t = t + (ph == null ? '' : ' (fase ' + ph.toFixed(2) + ')'); if (!a) p.push(o); };
  if (!d) { erros.push(id + ': sem boneco'); continue; }
  const g = get(id), modo = (k, l) => l.split('').map((m) => (k[m + 'n'] ? m + 'n' : '') + (k[m + 'f'] ? m + 'f' : '') + (k[m] ? m : '')).join(',');
  if (!d.fn) g.K.forEach((k) => { if (modo(k, 'avtcgf') !== modo(g.K[0], 'avtcgf')) avisa('quadros com modos diferentes: ' + modo(k, 'avtcgf') + ' x ' + modo(g.K[0], 'avtcgf')); });
  let ant = null, mexe = 0, pri = null;
  const passos = {};
  for (let i = 0; i <= N; i++) {
    const ph = i / N, J = solve(pose(g, ph));
    if (!pri) pri = J;
    /* a barra e o halter andam com a mão, então faltar pouco não aparece; no chão e no pé aparece */
    if (J.er > 8) avisa('mão não alcança o ponto por ' + J.er.toFixed(1), ph);
    if (J.ec > 2.5) avisa('mão não chega ao chão por ' + J.ec.toFixed(1), ph);
    if (J.ep > 1.5) avisa('pé não alcança o ponto por ' + J.ep.toFixed(1), ph);
    for (const [k, sg] of [['n', 1], ['f', -1]]) {
      const lado = k === 'n' ? ' de perto' : ' de longe';
      [['s', 'e', B.ua], ['e', 'h', B.fa], ['j', 'k', B.th], ['k', 'f', B.sh]].forEach(([a, b, l]) => { if (!(Math.abs(dist(J[a + k], J[b + k]) - l) < 0.05)) avisa('osso ' + a + b + lado + ' mudou de tamanho', ph); });
      const A = J['a' + k], L = J['l' + k], ke = A.k / RAD, kj = L.k / RAD;
      if (ke > 152) avisa('cotovelo' + lado + ' dobra demais: ' + ke.toFixed(0), ph);
      if (kj > 150) avisa('joelho' + lado + ' dobra demais: ' + kj.toFixed(0), ph);
      const q = giro(J.cf, A, sg, 1), r = giro(J.pf, L, sg, -1);
      if (ke > 18 && q.cb > 0.5 && q.a > -90 && (q.r < -120 || q.r > 122)) avisa('cotovelo' + lado + ' dobra ao contrário: giro ' + q.r.toFixed(0), ph);
      if (kj > 20 && r.cb > 0.35 && Math.abs(r.r) > 66) avisa('joelho' + lado + ' dobra ao contrário: giro ' + r.r.toFixed(0), ph);
      if (r.a > 155 || r.a < -42) avisa('quadril' + lado + ' fora do limite: ' + r.a.toFixed(0), ph);
      if (!d.sem && J['h' + k][1] - J['s' + k][1] < 25 && q.cb > 0.35 && q.a < -90 && q.a > -150) avisa('ombro' + lado + ' fora do limite: ' + q.a.toFixed(0), ph);
      [['h', 1], ['f', 0.9], ['t', -1.2], ['e', 2], ['k', 2]].forEach(([j, y]) => { if (J[j + k][1] - (d.rampa || 0) * J[j + k][0] < y && !d.sem) avisa(({ h: 'mão', f: 'calcanhar', t: 'ponta do pé', e: 'cotovelo', k: 'joelho' })[j] + lado + ' dentro do chão: ' + J[j + k][1].toFixed(1), ph); });
    }
    if (J.h[1] < 6.8 && !d.sem) avisa('cabeça dentro do chão: ' + J.h[1].toFixed(1), ph);
    if (J.p[1] < 7 && !d.sem) avisa('quadril dentro do chão: ' + J.p[1].toFixed(1), ph);
    const js = ['h', 's', 'w', 'p', 'en', 'hn', 'ef', 'hf', 'kn', 'fn', 'kf', 'ff', 'tn', 'tf'];
    if (js.some((j) => J[j].some((v) => !isFinite(v)))) { avisa('número inválido', ph); break; }
    /* pulo: rápido demais, ou um passo bem maior do que os vizinhos */
    if (ant) js.forEach((j) => { const v = dist(J[j], ant[j]), m = passos[j] || (passos[j] = []); m.push(v); if (v / (g.T / 1000 / N) > 950) avisa(j + ' dá um salto: ' + v.toFixed(1), ph); });
    js.forEach((j) => { mexe = Math.max(mexe, dist(J[j], pri[j])); });
    ant = J;
  }
  Object.keys(passos).forEach((j) => { const m = passos[j]; m.forEach((v, i) => { const x = Math.max(m[(i + N - 1) % N], m[(i + 1) % N]); if (v > 2.2 * x + 1.2) avisa(j + ' pula de um quadro para o outro: ' + v.toFixed(1), i / N); }); });
  if (mexe < 2 && !PARADOS.test(id)) avisa('quase não se mexe: ' + mexe.toFixed(1));
  try { geo(id); if (!g.box.every(isFinite)) avisa('medida inválida'); } catch (e) { avisa('erro ao desenhar: ' + e.message); }
  /* barra do Smith tem que subir e descer reto */
  const temSmith = (d.p || []).some((o) => o === 'smith' || o[0] === 'smith' || (typeof o === 'function' && /'smith'/.test(o)));
  if (temSmith) { let a = 1e9, b = -1e9; const o = (d.p || []).find((x) => x === 'smith' || x[0] === 'smith'), em = o && o[1] && o[1].em; for (let i = 0; i < 24; i++) { const J = solve(pose(g, i / 24)), c = em === 'nuca' ? J.s[0] - 8 * J.cf.F[0] - J.cf.U[0] : !em && o ? J.hm[0] : null; if (c == null) continue; a = Math.min(a, c); b = Math.max(b, c); } if (b - a > 3) avisa('barra do Smith anda ' + (b - a).toFixed(1) + ' para o lado'); }
  p.forEach((x) => erros.push(id + ': ' + x.t));
}

/* ---------- repetidos ---------- */
if (!pede.length) {
  const porDef = new Map();
  EX.forEach((e) => { const d = FIGS[e.id]; if (d) porDef.set(d, (porDef.get(d) || []).concat(e.id)); });
  const chave = (l) => l.slice().sort().join('+'), ok = new Set(IGUAIS.map(chave));
  const grupos = [...porDef.values()].filter((l) => l.length > 1);
  grupos.forEach((l) => { if (!ok.has(chave(l))) erros.push('dividem o mesmo boneco: ' + l.join(', ')); });
  /* desenho igual: compara as peças de cada quadro, já na câmera */
  const vistos = {};
  porDef.forEach((l) => {
    const id = l[0], g = get(id), s = [];
    for (let i = 0; i < 8; i++) { const pts = []; const E = scene(g, i / 8, '', { }, 0, 0, 0, (q, r) => pts.push(q[0].toFixed(1), q[1].toFixed(1), r)); s.push(pts.join(' '), E.L.length); }
    const k = s.join('|') + (g.d.pg || '');
    if (vistos[k]) erros.push('desenho idêntico: ' + vistos[k] + ' e ' + id); else vistos[k] = id;
  });
  console.log(EX.length + ' exercícios, ' + porDef.size + ' bonecos diferentes, ' + grupos.length + ' pares de nomes para o mesmo movimento');
}
if (erros.length) { console.error(erros.join('\n') + '\n' + erros.length + ' problemas'); process.exit(1); }
console.log('Tudo certo: ' + ids.length + ' bonecos conferidos em ' + (N + 1) + ' quadros cada.');
