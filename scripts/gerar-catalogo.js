// Gera supabase/functions/_shared/exercicios.json a partir do catálogo do app (EX em js/app.js + extras de js/ex-extra.js).
// Uso: node scripts/gerar-catalogo.js   (depois publique a função mcp de novo)
const fs = require('fs');
const path = require('path');
const raiz = path.join(__dirname, '..');
const src = fs.readFileSync(path.join(raiz, 'js/app.js'), 'utf8');
const ini = src.indexOf('/* ---------- Catálogo');
const fim = src.indexOf('var EXBY');
const win = {};
new Function('window', fs.readFileSync(path.join(raiz, 'js/ex-extra.js'), 'utf8'))(win);
const { GL, EX } = new Function('window', src.slice(ini, fim) + ';return {GL:GL,EX:EX};')(win);
// Formato compacto (o conector expande): [id, nome, grupo, tipo c/i, equipamento b/h/g, medida r/s/m]
// Sem as dicas, para o conector ficar leve (o app mostra a dica de cada um); o primeiro extra é marcado em extras_desde.
const principais = EX.filter((e) => !e.x), extras = EX.filter((e) => e.x);
const linha = (e) => [e.id, e.n, e.g, e.t, e.r, e.cardio ? 'm' : e.iso ? 's' : 'r'];
const saida = {
  gerado_de: 'js/app.js (EX) e js/ex-extra.js',
  grupos: GL,
  extras_desde: principais.length,
  ex: principais.concat(extras).map(linha),
};
fs.writeFileSync(path.join(raiz, 'supabase/functions/_shared/exercicios.json'), JSON.stringify(saida) + '\n');
console.log(saida.ex.length + ' exercícios, ' + Object.keys(GL).length + ' grupos');
