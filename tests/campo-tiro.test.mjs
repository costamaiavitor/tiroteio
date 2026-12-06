// Campo de tiro: abre solo e offline pelo abrirCampoTiro(), os alvos levam o dano da partida (cabeça, colete, queda pela
// distância), as placas caem e voltam, os alvos móveis andam, a estação equipa arma do Zumbi com Pack-a-Punch e acessórios,
// e nada disso dá XP. Rodar: node --test tests/campo-tiro.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { abrirJogo, noJogo } from './_jogo.mjs';

let J;
before(async () => {
  J = await abrirJogo();
  await noJogo(J.page, T => T.abrirCampoTiro({ arma: 'ak47' }));
  await J.page.waitForFunction(() => window.__T.CAMPO.on && window.__T.me.alive && window.__T.G.cur === 'ak47', null, { timeout: 180000 });
  await noJogo(J.page, T => { window.__simNow = T.NOW; T.sim(.1); }); /* relógio travado: só T.sim anda */
}, { timeout: 240000 });
after(async () => { await J?.fechar(); });

// mira a câmera num ponto e atira uma vez (sem dispersão, para o teste não depender da sorte)
const tiro = (id, y, extra) => noJogo(J.page, (T, { id, y, extra }) => {
  const a = T.CAMPO.mapa.get(id); T.me.vel.set(0, 0, 0);
  if (extra) Object.assign(T.CAMPO.op, extra);
  const c = T.me.pos.clone(); c.y += T.me.eye + (T.me.stepOff || 0); const dx = a.pos.x - c.x, dy = y - c.y, dz = a.pos.z - c.z;
  T.me.yaw = Math.atan2(-dx, -dz); T.me.pitch = Math.atan2(dy, Math.hypot(dx, dz)); T.G.punchP = T.G.punchY = 0; T.sim(.05);
  const sp = T.W[T.G.cur].spread, ss = T.W[T.G.cur].sspread; T.W[T.G.cur].spread = 0; T.W[T.G.cur].sspread = 0; T.G.shots = 0;
  const hp0 = a.hp; T.shoot(); T.W[T.G.cur].spread = sp; T.W[T.G.cur].sspread = ss;
  return { hp0, hp: a.hp, vivo: a.vivo, ult: T.CAMPO.st.ult, tipo: a.tipo };
}, { id, y, extra });

test('campo abre offline, sem bots, com os alvos e o mapa próprio', { timeout: 60000 }, async () => {
  const r = await noJogo(J.page, T => ({ map: T.curMap().name, mode: T.S.st.mode, bots: [...T.S.players.values()].filter(p => p.isBot).length, peer: !!T.NET.peer,
    tipos: T.CAMPO.alvos.reduce((o, a) => (o[a.tipo] = (o[a.tipo] || 0) + 1, o), {}), moveis: T.CAMPO.alvos.filter(a => a.movel).length, lobby: !!T.MAPS.campo && true }));
  assert.equal(r.map, 'Campo de Tiro'); assert.equal(r.mode, 'dm'); assert.equal(r.bots, 0); assert.equal(r.peer, false);
  assert.ok(r.tipos.boneco >= 20 && r.tipos.placa >= 6 && r.tipos.zumbi >= 6, JSON.stringify(r.tipos)); assert.equal(r.moveis, 3);
});

