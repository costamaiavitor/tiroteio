// Bordas do Sanatório: andando e pulando a partir do chão das áreas (conta estática exagerada de _bordas.mjs, com a velocidade do
// deslize do Zumbi, 9,5 m/s) não se cai fora da área jogável (o vão entre o prédio e o anel, o mundo além do muro de fora). Hoje não
// há buraco: nenhuma tampa foi preciso; o teste segura que continue assim.
// Rodar: node --test tests/bordas-sanatorio.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { abrirJogo, criarSala, noJogo } from './_jogo.mjs';
import { alcance } from './_bordas.mjs';

let J;
before(async () => { J = await abrirJogo(); await criarSala(J.page, { mode: 'zombies', map: 'sanatorio' }); }, { timeout: 400000 });
after(async () => { await J?.fechar(); });

test('Sanatório: do chão das áreas não se sai do mapa subindo em nada', { timeout: 300000 }, async () => {
  const r = await noJogo(J.page, (T, a) => { const A = (0, eval)('(' + a + ')')(T, 9.5); return { saidas: A.saidas, alc: A.alc, dentro: A.dentro }; }, alcance.toString());
  assert.deepEqual(r.saidas, [], 'sai do mapa');
  assert.ok(r.alc > 100 && r.dentro > 10, `a conta quase não andou: ${JSON.stringify(r)}`);
  assert.deepEqual(J.erros, []);
});

test('Sanatório: da caixa de 0,75 m ao lado da água (x 42,5, z 96,5) o pulo não deixa ninguém de pé em cima da água', { timeout: 120000 }, async () => {
  const r = await noJogo(J.page, T => {
    const me = T.me, COL = T.COL(), out = [];
    const cx = COL.find(b => !b.ns && Math.abs(b.maxY - .75) < .01 && b.minX < 42.5 && b.maxX > 42.5 && b.minZ < 96.5 && b.maxZ > 96.5);
    const agua = COL.find(b => b.ns && b.minY < .1 && Math.abs(b.maxY - 1.2) < .01 && b.minX < 42.5 && b.maxX > 42.5 && b.minZ > 96.9 && b.minZ < 99);
    for (const v of [2, 4, 7.4]) { T.S.players.get('h').prot = 1e12; me.alive = true; me.downed = false; me.pos.set(42.5, .8, 96.5); me.vel.set(0, 0, 0); me.yaw = Math.PI; T.sim(.2);
      const y0 = me.pos.y; me.vel.set(0, 7.3, v); me.onGround = false; for (let k = 0; k < 60; k++) { me.vel.z = Math.max(me.vel.z, v * .5); T.sim(1 / 60); }
      out.push({ v, y0: +y0.toFixed(2), y: +me.pos.y.toFixed(3), z: +me.pos.z.toFixed(2) }); }
    return { cx: !!cx, agua: agua && [agua.minZ, agua.maxZ], out };
  });
  assert.ok(r.cx && r.agua, `caixa e água no lugar: ${JSON.stringify(r)}`);
  for (const o of r.out) { assert.ok(Math.abs(o.y0 - .75) < .01, `começa na caixa: ${JSON.stringify(o)}`); assert.ok(o.y < 1 && o.z <= r.agua[0] - .33, `ficou em cima da água: ${JSON.stringify(o)}`); }
  assert.deepEqual(J.erros, []);
});

test('Sanatório: de uma área não se chega em outra sem passar pela porta (portas fechadas, 9,5 m/s)', { timeout: 300000 }, async () => {
  const r = await noJogo(J.page, (T, a) => { const A = (0, eval)('(' + a + ')')(T, 9.5, { areas: true }); return { areas: A.areas, zonas: A.zonas.length }; }, alcance.toString());
  assert.deepEqual(r.areas, [], 'pula uma porta paga');
  assert.ok(r.zonas >= 10, `pedaços de chão com área: ${r.zonas}`);
  assert.deepEqual(J.erros, []);
});
