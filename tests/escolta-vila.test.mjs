// Escolta da Vila (II.3, Nogueira) mais justa sozinho (12/2026). A simulação (jogador ao lado dele gastando ~180 de DPS no zumbi que
// vai no Nogueira, horda de verdade da rodada 8 no Normal) perdia sempre com 1 jogador: os Soldados (tipo 8) iam nele por fora do teto
// de zumbis e, cercado, ele parava até cair, com o teto se enchendo de novo a cada morte. Agora: o Soldado entra na conta do teto; o dano
// que ele leva e o quanto ele anda cercado dependem do número de jogadores (CAMP_NPC.cabo.danoK e cercadoK, 3+ jogadores como antes); e,
// abaixo de 30% de vida, um fôlego de 5 s sem levar dano (uma vez por tentativa).
// Rodar: node --test tests/escolta-vila.test.mjs (liga sozinho o modo de objetivos, ZV2_OBJ)
process.env.ZV2_OBJ ||= '1';
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
const { abrirJogo, criarSala } = await import('./_jogo.mjs');

let J;
before(async () => { J = await abrirJogo(); await criarSala(J.page, { mode: 'zombies', map: 'vila', zdiff: 1 }); }, { timeout: 180000 });
after(async () => { await J?.fechar(); });
const rodar = (fn, a = {}) => J.page.evaluate(([src, arg]) => (new Function('T', 'arg', `return (${src})(T, arg)`))(window.__T, arg), [fn.toString(), a]);

