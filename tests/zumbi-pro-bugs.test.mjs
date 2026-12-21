// zumbi-pro, Fase 1: um teste por bug corrigido (cada um falhava antes da correção). Rodar: node --test tests/zumbi-pro-bugs.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { abrirJogo, criarSala, noJogo } from './_jogo.mjs';

let J;
before(async () => { J = await abrirJogo(); await criarSala(J.page, { mode: 'zombies', map: 'sanatorio', zdiff: 1 }); }, { timeout: 240000 });
after(async () => { await J?.fechar(); });

const limpa = T => { for (const z of [...T.Z.zs.values()]) T.zKill(z, null, 'body', 'nuke', false, true); T.Z.toSpawn = 0; T.Z.reQ = []; T.Z.bossQ = 0; T.Z.mixN = 0; T.Z.dogRound = false; T.Z.mistaCaes = 0; };

test('F1-01: Carniceiro e cão sem lugar no anel nascem numa janela depois de algumas tentativas (a rodada não para)', { timeout: 120000 }, async () => {
  const r = await noJogo(J.page, (T, f) => {
    eval('var limpa = ' + f);
    const p = T.S.players.get('h'), pos0 = p.pos.slice(); limpa(T);
    T.Z.phase = 'round'; T.Z.round = 12; p.pos = [900, 0, 900]; // longe de qualquer chão: o anel de 9–16 m não tem célula válida
    const o = {};
    for (const caso of ['boss', 'cao']) {
      limpa(T); T.Z.toSpawn = 3; if (caso === 'boss') { T.Z.bossQ = 1; T.Z.bossAt = 3; } else T.Z.dogRound = true;
      T.Z.spFalha = 0; const tent = []; for (let k = 0; k < 10; k++) { const a = T.Z.nextId, ok = T.zSpawnOne(); tent.push(ok); if (ok) { const z = T.Z.zs.get(a); o[caso + 'Sala'] = T.zRoomAt(z.body.pos.x, z.body.pos.z); o[caso + 'Tipo'] = caso === 'boss' ? z.kind : z.dog; break; } }
      o[caso] = tent;
    }
    limpa(T); p.pos = pos0; return o;
  }, limpa.toString());
  const falhas = n => Array(n).fill(false).concat(true);
  assert.deepEqual(r.boss, falhas(5), 'Carniceiro: 5 tentativas sem lugar e a 6ª nasce ' + JSON.stringify(r));
  assert.equal(r.bossTipo, 6); assert.ok(r.bossSala, 'nasceu dentro de uma área do mapa');
  assert.deepEqual(r.cao, falhas(5), 'cão: idem'); assert.equal(r.caoTipo, true);
  assert.deepEqual(J.erros, []);
});

test('F1-02: arma pronta no Pack-a-Punch espera o dono caído e, vencido o prazo, volta para ele (antes sumia em 15 s)', { timeout: 120000 }, async () => {
  const r = await noJogo(J.page, T => {
    const p = T.S.players.get('h'); p.dwEnd = 1e12; T.Z.phase = 'break'; T.Z.phaseEnd = 1e12;
    p.inv.primary = null; T.Z.pap = { st: 'ready', user: 'h', w: 'mp40_pap', t: window.__simNow + T.ZBAL.pap.esperaPronta, slot: 'primary' };
    p.downed = true; p.bleedAt = 1e12; T.sim(60); const caido = T.Z.pap.st;
    p.downed = false; T.sim(T.ZBAL.pap.esperaCaido - 1); const levantou = T.Z.pap.st; T.sim(2);
    const o = { caido, levantou, fim: T.Z.pap.st, arma: p.inv.primary };
    T.Z.phaseEnd = window.__simNow + 1; return o;
  });
  assert.deepEqual(r, { caido: 'ready', levantou: 'ready', fim: 'idle', arma: 'mp40_pap' });
  assert.deepEqual(J.erros, []);
});

