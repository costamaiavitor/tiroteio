// Sair do lobby sem recarregar a página (sairSala, index.html): o host fecha a sala e o cliente que perde o host voltam ao menu com a
// sala zerada (S, LB, NET), a cena 3D do menu continua a mesma e outra sala abre e começa normalmente.
// Rodar: pnpm test (todos) ou node --test tests/sair-lobby.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { abrirJogo, criarSala, noJogo } from './_jogo.mjs';

let J;
before(async () => { J = await abrirJogo(); }, { timeout: 120000 });
after(async () => { await J?.fechar(); });
const espera = ms => new Promise(r => setTimeout(r, ms));

test('sair do lobby: volta ao menu sem recarregar, sala zerada, a cena do menu continua e dá para abrir outra sala', { timeout: 180000 }, async () => {
  const p = J.page;
  await p.evaluate(() => { window.__semRecarga = 1; });
  await p.click('#btnHost'); await p.waitForSelector('#lbGo:not(.hidden)', { timeout: 60000 });
  await p.waitForFunction(() => window.__T.MSQ.sc, null, { timeout: 60000 }); const t0 = await noJogo(p, T => { window.__msqSc = T.MSQ.sc; return T.MSQ.t; });
  await p.click('#lbOut'); await p.click('#ucOk'); await espera(800);
  const r = await noJogo(p, T => ({ marca: window.__semRecarga, lb: T.LB.on, lobby: T.S.lobby, pl: T.S.players.size, host: T.NET_().isHost, peer: T.NET_().peer, menu: !document.querySelector('#menu').classList.contains('hidden'),
    btnHost: !document.querySelector('#btnHost').classList.contains('hidden'), lbGo: document.querySelector('#lbGo').classList.contains('hidden'), mesmaCena: window.__msqSc === T.MSQ.sc }));
  assert.deepEqual(r, { marca: 1, lb: false, lobby: false, pl: 0, host: false, peer: null, menu: true, btnHost: true, lbGo: true, mesmaCena: true });
  await p.waitForFunction(t0 => window.__T.MSQ.t > t0 + .3, t0, { timeout: 60000 }); /* o palco 3D do menu continua andando */
  // cliente que perde o host no lobby: aviso no menu, sem recarregar
  await noJogo(p, T => { T.LB.on = true; T.lostConnection(); });
  await p.waitForFunction(() => /fechou/.test(document.querySelector('#joinStatus').textContent) && document.querySelector('#joinStatus').classList.contains('err'), null, { timeout: 15000 }); /* o sairSala (2,5 s depois) põe o aviso em vermelho */
  assert.equal(await p.evaluate(() => window.__semRecarga), 1);
  // outra sala abre normalmente e a partida começa
  await criarSala(p, { mode: 'dm', map: 'arena', bots: 0 });
  assert.equal(await p.evaluate(() => window.__semRecarga), 1);
});
