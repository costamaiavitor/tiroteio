// Bordas da Vila (sozinho: a Vila gasta muita memória no headless). Pedras da pedreira, telhados e caixas encostadas nos muros que
// fecham a área jogável deixavam subir neles e cair do lado de fora (a conta estática achava 866 saídas, quase todas pela pedreira e
// pelos distritos). Agora há um colisor invisível ('inv', a bala passa) de 3,4-3,6 m a 12 m em cima do muro externo do octógono, dos
// muros dos distritos e dos corredores até eles (VILA_TAMPA).
//  - alcance (conta estática exagerada de _bordas.mjs, 9,5 m/s): do chão das áreas não se cai fora
//  - física: um pulo artificial de 4,6 m colado no muro externo (lados reto e diagonal), indo para fora, não passa por cima dele
//  - entre áreas: com as portas fechadas, subindo nas coisas não se chega em outra área (pularia uma porta paga)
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

// entre áreas (12/2026): com as portas fechadas, de nenhum pedaço de chão se chega no de outra área subindo nas coisas e pulando muro
// (o muro do meio de 3,4 m, as sebes, as grades e os muros dos cantos), o que pularia uma porta paga. A mesma conta exagerada, mas na
// passagem para outro pedaço (caixa -> caixa e caixa -> chão) o caminho tem de estar livre (nada mais alto que o pulo no meio). Medido:
// nada até 12 m/s; a 14 m/s aparece o telhado da casa do Cemitério (D -> I, B...) e a 16 m/s os muros de 3,6 m dos cantos.
// Controle: uma escada de mentira (caixas de 1,1 e 2,3 m) encostada no muro do meio na Igreja (B) tem de ser achada (B -> F).
test('Vila: de uma área não se chega em outra sem passar pela porta (deslize a 9,5 m/s); com uma escada no muro do meio, acha', { timeout: 600000 }, async () => {
  const r = await noJogo(J.page, (T, a) => { const f = (0, eval)('(' + a + ')'), A = f(T, 9.5, { areas: true }), COL = T.COL();
    const esc = [{ minX: -1, maxX: 1, minY: 0, maxY: 1.1, minZ: -46, maxZ: -45 }, { minX: -1, maxX: 1, minY: 0, maxY: 2.3, minZ: -49.9, maxZ: -48.9 }]; COL.push(...esc);
    let B; try { B = f(T, 9.5, { areas: true }); } finally { COL.splice(COL.length - esc.length, esc.length); }
    return { areas: A.areas, zonas: A.zonas.length, com: B.areas.map(o => o.k), n: COL.length }; }, alcance.toString());
  assert.deepEqual(r.areas, [], 'pula uma porta paga');
  assert.ok(r.zonas >= 17, `pedaços de chão com área: ${r.zonas}`);
  assert.ok(r.com.includes('B->F'), `com a escada a conta devia achar B -> F: ${r.com.join(' ')}`);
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

// Água (12/2026): as caixas da água têm 1,2 m ('inv', a bala passa) e o pulo chega a ~1,21 m (1,15 m a 60 quadros por segundo; quase
// 1,21 m com muitos quadros por segundo) e a bem mais de uma caixa baixa ao lado: o jogador subia e ficava de pé em cima da água, onde
// o zumbi não chega. Agora, para o jogador, a água é parede até o céu e não tem chão em cima (zAgua no moveBody).
test('Vila: ninguém fica de pé em cima da água do lago (do chão a 500 quadros/s e de uma caixa de 0,5 m ao lado)', { timeout: 120000 }, async () => {
  const r = await noJogo(J.page, T => {
    const me = T.me, COL = T.COL(), out = [];
    const lago = COL.filter(b => b.ns && b.minY < .1 && Math.abs(b.maxY - 1.2) < .01 && b.minX >= 3.9 && b.maxX <= 20.1 && b.minZ >= 26 && b.maxZ <= 38).length;
    const pulo = (z0, y0, v, dt) => { T.S.players.get('h').prot = 1e12; me.alive = true; me.downed = false; me.pos.set(12, y0, z0); me.vel.set(0, 0, 0); me.yaw = Math.PI; T.sim(.2);
      const yIni = me.pos.y; me.vel.set(0, 7.3, v); me.onGround = false; let alto = 0; for (let t = 0; t < 1; t += dt) { me.vel.z = Math.max(me.vel.z, v * .5); T.sim(dt, dt); alto = Math.max(alto, me.pos.y); }
      return { v, dt, yIni: +yIni.toFixed(2), y: +me.pos.y.toFixed(3), z: +me.pos.z.toFixed(2), alto: +alto.toFixed(3) }; };
    for (const v of [3, 7.4]) out.push(pulo(26.5 - .34 - .05, 0, v, 1 / 500)); // a beira do lago em x = 12 é z = 26,5
    const esc = { minX: 11, maxX: 13, minY: 0, maxY: .5, minZ: 24, maxZ: 26.4 }; COL.push(esc);
    try { for (const v of [3, 5, 7.4]) out.push(pulo(25.5, .55, v, 1 / 60)); } finally { COL.splice(COL.indexOf(esc), 1); }
    T.sim(.2); return { lago, out };
  });
  assert.equal(r.lago, 3, 'as 3 caixas da água do lago');
  assert.ok(r.out[0].alto > 1.2, `a 500 quadros/s o pulo do chão passa de 1,2 m (o teste pega o caso): ${JSON.stringify(r.out[0])}`);
  for (const o of r.out) { assert.ok(o.y < 1, `ficou em cima da água: ${JSON.stringify(o)}`); assert.ok(o.z <= 26.5 - .33, `entrou na água: ${JSON.stringify(o)}`); }
  assert.ok(r.out.slice(2).every(o => o.yIni >= .49 && Math.abs(o.y - .5) < .01), `devia ficar na caixa de 0,5 m: ${JSON.stringify(r.out)}`);
  assert.deepEqual(J.erros, []);
});
