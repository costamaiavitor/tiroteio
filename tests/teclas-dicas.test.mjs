// Onda 2 (QA): com as teclas trocadas nos Controles, os avisos do host e as dicas mostram as teclas de quem lê
// (antes: "plante ... segurando E", "Compre com B", "F para comprar" e a placa "aperte E" do Campo de Tiro ficavam com as padrão).
// Rodar: node --test tests/teclas-dicas.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { abrirJogo, criarSala, noJogo } from './_jogo.mjs';

let J;
before(async () => {
  J = await abrirJogo();
  await J.page.evaluate(() => localStorage.setItem('tiroteio.binds', JSON.stringify({ pick: ['KeyX', null], use: ['KeyV', null], melee: ['KeyQ', null], last: [null, null], buy: ['KeyN', null] })));
  await J.page.reload({ waitUntil: 'load' });
  await J.page.waitForFunction(() => window.__T && !document.querySelector('#btnHost').disabled, null, { timeout: 120000 });
  await criarSala(J.page, { mode: 'dm', map: 'arena', bots: 0 });
}, { timeout: 300000 });
after(async () => { await J?.fechar(); });

test('avisos do host e centro da tela com as teclas dos Controles', { timeout: 120000 }, async () => {
  const r = await noJogo(J.page, T => {
    T.onMsg({ t: 'info', txt: 'Você está com a bomba: plante no bomb A ou B segurando E' });
    const info = document.querySelector('#toast')?.textContent || '';
    T.onMsg({ t: 'msg', txt: 'SOBREVIVA', sub: 'Mate zumbis para ganhar pontos · F para comprar e abrir portas', dur: 3 });
    const msg = document.querySelector('#center')?.textContent || '';
    T.onMsg({ t: 'msg', txt: 'RODADA 2', sub: 'Compre com B', dur: 3 });
    const msg2 = document.querySelector('#center')?.textContent || '';
    return { info, msg, msg2, bind: T.BIND.cur.pick };
  });
  assert.deepEqual(r.bind, ['KeyX', null]);
  assert.match(r.info, /segurando X/, JSON.stringify(r)); assert.doesNotMatch(r.info, /segurando E/);
  assert.match(r.msg, /V para comprar/, JSON.stringify(r));
  assert.match(r.msg2, /Compre com N/, JSON.stringify(r));
  assert.deepEqual(J.erros, []);
});