test('dano igual ao da partida: cabeça, colete e queda pela distância; sem XP', { timeout: 60000 }, async () => {
  const xp0 = await noJogo(J.page, T => JSON.stringify([T.PROF.data?.xp, T.PROF.data?.txp, Object.values(T.PROF.data?.st || {}).reduce((a, b) => a + b, 0), T.PROF.data?.cases, T.PROF.data?.wxp?.ak47]));
  await noJogo(J.page, T => { T.me.pos.set(-12.8, 0, 57.6); T.sim(.2); });
  const ids = await noJogo(J.page, T => T.CAMPO.alvos.slice(0, 5).map(a => a.id)); /* raia 1: 5, 10, 25, 50 e 100 m */
  const cab = await tiro(ids[1], 1.64, { arm: 0 });
  assert.equal(cab.vivo, false, 'AK na cabeça a 10 m sem capacete mata');
  assert.equal(cab.ult.zona, 'head');
  await noJogo(J.page, T => { T.CAMPO.op.arm = 2; T.ctLevantaTodos(); });
  const corpo = await tiro(ids[3], 1.15);
  const w = await noJogo(J.page, T => T.W.ak47);
  const cheio = w.dmg * Math.pow(w.rm, corpo.ult.dist / 10); /* o shoot mede a distância pelo raio (um pouco maior que a do chão) */
  assert.ok(Math.abs(corpo.hp0 - corpo.hp - Math.round(cheio * w.pen)) <= 1, `colete: ${corpo.hp0 - corpo.hp} vs ${Math.round(cheio * w.pen)}`);
  assert.ok(corpo.ult.ar > 0, 'mostra quanto o colete absorveu');
  const perto = await tiro(ids[0], 1.15), longe = await tiro(ids[4], 1.15);
  assert.ok(perto.hp0 - perto.hp > longe.hp0 - longe.hp, 'a 100 m o dano é menor que a 5 m');
  const st = await noJogo(J.page, T => T.CAMPO.st);
  assert.equal(st.tiros, 4); assert.equal(st.acertos, 4); assert.equal(st.cabeca, 1); assert.equal(st.abates, 1); assert.equal(st.stk, 1);
  const xp1 = await noJogo(J.page, T => { T.grantXP?.(500); return JSON.stringify([T.PROF.data?.xp, T.PROF.data?.txp, Object.values(T.PROF.data?.st || {}).reduce((a, b) => a + b, 0), T.PROF.data?.cases, T.PROF.data?.wxp?.ak47]); });
  assert.equal(xp1, xp0, 'o campo não mexe em XP, estatísticas nem nível de arma');
  await noJogo(J.page, T => { T.CAMPO.op.arm = 0; T.ctLevantaTodos(); });
});

test('placa cai e volta; alvo móvel anda; granada e C4 machucam os alvos', { timeout: 60000 }, async () => {
  const pl = await noJogo(J.page, T => T.CAMPO.alvos.find(a => a.tipo === 'placa').id);
  await noJogo(J.page, (T, id) => { T.ctLevantaTodos(); const a = T.CAMPO.mapa.get(id); T.me.pos.set(a.pos.x, 0, 57.6); T.me.vel.set(0, 0, 0); T.sim(.2); }, pl);
  const r = await tiro(pl, 1.3);
  assert.equal(r.vivo, false, 'a placa caiu');
  const volta = await noJogo(J.page, (T, id) => { T.sim(3); return T.CAMPO.mapa.get(id).vivo; }, pl);
  assert.equal(volta, true, 'a placa levantou');
  const mv = await noJogo(J.page, T => { const a = T.CAMPO.alvos.find(q => q.movel); T.CAMPO.op.vel = 6; const x0 = a.pos.x; T.sim(.3); return [x0, a.pos.x]; });
  assert.ok(Math.abs(mv[1] - mv[0]) > .3, 'o alvo móvel andou');
  const g = await noJogo(J.page, T => {
    const zs = T.CAMPO.alvos.filter(a => Math.hypot(a.pos.x - 33, a.pos.z - 36) < 4); zs.forEach(a => { a.hp = a.max; });
    T.srvHE(new T.THREE.Vector3(33, .2, 36), 'h', 'he'); return zs.map(a => a.hp < a.max);
  });
  assert.ok(g.length >= 3 && g.every(Boolean), 'a HE pegou os alvos das granadas');
  const c4 = await noJogo(J.page, T => { const a = T.CAMPO.alvos.find(q => Math.hypot(q.pos.x - 31, q.pos.z - 16.5) < .1); a.hp = a.max; const n = T.ctExplosao(new T.THREE.Vector3(31, 0, 20), 'c4'); return [n, a.hp, a.vivo]; });
  assert.ok(c4[0] >= 3 && !c4[2], 'a C4 derrubou o boneco a 3,5 m e pegou os outros');
});

