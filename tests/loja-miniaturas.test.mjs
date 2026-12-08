// Loja: as miniaturas das armas saem do caminho da 1ª abertura. Entram na fila na entrada da partida, são feitas no ócio com a loja
// fechada e cada uma anda em passos curtos (compilação em paralelo + fenceSync antes do toBlob): antes, a 1ª abertura da loja travava a
// aba dezenas de segundos no SwiftShader (o toBlob e o 1º uso de cada programa esperavam a placa parados).
// Medida completa: node tools/bench/loja.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { abrirJogo, criarSala, noJogo } from './_jogo.mjs';

let J;
before(async () => {
  J = await abrirJogo();
  await criarSala(J.page, { mode: 'rounds', map: 'duna', bots: 1 });
  await J.page.waitForFunction(() => !document.getElementById('warmMsg'), null, { timeout: 300000, polling: 500 });
}, { timeout: 420000 });
after(async () => { await J?.fechar(); });

test('miniaturas da loja na fila desde a entrada e feitas com a loja fechada', { timeout: 400000 }, async () => {
  const fila = await noJogo(J.page, T => ({ fila: T.thQ.slice().concat(Object.keys(T.THC)), loja: T.C.buyOpen }));
  assert.equal(fila.loja, false);
  for (const id of ['glock', 'usp', 'ak47', 'awp']) assert.ok(fila.fila.includes(id + ':'), `${id} na fila (ou pronta) antes de abrir a loja`);
  // loja fechada: as miniaturas ficam prontas no ócio (espera uma das armas que os dois times veem na loja)
  await J.page.waitForFunction(() => ['p250', 'deagle', 'cz75a', 'r8', 'mp5', 'ump45', 'p90', 'nova', 'xm1014', 'negev', 'm249', 'scout', 'awp'].some(w => window.__T.THC[w + ':']) && !window.__T.C.buyOpen, null, { timeout: 360000, polling: 1000 });
  const r = await noJogo(J.page, T => {
    const a = performance.now(); T.openBuy(); const dt = performance.now() - a;
    const cards = [...document.querySelectorAll('#buy [data-buy]')].filter(c => c.querySelector('img')), prontas = cards.filter(c => T.THC[c.dataset.buy + ':']);
    return { dt, aberta: T.C.buyOpen, prontas: prontas.length, comImagem: prontas.filter(c => { const i = c.querySelector('img'); return !i.dataset.th && i.getAttribute('src') === T.THC[c.dataset.buy + ':']; }).length, log: T.THP.log };
  });
  assert.ok(r.aberta);
  assert.ok(r.prontas >= 1, 'alguma miniatura pronta antes da 1ª abertura');
  assert.equal(r.comImagem, r.prontas, 'as prontas aparecem na hora na 1ª abertura');
  assert.ok(r.dt < 1000, 'openBuy rápido: ' + r.dt);
  // cada miniatura: o trabalho no fio principal é menor que o tempo até ela ficar pronta (a espera pela placa não trava a aba)
  const trab = r.log.reduce((a, e) => a + e[1], 0), total = r.log.reduce((a, e) => a + e[2], 0);
  assert.ok(trab < total, `trabalho ${trab} ms x espera ${total} ms`);
  assert.ok(r.log.every(e => e[3].gpuOk !== false), 'a espera pela placa acabou no prazo: ' + JSON.stringify(r.log));
  await noJogo(J.page, T => T.closeBuy());
  assert.deepEqual(J.erros, []);
});
