// QA onda 5 (Vila jogada pela interface do começo ao fim): o que a partida de verdade mostrou.
// - Tiro à queima-roupa: com o olho dentro da caixa de acerto de um zumbi (colado em quem atira) o rayBox só pega a face de entrada
//   e o tiro atravessava: o jogador encurralado na horda não matava o que estava em cima dele.
// - Zumbi não entra no jogador: a separação entre zumbis empurrava o do meio da roda para dentro de quem estava encostado na parede
//   (agora ela não empurra ninguém para dentro de um jogador; investidas e saltos não mudam).
// - Escolta (II.3): na rodada 9 a horda inteira ia no Nogueira e ele caía em 3 s; agora no máximo maxZ (+1 por jogador) vão nele de
//   cada vez e os outros seguem os jogadores.
// - "PACK-A-PUNCH MONTADO" com a energia já ligada (gerador da Pedreira antes das peças) não manda ligar a energia.
// Rodar: node --test --test-concurrency=1 tests/onda5-vila.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
process.env.ZV2_OBJ ||= '1'; process.env.ZV2_NOVO ||= '1';
const { abrirJogo, criarSala, noJogo } = await import('./_jogo.mjs');

let J;
before(async () => { J = await abrirJogo(); await criarSala(J.page, { mode: 'zombies', map: 'vila', zdiff: 1 }); }, { timeout: 300000 });
after(async () => { await J?.fechar(); });

const PREP = `(T => {
  const p = T.S.players.get('h');
  const poe = (x, z) => { p.pos = [x, 0, z]; T.me.pos.set(x, 0, z); T.me.vel.set(0, 0, 0); };
  const segura = () => { T.Z.toSpawn = 50; T.Z.spawnT = 1e12; for (const z of [...T.Z.zs.values()]) T.Z.zs.delete(z.id); p.dwEnd = 1e12; };
  const zumbi = (x, z) => { const id = T.Z.nextId; T.Z.toSpawn++; T.zSpawnOne(); const zz = T.Z.zs.get(id); zz.st = 'in'; zz.body.pos.set(x, 0, z); zz.sc = 0; zz.campS = 0; zz.chkT = 1e12; return zz; };
  return { p, poe, segura, zumbi };
})`;
const rodar = (fn, a = {}) => J.page.evaluate(([src, arg]) => {
  const T = window.__T, H = (new Function('return ' + arg.PREP))()(T);
  return (new Function('T', 'H', 'arg', `return (${src})(T, H, arg)`))(T, H, arg);
}, [fn.toString(), { PREP, ...a }]);

test('tiro à queima-roupa: olho dentro da caixa do alvo acerta (antes o raio atravessava); fora dela segue o rayBox', { timeout: 60000 }, async () => {
  const r = await noJogo(J.page, T => {
    const o = new T.V3(0, 1.6, 0), d = new T.V3(0, 0, -1);
    const caixa = (x, y, z, r, h) => ({ minX: x - r, maxX: x + r, minY: y, maxY: y + h, minZ: z - r, maxZ: z + r });
    const dentro = T.trace(o, d, 250, [{ id: 'z1', pos: { x: 0, y: 0, z: .1 }, boxes: [['head', caixa(0, 1.44, .1, .2, .4)], ['body', caixa(0, .85, .1, .32, .6)]] }]);
    const longe = T.trace(o, d, 250, [{ id: 'z2', pos: { x: 0, y: 0, z: -5 }, boxes: [['body', caixa(0, 1.2, -5, .3, .8)]] }]);
    const atras = T.trace(o, d, 250, [{ id: 'z3', pos: { x: 0, y: 0, z: 3 }, boxes: [['body', caixa(0, 1.2, 3, .3, .8)]] }]);
    return { dentro: [dentro.id, dentro.zone, +dentro.t.toFixed(2)], longe: [longe.id, +longe.t.toFixed(2)], atras: atras.id };
  });
  assert.deepEqual(r.dentro, ['z1', 'head', 0], 'olho dentro da cabeça do zumbi: acerta na hora');
  assert.deepEqual(r.longe, ['z2', 4.7], 'alvo à frente: o rayBox de sempre');
  assert.equal(r.atras, null, 'alvo atrás de quem atira: não acerta');
  assert.deepEqual(J.erros, []);
});

test('a separação entre zumbis não empurra o do meio da roda para dentro do jogador', { timeout: 120000 }, async () => {
  const r = await rodar((T, { p, poe, segura, zumbi }) => {
    if (T.Z.phase !== 'round') { T.Z.phaseEnd = window.__simNow; T.sim(.05); } segura(); poe(-2.5, 9);
    const a = zumbi(-2.5 + .66, 9), b = zumbi(-2.5 + .9, 9), c = zumbi(-2.5 + .9, 9.15); // b e c colados em a, do lado de fora: a separação empurra a para o jogador
    for (const z of [a, b, c]) { z.speed = 0; z.atkT = 1e12; }
    let min = 9; for (let k = 0; k < 10; k++) { T.sim(.05); min = Math.min(min, Math.hypot(a.body.pos.x - p.pos[0], a.body.pos.z - p.pos[2])); }
    segura(); return { min: +min.toFixed(3) };
  });
  assert.ok(r.min >= .6, 'zumbi entrou no jogador: ' + r.min + ' m');
  assert.deepEqual(J.erros, []);
});