test('F1-03: escopeta com o gatilho segurado desde o fim do pente recarrega até encher (antes parava no 1º cartucho)', { timeout: 120000 }, async () => {
  await J.page.evaluate(() => { const cv = document.querySelector('canvas'); Object.defineProperty(document, 'pointerLockElement', { get: () => cv, configurable: true }); });
  const r = await noJogo(J.page, T => {
    const p = T.S.players.get('h'), o = {};
    for (const z of [...T.Z.zs.values()]) T.zKill(z, null, 'body', 'nuke', false, true); T.Z.toSpawn = 0; T.Z.phase = 'break'; T.Z.phaseEnd = 1e12;
    for (const id of ['spas', 'stakeout']) {
      p.inv.primary = id; T.G.inv.primary = id; T.equip(id, true); T.sim(1);
      const am = T.G.ammo[id] || (T.G.ammo[id] = { mag: 0, res: 40 }); am.mag = 0; am.res = 40;
      T.inputDown('Mouse0'); T.G.trigger = false; T.G.reload = null; T.G.reloadEnd = 0; T.startReload(); T.sim(8);
      o[id] = [am.mag, T.W[id].mag]; T.inputUp('Mouse0'); T.sim(.2);
    }
    return o;
  });
  for (const [id, [mag, cheio]] of Object.entries(r)) assert.equal(mag, cheio, `${id}: pente cheio com o gatilho segurado`);
  assert.deepEqual(J.erros, []);
});

test('F1-04/05: reconectar mantém bebidas, Bowie e a arma do Pack-a-Punch; caído que sai volta só com os pontos; Quick Revive com o parceiro saindo', { timeout: 120000 }, async () => {
  const r = await noJogo(J.page, T => {
    const o = {}, rk = 'abcdef0123456789';
    for (const z of [...T.Z.zs.values()]) T.zKill(z, null, 'body', 'nuke', false, true); T.Z.toSpawn = 0; T.Z.phase = 'round';
    const entra = () => { const c = { open: true, out: [], send(m) { this.out.push(m); }, close() { this.open = false; }, peerConnection: null }; T.srvOnData(c, { t: 'join', v: 2, pv: 10, name: 'Volta', rk }); return [c, T.S.players.get(c.pid)]; };
    let [c, q] = entra(); q.alive = true; q.downed = false;
    q.perks = ['jug', 'speed']; q.maxHp = 250; q.bowie = true; q.money = 7777; q.inv.primary = null; q.inv.secondary = 'm1911';
    T.Z.pap = { st: 'ready', user: q.id, w: 'mp40_pap', t: window.__simNow + 20, slot: 'primary' };
    T.srvDrop(c); o.papLivre = T.Z.pap.st;
    [c, q] = entra(); o.volta = { perks: q.perks.slice().sort(), mh: q.maxHp, bowie: q.bowie, prim: q.inv.primary, money: q.money };
    // caído que sai: volta só com os pontos
    q.alive = true; q.downed = true; q.inv.primary = 'galil'; q.money = 4321; T.srvDrop(c); [c, q] = entra();
    o.caido = { prim: q.inv.primary, money: q.money, alive: q.alive };
    // Quick Revive: o host cai com o parceiro na sala; o parceiro sai: o host levanta sozinho
    q.alive = true; q.downed = false; const h = T.S.players.get('h'); h.dwEnd = 0; h.perks = ['qr']; h.alive = true; h.downed = false; T.Z.phase = 'round';
    T.zHurt(h, 9999); o.qr0 = [h.downed, h.selfRev > 0];
    T.srvDrop(c); o.qr1 = [T.S.phase, h.selfRev > 0]; T.sim(7); o.qr2 = [h.downed, T.S.phase];
    h.dwEnd = 1e12; return o;
  });
  assert.equal(r.papLivre, 'idle', 'o Pack-a-Punch fica livre para os outros');
  assert.deepEqual(r.volta, { perks: ['jug', 'speed'], mh: 250, bowie: true, prim: 'mp40_pap', money: 7777 });
  assert.equal(r.caido.prim, 'm1911', 'caído que sai volta com a pistola inicial'); assert.equal(r.caido.money, 4321);
  assert.deepEqual(r.qr0, [true, false], 'com o parceiro na sala, o Quick Revive não levanta sozinho');
  assert.notEqual(r.qr1[0], 'over', 'a partida não acaba quando o parceiro sai'); assert.equal(r.qr1[1], true);
  assert.equal(r.qr2[0], false, 'levantou sozinho');
  assert.deepEqual(J.erros, []);
});

