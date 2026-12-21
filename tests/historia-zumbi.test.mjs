// Regime de zumbi da história (Vila e Sanatório): sem rodadas, sem pontos, atores zumbis, dano com teto, morte e checkpoint, troca de mapa.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { abrirHist, poeParte, entra, estado, noJogo } from './_historia.mjs';
let j, page;
const PARTE = () => ({ textos: { 't.o': ['interface', 'Sobreviva'] }, parte: { n: 2, mapas: { vila: { base: 'vila' }, sana: { base: 'sanatorio' } }, etapas: [
  { id: 'a', ato: 1, mapa: 'vila', cp: 1, objetivo: 't.o', *roda(h) { h.arma('usp'); const p = h.pos.clone(); h.M.p0 = [p.x, p.y, p.z]; h.M.z = h.zumbi([p.x + 3, p.y, p.z], {}); yield h.espera(60); } },
  { id: 'b', ato: 1, mapa: 'sana', cp: 1, objetivo: 't.o', *roda(h) { h.arma('python'); yield h.espera(60); } }] } });
before(async () => { j = await abrirHist(); page = j.page; await page.setViewportSize({ width: 320, height: 180 }); await page.evaluate(() => { window.__T.CFG.gfx = 'baixo'; window.__T.M.hist.vencidas = 1; }); await poeParte(page, PARTE); });
after(async () => { await j?.fechar(); });
test('Vila: entra sem rodada, o zumbi da história morde com teto de 40 e o jogador volta do checkpoint', async () => {
  await entra(page, 2); await noJogo(page, T => T.sim(1)); let e = await estado(page); assert.equal(e.etapa, 'a'); assert.deepEqual(e.erros, []); const z = await noJogo(page, T => ({ fase: T.Z.phase, on: T.Z.on, n: T.Z.zs.size, inv: T.S.players.get('h').inv.secondary, chao: T.me.onGround })); assert.deepEqual(z, { fase: 'hist', on: true, n: 0, inv: 'usp', chao: true });
  const g = await noJogo(page, T => { let m = 0, a = T.S.players.get('h').hp; for (let i = 0; i < 60; i++) { T.sim(.25); const b = T.S.players.get('h').hp; if (b < a) m = Math.max(m, a - b); a = b; if (m) break; } return m; }); assert.ok(g > 0 && g <= 40, 'golpe ' + g);
  await noJogo(page, T => { T.M.danoJog(999, T.me.pos); T.sim(2.2); }); await page.waitForTimeout(200); await noJogo(page, T => T.sim(.5)); e = await estado(page); assert.equal(e.vivo, true, JSON.stringify(e)); assert.equal(e.etapa, 'a'); assert.deepEqual(e.erros, []); assert.equal(await noJogo(page, T => T.Z.phase), 'hist');
  const r = await noJogo(page, T => { T.sim(20); return { round: T.Z.round, zs: T.Z.zs.size, fase: T.Z.phase }; }); assert.equal(r.zs, 0); assert.equal(r.fase, 'hist');
});
test('troca de mapa: da Vila para o Sanatório sem recarregar a página', async () => {
  await noJogo(page, T => { T.M.invencivel = true; T.M.vaiPara('b'); T.sim(.1); }); await page.waitForFunction(() => { const T = window.__T; return T.M.etapa.id === 'b' && !T.histApi().WARM; }, null, { timeout: 180000 }); await noJogo(page, T => T.sim(1)); const e = await estado(page); assert.equal(e.etapa, 'b'); assert.equal(e.vivo, true); assert.deepEqual(e.erros, []); assert.deepEqual(j.erros, []);
  assert.deepEqual(await noJogo(page, T => ({ m: T.histApi().curMapId, a: T.S.players.get('h').inv.primary || T.S.players.get('h').inv.secondary, f: T.Z.phase })), { m: 'sanatorio', a: 'python', f: 'hist' });
});
