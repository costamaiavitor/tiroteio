// mn1: a abertura do menu sem travar. O palco 3D do menu e cada peça nova dele (o boneco, a arma) só são desenhados com os programas
// já prontos (sobem aos poucos, um 1º uso por passo), e o pré-desenho das miniaturas da loja não disputa a abertura (só depois do
// palco pronto e de THMENU.ms). Medida completa: node tools/bench/menu.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { abrirJogo, noJogo } from './_jogo.mjs';

let J;
before(async () => { J = await abrirJogo(); }, { timeout: 120000 });
after(async () => { await J?.fechar(); });

test('miniaturas da loja não começam na abertura do menu', { timeout: 120000 }, async () => {
  await J.page.waitForTimeout(6000); // antes eram pedidas 2 s depois da abertura e a 1ª saía logo (ninguém mexendo)
  const r = await noJogo(J.page, T => ({ log: T.THP.log.length, criar: T.THP.criar ?? null, ms: T.THMENU.ms, agora: performance.now() }));
  assert.ok(r.agora < r.ms, 'ainda dentro do prazo');
  assert.equal(r.log, 0, 'nenhuma miniatura feita na abertura');
  assert.equal(r.criar, null, 'nem o contexto WebGL das miniaturas');
});

test('palco e boneco do menu entram com os programas prontos', { timeout: 180000 }, async () => {
  await J.page.waitForFunction(() => window.__T.MSQ.slots[0]?.g.visible && !window.__T.MSQ.slots[0].novo, null, { timeout: 150000, polling: 200 });
  const r = await noJogo(J.page, T => {
    const s = T.MSQ.slots[0], R = T.renderer, falta = [];
    const olha = o => o.traverseVisible(m => { if (!m.isMesh) return; for (const mt of [m.material].flat()) { const pg = R.properties.get(mt).currentProgram; if (!pg || !pg.isReady()) falta.push(m.name || mt.type); } });
    olha(T.MSQ.sc);
    return { palco: !!T.MSQ.ok, pronto: T.msqPronto(T.MSQ.sc) && T.msqPronto(s.g), falta, arma: s.g.userData.gh.children.length };
  });
  assert.ok(r.palco);
  assert.ok(r.pronto);
  assert.deepEqual(r.falta, [], 'tudo que aparece no palco já tem programa pronto');
  // depois do palco e do boneco, as miniaturas andam (o prazo vira 0 aqui)
  await noJogo(J.page, T => { T.THMENU.ms = 0; });
  await J.page.waitForFunction(() => window.__T.THP.log.length > 0, null, { timeout: 150000, polling: 500 });
  assert.deepEqual(J.erros, []);
});
