// zumbi-pro Fase 2: balanceamento das armas do modo zumbi (números no ZBAL, docs/zumbi-pro/armas.md) e sensação de tiro.
// Rodar: node --test --test-concurrency=1 tests/zumbi-pro-armas.test.mjs
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
process.env.ZV2_OBJ ||= '1'; process.env.ZV2_NOVO ||= '1';
const { abrirJogo, criarSala, noJogo } = await import('./_jogo.mjs');

let J;
after(async () => { await J?.fechar(); });

test('balanceamento: os números do ZBAL chegam às armas, à Caixa, à parede e ao Pack-a-Punch', { timeout: 180000 }, async () => {
  J = await abrirJogo(); await criarSala(J.page, { mode: 'zombies', map: 'sanatorio', zdiff: 1 });
  const r = await noJogo(J.page, T => {
    const W = T.W, B = T.ZBAL, p = T.S.players.get('h');
    const galil = T.ZD.wall.find(b => b.w === 'galil');
    // pesos da Caixa: conta 4000 sorteios com o inventário vazio
    const inv0 = { ...p.inv }; p.inv.primary = null; p.inv.secondary = null; const n = {}; for (let k = 0; k < 4000; k++) { const w = T.zBoxPick(p); n[w] = (n[w] || 0) + 1; } p.inv = inv0;
    return {
      ms: W.m1911_pap.splash, ms3: W.m1911_pap3.splash.dmg, python: [W.python.dmg, W.python.res], ray: W.raygun.rm,
      galil: galil?.cost, ursinho: [0, 3, 4, 5, 6, 7, 20].map(T.zChanceUrsinho),
      municao: [1, 2, 3].map(k => T.zPrecoMunicao(1000, k)), municaoParede: T.zPrecoMunicao(1000, false), custo: B.pap.custo,
      corrente: ['wunderwaffe_pap', 'wunderwaffe_pap2', 'wunderwaffe_pap3'].map(id => [W[id].chain.n, W[id].chain.r]),
      cone: ['thundergun', 'thundergun_pap', 'thundergun_pap2', 'thundergun_pap3'].map(id => T.zConeTrovao(W[id])[0]),
      caixa: { cz75: n.cz75 | 0, galil: n.galil | 0, python: n.python | 0 },
    };
  });
  assert.deepEqual(r.ms, { r: 2, dmg: 300, self: 20 }); assert.equal(r.ms3, 300 * 2.2);
  assert.deepEqual(r.python, [260, 48]); assert.equal(r.ray, .97); assert.equal(r.galil, 2000);
  assert.deepEqual(r.ursinho, [0, 0, .1, .15, .2, .3, .3]);
  assert.deepEqual(r.municao, [2500, 3500, 4500]); assert.equal(r.municaoParede, 500); assert.deepEqual(r.custo, [5000, 8000, 15000]);
  assert.deepEqual(r.corrente, [[14, 8], [18, 9], [22, 10]]); assert.deepEqual(r.cone, [14, 18, 21, 24]);
  assert.ok(r.caixa.cz75 > 0 && r.caixa.cz75 < r.caixa.galil * .6, 'peso 3 da CZ75 contra 8 da Galil: ' + JSON.stringify(r.caixa));
  assert.deepEqual(J.erros, []);
});

test('Faca Bowie: o host aceita o golpe de ZBAL.armas.bowie e corta acima dele', { timeout: 60000 }, async () => {
  const r = await noJogo(J.page, T => {
    const p = T.S.players.get('h'); p.bowie = true; T.Z.phase = 'round'; T.Z.toSpawn = 0;
    for (const z of [...T.Z.zs.values()]) T.Z.zs.delete(z.id);
    const id = T.Z.nextId; T.Z.toSpawn = 1; T.zSpawnOne(); T.Z.toSpawn = 0; const z = T.Z.zs.get(id); z.st = 'in'; z.hp = z.maxHp = 1e5;
    z.body.pos.set(p.pos[0] + 1, 0, p.pos[2]); p.ultDireto = 0;
    T.sim(.6); const h0 = z.hp; T.sendToHost({ t: 'zhit', v: id, dmg: 5000, z: 'body', w: 'knife' }); T.sim(1 / 60); const tirou = h0 - z.hp;
    T.Z.zs.delete(id); p.bowie = false; return { tirou, bowie: T.ZBAL.armas.bowie, anom: p.anom?.by, pos: p.pos, zp: [z.body.pos.x, z.body.pos.y, z.body.pos.z], alive: p.alive, downed: p.downed, st: z.st };
  });
  assert.ok(r.tirou > 0 && r.tirou <= r.bowie * 1.001, JSON.stringify(r));
  assert.deepEqual(J.erros, []);
});