test('estação: arma do Zumbi com PaP, acessórios, Pistolas Duplas e skin pelo caminho da partida', { timeout: 90000 }, async () => {
  const r = await noJogo(J.page, T => {
    T.CAMPO.sel = 'galil'; T.CAMPO.pap = 2; T.CAMPO.att.galil = ['mag_ext1', 'optic_holo']; T.ctEquipar(); T.sim(.5);
    const a = { cur: T.G.cur, inv: T.S.players.get('h').inv.primary, att: T.attOn(T.G.cur), mag: T.wMag(T.G.cur), magBase: T.W.galil_pap2.mag };
    T.CAMPO.sel = 'glock'; T.CAMPO.pap = 0; T.CAMPO.att.glock = ['akimbo']; T.CAMPO.sk.glock = 'floresta'; T.ctEquipar(); T.sim(.5);
    return { ...a, cur2: T.G.cur, ak: T.attOn('glock'), sk: T.skinOf('glock') };
  });
  assert.equal(r.cur, 'galil_pap2'); assert.equal(r.inv, 'galil_pap2');
  assert.deepEqual(r.att, ['mag_ext1', 'optic_holo']); assert.equal(r.mag, Math.round(r.magBase * 1.25));
  assert.equal(r.cur2, 'glock'); assert.deepEqual(r.ak, ['akimbo']); assert.equal(r.sk, 'floresta');
  const inf = await noJogo(J.page, T => { T.CAMPO.op.inf = true; const a = T.G.ammo.glock; a.mag = 1; T.sim(.1); return a.mag === T.wMag('glock'); });
  assert.ok(inf, 'munição infinita enche o pente');
  assert.deepEqual(J.erros, []);
});

test('estação tem Butterfly e Claymore; a Claymore explode perto do boneco; a flash cega os alvos que olham para ela', { timeout: 90000 }, async () => {
  const r = await noJogo(J.page, T => {
    const eq = T.ctListas().eq.flatMap(([, ids]) => ids);
    T.CAMPO.sel = 'karambit'; T.ctEquipar(); T.sim(.5);
    const faca = { cur: T.G.cur, faca: T.CAMPO.faca };
    T.CAMPO.sel = 'knife'; T.ctEquipar(); T.sim(.3);
    T.CAMPO.sel = 'clay'; T.ctEquipar(); T.sim(.5); T.G.switchEnd = 0;
    T.ctLevantaTodos(); const a = T.CAMPO.alvos.find(q => q.tipo === 'boneco'); a.hp = a.max;
    T.me.pos.set(a.pos.x, 0, a.pos.z - 2.2); T.me.yaw = Math.PI; T.me.pitch = 0; T.me.vel.set(0, 0, 0); T.sim(.3); T.G.nextFire = 0;
    T.throwNade(false); const posta = T.CAMPO.clays.length; T.sim(1.5);
    const clay = { cur: T.G.cur, posta, depois: T.CAMPO.clays.length, dano: a.max - a.hp };
    T.ctLevantaTodos(); T.ctIr('granadas'); T.sim(.3);
    const alvos = T.CAMPO.alvos.filter(q => Math.hypot(q.pos.x - 33, q.pos.z - 36) < 5); alvos.forEach(q => { q.cego = 0; });
    T.flashBang({ pos: new T.THREE.Vector3(33, .3, 39) });
    return { eq, faca, clay, cegos: alvos.filter(q => q.cego > T.NOW).length, n: alvos.length, ult: T.CAMPO.st.ult?.zona };
  });
  assert.ok(r.eq.includes('karambit') && r.eq.includes('clay'), JSON.stringify(r.eq));
  assert.deepEqual(r.faca, { cur: 'knife', faca: 'karambit' });
  assert.equal(r.clay.cur, 'clay'); assert.equal(r.clay.posta, 1); assert.equal(r.clay.depois, 0, 'a Claymore explodiu');
  assert.ok(r.clay.dano > 0, 'a Claymore machucou o boneco');
  assert.ok(r.cegos >= 2 && r.n >= 3, `cegos ${r.cegos}/${r.n}`); assert.equal(r.ult, 'flash');
  assert.deepEqual(J.erros, []);
});
