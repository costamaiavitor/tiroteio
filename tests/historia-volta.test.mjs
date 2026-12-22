// Volta a cada ponto salvo da parte, com as variáveis daquele momento, e joga (robô no Node) até sair da etapa.
// HIST_PARTE e HIST_ESCOLHA (A, B ou C) escolhem o que rodar; sem elas, a Parte UM no caminho A.
import test from 'node:test';
import assert from 'node:assert/strict';
import { jogo } from './_ilhas.mjs';
const T = await jogo(), M = T.HS.m; console.warn = () => { }; const ruim = [], log = (...a) => ruim.push(a.join(' '));
const ce0 = document.createElement; document.createElement = t => { const e = ce0(t), q0 = e.querySelector; e.querySelector = s => { const m = /data-id="([^"]+)"/.exec(s); return m ? { dataset: { id: m[1] }, setAttribute() { }, focus() { }, classList: { add() { } } } : q0(s); }; return e; };
const n = +(process.env.HIST_PARTE || 1), esc = process.env.HIST_ESCOLHA || 'A';
const respira = () => new Promise(r => setImmediate(r));
const robo = () => (M.robo = { passos: [], erro: null, sem: [], kd: 1, etapas: [], anda() { } });
const zera = () => Object.assign(M.hist, { vencidas: n - 1, dificuldade: 1, resolvidos: [], pistas: [], casos: {}, checkpoint: null, cpAto: null, mortesCp: 0, escolha: esc });
const snaps = [], viu = new Set(), g0 = M.guarda.bind(M);
let cap = true;
M.guarda = () => { const r = g0(); if (r && cap && M.hist.checkpoint) { const c = M.hist.checkpoint, k = c.etapa + JSON.stringify(c.vars); if (!viu.has(k)) { viu.add(k); snaps.push(structuredClone(M.hist)); } } return r; };
async function roda(ate, max = 1500) { let ult = '', par = 0; for (let i = 0; i < max; i++) { for (let k = 0; k < 15; k++) { T.sim(1 / 30, 1 / 30); if (M.quer && M.principal && M.pronto && M.guarda()) M.quer = 0; } if (M.robo.erro) return 'ERRO ' + M.robo.erro.slice(0, 600); if (M.fimParte) return 'fim'; if (ate && ate()) return 'ok'; const q = M.etapa?.id + M.robo.passos.length + JSON.stringify(M.vars); par = q === ult ? par + 1 : 0; ult = q; if (par > 120) return 'PARADO ' + M.etapa?.id + ' ' + JSON.stringify(M.robo.passos.slice(-3)) + ' obj=' + M.objetivoTxt; await respira(); } return 'TETO ' + M.etapa?.id; }
test(`Parte ${n}, caminho ${esc}: todo ponto salvo volta e termina a etapa`, async () => {
zera(); robo(); await M.comeca(n, {}); const r0 = await roda(null, 6000); assert.equal(r0, 'fim'); assert.ok(snaps.length > 0);
cap = false; const P = (await M.carregaParte(n)).p, ids = P.etapas.map(e => e.id);
for (const s of snaps) { const c = s.checkpoint; zera(); Object.assign(M.hist, structuredClone(s)); robo(); M.etapa = null; M.fimParte = false; await M.comeca(n, { cp: true }); for (let i = 0; i < 300 && !(M.etapa?.id === c.etapa && M.principal); i++) { await respira(); if (i > 20) T.sim(1 / 30, 1 / 30); } if (M.etapa?.id !== c.etapa) { log('nao entrou', c.etapa, M.etapa?.id); continue; }
  const r = await roda(() => M.etapa?.id !== c.etapa); if (r !== 'ok' && r !== 'fim') { log('FALHA', c.etapa, JSON.stringify(c.vars), r); } }
assert.deepEqual(ruim, []);
});