test('F1-06: Max Ammo no cliente enche a Semtex de quem usa Semtex (antes punha 4 HE até chegar o inventário do host)', { timeout: 60000 }, async () => {
  const r = await noJogo(J.page, T => {
    const G = T.G, o = {};
    G.inv.he = 0; G.inv.semtex = 1; T.onMsg({ t: 'zpwr', k: 'max', by: 'h' }); o.semtex = [G.inv.he | 0, G.inv.semtex];
    G.inv.semtex = 0; G.inv.he = 1; T.onMsg({ t: 'zpwr', k: 'max', by: 'h' }); o.he = [G.inv.he, G.inv.semtex | 0];
    return o;
  });
  assert.deepEqual(r, { semtex: [0, 4], he: [4, 0] });
  assert.deepEqual(J.erros, []);
});

test('F1-07: preço da Caixa vem de um lugar só (ZBAL.precos): o texto do F e a cobrança do host mudam juntos', { timeout: 60000 }, async () => {
  const r = await noJogo(J.page, T => {
    const p = T.S.players.get('h'), L = T.ZD.boxes[T.Z.box.loc], c0 = T.ZBAL.precos.caixa; T.ZBAL.precos.caixa = 777;
    T.Z.box.st = 'idle'; T.ZC.box.st = 'idle'; T.Z.fire = 0; T.ZC.fire = 0;
    p.pos = [L.x + L.n[0] * 1.2, 0, L.z + L.n[1] * 1.2]; T.me.pos.set(p.pos[0], 0, p.pos[2]); T.sim(.2);
    const txt = T.ZC.act?.k === 'box' ? T.ZC.act.txt : String(T.ZC.act?.k);
    p.money = 1000; T.sendToHost({ t: 'use', k: 'box', c: 777 }); T.sim(.1); const pago = 1000 - p.money;
    T.ZBAL.precos.caixa = c0; T.sim(5); return { txt, pago };
  });
  assert.match(r.txt, /\[777\]/); assert.equal(r.pago, 777);
  assert.deepEqual(J.erros, []);
});

test('F1-08: "segurar" uma área vale na sala inteira e não através da parede', { timeout: 60000 }, async () => {
  const r = await noJogo(J.page, T => {
    const Zn = T.CAMP_OBJ['SB.2'].zona, q = x => ({ pos: [x[0], 0, x[1]] });
    return { centro: ['SA.2', 'SB.2'].map(k => T.zRoomAt(T.CAMP_OBJ[k].zona.x, T.CAMP_OBJ[k].zona.z) === T.CAMP_OBJ[k].zona.sala),
      teatro: T.zRoomAt(23, 23), noTeatro: T.campNaZona(q([23, 23]), Zn), meioDaAla: T.campNaZona(q([9, 34]), Zn) };
  });
  assert.deepEqual(r.centro, [true, true]);
  assert.notEqual(r.teatro, 'J'); assert.equal(r.noTeatro, false, 'do Teatro, atrás da parede, não conta');
  assert.equal(r.meioDaAla, true, 'no meio da Ala Psiquiátrica conta');
});

