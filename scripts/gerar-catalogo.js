// Gera supabase/functions/_shared/exercicios.json a partir do catálogo do app (EX em js/app.js).
// Uso: node scripts/gerar-catalogo.js   (depois publique a função mcp de novo)
const fs = require('fs');
const path = require('path');
const raiz = path.join(__dirname, '..');
const src = fs.readFileSync(path.join(raiz, 'js/app.js'), 'utf8');
const ini = src.indexOf('/* ---------- Catálogo');
const fim = src.indexOf('var EXBY');
const { GL, EX } = new Function(src.slice(ini, fim) + ';return {GL:GL,EX:EX};')();
const equip = { b: 'sem equipamento', h: 'halteres', g: 'máquina ou barra' };
const saida = {
  gerado_de: 'js/app.js (EX)',
  grupos: GL,
  exercicios: EX.map((e) => ({
    id: e.id,
    nome: e.n,
    grupo: e.g,
    tipo: e.t === 'c' ? 'composto' : 'isolado',
    equipamento: equip[e.r],
    medida: e.cardio ? 'minutos' : e.iso ? 'segundos' : 'repetições',
    dica: e.dica,
  })),
};
fs.writeFileSync(path.join(raiz, 'supabase/functions/_shared/exercicios.json'), JSON.stringify(saida, null, 1) + '\n');
console.log(saida.exercicios.length + ' exercícios, ' + Object.keys(GL).length + ' grupos');
