// Mata-mata: quem ainda consta como carregando o mapa no começo da partida (srvSeguraCarga) fica protegido, mas, como na proteção
// normal do spawn, perde a proteção no primeiro tiro. Antes o host renovava a proteção a cada quadro enquanto a pessoa carregava,
// mesmo depois de ela atirar: atirava protegida.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { abrirJogo, criarSala, noJogo } from './_jogo.mjs';

let J;
before(async () => {
  J = await abrirJogo();
  await criarSala(J.page, { mode: 'dm', map: 'arena', bots: 1 });
  await J.page.waitForFunction(() => !document.getElementById('warmMsg'), null, { timeout: 300000, polling: 500 });
}, { timeout: 420000 });
after(async () => { await J?.fechar(); });

test('carregando: protegido além dos 2 s; o primeiro tiro tira a proteção e ela não volta', { timeout: 120000 }, async () => {
  const r = await noJogo(J.page, T => {
    const h = T.S.players.get('h'), bot = [...T.S.players.values()].find(p => p.isBot);
    T.srvKill(bot, null, 'world', false); bot.respawnAt = 1e12; // o bot fica fora (não mata o host no meio do teste); o dano sai pelo srvDamage
    h.ctlW = 0; h.prot = T.NOW + 2; // só o caminho da carga (o do clique tem teste próprio)
    T.NET.conns.set('carga-teste', { open: false, pid: 'h', carga: performance.now(), send() { } }); T.S.cargaT0 = performance.now(); // ligação que ainda não mandou o 'carregou'
    T.sim(4); const prot4 = h.prot > T.NOW, seg = (T.S.cargaT0 > 0);
    const hp0 = h.hp; T.srvDamage('h', bot.id, 30, 'body', 'ak47'); const hpProt = h.hp;
    const w = h.inv.primary || h.inv.secondary;
    T.sendToHost({ t: 'shot', w, o: [h.pos[0], h.pos[1] + 1.62, h.pos[2]], e: [] });
    T.sim(1); const protTiro = h.prot > T.NOW, ainda = T.S.cargaT0 > 0;
    T.srvDamage('h', bot.id, 30, 'body', 'ak47'); const hpTiro = h.hp;
    T.NET.conns.delete('carga-teste');
    return { prot4, seg, hp0, hpProt, protTiro, ainda, hpTiro };
  }, null);
  assert.ok(r.seg && r.ainda, 'a partida considerava o jogador carregando');
  assert.ok(r.prot4, 'carregando: protegido além dos 2 s');
  assert.equal(r.hpProt, r.hp0, 'protegido não leva dano');
  assert.ok(!r.protTiro, 'depois de atirar continuou protegido (carregando)');
  assert.ok(r.hpTiro < r.hp0, 'depois de atirar leva dano');
  assert.deepEqual(J.erros, []);
});
