// O robô joga cada parte do começo ao fim (HIST_PARTE=n escolhe uma). Prova que toda etapa termina, que não há erro de módulo,
// e que todo ponto do chão a que a história manda ir tem caminho a pé de onde o jogador estava.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { abrirHist, noJogo, estado } from './_historia.mjs';
const D = new URL('../js/historia/partes/', import.meta.url), todas = fs.readdirSync(D).filter(f => /^p\d\d\.js$/.test(f)).map(f => +f.slice(1, 3)), quais = process.env.HIST_PARTE ? process.env.HIST_PARTE.split(',').map(Number) : todas;
let j, page; before(async () => { j = await abrirHist(); page = j.page; await page.setViewportSize({ width: 320, height: 180 }); await page.evaluate(() => { const T = window.__T; T.CFG.gfx = 'baixo'; T.applyQuality?.(); }); }); after(async () => { await j?.fechar(); });
for (const n of quais) for (const cen of (process.env.HIST_CENARIO ? [JSON.parse(process.env.HIST_CENARIO)] : [{}])) test(`Parte ${n}: o robô joga até o fim ${JSON.stringify(cen)}`, async () => {
  await page.evaluate(async ([n, cen, et]) => { const T = window.__T, M = T.M, { criaRegiao } = await import('./js/historia/atores.js'); Object.assign(M.hist, { vencidas: n - 1, ...cen }); let R = null, chave = ''; const sem = [];
    M.robo = { passos: [], erro: null, sem, kd: 1, etapas: [], anda(et, a, b) { const api = M.api, k = M.mapaId + api.COL.length, C = api.curMap, w = (C.w || 60) / 2, d = (C.d || 60) / 2; if (k !== chave) { chave = k; R = criaRegiao({ footFree: (x, z, r) => api.footFreeH(x, z, r, 1.05, -.45), segClear: () => false }, C.zombie ? [-125, 125, -125, 125] : [-w, w, -d, d]); } if (Math.abs(T.me.pos.y) > .6) return; if (!R.caminho({ x: a[0], z: a[1] }, { x: b[0], z: b[1] })) sem.push([et.id, a.map(v => +v.toFixed(1)), b.map(v => +v.toFixed(1))]); } };
    await M.comeca(n, { etapa: et || undefined }); }, [n, cen, process.env.HIST_ETAPA]);
  let ult = '', paradoN = 0; const visitas = []; for (let i = 0; i < 900; i++) { const e = await noJogo(page, T => { if (T.histApi().WARM) return { warm: 1 }; const M = T.M; T.sim(.5, 1 / 30); return { id: M.etapa?.id, n: M.robo.passos.length, fim: !!M.fimParte, erro: M.robo.erro, ult: M.robo.passos.slice(-3) }; }); if (e.warm) { await page.waitForTimeout(300); continue; } if (e.id !== visitas.at(-1)) visitas.push(e.id); assert.equal(e.erro, null, JSON.stringify(e)); if (e.fim) break; paradoN = e.id + e.n === ult ? paradoN + 1 : 0; ult = e.id + e.n; assert.ok(paradoN < 60, 'parou em ' + JSON.stringify([e, await estado(page)])); }
  const r = await noJogo(page, T => ({ fim: T.M.fimParte, sem: T.M.robo.sem, venc: T.M.hist.vencidas, reg: T.M.registro })); console.log('# etapas: ' + visitas.join(' > ')); assert.equal(r.fim, true); assert.deepEqual(r.reg, []); assert.equal(JSON.stringify(r.sem), '[]', 'sem caminho a pé: ' + JSON.stringify(r.sem)); assert.ok(r.venc >= n); assert.deepEqual(j.erros, []);
});
