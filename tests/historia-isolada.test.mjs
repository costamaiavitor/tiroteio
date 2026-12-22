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
