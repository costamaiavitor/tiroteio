// A história inteira, da Parte UM à DOZE, sem parar, pelo robô no Node. Entre as partes o perfil é salvo, aberto de novo e tem de voltar igual.
// HIST_ESCOLHA=A|B|C, HIST_MAO=1|0 (aperto de mão ou recusa) e HIST_CARTOES=0|4|8 escolhem a combinação; sem elas, A, aperto de mão e 8.
import test from 'node:test';
import assert from 'node:assert/strict';
import { jogo } from './_ilhas.mjs';
import { histLimpa } from '../js/historia/estado.js';
const T = await jogo(), M = T.HS.m; console.warn = () => { };
const ce0 = document.createElement; document.createElement = t => { const e = ce0(t), q0 = e.querySelector; e.querySelector = s => { const m = /data-id="([^"]+)"/.exec(s); return m ? { dataset: { id: m[1] }, setAttribute() { }, focus() { }, classList: { add() { } } } : q0(s); }; return e; };
const esc = process.env.HIST_ESCOLHA || 'A', mao = process.env.HIST_MAO !== '0', nc = +(process.env.HIST_CARTOES ?? 8), TODOS = [...'ABCDEFGH'].slice(0, nc).join(''), respira = () => new Promise(r => setImmediate(r));
test(`da UM à DOZE sem parar: caminho ${esc}, ${mao ? 'aperto de mão' : 'recusa'}, ${nc} cartões`, async () => {
  Object.assign(M.hist, { vencidas: 0, dificuldade: 1, escolha: esc, resolvidos: [], pistas: [], casos: {}, checkpoint: null, cpAto: null, mortesCp: 0 });
  for (let n = 1; n <= 12; n++) {
    M.hist.cartoes = TODOS; if (n > 2) assert.equal(M.hist.escolha, esc, `Parte ${n}: a escolha da DOIS se perdeu`); if (n === 10) M.hist.maoAbenhata = mao; if (n > 10) assert.equal(M.hist.maoAbenhata, mao);
    M.robo = { passos: [], erro: null, sem: [], kd: 1, etapas: [], anda() { } }; M.fimParte = false; M.etapa = null; await M.comeca(n, {}); let ult = '', par = 0;
    for (let i = 0; !M.fimParte; i++) { assert.ok(i < 6000, `Parte ${n} não acaba: ${M.etapa?.id}`); for (let k = 0; k < 15; k++) { T.sim(1 / 30, 1 / 30); if (M.quer && M.principal && M.pronto && M.guarda()) M.quer = 0; } assert.equal(M.robo.erro, null, `Parte ${n}, ${M.etapa?.id}`); const q = M.etapa?.id + M.robo.passos.length + JSON.stringify(M.vars); par = q === ult ? par + 1 : 0; ult = q; assert.ok(par <= 120, `Parte ${n} parou em ${M.etapa?.id}`); await respira(); }
    assert.equal(M.hist.vencidas, n); assert.equal(M.erros | 0, 0); const a = JSON.parse(JSON.stringify(M.hist)), b = JSON.parse(JSON.stringify(histLimpa(a))); delete a.visto; delete b.visto; for (const k of Object.keys(a)) if (k in b) assert.deepEqual(b[k], a[k], `Parte ${n}: ${k} mudou ao abrir o save`); Object.assign(M.hist, histLimpa(structuredClone(M.hist)));
  }
});
