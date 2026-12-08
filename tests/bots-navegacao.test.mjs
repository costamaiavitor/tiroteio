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

// Onda 6: o bot que chegava onde viu o inimigo por último ficava ali (refazendo o caminho para o mesmo ponto) até os 8 s do
// avistamento passarem, pulando no lugar a cada segundo (a checagem de "preso" achava que ele estava travado).
test('bot que chega onde viu o inimigo por último segue andando (não fica pulando no lugar)', { timeout: 300000 }, async () => {
  const r = await noJogo(J.page, T => {
    T.buildMap('favela');
    const p = [...T.S.players.values()].find(q => q.isBot), b = p.bot, h = T.S.players.get('h'); h.pos = [25, -40, 18]; T.me.pos.set(25, -40, 18); T.me.suicided = true; h.prot = 1e12; h.alive = false; h.respawnAt = 1e12;
    const n0 = T.NAV.nodes[T.nearestNode(5, 5)]; // um ponto livre da grade dos bots
    p.alive = true; b.body.pos.set(n0.x, 0, n0.z); b.body.vel.set(0, 0, 0); b.path = []; b.repathAt = 0; b.target = null;
    b.lastSeen = [n0.x + .3, n0.z + .2]; b.lastSeenT = T.NOW; T.S.phaseEnd = T.NOW + 600; // já está no ponto do avistamento, que vale por mais 8 s
    const L = []; let pulos = 0, ar = false;
    for (let i = 0; i < 24; i++) { T.sim(.25); const y = b.body.pos.y; if (y > .3 && !ar && Math.hypot(b.body.pos.x - n0.x, b.body.pos.z - n0.z) < 2) pulos++; /* só pulo no lugar; longe dali pode pular obstáculo */ ar = y > .3; L.push([b.body.pos.x, b.body.pos.z]); }
    return { andou: Math.max(...L.map(([x, z]) => Math.hypot(x - n0.x, z - n0.z))), pulos }; // o maior afastamento: o destino sorteado depois pode trazê-lo de volta
  });
  assert.ok(r.andou > 4, 'o bot sai do ponto ' + JSON.stringify(r));
  assert.equal(r.pulos, 0, 'sem pular no lugar ' + JSON.stringify(r));
  assert.deepEqual(J.erros, []);
});