test('F1-11/12: recomeço zera a barra de vida baixa e a seta da Caixa; cada Carniceiro tem o seu anel', { timeout: 180000 }, async () => {
  const r = await noJogo(J.page, T => {
    const o = {}; T.ZC.hpS = 3; T.ZC.hpTg = 3; T.ZC.boxT = -1e9; T.ZC.gone.add(424242);
    T.S.st = { ...T.S.st, zmode: 'classico' }; T.srvStartMatch(); T.sim(2);
    o.hpS = T.ZC.hpS; o.boxRecente = window.__simNow - T.ZC.boxT < 15; o.gone = T.ZC.gone.has(424242);
    T.Z.phase = 'round'; T.Z.toSpawn = 0; for (const z of [...T.Z.zs.values()]) T.Z.zs.delete(z.id);
    for (let k = 0; k < 2; k++) { T.Z.bossQ = 1; T.Z.bossAt = 1; T.Z.toSpawn = 1; T.zSpawnOne(); T.Z.toSpawn = 0; } T.sim(.5);
    const aneis = [...T.ZC.zs.values()].map(zc => zc.model.userData.ring).filter(Boolean);
    o.aneis = aneis.length; o.distintos = new Set(aneis.map(a => a.material)).size;
    for (const z of [...T.Z.zs.values()]) T.zKill(z, null, 'body', 'nuke', false, true); T.sim(.3);
    return o;
  });
  assert.ok(r.hpS == null || r.hpS > 50, 'vida mostrada da partida nova: ' + r.hpS);
  assert.equal(r.boxRecente, true, 'seta da Caixa volta no começo'); assert.equal(r.gone, false);
  assert.equal(r.aneis, 2, JSON.stringify(r)); assert.equal(r.distintos, 2);
  assert.deepEqual(J.erros, []);
});

test('F1-13: quem entra no meio vê a Caixa no ponto em que ela está (a roleta não recomeça)', { timeout: 60000 }, async () => {
  const r = await noJogo(J.page, T => {
    const p = T.S.players.get('h'); T.Z.phase = 'round';
    T.Z.box.st = 'roll'; T.Z.box.user = p.id; T.Z.box.t = window.__simNow + 4; T.Z.box.w = 'mp40'; T.sim(2.5);
    const w = T.zWorldState(); T.ZC.box.st = 'idle'; T.ZC.box.t0 = window.__simNow; T.zSyncWorld(w);
    const idade = window.__simNow - T.ZC.box.t0;
    T.Z.box.st = 'idle'; T.Z.box.user = null; T.Z.box.w = null; T.sim(.2);
    return { enviado: w.box[4], idade };
  });
  assert.ok(r.enviado >= 2 && r.enviado <= 3, JSON.stringify(r)); assert.ok(Math.abs(r.idade - r.enviado) < .05, JSON.stringify(r));
  assert.deepEqual(J.erros, []);
});

test('F2-01: com a munição já no encaixe, um clique novo atira (antes sumia até o fim da animação); segurado desde antes não', { timeout: 120000 }, async () => {
  await J.page.evaluate(() => { const cv = document.querySelector('canvas'); Object.defineProperty(document, 'pointerLockElement', { get: () => cv, configurable: true }); });
  const r = await noJogo(J.page, T => {
    const p = T.S.players.get('h'), G = T.G, o = {};
    for (const z of [...T.Z.zs.values()]) T.zKill(z, null, 'body', 'nuke', false, true); T.Z.toSpawn = 0; T.Z.phase = 'break'; T.Z.phaseEnd = 1e12;
    p.inv.primary = 'mp40'; G.inv.primary = 'mp40'; G.ammo.mp40 = { mag: 32, res: 192 }; T.equip('mp40', true); T.sim(1);
    const encaixe = segurado => { const a = G.ammo.mp40; a.mag = 5; if (segurado) T.inputDown('Mouse0'); T.startReload(); T.sim(.3);
      a.mag = 32; G.rEv.mun = 1; // o evento de encaixe da animação (no navegador sem os braços carregados ele não roda sozinho)
      if (!segurado) { T.inputDown('Mouse0'); } T.sim(.1); const m = a.mag, rl = !!G.reloadEnd; T.inputUp('Mouse0'); T.sim(.2); G.reloadEnd = 0; T.sim(.3); return [m, rl]; };
    o.clique = encaixe(false); o.segurado = encaixe(true);
    return o;
  });
  assert.ok(r.clique[0] < 32 && r.clique[1] === false, 'clique novo atirou: ' + JSON.stringify(r));
  assert.deepEqual(r.segurado, [32, true], 'gatilho segurado desde antes não corta o fim da recarga: ' + JSON.stringify(r));
  assert.deepEqual(J.erros, []);
});
