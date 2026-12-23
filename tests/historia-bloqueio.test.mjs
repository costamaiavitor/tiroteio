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
  const r = await page.evaluate(() => { const T = window.__T, P = T.PROF, o = []; P.data.hist = { vencidas: 0 }; P.uid = null; o.push(T.liberado('zombies', 'vila')); P.uid = 'velha'; P.data = T.cleanProf({ st: { m: 4 } }); T.histLivre(P.data, { seconds: T.HIST.lancamento / 1000 - 86400 }); o.push(T.liberado('zombies', 'vila', { zdiff: 3 })); P.uid = 'nova'; P.data = T.cleanProf({ st: { m: 4 } }); T.histLivre(P.data, { seconds: T.HIST.lancamento / 1000 + 60 }); /* só jogou na sala de um amigo */ o.push(T.liberado('dm', 'arena')); o.push(window.abrirCampoTiro()); return o; });
  assert.deepEqual(r, [true, true, false, false]); assert.deepEqual(j.erros, []);
});
test('recomeçar a história não tranca de novo o que já abriu', async () => {
  const r = await page.evaluate(() => { const T = window.__T, a = T.HIST.bloqueio; T.HIST.bloqueio = true; T.PROF.uid = 'x'; T.PROF.data.hist = { vencidas: 0, recorde: 4 }; const o = T.liberado('zombies', 'vila'); T.PROF.data.hist = { vencidas: 0, recorde: 0 }; const p = T.liberado('zombies', 'vila'); T.HIST.bloqueio = a; return [o, p]; }); assert.deepEqual(r, [true, false]);
});
