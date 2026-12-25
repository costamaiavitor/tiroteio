// Desbloqueio dos modos (§2.7): desligado não muda nada; ligado, segue a tabela, convidado e conta antiga ficam com tudo aberto.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { abrirHist } from './_historia.mjs';
let j, page;
before(async () => { j = await abrirHist(); page = j.page; });
after(async () => { await j?.fechar(); });
const form = () => page.evaluate(() => { const d = document.createElement('div'); document.body.append(d); const g = window.__T.matchForm(d, { mode: window.__m || 'dm' }), r = { fecha: [...d.querySelectorAll('button:disabled')].map(b => b.dataset.mode || b.dataset.map || b.dataset.k + b.dataset.v), tit: d.querySelector('button:disabled')?.title || '', st: g() }; d.remove(); return r; });
test('desligado: tudo aberto e nenhum botão fechado, mesmo com conta nova', async () => {
  assert.equal(await page.evaluate(() => window.__T.HIST.bloqueio), true); await page.evaluate(() => { const T = window.__T; T.HIST.bloqueio = false; T.PROF.uid = 'x'; T.PROF.data.hist = { vencidas: 0 }; T.PROF.data.st = {}; });
  for (const m of ['dm', 'rounds', 'zombies']) { await page.evaluate(m => { window.__m = m; }, m); assert.deepEqual((await form()).fecha, []); }
});
test('ligado: cada parte abre o que a tabela diz', async () => {
  const r = await page.evaluate(() => { const T = window.__T; T.HIST.bloqueio = true; const L = [['campo'], ['dm', 'arena', { dmv: 4 }], ['rounds', 'miragem'], ['zombies', 'vila', { zdiff: 1 }], ['zombies', 'sanatorio', { zdiff: 0 }], ['dm', 'armazem', { dmv: 0 }], ['dm', 'favela', { dmv: 1 }], ['dm', 'neve', { dmv: 3 }], ['dm', 'dust', { dmv: 2 }], ['rounds', 'miragem', { wing: 1 }], ['rounds', 'duna'], ['rounds', 'vilarejo'], ['zombies', 'vila', { zdiff: 2 }], ['zombies', 'vila', { zdiff: 3 }]]; return L.map(x => { for (let v = 0; v <= 12; v++) { T.PROF.data.hist.vencidas = v; if (T.liberado(...x)) return v; } return -1; }); });
  assert.deepEqual(r, [1, 1, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 10, 11]);
});
test('ligado: o formulário fecha com o motivo por extenso e troca a escolha guardada por uma aberta', async () => {
  await page.evaluate(() => { window.__m = 'dm'; window.__T.PROF.data.hist.vencidas = 1; }); const a = await form(); assert.ok(a.fecha.includes('zombies') && a.fecha.includes('favela') && a.fecha.includes('dmv0'), a.fecha.join()); assert.match(a.tit, /^Desbloqueia na PARTE [A-ZÊ]+$/); assert.equal(a.st.dmv, 4); assert.equal(a.st.map, 'arena');
  await page.evaluate(() => { window.__m = 'zombies'; window.__T.PROF.data.hist.vencidas = 2; }); const z = await form(); assert.deepEqual(z.fecha.sort(), ['sanatorio', 'zdiff2', 'zdiff3']);
});
test('ligado: convidado, conta que já jogava e "já joguei em outro aparelho" ficam com tudo aberto; conta nova não', async () => {
  const r = await page.evaluate(() => { const T = window.__T, P = T.PROF, o = []; P.data.hist = { vencidas: 0 }; P.uid = null; o.push(T.liberado('zombies', 'vila')); P.uid = 'velha'; P.data = T.cleanProf({ st: { m: 4 } }); T.histLivre(P.data, { seconds: T.HIST.lancamento / 1000 - 86400 }); o.push(T.liberado('zombies', 'vila', { zdiff: 3 })); /* conta antiga que nunca terminou partida, e que já venceu uma parte, também */ P.uid = 'velha2'; P.data = T.cleanProf({ st: { k: 300 }, hist: { vencidas: 1 } }); P.data.hist = { vencidas: 1, recorde: 1 }; T.histLivre(P.data, null); o.push(T.liberado('zombies', 'vila', { zdiff: 3 })); P.uid = 'nova'; P.data = T.cleanProf({ st: { m: 4 } }); T.histLivre(P.data, { seconds: T.HIST.lancamento / 1000 + 60 }); /* só jogou na sala de um amigo */ o.push(T.liberado('dm', 'arena')); o.push(window.abrirCampoTiro()); return o; });
  assert.deepEqual(r, [true, true, true, false, false]); assert.deepEqual(j.erros, []);
});
test('conta que a nuvem não respondeu não perde modos; quando a conta chega, o formulário aberto se refaz', async () => {
  const r = await page.evaluate(() => { const T = window.__T, P = T.PROF, d = document.createElement('div'); document.body.append(d); T.HIST.bloqueio = true; P.uid = 'q'; P.data.hist = { vencidas: 0 }; P.naoLida = true; T.matchForm(d, { mode: 'dm' }); const n = () => d.querySelectorAll('button:disabled').length, a = n(); P.naoLida = false; T.histRefaz(); const b = n(); P.data.hist = { livre: true }; T.histRefaz(); const c = n(); d.remove(); return [a, b > 0, c]; }); assert.deepEqual(r, [0, true, 0]);
});
test('entrada com a nuvem de mentira: convidado que já jogava antes da história leva tudo aberto; quem começou depois, não; leitura que falha não fecha nada', async () => {
  const r = await page.evaluate(async () => { const T = window.__T, P = T.PROF, o = []; T.HIST.bloqueio = true; const ini = [T.jaJogou(null), T.jaJogou(T.cleanProf({})), T.jaJogou({ st: { k: 3 } })]; const F = { doc: () => ({}), getDoc: async () => ({ exists: () => false }), setDoc: async () => { }, serverTimestamp: () => 0 }; const velho = { ...T.FB }; Object.assign(T.FB, { F, db: {} }); const LS = (k, v) => localStorage.setItem('tiroteio.' + k, JSON.stringify(v));
    for (const antes of [1, 0]) { LS('histAntes', antes); LS('prof.guest', { xp: 5, st: { k: 40 } }); localStorage.removeItem('tiroteio.hist.guest'); await T.profOnUser({ uid: 'novo' + antes, email: '', metadata: { creationTime: new Date(T.HIST.lancamento + 864e5).toUTCString() } }); o.push(T.liberado('zombies', 'vila', { zdiff: 3 })); }
    await T.profOnUser({ uid: 'login-antigo', email: '', metadata: { creationTime: 'Mon, 01 Dec 2025 10:00:00 GMT' } }); o.push(T.liberado('zombies', 'vila', { zdiff: 3 }));
    F.getDoc = async () => { throw new Error('sem rede'); }; const w = console.warn; console.warn = () => { }; await T.profOnUser({ uid: 'cai', email: '' }); console.warn = w; o.push(T.liberado('zombies', 'vila')); await T.profOnUser(null); Object.assign(T.FB, velho); return [ini, o]; }); assert.deepEqual(r, [[false, false, true], [true, false, true, true]]);
});
test('convite da história que não abriu não deixa o menu surdo para a próxima sala', async () => { const r = await page.evaluate(() => { const T = window.__T; T.HS.visita = { filtra: () => true }; T.sairSala('x'); return [T.HS.visita, T.HS.on, T.HS.parado]; }); assert.deepEqual(r, [null, false, false]); });
test('apagar a campanha ativa não desfaz o que outra aba liberou', async () => { const r = await page.evaluate(() => { const T = window.__T, M = T.M; T.PROF.uid = null; M.carrega(); M.hist.criado = true; M.hist.livre = false; M.grava(); const k = 'hist.' + M.dono, s = JSON.parse(localStorage.getItem('tiroteio.' + k)); localStorage.setItem('tiroteio.' + k, JSON.stringify({ ...s, livre: true, recorde: 3 })); M.apagaCampanha(M.vaga); const f = JSON.parse(localStorage.getItem('tiroteio.' + k)); return [f.livre, f.recorde]; }); assert.deepEqual(r, [true, 3]); });
test('recomeçar a história não tranca de novo o que já abriu', async () => {
  const r = await page.evaluate(() => { const T = window.__T, a = T.HIST.bloqueio; T.HIST.bloqueio = true; T.PROF.uid = 'x'; T.PROF.data.hist = { vencidas: 0, recorde: 4 }; const o = T.liberado('zombies', 'vila'); T.PROF.data.hist = { vencidas: 0, recorde: 0 }; const p = T.liberado('zombies', 'vila'); T.HIST.bloqueio = a; return [o, p]; }); assert.deepEqual(r, [true, false]);
});
