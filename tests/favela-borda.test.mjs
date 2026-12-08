// Favela: a laje das casas azuis (5,9 m) fica a 0,75 m da borda de 6 m; andando para fora, o jogador subia no muro (degrau de 0,1 m)
// e saía do mapa. O colisor invisível em cima da borda segura. Física de verdade (T.keys + T.sim), nas duas casas (a do mir também).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { abrirJogo, criarSala, noJogo } from './_jogo.mjs';

let J;
before(async () => { J = await abrirJogo(); await criarSala(J.page, { mode: 'dm', map: 'favela', bots: 0 }); }, { timeout: 300000 });
after(async () => { await J?.fechar(); });

test('Favela: da laje de 5,9 m perto da borda não dá para sair do mapa', { timeout: 120000 }, async () => {
  const r = await noJogo(J.page, T => {
    const h = T.S.players.get('h'), out = [];
    for (const [x, z, yaw] of [[10.5, 21, Math.PI], [-10.5, -21, 0], [8, 22.5, Math.PI], [-13, -22.5, 0]]) {
      h.prot = 1e12; T.me.pos.set(x, 5.95, z); T.me.vel.set(0, 0, 0); T.me.yaw = yaw; T.me.pitch = 0; T.sim(.3);
      const y0 = T.me.pos.y; T.keys.KeyW = true; T.sim(3); T.keys.Space = true; T.sim(1); T.keys.Space = false; T.keys.KeyW = false; T.sim(.5);
      out.push({ y0: +y0.toFixed(2), z: +T.me.pos.z.toFixed(2), y: +T.me.pos.y.toFixed(2) });
    }
    return out;
  });
  for (const o of r) { assert.ok(o.y0 > 5.5, `não ficou na laje: ${JSON.stringify(o)}`); assert.ok(Math.abs(o.z) < 24, `saiu do mapa: ${JSON.stringify(r)}`); }
  assert.deepEqual(J.erros, []);
});
