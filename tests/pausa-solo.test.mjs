// QA onda 4: Zumbis sozinho com a pausa aberta para o jogo (o relógio desconta o tempo parado); com alguém na sala, não para.
// Roda com o relógio de verdade (sem T.sim): o laço do jogo é que decide parar.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { abrirJogo, criarSala, noJogo } from './_jogo.mjs';

let J;
before(async () => {
  J = await abrirJogo();
  await criarSala(J.page, { mode: 'zombies', map: 'sanatorio' });
  await J.page.waitForFunction(() => !document.getElementById('warmMsg'), null, { timeout: 400000, polling: 500 });
  // sem desenhar (no SwiftShader um quadro leva segundos e o relógio de verdade anda aos saltos): o laço do jogo continua rodando
  await J.page.evaluate(() => { const r = window.__T.renderer; r.render = () => { }; });
}, { timeout: 600000 });
after(async () => { await J?.fechar(); });

const espera = ms => new Promise(r => setTimeout(r, ms));
const solta = () => J.page.evaluate(() => { window.__simLock = false; window.__simNow = null; });
const trava = () => noJogo(J.page, T => { T.sim(0); });
const pausa = on => noJogo(J.page, (T, on) => { if (on) T.showPause(); else document.querySelector('#pause').classList.add('hidden'); }, on);
const leitura = () => noJogo(J.page, T => ({ now: T.NOW, fase: T.Z.phase, r: T.Z.round, fim: T.Z.phaseEnd, sub: document.querySelector('#pzSub').textContent }));

test('Zumbis solo: com a pausa aberta o relógio do jogo para; ao continuar, a rodada segue de onde estava', { timeout: 120000 }, async () => {
  await solta(); await espera(1500); // o relógio solto pula do tempo simulado para o de verdade: o intervalo é marcado depois
  await noJogo(J.page, T => { const p = T.S.players.get('h'); p.dwEnd = 1e12; T.Z.zs.clear(); T.Z.toSpawn = 0; T.Z.phase = 'break'; T.Z.phaseEnd = T.NOW + 600; });
  await pausa(true); await espera(300);
  const a = await leitura(); await espera(3000); const b = await leitura();
  await pausa(false); await espera(2000); const c = await leitura();
  await trava();
  assert.ok(b.now - a.now < .2, `o relógio andou ${b.now - a.now} s com a pausa aberta`);
  assert.match(a.sub, /jogo parado/);
  assert.ok(c.now - b.now > 1, 'depois de continuar o relógio não voltou a andar');
  assert.equal(c.fase, 'break'); assert.equal(c.r, b.r);
  assert.ok(Math.abs((b.fim - b.now) - (c.fim - c.now) - (c.now - b.now)) < .5, `o tempo do intervalo pulou depois da pausa: ${JSON.stringify([b, c])}`);
});

test('Zumbis com alguém na sala: a pausa não para o jogo', { timeout: 120000 }, async () => {
  await noJogo(J.page, T => { T.NET.conns.set('falso', { open: true, send() { }, close() { } }); });
  await solta(); await pausa(true); await espera(300);
  const a = await leitura(); await espera(2500); const b = await leitura();
  await pausa(false); await trava();
  await noJogo(J.page, T => { T.NET.conns.delete('falso'); });
  assert.ok(b.now - a.now > 1.5, 'a pausa parou o jogo com outra pessoa na sala');
  assert.doesNotMatch(a.sub, /jogo parado/);
  assert.deepEqual(J.erros, []);
});
