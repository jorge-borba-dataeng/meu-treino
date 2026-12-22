// Gera js/ex-extra.js (exercícios extras do catálogo) a partir de data/exercicios-extra/*.txt.
// Lista inspirada no free-exercise-db (github.com/yuhonas/free-exercise-db, domínio público / Unlicense);
// nomes e dicas foram escritos em português para o Meu Treino.
// Formato de cada linha: id|nome|parecido_com|equip(b/h/g)|grupo|tipo(c/i)|dica
//   parecido_com: id de um exercício do catálogo principal (empresta família, grupo, tipo e medida; o bonequinho próprio vai em js/figs.js).
// Uso: node scripts/gerar-ex-extra.js
const fs = require('fs');
const path = require('path');
const raiz = path.join(__dirname, '..');
const src = fs.readFileSync(path.join(raiz, 'js/app.js'), 'utf8');
const ini = src.indexOf('/* ---------- Catálogo');
const fim = src.indexOf('var EXBY');
const { GL, EX } = new Function('window', src.slice(ini, fim) + ';return {GL:GL,EX:EX};')({}); // só o catálogo principal
const pi = src.indexOf('var POSES={');
const poses = new Set();
(src.slice(pi, src.indexOf('\n};', pi)).match(/[a-z0-9]+(?=:')/g) || []).forEach((k) => poses.add(k));

const core = {};
EX.forEach((e) => { core[e.id] = e; });

// Ajustes de medida que não dá para herdar do exercício parecido.
const SEM_ISO = new Set(['pallof', 'pallof-giro', 'inclinacao-lateral-halt', 'inclinacao-lateral-barra', 'inclinacao-lateral-polia', 'moinho-kb', 'abd-bola-joelhos']);
const COM_ISO = new Set(['batida-pernas', 'aperto-isometrico', 'aperto-anilha']);

// Para o treino automático: ac = pede acessório que nem todo mundo tem em casa (só entra no treino de academia);
// adv = movimento avançado ou de salto (só entra para nível avançado). Nas listas, buscas e Variações aparecem sempre.
const ACESS = /fita|suspens|bola|kettlebell|\(kb\)|elástico|landmine|anilha|caixa|corda naval|trenó/i;
const AVANC = /parada de mão|guilhotina|explosiva|déficit|zercher|pistol|sissy|jefferson|salto|nórdica/i;
// na = fica de fora do treino automático (antebraço, aperto, rotação de ombro): bom para escolher, ruim como sorteio.
const SO_LISTA = /^(punho-|rolo-punho|aperto-|rotacao-)/;
const erros = [];
const ids = new Set();
const out = [];
const dir = path.join(raiz, 'data/exercicios-extra');
fs.readdirSync(dir).filter((f) => f.endsWith('.txt')).sort().forEach((arq) => {
  fs.readFileSync(path.join(dir, arq), 'utf8').split('\n').forEach((linha, i) => {
    linha = linha.trim();
    if (!linha || linha[0] === '#') return;
    const onde = arq + ':' + (i + 1);
    const p = linha.split('|');
    if (p.length !== 7) { erros.push(onde + ' tem ' + p.length + ' campos'); return; }
    const [id, nome, like, rO, gO, tO, dica] = p.map((s) => s.trim());
    if (!/^[a-z0-9-]+$/.test(id)) erros.push(onde + ' id inválido: ' + id);
    if (core[id]) erros.push(onde + ' id já existe no catálogo principal: ' + id);
    if (ids.has(id)) erros.push(onde + ' id repetido: ' + id);
    ids.add(id);
    const b = core[like];
    if (!b) { erros.push(onde + ' parecido_com desconhecido: ' + like); return; }
    if (!nome || !dica) erros.push(onde + ' sem nome ou dica');
    if (/[<>]/.test(nome + dica)) erros.push(onde + ' tem < ou >');
    const r = rO || b.r;
    const g = gO || b.g;
    const t = tO || b.t;
    if (!'bhg'.includes(r) || r.length !== 1) erros.push(onde + ' equipamento inválido: ' + r);
    if (!GL[g]) erros.push(onde + ' grupo inválido: ' + g);
    if (t !== 'c' && t !== 'i') erros.push(onde + ' tipo inválido: ' + t);
    if (!poses.has(b.a)) erros.push(onde + ' bonequinho inexistente: ' + b.a);
    let f;
    if (r === b.r) f = b.f;
    else if (r === 'b') f = 0;
    else if (r === 'h' && b.r === 'g') f = b.f * 0.35;
    else if (r === 'g' && b.r === 'h') f = b.f * 2.5;
    else f = b.f || 0.1;
    f = Math.round(f * 100) / 100;
    const o = {};
    if (b.cardio) o.cardio = 1;
    if (b.iso) o.iso = 1;
    if (SEM_ISO.has(id)) delete o.iso;
    if (COM_ISO.has(id)) o.iso = 1;
    if (r === b.r) {
      if (b.bar) o.bar = 1;
      if (b.h) o.h = 1;
    } else {
      if (r === 'g' && /\bbarra\b/i.test(nome)) o.bar = 1;
      if (r === 'h') o.h = 1;
    }
    if (r !== 'g' && (ACESS.test(nome + ' ' + dica) || /-kb\b|-kb-|elastico|bola|suspens/.test(id))) o.ac = 1;
    if (SO_LISTA.test(id)) o.na = 1;
    if (AVANC.test(nome) || /^salto|pistol|sissy|zercher|deficit|guilhotina/.test(id)) o.adv = 1;
    const row = [id, nome, g, t, r, f, b.a, dica];
    if (Object.keys(o).length) row.push(o);
    out.push(row);
  });
});
[...SEM_ISO, ...COM_ISO].forEach((id) => { if (!ids.has(id)) erros.push('ajuste para id inexistente: ' + id); });
if (erros.length) { console.error(erros.join('\n')); process.exit(1); }

const corpo = '/* Exercícios extras do Meu Treino. Gerado por scripts/gerar-ex-extra.js; não edite à mão.\n' +
  '   Lista inspirada no free-exercise-db (domínio público). Nomes e dicas em português do Meu Treino.\n' +
  '   Campos: id, nome, grupo, tipo, equipamento, fator de carga, bonequinho, dica, opções. */\n' +
  'window.MT_EX_EXTRA=[\n' + out.map((r) => JSON.stringify(r)).join(',\n') + '\n];\n';
fs.writeFileSync(path.join(raiz, 'js/ex-extra.js'), corpo);
const porGrupo = {};
out.forEach((r) => { porGrupo[r[2]] = (porGrupo[r[2]] || 0) + 1; });
console.log(out.length + ' exercícios extras, ' + corpo.length + ' bytes');
console.log(JSON.stringify(porGrupo));
