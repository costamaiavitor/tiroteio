// Fase 13B com navegadores de verdade: anfitrião e amigos em contextos separados, WebRTC real. A Parte DOIS é trocada por uma parte de
// teste (nos dois lados, pela rede) para as situações serem sempre as mesmas; o resto é o jogo como ele é. Pesado: roda sozinho.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { abrirRede, noJogo, espera } from './_rede.mjs';
const PARTE = `const B = (x, z) => k => [k.B(x, z, 2, 2, 1, 'crate')];
export default { n: 2, nome: 'teste', mapas: { rua: { base: 'arena', extras: B(-13, 4) }, beco: { base: 'arena', extras: B(-3, 9) } }, etapas: [
  { id: 'a', ato: 1, mapa: 'rua', cp: 1, pos: [-8, 9, 0], objetivo: 't.obj', *roda(h) { h.arma('ak47'); h.colete(40); h.guarda(); h.M.alvoT = h.capanga([-8, -1], { id: 'alvo', cerebro: () => { } }); h.M.abrePorta = h.porta({ x: -8, z: 4, w: 2, h: 2, d: .3 }); while (!h.vars.vai) yield; return 'b'; } },
  { id: 'b', ato: 1, mapa: 'beco', cp: 1, pos: [-8, 9, 0], objetivo: 't.obj2', *roda(h) { while (!h.vars.fim) yield; return 'fim'; } }] };`;
const TEXTOS = `export default { 't.obj': ['interface', 'Fique na rua'], 't.obj2': ['interface', 'Agora o beco'] };`;
let R, H, code; const js = b => ({ contentType: 'text/javascript', body: b });
async function abre(nome) { const a = await R.aba(nome, { trava: true }); await a.ctx.route('**/js/historia/partes/p02.js', r => r.fulfill(js(PARTE))); await a.ctx.route('**/js/historia/textos/p02.js', r => r.fulfill(js(TEXTOS))); await a.page.evaluate(async () => { window.__simLock = true; (await import('./historia_config.js')).HIST.amigos = true; }); return a; }
const ate = (a, f, arg, ms = 120000) => a.page.waitForFunction(([s, x]) => (new Function('T', 'arg', `return (${s})(T, arg)`))(window.__T, x), [f.toString(), arg], { timeout: ms, polling: 100 });
const joga = async a => { await a.page.fill('#inCode', code); await a.page.click('#btnJoin'); await ate(a, T => T.HS.visita?.pronto && T.me.alive); };
const eu = a => noJogo(a.page, T => ({ hp: T.me.hp, ar: T.me.armor, pos: [T.me.pos.x, T.me.pos.y, T.me.pos.z], inv: T.G.inv.primary, m: T.G.ammo.ak47 && { ...T.G.ammo.ak47 }, vivo: T.me.alive, id: T.C.myId }));
const perto = async a => { const h = await eu(H), e = await eu(a); return Math.hypot(h.pos[0] - e.pos[0], h.pos[2] - e.pos[2]); };
const cai = async a => { const id = (await eu(a)).id; await a.ctx.close(); await ate(H, (T, id) => !T.HS.m.sala.Q.has(id), id, 60000); };
// volta com a mesma chave de reentrada (como recarregar a página no mesmo navegador), e outro nome se pedido
const chave = a => a.page.evaluate(() => Object.fromEntries(Object.entries(localStorage).filter(([k]) => k.startsWith('tiroteio.rk.'))));
async function volta(nome, k) { const a = await abre(nome); await a.page.evaluate(k => { for (const [c, v] of Object.entries(k)) localStorage.setItem(c, v); }, k); await joga(a); return a; }
before(async () => { R = await abrirRede(); H = await abre('Dan');
  await H.page.evaluate(async () => { const T = window.__T, m = await import('./js/historia/motor.js'); T.HS.m ||= m.cria(T.histApi()); const M = T.M = T.HS.m; M.carrega(); Object.assign(M.hist, { criado: true, vencidas: 1, parte: 2 }); M.hist.conforto.avisoFoto = true; await M.comeca(2); });
  await ate(H, T => T.S.players.get('h')?.alive && T.M.etapa?.id === 'a' && T.M.pronto); assert.equal(await noJogo(H.page, T => T.NET_().peer), null, 'sozinho não abre sala'); await noJogo(H.page, T => T.M.abreSala()); await ate(H, T => T.NET_().online && T.NET_().code); code = await noJogo(H.page, T => T.NET_().code); }, { timeout: 600000 });
