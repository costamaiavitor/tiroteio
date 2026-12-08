// Onda 6 (QA): os oito mapas do Mata-mata e das Rodadas. Para cada um: nenhum spawn dentro de caixa, a grade de navegação dos bots
// numa peça só (sem ilhas) com todos os spawns e os dois bomb sites nela, nenhum colisor invisível (toda caixa sólida tem face
// desenhada) e o jogador, andando de verdade (moveBody pelo tick) a partir de cada spawn em 8 direções, não sai do mapa nem cai.
// (A varredura completa — grade de pontos e alcance com pulo a partir dos spawns — fica em scratchpad/onda6/grade.mjs e bfs.mjs.)
// Rodar: node --test tests/mapas-pvp.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { abrirJogo, criarSala, noJogo } from './_jogo.mjs';

const MAPAS = ['arena', 'dust', 'armazem', 'favela', 'neve', 'duna', 'miragem', 'vilarejo'];
let J;
before(async () => { J = await abrirJogo(); await criarSala(J.page, { mode: 'dm', map: 'arena', bots: 0 }); }, { timeout: 300000 });
after(async () => { await J?.fechar(); });

for (const id of MAPAS) test(`${id}: spawns livres, navegação inteira, sites alcançáveis, sem parede invisível, sem sair do mapa`, { timeout: 300000 }, async () => {
  const r = await noJogo(J.page, (T, id) => {
    T.buildMap(id); T.scene.updateMatrixWorld(true);
    const M = T.curMap(), COL = T.COL(), N = T.NAV.nodes, THREE = T.THREE;
    const A = M.spawns, B = M.spawnsB || A.map(([x, z]) => [-x, -z]), sp = A.concat(B);
    const dentro = sp.filter(([x, z]) => COL.some(b => x + .34 > b.minX && x - .34 < b.maxX && z + .34 > b.minZ && z - .34 < b.maxZ && b.maxY > .05 && b.minY < 1.8));
    // componentes da grade dos bots
    const comp = new Int32Array(N.length).fill(-1); let nc = 0; const tam = [];
    for (let i = 0; i < N.length; i++) { if (comp[i] >= 0) continue; const q = [i]; comp[i] = nc; for (let h = 0; h < q.length; h++) for (const b of N[q[h]].n) if (comp[b] < 0) { comp[b] = nc; q.push(b); } tam.push(q.length); nc++; }
    const cs = new Set(sp.map(([x, z]) => comp[T.nearestNode(x, z, true)]));
    const ilhas = tam.filter((n, k) => !cs.has(k) && n >= 3).length;
    const sites = Object.entries(M.sites || {}).map(([k, s]) => [k, N.filter((n, i) => cs.has(comp[i]) && n.x > s[0] && n.x < s[1] && n.z > s[2] && n.z < s[3]).length]);
    // colisor sem face desenhada (raios de fora para dentro nos 4 lados e de cima)
    const ms = []; T.scene.traverse(o => { if ((o.isMesh || o.isInstancedMesh) && !o.isSprite) { let v = true; for (let p = o; p; p = p.parent) if (p.visible === false) v = false; if (v) ms.push(o); } });
    const rc = new THREE.Raycaster(), inv = [];
    for (const b of COL) {
      if (b.maxY <= .05 || b.maxY - b.minY > 25) continue;
      if (b.minY >= 5.9 && (Math.max(Math.abs(b.minX), Math.abs(b.maxX)) >= M.w / 2 - 1.5 || Math.max(Math.abs(b.minZ), Math.abs(b.maxZ)) >= M.d / 2 - 1.5)) continue; // tampa invisível de propósito em cima da borda (não dá para sair do mapa)
      if (b.minY >= 3.9 && (b.minX >= M.w / 2 - .01 || b.maxX <= -M.w / 2 + .01 || b.minZ >= M.d / 2 - .01 || b.maxZ <= -M.d / 2 + .01)) continue; // idem na Arena (borda de 4 m) e no Deserto (5 m): a tampa fica toda fora da área jogável, em cima do muro
      const cx = (b.minX + b.maxX) / 2, cy = Math.min((b.minY + b.maxY) / 2, b.minY + 1.2), cz = (b.minZ + b.maxZ) / 2, f = Math.min(b.maxX - b.minX, b.maxZ - b.minZ, 1);
      const vis = [[[b.minX - 3, cy, cz], [1, 0, 0]], [[b.maxX + 3, cy, cz], [-1, 0, 0]], [[cx, cy, b.minZ - 3], [0, 0, 1]], [[cx, cy, b.maxZ + 3], [0, 0, -1]], [[cx, b.maxY + 3, cz], [0, -1, 0]]]
        .some(([o, d]) => { rc.set(new THREE.Vector3(...o), new THREE.Vector3(...d)); rc.near = 2.75; rc.far = 3.25 + f; return rc.intersectObjects(ms, false).length > 0; });
      if (!vis) inv.push([b.minX, b.maxX, b.minY, b.maxY, b.minZ, b.maxZ].map(v => +v.toFixed(1)));
    }
    // anda de verdade a partir de cada spawn (8 direções, 3 s, com pulo na metade): fora do mapa ou caindo
    const me = T.me, fora = []; let andou = 0, tent = 0;
    const kf = T.BIND.cur.fwd[0]; T.keys[kf] = true; // W segurado (o teste não trava o mouse, então a tecla entra direto)
    for (const [x, z] of sp) for (let a = 0; a < 8; a++) {
      T.S.phaseEnd = T.NOW + 600; me.pos.set(x, .02, z); me.vel.set(0, 0, 0); me.onGround = false; me.alive = true; me.suicided = true; me.yaw = a * Math.PI / 4;
      T.sim(1.5); if (me.onGround) me.vel.y = 7.3; T.sim(1.5); tent++; if (Math.hypot(me.pos.x - x, me.pos.z - z) > 3) andou++;
      if (Math.abs(me.pos.x) > M.w / 2 + .1 || Math.abs(me.pos.z) > M.d / 2 + .1 || me.pos.y < -.5) fora.push([x, z, a, +me.pos.x.toFixed(1), +me.pos.y.toFixed(1), +me.pos.z.toFixed(1)]);
    }
    T.keys[kf] = false;
    return { dentro, comps: nc, ilhas, sites, inv, fora, n: N.length, andou: andou / tent };
  }, id);
  assert.deepEqual(r.dentro, [], `${id}: spawn dentro de caixa`);
  assert.equal(r.ilhas, 0, `${id}: ilhas na navegação (${r.comps} peças)`);
  for (const [k, n] of r.sites) assert.ok(n > 20, `${id}: bomb ${k} com ${n} nós alcançáveis`);
  assert.deepEqual(r.inv, [], `${id}: colisor sem desenho`);
  assert.deepEqual(r.fora, [], `${id}: saiu do mapa ou caiu`);
  assert.ok(r.andou > .5, `${id}: o jogador quase não andou (${r.andou})`);
  assert.deepEqual(J.erros, []);
});