test('escolta: números por jogador, Soldado no teto, cercado sozinho segue devagar, fôlego abaixo de 30%; com 3 jogadores como antes', { timeout: 300000 }, async () => {
  const r = await rodar(T => {
    const p = T.S.players.get('h');
    const poe = (q, x, z) => { q.pos = [x, 0, z]; if (q === p) { T.me.pos.set(x, 0, z); T.me.vel.set(0, 0, 0); } };
    const segura = () => { T.Z.toSpawn = 0; T.Z.spawnT = 1e12; T.Z.zs.clear(); p.dwEnd = 1e12; };
    const rodada = () => { if (T.Z.phase !== 'round') { T.Z.phaseEnd = window.__simNow; T.sim(.05); } };
    const acaba = () => { T.Z.toSpawn = 0; T.Z.zs.clear(); T.sim(.1); };
    const zumbi = (x, z, kind) => { const id = T.Z.nextId; T.Z.toSpawn++; T.zSpawnOne(); const zz = T.Z.zs.get(id); if (kind) { zz.kind = kind; zz.ck = 1; } zz.st = 'in'; zz.hp = zz.maxHp = 1e7; zz.body.pos.set(x, 0, z); zz.chkT = 1e12; return zz; };
    const N = T.CAMP_NPC.cabo, tab = { danoK: N.danoK, cercadoK: N.cercadoK, folegoPct: N.folegoPct, folegoS: N.folegoS };
    T.S.st = { ...T.S.st, zmode: 'campanha' }; T.broadcast({ t: 'match', st: T.S.st }); T.srvStartMatch(); T.sim(.1); rodada(); segura();
    for (const id of ['I.1', 'I.2']) T.campForca(id); acaba(); rodada(); segura();
    T.campForca('II.1'); T.campForca('II.2'); T.sim(.1);
    const a = T.CAMP.npc.a, R = T.CAMP_OBJ['II.3'].rota;
    const solo = { hp: a.maxHp, max: a.max, danoK: a.danoK, cercK: a.cercK };
    // dano pela metade sozinho
    T.zHurt(a, 100); const dano = a.maxHp - a.hp; a.hp = a.maxHp;
    // Soldados: 5 a 6 m dele, preferem o NPC mas no máximo a.max ao mesmo tempo (os outros vão no jogador)
    poe(p, a.pos[0] + 1, a.pos[2]); const sold = []; for (let k = 0; k < 5; k++) { const s = zumbi(a.pos[0] + 6 * Math.cos(k), a.pos[2] + 6 * Math.sin(k), 8); s.campS = .99; s.speed = 0; s.sc = 0; sold.push(s); }
    let maxNele = 0, algum = false; for (let k = 0; k < 30; k++) { T.sim(.1); const n = sold.filter(s => s.tgt === a).length; maxNele = Math.max(maxNele, n); if (n) algum = true; }
    segura(); a.hp = a.maxHp;
    // cercado (um zumbi colado nele, indo nele): sozinho ele segue na metade da velocidade
    const anda = (cercado, seg) => { const f0 = T.CAMP.npc.feito; let zz = null;
      for (let t = 0; t < seg; t += .1) { poe(p, a.pos[0] + .9, a.pos[2] + .4); if (cercado) { zz ||= zumbi(a.pos[0], a.pos[2]); zz.body.pos.set(a.pos[0] - .9, 0, a.pos[2] - .9); zz.tgt = a; zz.campS = 0; zz.speed = 0; zz.sc = 0; } T.sim(.1); }
      segura(); a.hp = a.maxHp; return T.CAMP.npc.feito - f0; };
    const livre = anda(false, 2), cerc = anda(true, 2);
    // fôlego: caiu abaixo de 30% -> 5 s sem dano; depois leva de novo; não volta na mesma tentativa
    a.hp = a.maxHp * .29; a.lastHit = window.__simNow; T.sim(.1); const h0 = a.hp; T.zHurt(a, 200); const inv = a.hp === h0;
    T.sim(5.2); const h1 = a.hp; T.zHurt(a, 200); const volta = h1 - a.hp; a.hp = a.maxHp * .2; T.sim(.1); const h2 = a.hp; T.zHurt(a, 200); const deNovo = h2 - a.hp;
    // nova tentativa com 3 jogadores: números de antes (para cercado, dano inteiro, teto 4)
    const cons = []; for (let k = 1; k < 3; k++) { const c = { open: true, out: [], send() {}, close() { this.open = false; }, peerConnection: null }; T.srvOnData(c, { t: 'join', v: 2, pv: 10, name: 'B' + k }); cons.push(c); }
    T.sim(.3); a.hp = 0; T.sim(.1); acaba(); rodada(); segura(); for (const q of T.S.players.values()) { q.alive = true; q.downed = false; }
    const b = T.CAMP.npc.a, tres = { np: T.S.players.size, hp: b.maxHp, max: b.max, danoK: b.danoK, cercK: b.cercK, ini: [b.pos[0], b.pos[2]] };
    T.zHurt(b, 100); tres.dano = b.maxHp - b.hp; b.hp = b.maxHp;
    const f0 = T.CAMP.npc.feito; let zz = null; for (let t = 0; t < 2; t += .1) { for (const q of T.S.players.values()) { q.pos = [b.pos[0] + .9, 0, b.pos[2] + .4]; } T.me.pos.set(b.pos[0] + .9, 0, b.pos[2] + .4); zz ||= zumbi(b.pos[0], b.pos[2]); zz.body.pos.set(b.pos[0] - .9, 0, b.pos[2] - .9); zz.tgt = b; zz.campS = 0; zz.speed = 0; zz.sc = 0; T.sim(.1); }
    tres.cerc = T.CAMP.npc.feito - f0; for (const c of cons) T.srvDrop?.(c); segura();
    return { tab, solo, dano, maxNele, algum, livre, cerc, inv, volta, deNovo, tres, R0: R[0] };
  });
  assert.deepEqual(r.tab, { danoK: [.5, .75, 1], cercadoK: [.5, .25, 0], folegoPct: .3, folegoS: 5 }, 'tabela do Nogueira (quem mudar um número atualiza aqui e no comentário)');
  assert.deepEqual(r.solo, { hp: 1200, max: 2, danoK: .5, cercK: .5 }, 'sozinho: 1200 de vida, teto 2, metade do dano, metade da velocidade cercado');
  assert.equal(r.dano, 50, 'golpe de 100 tira 50 sozinho');
  assert.ok(r.algum, 'o Soldado ainda prefere o Nogueira'); assert.ok(r.maxNele <= r.solo.max, `Soldados no Nogueira dentro do teto (${r.maxNele} > ${r.solo.max})`);
  assert.ok(r.livre > 4.5, `livre anda ~2,6 m/s (${r.livre} m em 2 s)`);
  assert.ok(r.cerc > r.livre * .35 && r.cerc < r.livre * .65, `cercado sozinho segue na metade (${r.cerc} de ${r.livre})`);
  assert.equal(r.inv, true, 'fôlego: sem dano logo abaixo de 30%');
  assert.ok(r.volta > 0, 'depois de 5 s leva dano de novo'); assert.ok(r.deNovo > 0, 'o fôlego é uma vez por tentativa');
  assert.deepEqual({ ...r.tres, ini: undefined, cerc: undefined }, { np: 3, hp: 2400, max: 4, danoK: 1, cercK: 0, dano: 100, ini: undefined, cerc: undefined }, '3 jogadores: como antes');
  assert.deepEqual(r.tres.ini, r.R0, 'a nova tentativa começa no começo da rota'); assert.equal(r.tres.cerc, 0, 'com 3 jogadores ele para cercado (como antes)');
  assert.deepEqual(J.erros, []);
});