test('escolta: no máximo maxZ zumbis vão no Nogueira de cada vez; os outros seguem o jogador; vida 1200 (1 jogador)', { timeout: 120000 }, async () => {
  const r = await rodar((T, { p, poe, segura, zumbi }) => {
    if (T.Z.phase !== 'round') { T.Z.phaseEnd = window.__simNow; T.sim(.05); } segura();
    T.CAMP.modo = 'campanha'; T.campEtapaPrepara(T.CAMP_ATOS.findIndex(a => a.id === 'II')); T.campForca('II.1'); T.campForca('II.2'); T.sim(.1);
    const a = T.CAMP.npc?.a; if (!a) return { sem: 1 };
    poe(a.pos[0] - 9, a.pos[2]); // perto o bastante para ele andar, longe dos zumbis
    const zz = []; for (let k = 0; k < 8; k++) { const g = k / 8 * Math.PI * 2; zz.push(zumbi(a.pos[0] + Math.cos(g) * 3, a.pos[2] + Math.sin(g) * 3)); }
    let max = 0; for (let k = 0; k < 10; k++) { T.sim(.1); max = Math.max(max, zz.filter(z => T.Z.zs.has(z.id) && z.tgt === a).length); }
    const res = { max, teto: a.max, hp: a.maxHp, noJogador: zz.filter(z => z.tgt === p).length };
    segura(); return res;
  });
  assert.ok(!r.sem, 'NPC da escolta criado');
  assert.equal(r.teto, 2); assert.equal(r.hp, 1200);
  assert.ok(r.max >= 1 && r.max <= 2, 'zumbis no Nogueira ao mesmo tempo: ' + r.max);
  assert.ok(r.noJogador >= 4, 'os de fora da conta vão no jogador: ' + r.noJogador);
  assert.deepEqual(J.erros, []);
});

test('escolta: zumbi que vai no jogador do lado não faz o Nogueira parar; o que vai nele o deixa mais lento (solo: metade da velocidade)', { timeout: 120000 }, async () => {
  const r = await rodar((T, { p, poe, segura, zumbi }) => {
    if (T.Z.phase !== 'round') { T.Z.phaseEnd = window.__simNow; T.sim(.05); } segura();
    T.CAMP.modo = 'campanha'; T.campEtapaPrepara(T.CAMP_ATOS.findIndex(a => a.id === 'II')); T.campForca('II.1'); T.campForca('II.2'); T.sim(.1);
    const n = T.CAMP.npc, a = n?.a; if (!a) return { sem: 1 }; for (const d of ['FG', 'IF']) T.zAbrePorta(d, null); // portas do caminho (o time compra)
    poe(a.pos[0] + 1.5, a.pos[2]); const z = zumbi(a.pos[0] - 1, a.pos[2]); z.campS = .99; z.speed = 0; z.hp = z.maxHp = 1e6; // não sorteia o Nogueira: vai no jogador
    const x0 = a.pos[0], z0 = a.pos[2]; for (let k = 0; k < 10; k++) { poe(a.pos[0] + 1.5, a.pos[2]); z.body.pos.set(a.pos[0] - 1, 0, a.pos[2]); T.sim(.1); }
    const anda = Math.hypot(a.pos[0] - x0, a.pos[2] - z0);
    z.campS = 0; let cerc = 0; for (let k = 0; k < 10; k++) { poe(a.pos[0] + 1.5, a.pos[2]); z.body.pos.set(a.pos[0] - 1, 0, a.pos[2]); const x1 = a.pos[0], z1 = a.pos[2]; T.sim(.1); cerc += Math.hypot(a.pos[0] - x1, a.pos[2] - z1); }
    segura(); return { anda: +anda.toFixed(2), cerc: +cerc.toFixed(2) };
  });
  assert.ok(!r.sem, 'NPC da escolta criado');
  assert.ok(r.anda > 1.5, 'com um zumbi do jogador a 1 m ele segue a rota: andou ' + r.anda);
  assert.ok(r.cerc < r.anda * .7, 'com um zumbi nele a 1 m ele vai mais devagar: ' + r.cerc + ' contra ' + r.anda); // solo: cercadoK .5 (com 3+ ele para, como antes)
  assert.deepEqual(J.erros, []);
});

test('PACK-A-PUNCH MONTADO com a energia ligada: "Pronto para usar" (sem energia: "Ligue a energia")', { timeout: 60000 }, async () => {
  const r = await noJogo(J.page, T => {
    const c = () => document.querySelector('#center')?.innerText.replace(/\n/g, ' / ') || '';
    const pw = T.ZC.power; T.ZC.power = true; T.onMsg({ t: 'zbuilt', k: 'pap' }); const com = c();
    T.ZC.power = false; T.onMsg({ t: 'zbuilt', k: 'pap' }); const sem = c(); T.ZC.power = pw;
    return { com, sem };
  });
  assert.match(r.com, /PRONTO PARA USAR/i, r.com);
  assert.match(r.sem, /LIGUE A ENERGIA/i, r.sem);
  assert.deepEqual(J.erros, []);
});
