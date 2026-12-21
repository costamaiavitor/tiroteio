// Motor da história no jogo de verdade: entra sem abrir sala, roda etapas, para o mundo na fala, usa, luta, morre e volta ao checkpoint.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { abrirHist, poeParte, entra, estado, noJogo, tecla, usa } from './_historia.mjs';
let j, page;
const PARTE = () => ({ textos: { 't.obj': ['interface', 'Vá até a caixa'], 't.oi': ['fala', 'Dona Zuleide', 'Você viu o meu gato?'], 't.oi2': ['fala', 'Dan', 'Ainda não.'], 't.r1': ['fala', 'Dan', 'Primeira'], 't.r2': ['fala', 'Dan', 'Segunda'], 't.perg': ['interface', 'O que dizer?'] },
  parte: { n: 1, mapas: { rua: { base: 'arena', extras: k => [k.B(-13, 4, 2, 2, 1, 'crate')] } }, etapas: [
    { id: 'a', ato: 1, mapa: 'rua', cp: 1, pos: [-8, 9, 0], objetivo: 't.obj', *roda(h) { h.vars.x = 1; yield h.fala(['t.oi', 't.oi2']); h.vars.esc = yield h.escolher('t.perg', ['t.r1', 't.r2']); yield h.usar([-8, 6], { txt: 'ui.pegar', raio: 4 }); return 'b'; } },
    { id: 'u', ato: 1, mapa: 'rua', pos: [-8, 9, 0], *roda(h) { yield h.usar([-8, 6], { txt: 'ui.pegar', raio: 4 }); h.vars.ok = 1; yield h.espera(99); } },
    { id: 'b', ato: 1, mapa: 'rua', cp: 1, pos: [-8, 9, 0], objetivo: 't.obj', *roda(h) { h.arma('ak47'); const L = [h.capanga([-5, 2], { alerta: 1 }), h.capanga([-11, 2], { alerta: 1 })]; h.M.L = L; yield h.derrubar(L); return 'fim'; } }] } });
before(async () => { j = await abrirHist(); page = j.page; await poeParte(page, PARTE); });
after(async () => { await j?.fechar(); });

test('entra na parte: sem Peer, sem bots, sozinho, no mapa derivado e desarmado', async () => {
  await entra(page, 1); const r = await noJogo(page, T => ({ peers: window.__peers, n: T.S.players.size, hist: T.HS.on, mapa: T.S.st.map, inv: T.S.players.get('h').inv, hud: document.getElementById('hud').classList.contains('hist') })), e = await estado(page);
  assert.deepEqual(e.erros, []); assert.equal(r.peers, 0); assert.equal(r.n, 1); assert.equal(r.hist, true); assert.equal(r.inv.primary, null); assert.equal(r.hud, true); assert.equal(e.etapa, 'a');
});
test('fala para o mundo; tecla de usar avança; escolha pelo número; ponto de usar', async () => {
  await noJogo(page, T => T.sim(.5)); let e = await estado(page); assert.equal(e.dlg, true); assert.equal(e.parado, true); const agora = await noJogo(page, T => { const a = T.M.api.now; T.sim(1); return T.M.api.now - a; }); assert.equal(agora, 0);
  await tecla(page, 'KeyF'); await noJogo(page, T => T.sim(.4)); await tecla(page, 'KeyF'); await noJogo(page, T => T.sim(.4)); e = await estado(page); assert.equal(e.dlg, false); assert.equal(e.esc, true);
  await tecla(page, 'Digit2'); await noJogo(page, T => T.sim(.4)); e = await estado(page); assert.equal(e.parado, false); assert.equal(e.vars.esc, 1);
  await noJogo(page, T => { T.me.yaw = 0; T.me.pitch = 0; T.sim(.3); }); e = await estado(page); assert.equal(e.uso, 'pegar', JSON.stringify(e)); await usa(page); await noJogo(page, T => T.sim(.3)); await page.waitForTimeout(100); await noJogo(page, T => T.sim(.3)); e = await estado(page); assert.equal(e.etapa, 'b', JSON.stringify(e)); assert.deepEqual(e.erros, []);
});
test('checkpoint, capangas atiram, morte e volta com vida e arma', async () => {
  await noJogo(page, T => T.sim(1)); let e = await estado(page); assert.equal(e.cp, 'b'); assert.equal(e.atores, 2);
  const hp = await noJogo(page, T => { for (let i = 0; i < 40 && T.S.players.get('h').hp === 100; i++) T.sim(.25); return T.S.players.get('h').hp; }); assert.ok(hp < 100, 'os capangas acertam em 10 s');
  await noJogo(page, T => { T.M.danoJog(500, T.me.pos); T.sim(.1); }); e = await estado(page); assert.equal(e.morto, true); assert.equal(e.vivo, false);
  await noJogo(page, T => T.sim(2)); await page.waitForTimeout(150); await noJogo(page, T => T.sim(.3)); e = await estado(page); assert.equal(e.morto, false); assert.equal(e.vivo, true); assert.equal(e.etapa, 'b'); assert.ok(e.hp >= 50); assert.deepEqual(e.erros, []);
});
test('o tiro do jogador derruba o capanga e a parte termina', async () => {
  const r = await noJogo(page, T => { const M = T.M; M.invencivel = true; let tiros = 0; for (const a of M.L.length ? M.atores.vivos('gangue') : []) { for (let i = 0; i < 12 && a.vivo; i++) { const d = new Map([[a.id, { dmg: 34, zone: 'body', id: a.id }]]); M.tiro(d, T.W.ak47); tiros++; } } T.sim(.3); return { tiros, vivos: M.atores?.vivos('gangue').length }; });
  assert.ok(r.tiros >= 2); assert.equal(r.vivos, 0); await page.waitForTimeout(150); const e = await estado(page); assert.equal(e.fim, true, JSON.stringify(e)); assert.deepEqual(e.erros, []); assert.deepEqual(j.erros, []);
  assert.equal(await noJogo(page, T => T.M.hist.vencidas), 1);
});
test('com o mouse preso, a tecla de usar passa pelo caminho de verdade', async () => {
  await entra(page, 1, { treino: true }); await noJogo(page, T => { T.M.vaiPara('u'); T.sim(.1); }); await page.waitForTimeout(150); await page.evaluate(() => { const cv = document.querySelector('canvas'); Object.defineProperty(document, 'pointerLockElement', { get: () => cv, configurable: true }); }); await noJogo(page, T => { T.me.yaw = 0; T.me.pitch = 0; T.sim(.3); }); assert.equal((await estado(page)).uso, 'pegar'); await page.keyboard.press('KeyF'); await noJogo(page, T => T.sim(.2)); assert.equal((await estado(page)).vars.ok, 1);
});
test('depois de sair, a partida comum funciona igual e a história fica desligada', async () => {
  await Promise.all([page.waitForEvent('load'), page.evaluate(() => { window.__T.M.api.leaveGame(); })]); await page.waitForFunction(() => window.__T, null, { timeout: 60000 }); assert.equal(await page.evaluate(() => window.__T.HS.on), false);
});
