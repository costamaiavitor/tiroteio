// Onda 2 (QA): navegação dos bots. Na grade antiga (2 m, folga .45) as portas das casas ficavam sem nó e o interior virava uma ilha:
// o bot que entrava numa casa da favela não achava caminho, ia em linha reta contra a parede e ficava pulando no canto por dezenas de
// segundos (o "bot parado no ar" da onda 1, em -17,6 / -15,6). Agora: grafo quase todo num pedaço só em todos os mapas do CS e o bot
// sai do canto.
// Rodar: node --test tests/bots-navegacao.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { abrirJogo, criarSala, noJogo } from './_jogo.mjs';

let J;
before(async () => { J = await abrirJogo(); await criarSala(J.page, { mode: 'dm', map: 'favela', bots: 1 }); }, { timeout: 300000 });
after(async () => { await J?.fechar(); });

test('grafo dos bots: um pedaço só (≥ 98% dos nós) em todos os mapas do CS', { timeout: 600000 }, async () => {
  const r = await noJogo(J.page, T => {
    const out = {};
    for (const [id, M] of Object.entries(T.MAPS)) {
      if (M.zonly) continue;
      T.buildMap(id); const t0 = performance.now(); // buildMap já chama o buildNav; mede de novo só para o registro
      const N = T.NAV.nodes, cid = new Int32Array(N.length).fill(-1); let maior = 0;
      for (let i = 0; i < N.length; i++) if (cid[i] < 0) { let n = 0; const q = [i]; cid[i] = i; for (let k = 0; k < q.length; k++) { n++; for (const m of N[q[k]].n) if (cid[m] < 0) { cid[m] = i; q.push(m); } } maior = Math.max(maior, n); }
      out[id] = { nos: N.length, maior, frac: +(maior / N.length).toFixed(3), ms: Math.round(performance.now() - t0) };
    }
    T.buildMap('favela');
    return out;
  });
  console.log(JSON.stringify(r));
  for (const [id, o] of Object.entries(r)) assert.ok(o.frac >= .98, `${id}: só ${o.maior} de ${o.nos} nós no pedaço principal`);
  assert.deepEqual(J.erros, []);
});

test('favela: bot no canto da casa (-17,6 / -15,6) acha caminho e sai em poucos segundos', { timeout: 300000 }, async () => {
  const r = await noJogo(J.page, T => {
    const p = [...T.S.players.values()].find(q => q.isBot), b = p.bot, h = T.S.players.get('h'); h.pos = [25, 0, 18]; T.me.pos.set(25, 0, 18); h.prot = 1e12; h.alive = false; h.respawnAt = 1e12;
    const nav = T.navPath(-17.64, -15.64, 11, 21);
    b.body.pos.set(-17.64, 0, -15.64); b.body.vel.set(0, 0, 0); b.path = nav.map(q => q.slice()); b.repathAt = T.NOW + 100; b.lastSeen = null; b.target = null;
    const ini = [b.body.pos.x, b.body.pos.z]; T.sim(8);
    return { nav: nav.length, ultimo: nav[nav.length - 1], andou: Math.hypot(b.body.pos.x - ini[0], b.body.pos.z - ini[1]), pos: [b.body.pos.x, b.body.pos.z] };
  });
  assert.ok(r.nav > 1, 'caminho com mais de um ponto ' + JSON.stringify(r));
  assert.ok(r.andou > 8, 'o bot sai do canto ' + JSON.stringify(r));
  assert.deepEqual(J.erros, []);
});
