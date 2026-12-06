// Onda 2 (QA): bordas das Rodadas. Os dois times zerados no mesmo quadro (o último da Defesa mata o último do Ataque e morre logo
// depois, ou o contrário): vence quem eliminou o outro primeiro. Antes o bombTick olhava a Defesa primeiro e dava sempre o Ataque.
// Rodar: node --test tests/rodadas-bordas.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { abrirJogo, criarSala, noJogo } from './_jogo.mjs';

let J;
before(async () => { J = await abrirJogo(); await criarSala(J.page, { mode: 'rounds', map: 'duna', bots: 1 }); }, { timeout: 300000 });
after(async () => { await J?.fechar(); });

// começa uma rodada valendo, mata os dois na ordem pedida no mesmo quadro e devolve quem venceu
const rodada = primeiro => noJogo(J.page, (T, primeiro) => {
  for (let k = 0; k < 400 && T.S.phase !== 'live'; k++) { if (T.S.phaseEnd > T.NOW + .2) T.S.phaseEnd = T.NOW + .1; T.sim(.25); }
  const h = T.S.players.get('h'), b = [...T.S.players.values()].find(p => p.isBot);
  h.prot = 0; b.prot = 0; const ordem = primeiro === 't' ? [h.team === 't' ? h : b, h.team === 't' ? b : h] : [h.team === 'ct' ? h : b, h.team === 'ct' ? b : h];
  const placar0 = { ...T.S.score };
  T.srvKill(ordem[0], ordem[1], 'ak47', false); T.srvKill(ordem[1], ordem[0], 'ak47', false); // o segundo "morre na hora" do fim
  T.sim(.05);
  return { fase: T.S.phase, venceu: T.S.score.t > placar0.t ? 't' : T.S.score.ct > placar0.ct ? 'ct' : null, hist: T.S.hist.at(-1) };
}, primeiro);

test('os dois últimos morrem no mesmo quadro: o time que eliminou primeiro vence (os dois sentidos)', { timeout: 300000 }, async () => {
  const a = await rodada('t'); // o último do Ataque morre primeiro: Defesa vence
  assert.equal(a.venceu, 'ct', JSON.stringify(a));
  const b = await rodada('ct'); // o último da Defesa morre primeiro: Ataque vence
  assert.equal(b.venceu, 't', JSON.stringify(b));
  assert.deepEqual(J.erros, []);
});
