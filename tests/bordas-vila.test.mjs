// Bordas da Vila (sozinho: a Vila gasta muita memória no headless). Pedras da pedreira, telhados e caixas encostadas nos muros que
// fecham a área jogável deixavam subir neles e cair do lado de fora (a conta estática achava 866 saídas, quase todas pela pedreira e
// pelos distritos). Agora há um colisor invisível ('inv', a bala passa) de 3,4-3,6 m a 12 m em cima do muro externo do octógono, dos
// muros dos distritos e dos corredores até eles (VILA_TAMPA).
//  - alcance (conta estática exagerada de _bordas.mjs, 9,5 m/s): do chão das áreas não se cai fora
//  - física: um pulo artificial de 4,6 m colado no muro externo (lados reto e diagonal), indo para fora, não passa por cima dele
// Rodar: node --test tests/bordas-vila.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { abrirJogo, criarSala, noJogo } from './_jogo.mjs';
import { alcance } from './_bordas.mjs';

let J;
before(async () => { J = await abrirJogo(); await criarSala(J.page, { mode: 'zombies', map: 'vila' }); }, { timeout: 600000 });
after(async () => { await J?.fechar(); });

test('Vila: do chão das áreas não se sai do mapa subindo em nada', { timeout: 600000 }, async () => {
  const r = await noJogo(J.page, (T, a) => { const A = (0, eval)('(' + a + ')')(T, 9.5); return { saidas: A.saidas, alc: A.alc, dentro: A.dentro }; }, alcance.toString());
  assert.deepEqual(r.saidas, [], 'sai do mapa');
  assert.ok(r.alc > 100 && r.dentro > 20, `a conta quase não andou: ${JSON.stringify(r)}`);
  assert.deepEqual(J.erros, []);
});

const pula = semTampa => noJogo(J.page, (T, semTampa) => {
    const me = T.me, out = [], guard = [];
    if (semTampa) for (const b of T.COL()) if (b.ns && b.minY >= 3.3) { guard.push([b, b.minY, b.maxY]); b.minY = b.maxY = -50; }
    // [x, z, yaw (para fora), passou do muro?]; o muro reto ocupa 86..87 m, a diagonal (pilares de 0,9 m) x - z de 121,4 a 123,2
    for (const [x, z, yaw, k] of [[84.9, 10, -Math.PI / 2, 0], [-10, -84.9, 0, 1], [60, -60, -Math.PI / 4, 2]]) {
      T.S.players.get('h').prot = 1e12; me.pos.set(x, .05, z); me.vel.set(0, 0, 0); me.alive = true; me.downed = false; me.yaw = yaw; me.pitch = 0; T.sim(.2);
      const x0 = me.pos.x, z0 = me.pos.z;
      T.keys.KeyW = true; me.vel.y = Math.sqrt(2 * 22 * 4.6); me.onGround = false; T.sim(1.5); T.keys.KeyW = false; T.sim(.5);
      const p = me.pos, fora = k === 0 ? p.x > 86 : k === 1 ? p.z < -86 : p.x - p.z > 123.5;
      out.push({ x0: +x0.toFixed(2), z0: +z0.toFixed(2), x: +p.x.toFixed(2), y: +p.y.toFixed(2), z: +p.z.toFixed(2), fora });
    }
    for (const [b, a, c] of guard) { b.minY = a; b.maxY = c; }
    return out;
  }, semTampa);

test('Vila: pulo de 4,6 m junto ao muro externo (lado reto e diagonal) não passa por cima; sem a tampa passava', { timeout: 120000 }, async () => {
  const sem = await pula(true);
  assert.ok(sem.filter(o => o.fora).length >= 2, `sem a tampa o pulo devia passar (o teste não pega o buraco): ${JSON.stringify(sem)}`);
  const r = await pula(false);
  for (const o of r) assert.equal(o.fora, false, `passou o muro: ${JSON.stringify(r)}`);
  assert.ok(r.some(o => Math.hypot(o.x - o.x0, o.z - o.z0) > .5), `o jogador nem andou: ${JSON.stringify(r)}`);
  assert.deepEqual(J.erros, []);
});
