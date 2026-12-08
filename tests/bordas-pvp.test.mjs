// Bordas dos oito mapas PvP: de nenhum lugar se sai da área jogável. Na Favela a laje das casas azuis ficava a 0,75 m da borda (ver
// favela-borda.test.mjs); na Arena os telhados das casas (3,7 m) ficavam a 2,75 m da borda de 4 m e no Deserto os dos casarões (4,8 m)
// a 4,75 m da de 5 m (no limite do pulo). As três têm agora o colisor invisível em cima da borda.
//  - pertoDaBorda: nenhum topo de caixa dentro do mapa (alcançável ou não) tem a borda ao alcance de um pulo correndo a 7 m/s (o jogo é 6,4)
//  - alcance: andando e pulando a partir do chão dos spawns (conta estática exagerada, ver _bordas.mjs) não se cai fora do mapa
//  - física de verdade nos telhados da Arena e do Deserto: correndo e pulando para fora na beirada, fica dentro; e na Arena, sem a tampa,
//    o mesmo pulo saía (o teste pega o buraco)
// Rodar: node --test tests/bordas-pvp.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { abrirJogo, criarSala, noJogo } from './_jogo.mjs';
import { alcance, pertoDaBorda } from './_bordas.mjs';

const MAPAS = ['arena', 'dust', 'armazem', 'favela', 'neve', 'duna', 'miragem', 'vilarejo'];
let J;
before(async () => { J = await abrirJogo(); await criarSala(J.page, { mode: 'dm', map: 'arena', bots: 0 }); }, { timeout: 300000 });
after(async () => { await J?.fechar(); });

for (const id of MAPAS) test(`${id}: nenhum topo com a borda ao alcance do pulo, e do chão não se sai do mapa`, { timeout: 120000 }, async () => {
  const r = await noJogo(J.page, (T, [id, a, p]) => {
    T.buildMap(id);
    const alc = (0, eval)('(' + a + ')'), per = (0, eval)('(' + p + ')'), A = alc(T, 7), P = per(T, 7);
    return { saidas: A.saidas, alc: A.alc, perto: P.perto, bordas: P.bordas };
  }, [id, alcance.toString(), pertoDaBorda.toString()]);
  assert.deepEqual(r.perto, [], `${id}: topo perto da borda`);
  assert.deepEqual(r.saidas, [], `${id}: sai do mapa`);
  assert.ok(r.alc > 10, `${id}: a conta quase não andou (${r.alc} superfícies)`);
  assert.deepEqual(J.erros, []);
});

// corre pelo telhado até a beirada do lado da borda e pula para fora; devolve onde parou
const pulaDoTelhado = (id, casos, semTampa) => noJogo(J.page, (T, [id, casos, semTampa]) => {
  T.buildMap(id); const M = T.curMap(), COL = T.COL(), me = T.me, out = [];
  if (semTampa) for (const b of COL) if (b.minY >= 3.9 && (b.minX >= M.w / 2 - .01 || b.maxX <= -M.w / 2 + .01 || b.minZ >= M.d / 2 - .01 || b.maxZ <= -M.d / 2 + .01)) b.minY = b.maxY = -50;
  for (const [x, y, z0, zb] of casos) { // de z0 até a beirada zb, correndo em z para o lado da borda
    const s = Math.sign(zb - z0); T.S.players.get('h').prot = 1e12; T.S.phaseEnd = T.NOW + 600;
    me.pos.set(x, y + .05, z0); me.vel.set(0, 0, 0); me.alive = true; me.suicided = true; me.yaw = s < 0 ? 0 : Math.PI; me.pitch = 0; T.sim(.2);
    const y0 = me.pos.y; T.keys.KeyW = true;
    for (let k = 0; k < 300 && (me.pos.z - zb) * s < -.36; k++) T.sim(1 / 60);
    T.keys.Space = true; T.sim(.1); T.keys.Space = false; T.sim(1.5); T.keys.KeyW = false; T.sim(.5);
    out.push({ y0: +y0.toFixed(2), x: +me.pos.x.toFixed(2), y: +me.pos.y.toFixed(2), z: +me.pos.z.toFixed(2), d: M.d / 2 });
  }
  if (semTampa) T.buildMap(id);
  return out;
}, [id, casos, semTampa]);

test('Arena: do telhado (3,7 m) pulando para a borda de 4 m fica dentro; sem a tampa, saía', { timeout: 120000 }, async () => {
  const casos = [[-7, 3.7, -10, -17.25], [7, 3.7, 10, 17.25], [10, 3.3, -12, -17.25], [-10, 3.3, 12, 17.25]];
  for (const o of await pulaDoTelhado('arena', casos, false)) { assert.ok(o.y0 > 3.2, `não ficou no telhado: ${JSON.stringify(o)}`); assert.ok(Math.abs(o.z) < o.d, `saiu do mapa: ${JSON.stringify(o)}`); }
  const sem = await pulaDoTelhado('arena', casos.slice(0, 2), true);
  assert.ok(sem.every(o => Math.abs(o.z) > o.d), `sem a tampa o pulo devia sair (o teste não pega o buraco): ${JSON.stringify(sem)}`);
  assert.deepEqual(J.erros, []);
});

test('Deserto: do telhado dos casarões (4,8 m) pulando para a borda de 5 m fica dentro', { timeout: 120000 }, async () => {
  const casos = [[-18, 4.8, -20, -27.25], [18, 4.8, 20, 27.25], [20, 4.3, -17, -26.25], [-20, 4.3, 17, 26.25]];
  for (const o of await pulaDoTelhado('dust', casos, false)) { assert.ok(o.y0 > 4, `não ficou no telhado: ${JSON.stringify(o)}`); assert.ok(Math.abs(o.z) < o.d, `saiu do mapa: ${JSON.stringify(o)}`); }
  assert.deepEqual(J.erros, []);
});
