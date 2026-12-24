// A história não abre sala, não muda a gravação na nuvem e não aparece no que vai para o lobby.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { abrirHist, entra, noJogo } from './_historia.mjs';
let j, page; const rede = [];
before(async () => { j = await abrirHist({ bloquearPeer: false }); page = j.page; page.on('request', r => { if (/peerjs\.com|\/peerjs\/id/.test(r.url())) rede.push(r.url()); }); page.on('websocket', w => rede.push(w.url())); await page.setViewportSize({ width: 320, height: 180 }); await page.evaluate(() => { window.__T.CFG.gfx = 'baixo'; }); });
after(async () => { await j?.fechar(); });
test('com o PeerJS de verdade carregado, entrar e jogar não cria Peer nem fala com o pareamento', async () => {
  assert.equal(await page.evaluate(() => typeof window.Peer), 'function'); await entra(page, 1, { etapa: 'prologo' }); await noJogo(page, T => T.sim(2)); await page.waitForTimeout(1500);
  assert.equal(await page.evaluate(() => window.__peers), 0); assert.deepEqual(rede, []); assert.equal(await noJogo(page, T => T.saneSt({ mode: 'dm', hist: { a: 1 } }).hist), undefined);
});
test('nuvem: com HIST_NUVEM falso sobem as mesmas chaves da main, no salvar e na conta nova', async () => {
  const r = await page.evaluate(async () => { const T = window.__T, FB = T.FB, G = { ...FB }, env = []; FB.F = { doc: (...a) => a.slice(1).join('/'), setDoc: async (ref, d) => { env.push(Object.keys(d).sort()); }, serverTimestamp: () => 0, getDoc: async () => ({ exists: () => false, data: () => ({}) }), collection: () => ({}), query: () => ({}), where: () => ({}), onSnapshot: () => () => { }, getDocs: async () => ({ docs: [], forEach() { } }), updateDoc: async () => { }, deleteDoc: async () => { }, limit: () => ({}), orderBy: () => ({}) }; FB.db = {};
    localStorage.setItem('tiroteio.x', '1'); T.PROF.data.hist = { parte: 3 }; T.PROF.data.av ||= ''; const semHist = Object.keys(T.PROF.data).filter(k => !['hist', 'av', 'txp'].includes(k)).concat('name', 'upd').sort(); T.PROF.uid = 'u1'; T.PROF.cloud = true; T.profSave(true); await new Promise(r => setTimeout(r, 300)); const salvar = env.splice(0); try { await T.profOnUser({ uid: 'novo', email: 'a@b.c', displayName: 'X' }); } catch (e) { salvar.push(String(e)); } const nova = env.splice(0); T.PROF.cloud = false; Object.assign(FB, G); return { salvar, nova, semHist }; });
  assert.ok(r.salvar.length >= 1, JSON.stringify(r)); assert.deepEqual(r.salvar[0], r.semHist); assert.ok(r.nova.length >= 1, JSON.stringify(r)); for (const k of r.nova) assert.ok(!k.includes('hist'), k.join()); assert.deepEqual(j.erros, []);
});
const nuvem = `const T = window.__T, FB = T.FB; FB.F = { doc: (...a) => a.slice(1).join('/'), setDoc: async () => { }, serverTimestamp: () => 0, getDoc: async () => ({ exists: () => true, data: () => ({ xp: 0, cases: 0, items: [], equipped: {}, opened: 0 }) }), collection: () => ({}), query: () => ({}), where: () => ({}), onSnapshot: () => () => { }, getDocs: async () => ({ docs: [], forEach() { } }), updateDoc: async () => { }, deleteDoc: async () => { }, limit: () => ({}), orderBy: () => ({}) }; FB.db = {};`;
test('login que chega com a história aberta: o progresso da conta não é trocado pelo do convidado (nem o contrário)', async () => {
  const r = await page.evaluate(async src => { (new Function(src))(); const T = window.__T, M = T.M, L = k => JSON.parse(localStorage.getItem('tiroteio.' + k)); T.HS.on = false; T.PROF.uid = null; T.PROF.cloud = false; localStorage.setItem('tiroteio.hist.guest', 'null'); for (let n = 1; n < 6; n++) localStorage.removeItem('tiroteio.hist.guest.c' + n); T.PROF.data.hist = undefined; localStorage.setItem('tiroteio.hist.dono1', JSON.stringify({ v: 1, criado: true, vencidas: 4, recorde: 4, parte: 5, pago: { p01: 1 }, conforto: { avisoFoto: true } }));
    M.menu.fecha(); M.abre(); const antes = document.querySelector('#hsM h1').textContent; await T.profOnUser({ uid: 'dono1', email: 'a@b.c', displayName: 'X' }); const depois = document.querySelector('#hsM h1').textContent; M.grava(); const conta = L('hist.dono1');
    T.HS.on = true; T.PROF.uid = null; M.hist.vencidas = 5; M.grava(); const g = L('hist.guest') || L('hist.guest.c1'), c2 = L('hist.dono1'), paga = M.recibos(); T.HS.on = false; M.menu.fecha(); T.PROF.cloud = false; return { antes, depois, v: conta.vencidas, pago: conta.pago, g, c2: c2.vencidas, paga }; }, nuvem);
  assert.match(r.antes, /Antes de começar/); assert.match(r.depois, /O Caso 413/); assert.equal(r.v, 4); assert.deepEqual(r.pago, { p01: 1 }); assert.equal(r.g, null, 'o convidado não herda o progresso da conta'); assert.equal(r.c2, 5); assert.equal(r.paga, false, 'não paga na conta errada'); assert.deepEqual(j.erros, []);
});
test('tecla da história cede a vez: usar o J noutra ação não avisa, e a caderneta vai para uma tecla livre', async () => {
  const r = await noJogo(page, T => { const B = T.BIND, a = T.bindConflito('jump', 'KeyJ'); T.bindPoe('jump', 0, 'KeyJ'); const c = B.cur.caderneta[0], outras = Object.entries(B.cur).filter(([k, L]) => k !== 'caderneta' && L.includes(c)).length; T.bindPadrao(); return { a, mudou: !!c && c !== 'KeyJ', outras, volta: B.cur.caderneta[0] }; });
  assert.deepEqual(r, { a: [], mudou: true, outras: 0, volta: 'KeyJ' });
});
