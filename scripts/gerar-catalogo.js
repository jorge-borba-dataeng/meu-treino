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
const equip = { b: 'sem equipamento', h: 'halteres', g: 'máquina ou barra' };
const saida = {
  gerado_de: 'js/app.js (EX) e js/ex-extra.js',
  grupos: GL,
  exercicios: EX.map((e) => ({
    id: e.id,
    nome: e.n,
    grupo: e.g,
    tipo: e.t === 'c' ? 'composto' : 'isolado',
    equipamento: equip[e.r],
    medida: e.cardio ? 'minutos' : e.iso ? 'segundos' : 'repetições',
    // extras vão sem dica para o conector ficar leve; o app mostra a dica de todos
    ...(e.x ? { extra: true } : { dica: e.dica }),
  })),
};
fs.writeFileSync(path.join(raiz, 'supabase/functions/_shared/exercicios.json'), JSON.stringify(saida) + '\n');
console.log(saida.exercicios.length + ' exercícios, ' + Object.keys(GL).length + ' grupos');
