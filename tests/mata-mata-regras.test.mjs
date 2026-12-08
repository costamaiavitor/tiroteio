// Onda 6 (QA): regras do Mata-mata e das variantes. Corrida armada avança um nível por abate e a faca derruba um nível;
// Times fecha em abates x 2; o tempo acabando empatado vira morte súbita (antes: no Mata-mata e na Corrida ganhava o primeiro da
// lista entre os empatados; nos Times o relógio ficava em 0:00 sem fim e sem aviso).
// Rodar: node --test tests/mata-mata-regras.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { abrirJogo, criarSala, noJogo } from './_jogo.mjs';

let J;
before(async () => { J = await abrirJogo(); await criarSala(J.page, { mode: 'dm', map: 'arena', bots: 2 }); }, { timeout: 300000 });
after(async () => { await J?.fechar(); });

// recomeça a partida na variante v (0 todos contra todos, 1 times, 2 corrida armada) com 10 abates para vencer
const partida = v => noJogo(J.page, (T, v) => { T.S.st.dmv = v; T.S.st.frags = 10; T.srvStartMatch(); T.sim(.1); const ps = [...T.S.players.values()]; for (const p of ps) p.prot = 0; return ps.map(p => [p.id, p.team || null]); }, v);

test('Corrida armada: abate sobe um nível e troca a arma; faca derruba um nível de quem morre', { timeout: 300000 }, async () => {
  await partida(2);
  const r = await noJogo(J.page, T => {
    const h = T.S.players.get('h'), [a, b] = [...T.S.players.values()].filter(p => p.isBot);
    T.srvKill(a, h, 'ak47', false); T.sim(.05);
    const n1 = h.gg, w1 = h.inv.primary || h.inv.secondary;
    b.gg = 3; T.srvKill(b, h, 'knife', false); T.sim(.05);
    return { n1, w1, n2: h.gg, b: b.gg };
  });
  assert.equal(r.n1, 1, JSON.stringify(r)); assert.equal(r.w1, 'm4', JSON.stringify(r));
  assert.equal(r.n2, 2, JSON.stringify(r)); assert.equal(r.b, 2, 'a faca tira um nível de quem morre');
  assert.deepEqual(J.erros, []);
});

test('Times: placar do time é a soma dos abates e fecha em abates x 2', { timeout: 300000 }, async () => {
  await partida(1);
  const r = await noJogo(J.page, T => {
    const ps = [...T.S.players.values()], h = T.S.players.get('h'), amigo = ps.find(p => p !== h && p.team === h.team), inim = ps.find(p => p.team !== h.team);
    h.kills = 12; if (amigo) amigo.kills = 7; T.sim(.1); const meio = { ...T.S.score, ph: T.S.phase };
    h.kills = 20 - (amigo ? 7 : 0); T.sim(.1);
    return { meio, fim: T.S.phase, w: T.S.winner, time: h.team, inim: !!inim };
  });
  assert.equal(r.meio.ph, 'live'); assert.equal(r.meio[r.time], 19, JSON.stringify(r));
  assert.equal(r.fim, 'over'); assert.equal(r.w, r.time);
});

test('tempo acabando empatado: morte súbita com aviso; o próximo abate decide (Todos contra todos e Times)', { timeout: 300000 }, async () => {
  for (const v of [0, 1]) {
    await partida(v);
    const r = await noJogo(J.page, (T, v) => {
      const ps = [...T.S.players.values()], h = T.S.players.get('h'), outro = v === 1 ? ps.find(p => p.team !== h.team) : ps.find(p => p !== h);
      for (const p of ps) p.kills = 0; h.kills = 4; outro.kills = 4; // empatados no topo (nos Times, um de cada lado)
      T.S.phaseEnd = T.NOW + .05; T.sim(.3); // o aviso vai pelo broadcast: o host mostra no centro da tela
      const meio = { ph: T.S.phase, ms: T.S.morteSubita, centro: document.querySelector('#center')?.innerText || '' };
      h.kills = 5; T.sim(.1);
      return { meio, fim: T.S.phase, w: T.S.winner, eu: v === 1 ? h.team : 'h' };
    }, v);
    assert.equal(r.meio.ph, 'live', `variante ${v}: ${JSON.stringify(r)}`);
    assert.equal(r.meio.ms, 1, `variante ${v}: sem aviso de morte súbita`);
    assert.match(r.meio.centro, /MORTE SÚBITA/i, `variante ${v}`);
    assert.equal(r.fim, 'over', `variante ${v}`); assert.equal(r.w, r.eu, `variante ${v}`);
  }
  assert.deepEqual(J.erros, []);
});