test('rajada das automáticas abre a mira no zumbi (antes o recuo era só desenho)', { timeout: 60000 }, async () => {
  const r = await noJogo(J.page, T => {
    const G = T.G, w = T.W.mg42; G.cur = 'mg42'; G.ads = 0; G.lastShot = window.__simNow;
    G.shots = 1; const s1 = T.calcSpread(w); G.shots = 9; const s9 = T.calcSpread(w); G.shots = 40; const s40 = T.calcSpread(w); G.shots = 0;
    return { s1, s9, s40, A: T.ZBAL.armas.abre };
  });
  assert.ok(r.s9 > r.s1 * 1.5, JSON.stringify(r)); assert.ok(Math.abs(r.s40 - r.s9) < 1e-9, 'teto em max tiros');
  assert.deepEqual(J.erros, []);
});

test('escopeta: "na cabeça" só com a maior parte do dano na cabeça; Duplas com Double Tap não perdem tiros no host', { timeout: 60000 }, async () => {
  const r = await noJogo(J.page, T => {
    const W = T.W, o = {};
    o.esc = [T.zZonaDoTiro({ zone: 'head', dmg: 800, hd: 150 }, W.spas), T.zZonaDoTiro({ zone: 'head', dmg: 800, hd: 500 }, W.spas), T.zZonaDoTiro({ zone: 'head', dmg: 100, hd: 100 }, W.m1911)];
    // Duplas: cadência das duas mãos com Double Tap (intervalo / 2 × 0,75), 90 tiros num zumbi (os dois pentes da Five-seven PaP 3)
    const p = T.S.players.get('h'); T.Z.phase = 'round'; T.Z.toSpawn = 0; for (const z of [...T.Z.zs.values()]) T.Z.zs.delete(z.id);
    p.inv.secondary = 'fiveseven'; p.perks = ['dt']; const id = T.Z.nextId; T.Z.toSpawn = 1; T.zSpawnOne(); T.Z.toSpawn = 0; const z = T.Z.zs.get(id);
    z.st = 'in'; z.hp = z.maxHp = 1e7; z.body.pos.set(p.pos[0] + 2, 0, p.pos[2]); z.speed = 0;
    const dano = ak => { z.tb = {}; const h0 = z.hp; T.sim(1); for (let k = 0; k < 90; k++) { T.sendToHost({ t: 'zhit', v: id, dmg: 50, z: 'body', w: 'fiveseven', ...(ak ? { ak: 1 } : null) }); if (k % 4 === 3) T.sim(4 * W.fiveseven.rate * .75 / 2); } /* de 4 em 4: o T.sim anda em quadros de 1/60 s */ return h0 - z.hp; };
    o.sem = dano(false); o.com = dano(true); T.Z.zs.delete(id); p.perks = []; return o;
  });
  assert.deepEqual(r.esc, ['body', 'head', 'head']);
  assert.ok(r.com >= 90 * 50 * .95, 'Duplas: quase todos os 90 tiros valem: ' + JSON.stringify(r));
  assert.ok(r.sem < r.com, 'sem a marca das Duplas o host continua cortando a cadência dobrada: ' + JSON.stringify(r));
  assert.deepEqual(J.erros, []);
});

test('sensação: coice de câmera por peso da arma (escopeta e precisão mais que SMG); nada com "reduzir movimento"', { timeout: 60000 }, async () => {
  const r = await noJogo(J.page, T => {
    const W = T.W, c = id => T.zCoiceCamera(W[id], id);
    return { pesos: ['m1911', 'mp40', 'galil', 'mg42', 'spas', 'dragunov', 'law', 'raygun'].map(id => T.zPesoArma(W[id])),
      smg: c('mp40'), esc: c('spas'), prec: c('dragunov'), teto: T.ZBAL.armas.camera.teto };
  });
  assert.deepEqual(r.pesos, ['pistola', 'smg', 'fuzil', 'lmg', 'escopeta', 'precisao', 'explosivo', 'maravilha']);
  assert.ok(r.esc > r.smg * 2 && r.prec > r.smg * 2, JSON.stringify(r));
  await J.page.emulateMedia({ reducedMotion: 'reduce' });
  const rm = await noJogo(J.page, T => T.zCoiceCamera(T.W.spas, 'spas'));
  await J.page.emulateMedia({ reducedMotion: 'no-preference' });
  assert.equal(rm, 0);
  assert.deepEqual(J.erros, []);
});

