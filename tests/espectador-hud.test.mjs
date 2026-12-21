// HUD do espectador (QA onda 2): assistindo alguém, aparecem a vida, o colete e a munição dele (antes só "Assistindo X").
// A munição vai do jogador para o host ('am': pente e reserva, só quando muda) e do host para todos no 'state' (pl[].am);
// bot: o pente que o host já conhece (sem reserva). O outro jogador é uma conexão falsa entregue a srvOnData.
// Rodar: node --test tests/espectador-hud.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { abrirJogo, criarSala, noJogo } from './_jogo.mjs';

let J;
before(async () => {
  J = await abrirJogo(); await criarSala(J.page, { mode: 'dm', map: 'arena', bots: 0 });
  await J.page.evaluate(() => {
    const T = window.__T;
    window.__conn = () => ({ open: true, out: [], send(m) { this.out.push(m); }, close() { this.open = false; }, peerConnection: null });
    window.__entrar = name => { const c = __conn(); T.srvOnData(c, { t: 'join', v: 2, pv: 10, name }); return c; };
  });
}, { timeout: 400000 });
after(async () => { await J?.fechar(); });

test("o cliente manda 'am' ao host e o host repassa no 'state' (inválido é recusado)", { timeout: 60000 }, async () => {
  const r = await noJogo(J.page, T => {
    const c = __entrar('Visto'); window.__c = c; T.sim(1.5); const p = T.S.players.get(c.pid);
    T.srvOnData(c, { t: 'am', w: 'glock', a: [-1, 5] }); const ruim1 = p.am;
    T.srvOnData(c, { t: 'am', w: '<b>', a: [5, 5] }); const ruim2 = p.am;
    T.srvOnData(c, { t: 'am', w: 'glock', a: [7, 40] }); const bom = p.am;
    c.out.length = 0; T.sim(1); const st = c.out.filter(m => m.t === 'state').pop();
    return { ruim1: ruim1 ?? null, ruim2: ruim2 ?? null, bom, noState: st?.pl.find(q => q.id === c.pid)?.am, vivo: p.alive };
  });
  assert.equal(r.ruim1, null); assert.equal(r.ruim2, null);
  assert.deepEqual(r.bom, [7, 40, 'glock']); assert.deepEqual(r.noState, [7, 40, 'glock']); assert.ok(r.vivo);
});

test('o próprio jogador (host) manda a munição dele: entra no S.players do host', { timeout: 30000 }, async () => {
  const r = await noJogo(J.page, T => { T.sim(.5); const h = T.S.players.get('h'), a = T.G.ammo[T.G.cur]; return { am: h.am, cur: T.G.cur, a: a && [a.mag, a.res] }; });
  if (r.a) assert.deepEqual(r.am, [...r.a, r.cur]);
});

test('morto assistindo: vida, colete e munição de quem está sendo assistido', { timeout: 60000 }, async () => {
  const r = await noJogo(J.page, T => {
    const c = window.__c, p = T.S.players.get(c.pid);
    p.hp = 63; p.armor = 40; p.w = 'glock';
    T.srvOnData(c, { t: 'pos', p: p.pos, y: 0, pi: 0, w: 'glock' });
    T.srvOnData(c, { t: 'am', w: 'glock', a: [11, 60] });
    const h = T.S.players.get('h'); T.srvKill(h, p, 'glock', false); h.respawnAt = T.NOW + 60; T.sim(.6);
    T.C.spec = c.pid; T.sim(.6);
    const $ = s => document.querySelector(s);
    return { spec: $('#spec')?.innerText, vida: $('#hpbar b')?.textContent, hpOculto: $('#hpbar').classList.contains('hidden'), colete: $('#hp b')?.textContent,
      pente: $('#ammo .mg')?.textContent, reserva: $('#ammo .rs')?.textContent, nome: $('#ammo .wn')?.textContent, alerta: $('#lowhp').classList.contains('on'), vivo: T.me.alive };
  });
  assert.equal(r.vivo, false); assert.match(r.spec, /Assistindo/);
  assert.equal(r.hpOculto, false); assert.equal(r.vida, '63'); assert.equal(r.colete, '40');
  assert.equal(r.pente, '11'); assert.equal(r.reserva, '60'); assert.match(r.nome, /Glock/i); assert.equal(r.alerta, false);
});

