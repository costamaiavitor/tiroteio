// Recarga em 3ª pessoa: os outros jogadores e os bots agora mostram a recarga (antes só a primeira pessoa tinha). A recarga não ia pela
// rede: o cliente manda { t: 'rl', w, d } ao começar (startReload), o host confere (vivo, arma que ele tem, duração presa a 0,2-8 s,
// uma a cada 0,3 s) e repassa aos outros; o bot que esvazia o pente manda o mesmo. No desenho (tpPose/tpRecargaL) a arma sai do ombro e
// gira, e a mão esquerda vai do guarda-mão ao encaixe, à cintura, volta e bate o carregador; o tiro, a troca de arma e a morte cortam.
// Rodar: node --test tests/recarga-3p.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { abrirJogo, criarSala, noJogo } from './_jogo.mjs';

let J;
before(async () => {
  J = await abrirJogo(); await criarSala(J.page, { mode: 'dm', map: 'arena', bots: 1 });
  await J.page.evaluate(() => {
    const T = window.__T;
    window.__conn = () => ({ open: true, out: [], send(m) { this.out.push(m); }, close() { this.open = false; }, peerConnection: null });
    window.__entrar = name => { const c = __conn(); T.srvOnData(c, { t: 'join', v: 2, pv: 10, name }); return c; };
  });
}, { timeout: 300000 });
after(async () => { await J?.fechar(); });

test('rede: o host repassa a recarga de um jogador aos outros (conferida) e o bot que esvazia o pente avisa', { timeout: 120000 }, async () => {
  const r = await noJogo(J.page, T => {
    const c = window.__c = __entrar('Rafa'), p = T.S.players.get(c.pid);
    for (let k = 0; k < 40 && !p.alive; k++) T.sim(.25);
    const w = p.inv.secondary || 'glock'; p.w = w;
    T.srvOnData(c, { t: 'pos', p: [...p.pos], y: 0, pi: 0, c: 0, w, ts: 1, sq: p.sq }); T.sim(.1); // o host passa a ver o remoto
    const rp = () => T.R.get(c.pid), ver = () => ({ d: rp()?.rlD || 0, w: rp()?.rlW });
    const out = { vivo: p.alive, remoto: !!rp() };
    T.srvOnData(c, { t: 'rl', w, d: 2.2 }); out.ok = ver();
    out.eco = c.out.some(m => m?.t === 'rl'); // quem recarregou não recebe de volta
    rp().rlD = 0; T.srvOnData(c, { t: 'rl', w, d: 2.2 }); out.rapido = ver(); // 0,3 s depois da anterior: ignora
    T.sim(.4); T.srvOnData(c, { t: 'rl', w: 'awp', d: 2 }); out.semArma = ver(); // arma que não tem
    T.srvOnData(c, { t: 'rl', w, d: 99 }); out.preso = ver(); // duração presa a 8 s
    // bot: pente vazio na hora de atirar = recarga
    const b = [...T.S.players.values()].find(q => q.isBot), h = T.S.players.get('h'); let bot = 0;
    h.prot = 0; b.prot = 0; T.S.phase = 'live'; T.S.phaseEnd = T.NOW + 600;
    for (let k = 0; k < 240 && !bot; k++) { h.hp = 100; if (b.bot.magW) b.bot.mag = 0; b.bot.reactAt = 0; T.me.pos.set(b.pos[0], b.pos[1], b.pos[2] - 4); T.sim(1 / 30); bot = T.R.get(b.id)?.rlD || 0; }
    h.prot = 1e12;
    return { ...out, bot };
  });
  assert.ok(r.vivo && r.remoto, JSON.stringify(r));
  assert.equal(r.ok.d, 2.2, JSON.stringify(r)); assert.equal(r.eco, false);
  assert.equal(r.rapido.d, 0, 'recarga repetida em menos de 0,3 s passou');
  assert.equal(r.semArma.d, 0, 'recarga de arma que ele não tem passou');
  assert.equal(r.preso.d, 8);
  assert.ok(r.bot > 0, 'o bot recarregou e o host não ficou sabendo');
  assert.deepEqual(J.erros, []);
});

test('desenho: a mão esquerda sai do guarda-mão para o encaixe e a cintura e volta; a arma gira; tiro corta', { timeout: 120000 }, async () => {
  const r = await noJogo(J.page, T => {
    const b = [...T.S.players.values()].find(q => q.isBot), rp = T.R.get(b.id), ud = rp.model.userData, out = {};
    T.S.phase = 'freeze'; T.S.phaseEnd = T.NOW + 600; b.prot = 1e12; T.S.players.get('h').prot = 1e12; b.inv.primary = 'ak47';
    T.sim(.6); // parado, sem tiro recente: pose de prontidão
    const foto = () => { rp.model.updateMatrixWorld(true); return { m: ud.tpL.hand.position.clone(), q: ud.gh.quaternion.clone() }; };
    rp.rlD = 0; T.sim(1 / 60); const base = foto(); out.w = rp.w;
    const em = t => { T.onMsg({ t: 'rl', id: b.id, w: rp.w, d: 2 }); rp.rlT = T.NOW - t * 2; T.sim(1 / 60); return foto(); };
    const d = f => +f.m.distanceTo(base.m).toFixed(3), giro = f => +(2 * Math.acos(Math.min(1, Math.abs(f.q.dot(base.q))))).toFixed(3);
    for (const t of [.17, .47, .74, .99]) { const f = em(t); out[t] = { mao: d(f), giro: giro(f) }; }
    em(.47); T.onMsg({ t: 'shot', id: b.id, w: rp.w, o: [b.pos[0], b.pos[1] + 1.5, b.pos[2]], e: [] }); T.sim(1 / 60); out.tiro = { rl: rp.rlD, k: rp.tk.rl };
    return out;
  });
  assert.ok(r[.17].mao > .08 && r[.47].mao > .25, `a mão esquerda não saiu do guarda-mão: ${JSON.stringify(r)}`);
  assert.ok(r[.47].mao > r[.17].mao, `na metade a mão devia estar na cintura, longe do encaixe: ${JSON.stringify(r)}`);
  assert.ok(r[.47].giro > .3, `a arma não girou: ${JSON.stringify(r)}`);
  assert.ok(r[.99].mao < .06 && r[.99].giro < .05, `no fim não voltou à pose: ${JSON.stringify(r)}`);
  assert.equal(r.tiro.rl, 0, 'o tiro não cortou a recarga');
  assert.deepEqual(J.erros, []);
});
