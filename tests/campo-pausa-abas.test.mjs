// Pausa no Campo de Tiro: sem as abas "Partida" (host) e "Sala", que não fazem sentido no treino sozinho; abre em Configurações.
// Numa partida de verdade as abas voltam e a aba escolhida antes continua guardada.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { abrirJogo, criarSala, noJogo } from './_jogo.mjs';

let J;
after(async () => { await J?.fechar(); });

const abas = T => {
  T.showPause();
  const vis = [...document.querySelectorAll('#pause [data-pz]')].filter(b => getComputedStyle(b).display !== 'none').map(b => b.dataset.pz);
  const on = document.querySelector('#pause [data-pzp].on')?.dataset.pzp;
  document.querySelector('#pause').classList.add('hidden');
  return { vis, on, salvo: localStorage.getItem('tiroteio.pzTab') };
};

test('Campo de Tiro: pausa só com Configurações; na partida as abas voltam', { timeout: 400000 }, async () => {
  J = await abrirJogo();
  await noJogo(J.page, T => { document.querySelector('#pause [data-pz="room"]').click(); }); // a pessoa deixou a aba "Sala" escolhida
  await noJogo(J.page, T => T.abrirCampoTiro({ arma: 'ak47' }));
  await J.page.waitForFunction(() => window.__T.CAMPO.on && window.__T.me.alive, null, { timeout: 180000 });
  const c = await noJogo(J.page, abas);
  assert.deepEqual(c.vis, ['cfg'], 'no campo só a aba Configurações');
  assert.equal(c.on, 'cfg', 'abre em Configurações');
  assert.equal(c.salvo, '"room"', 'a aba escolhida para as partidas não é apagada');
  await noJogo(J.page, T => T.leaveGame());
  await J.page.waitForFunction(() => window.__T && !window.__T.CAMPO.on && !document.querySelector('#btnHost').disabled, null, { timeout: 180000 }); // sair do campo pode recarregar a página
  await criarSala(J.page, { mode: 'dm', map: 'arena' });
  const p = await noJogo(J.page, abas);
  assert.deepEqual(p.vis, ['match', 'cfg', 'room'], 'numa partida as três abas');
  assert.equal(p.on, 'room', 'volta à aba escolhida');
  assert.deepEqual(J.erros, []);
});
