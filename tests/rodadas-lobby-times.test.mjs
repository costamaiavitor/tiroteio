// Rodadas e Wingman: a partida troca de lado no intervalo; ao voltar ao lobby cada um volta ao time que escolheu antes da partida
// (antes o lobby mostrava os lados do segundo tempo e a partida seguinte começava com todo mundo trocado).
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { abrirJogo, criarSala, noJogo } from './_jogo.mjs';

let J;
after(async () => { await J?.fechar(); });

const joga = (T, { wing, rodadas }) => {
  const S = T.S, h = S.players.get('h');
  if (wing) { S.st = { ...S.st, wing: true }; T.srvStartMatch(); T.sim(.1); }
  S.st.rounds = rodadas; // R1 = rodadas - 1: o intervalo vem depois de R1 rodadas jogadas
  const antes = h.team, lados = [];
  for (let k = 0; k < 20 && S.phase !== 'over'; k++) { T.srvEndRound(h.team, 'eliminou'); lados.push(h.team); if (S.phase !== 'over') { T.S.phaseEnd = T.NOW; T.sim(.1); } }
  const fim = S.phase, depois = h.team;
  S.phaseEnd = T.NOW; T.sim(.1); // fim da partida: volta ao lobby
  return { antes, depois, fim, lados, lobby: S.lobby, noLobby: S.players.get('h').team, lb: T.LB.data?.pl?.find(p => p.id === 'h')?.tm, bots: [...S.players.values()].filter(p => p.isBot).length };
};

for (const wing of [false, true]) {
  test(`${wing ? 'Wingman' : 'Rodadas'}: volta ao lobby com o time de antes da partida`, { timeout: 300000 }, async () => {
    await J?.fechar(); J = await abrirJogo();
    await criarSala(J.page, { mode: 'rounds', map: 'duna', bots: 1 });
    const r = await noJogo(J.page, joga, { wing, rodadas: 3 });
    assert.equal(r.fim, 'over', 'a partida acabou');
    assert.notEqual(r.depois, r.antes, 'houve troca de lado no intervalo: ' + r.lados.join(','));
    assert.equal(r.lobby, true, 'voltou ao lobby');
    assert.equal(r.noLobby, r.antes, 'no lobby o host volta ao time escolhido antes da partida');
    assert.equal(r.lb, r.antes, 'a lista do lobby mostra o time de antes');
    assert.deepEqual(J.erros, []);
  });
}

test('Rodadas: rendição antes do intervalo (sem troca de lado) não mexe nos times', { timeout: 300000 }, async () => {
  await J?.fechar(); J = await abrirJogo();
  await criarSala(J.page, { mode: 'rounds', map: 'duna', bots: 1 });
  const r = await noJogo(J.page, T => {
    const S = T.S, h = S.players.get('h'), antes = h.team; S.st.rounds = 3;
    T.srvEndRound(h.team, 'eliminou'); S.phaseEnd = T.NOW; T.sim(.1); // rodada 2, ainda no primeiro tempo
    T.srvHandle('h', { t: 'vote', k: 'gg' }); const fim = S.phase; S.phaseEnd = T.NOW; T.sim(.1);
    return { antes, fim, lobby: S.lobby, h: h.team };
  });
  assert.equal(r.fim, 'over', 'rendeu-se'); assert.equal(r.lobby, true);
  assert.equal(r.h, r.antes, 'mesmo time');
});
