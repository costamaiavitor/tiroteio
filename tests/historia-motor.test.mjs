// Motor da história no jogo de verdade: entra sem abrir sala, roda etapas, para o mundo na fala, usa, luta, morre e volta ao checkpoint.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { abrirHist, poeParte, entra, estado, noJogo, tecla, usa } from './_historia.mjs';
let j, page;
const PARTE = () => ({ textos: { 't.obj': ['interface', 'Vá até a caixa'], 't.oi': ['fala', 'Dona Zuleide', 'Você viu o meu gato?'], 't.oi2': ['fala', 'Dan', 'Ainda não.'], 't.r1': ['fala', 'Dan', 'Primeira'], 't.r2': ['fala', 'Dan', 'Segunda'], 't.perg': ['interface', 'O que dizer?'] },
  parte: { n: 1, mapas: { rua: { base: 'arena', extras: k => [k.B(-13, 4, 2, 2, 1, 'crate')] } }, etapas: [
    { id: 'a', ato: 1, mapa: 'rua', cp: 1, pos: [-8, 9, 0], objetivo: 't.obj', *roda(h) { h.vars.x = 1; yield h.fala(['t.oi', 't.oi2']); h.vars.esc = yield h.escolher('t.perg', ['t.r1', 't.r2']); yield h.usar([-8, 6], { txt: 'ui.pegar', raio: 4 }); return 'b'; } },
    { id: 'g', ato: 1, mapa: 'rua', pos: [-8, 9, 0], *roda(h) { h.arma('he', { n: 1 }); h.vars.n = 0; h.regra({ tinta: true, explosao: () => h.vars.n++ }); h.M.L = [3, -1, -5].map(z => h.capanga([-8, z], { cerebro: () => { } })); yield h.espera(99); } },
    { id: 'v', ato: 1, mapa: 'rua', cp: 1, pos: [-8, 9, 0], *roda(h) { h.guarda(); h.capanga([-8, -12], { cerebro: () => { } }); yield h.espera(99); } },
    { id: 'n', ato: 1, mapa: 'rua', pos: [-8, 9, 0], *roda(h) { yield h.respirar({ ate: () => h.vars.sai }); h.vars.g = yield h.escolher('t.perg', ['t.r1', 't.r2'], { grave: true }); yield h.espera(99); } },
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
test('tempos: cada parte tem a sua chave e "Copiar tempos" (só em DEBUG) mostra os minutos', async () => {
  const r = await noJogo(page, T => { const M = T.M; M.hist.tempo = { 'p1.abre': 90, 'p2.abre': 30, 'p1.curto': .4 }; const n = M.n; M.menu.caderneta('caso'); const b = document.querySelector('#cpt'); b.click(); const t = M.menu.tempos; M.menu.fecha(); M.hist.tempo = {}; T.sim(1); return { t, n, id: M.etapa.id, ch: Object.keys(M.hist.tempo) }; });
  assert.equal(r.t, 'p1.abre\t1.5 min\np2.abre\t0.5 min'); assert.deepEqual(r.ch, [`p${r.n}.${r.id}`]);
});
test('sem uma bala e com alvo de pé, volta um pente (antes prendia o jogador); sem alvo, não', async () => {
  const r = await noJogo(page, T => { const M = T.M, G = M.api.G, p = T.S.players.get('h'), inv = { ...p.inv }, am = structuredClone(G.ammo); p.inv.secondary = 'usp'; p.inv.primary = null; const z = () => { G.ammo.usp = { mag: 0, res: 0 }; }; z(); T.sim(.1); const semAlvo = G.ammo.usp.res; M.alvos.set('hs:x', { vivo: true, g: { position: M.api.me.pos.clone() }, caixas: () => [] }); T.sim(.1); const comAlvo = G.ammo.usp.res; M.alvos.delete('hs:x'); p.inv = inv; G.ammo = am; return [semAlvo, comAlvo]; }); assert.equal(r[0], 0); assert.ok(r[1] > 0);
});
test('o tiro do jogador derruba o capanga e a parte termina', async () => {
  const r = await noJogo(page, T => { const M = T.M; M.invencivel = true; let tiros = 0; for (const a of M.L.length ? M.atores.vivos('gangue') : []) { for (let i = 0; i < 12 && a.vivo; i++) { const d = new Map([[a.id, { dmg: 34, zone: 'body', id: a.id }]]); M.tiro(d, T.W.ak47); tiros++; } } T.sim(.3); return { tiros, vivos: M.atores?.vivos('gangue').length }; });
  assert.ok(r.tiros >= 2); assert.equal(r.vivos, 0); await page.waitForTimeout(150); const e = await estado(page); assert.equal(e.fim, true, JSON.stringify(e)); assert.deepEqual(e.erros, []); assert.deepEqual(j.erros, []);
  assert.equal(await noJogo(page, T => T.M.hist.vencidas), 1);
});
test('com o mouse preso, a tecla de usar passa pelo caminho de verdade', async () => {
  await entra(page, 1, { treino: true }); await noJogo(page, T => { T.M.vaiPara('u'); T.sim(.1); }); await page.waitForTimeout(150); await page.evaluate(() => { const cv = document.querySelector('canvas'); Object.defineProperty(document, 'pointerLockElement', { get: () => cv, configurable: true }); }); await noJogo(page, T => { T.me.yaw = 0; T.me.pitch = 0; T.sim(.3); }); assert.equal((await estado(page)).uso, 'pegar'); await page.keyboard.press('KeyF'); await noJogo(page, T => T.sim(.2)); assert.equal((await estado(page)).vars.ok, 1);
});
test('granada fora dos zumbis avisa a parte, fere capanga e, com tinta, poupa o jogador (o Percurso travava sem isso)', async () => {
  await entra(page, 1, { etapa: 'g' }); const r = await noJogo(page, T => { const M = T.M, me = T.me; T.sim(1); const dj = M.danoJog; M.danoJog = () => { }; /* aqui só conta a granada: o tiro de revide do capanga passa por danoJog */ const p = T.S.players.get('h'), hp0 = p.hp; me.yaw = 0; me.pitch = 0; T.inputDown('Mouse0'); T.keys.Mouse0 = true; T.sim(.8); T.inputUp('Mouse0'); T.keys.Mouse0 = false; T.sim(4); M.danoJog = dj; return { n: M.vars.n, hp0, hp: p.hp, ferido: M.L.some(a => a.vida < a.vidaMax), erros: M.registro }; }); console.log('# mão ' + JSON.stringify(r)); assert.equal(r.n, 1); assert.equal(r.hp, r.hp0); assert.equal(r.ferido, true); assert.deepEqual(r.erros, []);
});
test('sem ar, o dano é o mesmo a 30 e a 120 quadros por segundo; escolha grave só vale no segundo toque', async () => {
  const mede = async q => { await entra(page, 1, { etapa: 'n' }); return noJogo(page, (T, q) => { const p = T.S.players.get('h'); p.hp = 100; p.armor = 0; T.sim(3, 1 / q); return 100 - p.hp; }, q); };
  const a = await mede(30), b = await mede(120); assert.ok(Math.abs(a - 24) <= 4 && Math.abs(a - b) <= 4, `30 q/s: ${a}; 120 q/s: ${b}; esperado perto de 24`);
  const g = await noJogo(page, T => { const M = T.M, d = () => M.esc?.tecla({ code: 'Digit1' }); M.vars.sai = 1; T.sim(.6); d(); T.sim(.2); const um = M.vars.g; T.sim(.3); d(); T.sim(.2); return { um, dois: M.vars.g }; });
  assert.deepEqual(g, { um: undefined, dois: 0 });
});
test('volta do checkpoint: a 2.ª morte dá o piso e a 3.ª oferece o ato, mesmo quando a etapa guarda ao recomeçar; a flash cega o capanga; a carga fala da história', async () => {
  await entra(page, 1, { etapa: 'v' }); const L = []; for (let i = 0; i < 3; i++) L.push(await noJogo(page, T => { const M = T.M, p = T.S.players.get('h'); T.sim(1.5); M.morre(); const o = [M.mortes, !!M.morto.ato]; M.volta(); M.troca(); T.sim(.2); return [...o, T.S.players.get('h').hp >= 60]; }));
  assert.deepEqual(L.map(x => x.slice(0, 2)), [[1, false], [2, false], [3, true]]); assert.equal(L[1][2], true);
  const c = await noJogo(page, T => { const M = T.M; M.cega(() => 3); const a = M.atores.vivos()[0], K = M.carga(); return { cego: Math.round(a.cegoAte - T.histApi().now), tit: K.tit, sub: K.sub }; }); assert.deepEqual(c, { cego: 3, tit: 'PARTE UM', sub: 'O CASO 413' });
});
test('duas abas: a que ficou velha não apaga a parte vencida na outra', async () => {
  const r = await noJogo(page, T => { const M = T.M, k = 'tiroteio.hist.' + M.dono; M.grava(); const o = JSON.parse(localStorage.getItem(k)); Object.assign(o, { vencidas: 3, recorde: 3, pago: { p01: 1, p02: 1, p03: 1 }, visto: o.visto + 5 }); localStorage.setItem(k, JSON.stringify(o)); M.grava(); const n = JSON.parse(localStorage.getItem(k)); return [n.vencidas, Object.keys(n.pago).length, M.hist.vencidas]; });
  assert.deepEqual(r, [3, 3, 3]);
});
test('depois de sair, a partida comum funciona igual e a história fica desligada', async () => {
  await Promise.all([page.waitForEvent('load'), page.evaluate(() => { window.__T.M.api.leaveGame(); })]); await page.waitForFunction(() => window.__T, null, { timeout: 60000 }); assert.equal(await page.evaluate(() => window.__T.HS.on), false);
});