after(async () => { await R?.fechar(); });
let A, B;
test('convidado entra ao lado do anfitrião e vê mapa, objetivo, personagem e porta', { timeout: 600000 }, async () => {
  A = await abre('Ana'); await joga(A); const e = await eu(A); assert.ok(await perto(A) < 4); assert.equal(e.inv, 'ak47'); await ate(A, T => [...T.HS.visita.povo.V.keys()].includes('hs:alvo') && /Fique na rua/.test(document.getElementById('hsObj').textContent));
  const n = await noJogo(A.page, T => T.histApi().COL.length); assert.equal(n, await noJogo(H.page, T => T.histApi().COL.length)); await noJogo(H.page, T => { T.M.abrePorta(); }); await ate(A, (T, n) => T.histApi().COL.length === n - 1, n); });
test('tiro do convidado fere no anfitrião e mata; o abate conta para o grupo', { timeout: 300000 }, async () => {
  for (let i = 0; i < 12; i++) { await noJogo(A.page, T => { T.HS.visita.tiro(new Map([['hs:alvo', { dmg: 30, zone: 'body' }]]), T.W.ak47); }); await espera(250); } await ate(H, T => !T.M.alvoT.vivo); await ate(A, T => { const a = T.HS.visita.povo.V.get('hs:alvo'); return !a || !a.vivo; }); assert.equal(await noJogo(H.page, T => T.M.sala.abates()), 1); });
test('queda e volta, com outro nome: mesma vida, colete e munição, ao lado do anfitrião', { timeout: 600000 }, async () => {
  await noJogo(A.page, T => { T.G.ammo.ak47 = { mag: 5, res: 11 }; }); await espera(1500); await noJogo(H.page, T => { T.M.atores.amigos[0].fereAmigo(60, { x: 0, z: 0 }); }); await ate(A, T => T.me.hp < 90); const k = await chave(A), id = (await eu(A)).id, a0 = await noJogo(H.page, (T, id) => { const p = T.S.players.get(id); return [Math.round(p.hp), p.armor]; }, id); await cai(A);
  assert.equal(await noJogo(H.page, T => T.HS.parado), false, 'a história seguiu'); A = await volta('Outra', k); const e = await eu(A); assert.ok(Math.abs(e.hp - a0[0]) <= 12 && e.hp < 100, `vida ${a0[0]} -> ${e.hp}`); assert.equal(e.ar, a0[1]); assert.deepEqual(e.m, { mag: 5, res: 11 }); assert.ok(await perto(A) < 4); });
test('sair e entrar três vezes não multiplica munição nem cura', { timeout: 900000 }, async () => { for (let i = 0; i < 3; i++) { const k = await chave(A); await cai(A); A = await volta('Ana' + i, k); } const e = await eu(A); assert.ok(e.m.mag + e.m.res <= 16, JSON.stringify(e.m)); });
test('em cena a entrada espera; pessoa nova entra com o equipamento do grupo, sem passar dele', { timeout: 600000 }, async () => {
  await noJogo(H.page, T => { T.M.cam = { p: [0, 5, 0], a: [1, 5, 0] }; }); B = await abre('Beto'); await B.page.fill('#inCode', code); await B.page.click('#btnJoin'); await ate(B, T => T.HS.visita?.pronto); await espera(3000); assert.equal((await eu(B)).vivo, false); await noJogo(H.page, T => { T.M.cam = null; }); await ate(B, T => T.me.alive); const b = await eu(B), a = await eu(A); assert.equal(b.inv, 'ak47'); assert.ok(b.m.mag + b.m.res <= a.m.mag + a.m.res, JSON.stringify([b.m, a.m])); assert.ok(b.ar <= a.ar); });
test('troca de mapa: os dois seguem, e quem cai no meio entra no mapa novo', { timeout: 900000 }, async () => {
  const k = await chave(B), id = (await eu(B)).id; await noJogo(H.page, T => { T.M.vars.vai = 1; }); await B.ctx.close(); await ate(H, T => T.M.mapaId === 'beco' && T.S.players.get('h').alive); await ate(A, T => T.HS.visita.pronto && T.me.alive && /beco/.test(document.getElementById('hsObj').textContent)); assert.ok(await perto(A) < 4); await ate(H, (T, id) => !T.HS.m.sala.Q.has(id), id, 60000); B = await volta('Beto', k); assert.ok(await perto(B) < 4); });
test('fim da parte soma os abates; anfitrião sai: os amigos voltam ao menu e a gravação dele fica', { timeout: 300000 }, async () => {
  await noJogo(H.page, T => { T.M.vars.fim = 1; }); await H.page.waitForSelector('#hsMenu, main h1', { timeout: 60000 }); await ate(H, () => /Abates do grupo: 1/.test(document.body.textContent)); assert.deepEqual([H, A, B].flatMap(x => x.erros), []); const g = await noJogo(H.page, T => T.M.hist.vencidas); assert.equal(g, 2); await H.ctx.close(); for (const x of [A, B]) await x.page.waitForFunction(() => !window.__T?.histApi?.().inGame, null, { timeout: 180000 }); });
