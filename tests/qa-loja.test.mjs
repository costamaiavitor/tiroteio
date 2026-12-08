// Loja aberta acompanhando o dinheiro (QA de rede com 3 abas): a loja só era redesenhada ao abrir e a cada compra ('inv'). O dinheiro que
// chega pelo 'state' (prêmio do abate dentro do tempo de compra, fim da rodada com a loja aberta) não chegava nela: o valor no topo ficava
// o de antes e o item que agora dava para pagar continuava marcado "sem dinheiro" — o clique nele só tocava o "vazio" e nem ia ao host.
// Rodar: node --test tests/qa-loja.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { abrirJogo, criarSala, noJogo } from './_jogo.mjs';

let J;
before(async () => { J = await abrirJogo(); await criarSala(J.page, { mode: 'rounds', map: 'duna', bots: 1 }); }, { timeout: 400000 });
after(async () => { await J?.fechar(); });

const carta = page => page.evaluate(() => { const c = document.querySelector('#buy [data-buy="awp"]'); return { no: c?.classList.contains('no'), din: document.querySelector('#buy .bmcred')?.textContent }; });

test('loja aberta: o dinheiro novo do host (state) aparece e libera o item', { timeout: 120000 }, async () => {
  await noJogo(J.page, T => { if (T.S.phase !== 'freeze') T.srvStartRound(); T.S.players.get('h').money = 800; T.srvState(); T.sim(.1); T.openBuy(); });
  let c = await carta(J.page);
  assert.equal(c.no, true, 'AWP sem dinheiro com $800');
  assert.match(c.din, /\$800/);
  // abate dentro do tempo de compra (ou fim de rodada): o dinheiro sobe pelo 'state'
  await noJogo(J.page, T => { T.S.players.get('h').money = 6000; T.srvState(); });
  c = await carta(J.page);
  assert.equal(c.no, false, 'AWP liberada com $6000');
  assert.match(c.din, /\$6000/);
  // e clicar nela compra de verdade
  await J.page.click('#buy [data-buy="awp"]');
  await noJogo(J.page, T => T.sim(.1));
  assert.equal(await noJogo(J.page, T => T.S.players.get('h').inv.primary), 'awp');
  assert.equal(await noJogo(J.page, T => T.S.players.get('h').money), 6000 - 4750);
  assert.deepEqual(J.erros, []);
});
