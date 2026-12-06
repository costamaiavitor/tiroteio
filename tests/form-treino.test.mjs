// Formulário da partida (QA onda 2): o Treino não acaba (e a Corrida armada acaba nos níveis), então "Abates p/ vencer"
// não aparece nessas variantes; o resumo do cartão também não fala em abates.
// Rodar: node --test tests/form-treino.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { abrirJogo } from './_jogo.mjs';

let J;
before(async () => { J = await abrirJogo(); }, { timeout: 180000 });
after(async () => { await J?.fechar(); });

test('Treino e Corrida armada sem "Abates p/ vencer"; as outras variantes com', { timeout: 120000 }, async () => {
  const p = J.page;
  await p.click('#btnHost'); await p.waitForSelector('#lbGo', { timeout: 60000 });
  await p.click('#lbEdit'); await p.click('#lbForm [data-mode="dm"]');
  const tem = () => p.$$eval('#lbForm [data-k="frags"]', l => l.length);
  const r = {};
  for (const v of [0, 1, 2, 3, 4]) { await p.click(`#lbForm [data-k="dmv"][data-v="${v}"]`); r[v] = await tem(); }
  assert.equal(r[4], 0, 'Treino'); assert.equal(r[2], 0, 'Corrida armada');
  for (const v of [0, 1, 3]) assert.ok(r[v] > 0, 'variante ' + v);
  const res = await p.evaluate(() => [window.__T.mxResumo({ mode: "dm", dmv: 4, frags: 20 }).ch.join(" · "), window.__T.mxResumo({ mode: "dm", dmv: 0, frags: 20 }).ch.join(" · ")]);
  assert.doesNotMatch(String(res[0]), /abates/); assert.match(String(res[1]), /20 abates/);
  assert.deepEqual(J.erros, []);
});