test('HUD: o nome da arma com PaP II e III tem a cor do nível', { timeout: 60000 }, async () => {
  const r = await noJogo(J.page, T => {
    const G = T.G, out = {};
    for (const id of ['mp40_pap', 'mp40_pap2', 'mp40_pap3']) { G.inv.primary = id; G.ammo[id] = { mag: 10, res: 10 }; T.equip(id, true); T.sim(.3); const e = document.querySelector('#ammo .wn'); out[id] = [e?.textContent, e?.style.color || '']; }
    return out;
  });
  assert.equal(r.mp40_pap[1], ''); assert.notEqual(r.mp40_pap2[1], ''); assert.notEqual(r.mp40_pap3[1], ''); assert.notEqual(r.mp40_pap2[1], r.mp40_pap3[1]);
  assert.match(r.mp40_pap3[0], /III/);
  assert.deepEqual(J.erros, []);
});

test('F4: cão, Carniceiro, drops e nuvem leem o ZBAL; o teto de velocidade é o cão mais rápido de cada dificuldade', { timeout: 180000 }, async () => {
  if (!J) { J = await abrirJogo(); await criarSala(J.page, { mode: 'zombies', map: 'sanatorio', zdiff: 1 }); }
  const r = await noJogo(J.page, T => {
    const B = T.ZBAL, teto = T.ZDIFF.map(d => +(B.cao.vel[1] * Math.min(d.spd, B.cao.spdMax)).toFixed(1));
    const vel = [], hp = [], r0 = T.Z.round, dr0 = T.Z.dogRound; T.Z.round = 10; T.Z.dogRound = true;
    for (let k = 0; k < 12; k++) { const n0 = new Set(T.Z.zs.keys()); if (!T.zSpawnOne(0)) continue; for (const [id, z] of T.Z.zs) if (!n0.has(id) && z.dog) { vel.push(z.speed); hp.push(z.hp); T.Z.zs.delete(id); } }
    T.Z.round = r0; T.Z.dogRound = dr0;
    return { teto, velMax: B.tamanho.velMax, vel: [Math.min(...vel), Math.max(...vel)], hp: [...new Set(hp)], n: vel.length, spd: T.zDf().spd, k: T.zHpK(10) };
  });
  assert.deepEqual(r.teto, r.velMax, 'velMax do ZBAL = cão mais rápido de cada dificuldade');
  assert.ok(r.n > 0, 'nasceu algum cão');
  assert.ok(r.vel[0] >= 5.6 * Math.min(r.spd, 1.05) - 1e-9 && r.vel[1] <= 6.1 * Math.min(r.spd, 1.05) + 1e-9, JSON.stringify(r.vel));
  assert.deepEqual(r.hp, [Math.round(Math.min(1800, 150 + 50 * 10) * r.k)]);
  assert.deepEqual(J.erros, []);
});

test('F4: partida nova e renascer não herdam a vida mostrada da anterior (barra cheia, sem vinheta)', { timeout: 180000 }, async () => {
  if (!J) { J = await abrirJogo(); await criarSala(J.page, { mode: 'zombies', map: 'sanatorio', zdiff: 1 }); }
  const r = await noJogo(J.page, T => {
    const o = {}; T.ZC.hpS = 0; T.me.alive = false; T.sim(.1); o.morto = T.ZC.hpS;
    T.me.alive = true; T.sim(1 / 60); o.renasce = Math.round(T.ZC.hpS); return o;
  });
  assert.equal(r.morto, null);
  assert.equal(r.renasce, 100, 'renasce com a vida cheia na barra');
  assert.deepEqual(J.erros, []);
});

test('F4: os números escritos no texto de cada dificuldade são os do jogo (golpe máximo, volta da vida, pontos iniciais)', { timeout: 180000 }, async () => {
  if (!J) { J = await abrirJogo(); await criarSala(J.page, { mode: 'zombies', map: 'sanatorio', zdiff: 1 }); }
  const r = await noJogo(J.page, T => {
    const z0 = T.S.st.zdiff, L = [];
    for (let d = 0; d < 4; d++) { T.S.st.zdiff = d; const D = T.zDf(), t = D.desc || '';
      const golpe = t.match(/no máximo (\d+)/), volta = t.match(/volta (\d+(?:[.,]\d+)?) s/), pts = t.match(/(\d+) pontos iniciais|começa com (\d+) pontos/);
      L.push({ d, golpe: golpe && [+golpe[1], T.ZBAL.comum.danoMax], volta: volta && [+volta[1].replace(',', '.'), D.regen], pts: pts && [+(pts[1] || pts[2]), D.pts] }); }
    T.S.st.zdiff = z0; return L;
  });
  for (const x of r) for (const k of ['golpe', 'volta', 'pts']) if (x[k]) assert.equal(x[k][0], x[k][1], `dificuldade ${x.d}, ${k}`);
  assert.ok(r.some(x => x.golpe) && r.some(x => x.pts), JSON.stringify(r));
});
