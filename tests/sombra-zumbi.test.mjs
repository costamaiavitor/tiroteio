// Onda 5: no Alto, zumbi só lança sombra quando ela pode aparecer na tela (ZSOMBRA / zSombraQuadro): o da frente lança; o que está
// atrás do jogador ou além da névoa não (a sombra dele não cai em nada que apareça). Com o corte desligado, todos lançam como antes.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { abrirJogo, criarSala, noJogo } from './_jogo.mjs';

let J;
before(async () => {
  J = await abrirJogo();
  await J.ctx.addInitScript(() => { try { localStorage.setItem('tiroteio.gfx', '"alto"'); localStorage.setItem('tiroteio.autofull', 'false'); } catch (e) { } });
  await J.page.reload({ waitUntil: 'load' });
  await J.page.waitForFunction(() => window.__T && !document.querySelector('#btnHost').disabled, null, { timeout: 60000 });
  await criarSala(J.page, { mode: 'zombies', map: 'sanatorio' });
}, { timeout: 420000 });
after(async () => { await J?.fechar(); });

test('Alto: sombra do zumbi da frente fica; a do de trás e a do que está além da névoa saem; sem o corte, todas', { timeout: 180000 }, async () => {
  const r = await noJogo(J.page, T => {
    const me = T.me; me.yaw = 0; me.pitch = 0; T.sim(.05); // olhando para -z
    const far = T.scene.fog.far, P = me.pos.clone(), lugar = { frente: [0, -8], tras: [0, 40], longe: [0, -(far + 22)] }, ids = {};
    for (const [k, [dx, dz]] of Object.entries(lugar)) { const id = T.Z.nextId; T.Z.toSpawn++; T.zSpawnOne(); const z = T.Z.zs.get(id); z.st = 'in'; z.speed = 0; z.body.onGround = true; z.body.pos.set(P.x + dx, P.y, P.z + dz); ids[k] = id; }
    for (const z of T.Z.zs.values()) if (!Object.values(ids).includes(z.id)) z.body.pos.set(P.x + 500, P.y, P.z + 500); // os outros bem longe
    for (const id of Object.values(ids)) { const z = T.Z.zs.get(id); z.speed = 0; }
    T.sim(1.2); for (const [k, [dx, dz]] of Object.entries(lugar)) T.Z.zs.get(ids[k]).body.pos.set(P.x + dx, P.y, P.z + dz); T.sim(.6);
    me.yaw = 0; me.pitch = 0; T.sim(.02);
    const cs = () => Object.fromEntries(Object.entries(ids).map(([k, id]) => { const zc = T.ZC.zs.get(id); let c = null; zc?.model.traverse(o => { if (o.isMesh && !o.userData.noShadow && c === null) c = o.castShadow; }); return [k, c]; }));
    T.ZSOMBRA.on = true; T.zSombraQuadro(); const com = cs();
    T.ZSOMBRA.on = false; T.zSombraQuadro(); const sem = cs(); T.ZSOMBRA.on = true;
    return { com, sem, far };
  });
  assert.equal(r.com.frente, true, 'o zumbi da frente perdeu a sombra');
  assert.equal(r.com.tras, false, 'o zumbi de trás continuou lançando sombra');
  assert.equal(r.com.longe, false, 'o zumbi além da névoa continuou lançando sombra');
  assert.deepEqual(r.sem, { frente: true, tras: true, longe: true }, 'sem o corte todos lançam sombra (como antes)');
  assert.deepEqual(J.erros, []);
});
