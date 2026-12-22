// Desafios do Faísca: um por mapa, lugares alcançáveis, medalha paga uma vez e nada de mexer no progresso da história.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { HIST } from '../historia_config.js';
import { medalha, abertos } from '../js/historia/desafios.js';
import { abrirHist, entra, noJogo } from './_historia.mjs';
test('medalhas pelos limites, um desafio por mapa, e só abre depois da parte', () => {
  const L = HIST.desafios.lista, p = L.find(d => d.tipo === 'precisao'), t = L.find(d => d.tipo === 'tempo'); assert.equal(new Set(L.map(d => d.mapa)).size, L.length); assert.equal(L.length, 10);
  assert.deepEqual([0, 1, 2, 5, 6].map(v => medalha(p, v)), [3, 2, 2, 1, 0]); assert.deepEqual([.9, 1.2, 1.9, 2].map(v => medalha(t, v)), [3, 2, 1, 0]); assert.equal(abertos({ vencidas: 0 }).length, 0); assert.deepEqual(abertos({ vencidas: 0, recorde: 2 }).map(d => d.id), ['arena', 'vila']);
});
let j, page; before(async () => { j = await abrirHist(); page = j.page; await page.setViewportSize({ width: 320, height: 180 }); await page.evaluate(() => { const T = window.__T; T.CFG.gfx = 'baixo'; T.applyQuality?.(); T.renderer.render = () => { }; T.M.hist.vencidas = 3; }); }); after(async () => { await j?.fechar(); });
const quais = process.env.HIST_DF ? process.env.HIST_DF.split(',') : HIST.desafios.lista.map(d => d.id);
for (const id of quais) test(`desafio ${id}: lugares no chão e longe um do outro, começa e termina com medalha`, async () => {
  await page.evaluate(() => { const M = window.__T.M; M.hist.checkpoint = null; M.hist.medalhas = {}; M.hist.pago = {}; }); const xp0 = await noJogo(page, T => [T.PROF.data.txp || 0, T.M.hist.vencidas]); await entra(page, 'df:' + id, { treino: true }, true);
  const g = await noJogo(page, T => { const M = T.M, L = M.df.L; let min = 99; L.forEach((a, i) => L.slice(i + 1).forEach(b => { min = Math.min(min, Math.hypot(a.x - b.x, a.z - b.z)); })); return { n: L.length, min, m: M.df.metros, livres: L.every(a => M.api.footFree(a.x, a.z, .34)) }; }); g.q = HIST.desafios.quantos[HIST.desafios.lista.find(d => d.id === id).tipo];
  assert.equal(g.n, g.q, id + ' ' + JSON.stringify(g)); assert.ok(g.min > 2.5 && g.livres, id + ' ' + JSON.stringify(g));
  let r; for (let i = 0; i < 60; i++) { r = await noJogo(page, T => { T.sim(.5, 1 / 30); const M = T.M; return { fim: !!M.fimParte, erro: M.robo.erro, m: M.hist.medalhas, alvos: M.alvos.size, et: M.etapa?.id, h1: document.querySelector('#hsM h1')?.textContent }; }); if (r.fim || r.erro) break; }
  assert.equal(r.erro, null); assert.equal(r.fim, true); assert.ok(r.m[id] >= 1, JSON.stringify(r)); const d = HIST.desafios.lista.find(d => d.id === id); assert.equal(r.h1, d.nome);
  const q = await page.evaluate(async id => { const T = window.__T, M = T.M, D = await import('./js/historia/desafios.js'), { HIST } = await import('./historia_config.js'), d = D.desafio(id), C = M.api.curMap; const s = M.api.pickSpawn && !C.zombie ? null : null; void s; return { n: HIST.desafios.quantos[d.tipo], cp: M.hist.checkpoint, v: M.hist.vencidas, pago: Object.keys(M.hist.pago).length, xp: T.PROF.data.txp || 0 }; }, id);
  assert.equal(q.cp, null, 'não cria checkpoint'); assert.equal(q.v, xp0[1]); assert.ok(q.pago >= 1 && q.xp > xp0[0], 'pagou'); assert.deepEqual(j.erros, []);
  if (id !== quais[0]) return; const antes = q.xp; await page.evaluate(() => window.__T.M.solta('fim')); await entra(page, 'df:' + id, { treino: true }, true); for (let i = 0; i < 60; i++) if (await noJogo(page, T => { T.sim(.5, 1 / 30); return !!T.M.fimParte; })) break; assert.equal(await noJogo(page, T => T.PROF.data.txp || 0), antes, 'a mesma medalha não paga duas vezes');
});
