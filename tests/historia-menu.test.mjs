// Telas da história só pelo teclado: aviso, ficha completa, editar sem recomeçar, "Antes, em O Caso 413…" e o cartão "VOCÊ PULOU:".
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { abrirHist, noJogo } from './_historia.mjs';
let j, page;
before(async () => { j = await abrirHist(); page = j.page; await page.evaluate(() => { const M = window.__T.M; window.__ini = []; M.comeca = async (n, op) => { window.__ini.push([n, op || null]); }; }); });
after(async () => { await j?.fechar(); });
const ate = async (sel, max = 90) => { for (let i = 0; i < max; i++) { if (await page.evaluate(s => document.activeElement?.matches(s), sel)) return i; await page.keyboard.press('Tab'); } throw new Error('o teclado não chega em ' + sel); };
test('aviso de fotossensibilidade e ficha inteira só com o teclado', async () => {
  await page.evaluate(() => { const M = window.__T.M; M.hist.criado = false; M.hist.conforto.avisoFoto = false; M.menu.abre(); }); assert.match(await page.textContent('#hsM h1'), /Antes de começar/); await page.keyboard.press('Enter'); assert.match(await page.textContent('#hsM h1'), /Ficha do detetive/);
  for (const [r, v] of [['sexo', 'f'], ['calca', '#33373d'], ['tenis', '#e8e2d4'], ['bone', '#3f7d4d'], ['roupa', '#2f6fa8'], ['dif', '2']]) { await ate(`[data-r="${r}"][data-v="${v}"]`); await page.keyboard.press('Enter'); assert.equal(await page.getAttribute(`#hsM [data-r="${r}"][data-v="${v}"]`, 'aria-checked'), 'true'); }
  assert.equal(await page.evaluate(() => window.__T.LB.on), false, 'o Enter da ficha não cria sala no menu de trás');
  assert.equal(await page.inputValue('#nm'), 'Daniela'); const px = () => page.evaluate(() => { const c = document.querySelector('#bon'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let h = 0; for (let i = 0; i < d.length; i += 41) h = (h * 31 + d[i]) | 0; return h; }); const a = await px(); await page.waitForTimeout(500); assert.notEqual(await px(), a, 'o boneco gira');
  await ate('#ok'); await page.keyboard.press('Enter'); await page.waitForFunction(() => window.__ini.length); const r = await page.evaluate(() => { const h = window.__T.M.hist; return { ini: window.__ini, c: h.cores, av: h.av, n: h.nome, d: h.dificuldade, s: h.sexo }; }); assert.deepEqual(r.ini[0], [1, null]); assert.equal(r.c.bone, '#3f7d4d'); assert.equal(r.n, 'Daniela'); assert.equal(r.d, 2); assert.match(r.av, /k0x2f6fa8/); assert.ok(r.av.length <= 240);
  await page.evaluate(() => window.__T.M.carrega()); const d = await page.evaluate(() => { const h = window.__T.M.hist; return [h.cores.tenis, h.av.length > 20]; }); assert.deepEqual(d, ['#e8e2d4', true]);
});
test('editar a ficha guarda e volta à capa, sem recomeçar a Parte UM', async () => {
  await page.evaluate(() => { window.__ini.length = 0; window.__T.M.menu.capa(); }); await ate('#edit'); await page.keyboard.press('Enter'); await ate('#ok'); assert.equal(await page.textContent('#ok'), 'Guardar'); await page.keyboard.press('Enter'); await page.waitForSelector('#edit'); assert.equal((await page.evaluate(() => window.__ini)).length, 0);
});
test('voltar depois de 2 dias mostra "Antes, em O Caso 413…"; no mesmo dia, não', async () => {
  const cp = "{ parte: 1, etapa: 'saguao', pos: null, yaw: 0, vida: 100, colete: 0, armas: [], cur: '', granadas: {}, pontos: 0, itens: [], prazo: null, vars: {} }";
  await page.evaluate(c => { const h = window.__T.M.hist; h.checkpoint = new Function('return ' + c)(); h.visto = Date.now() - 3 * 864e5; window.__T.M.menu.capa(); }, cp); await page.click('#cont'); await page.waitForSelector('#vai'); assert.match(await page.textContent('#hsM'), /Antes, em O Caso 413…[\s\S]*Agora: /); await page.keyboard.press('Enter'); assert.deepEqual(await page.evaluate(() => window.__ini), [[1, { cp: true }]]);
  await page.evaluate(() => { window.__ini.length = 0; window.__T.M.hist.visto = Date.now(); window.__T.M.menu.capa(); }); await page.click('#cont'); assert.equal((await page.evaluate(() => window.__ini)).length, 1); assert.deepEqual(j.erros, []); void noJogo;
});
test('fim da parte com o bloqueio ligado: mostra o que abriu e, na UM, explica as teclas das Rodadas; convidado e repetição não veem o cartão', async () => {
  const r = await page.evaluate(() => { const T = window.__T, M = T.M, { HIST, PROF } = T, uid = PROF.uid, sai = []; const ve = (n, nova) => { M.menu.fim({ n, nova, xp: 0 }); sai.push(document.querySelector('#hsM main').textContent); }; HIST.bloqueio = true; PROF.uid = 'teste'; M.hist.livre = false; M.hist.ngPlus = 0; ve(1, true); ve(12, true); ve(1, false); PROF.uid = ''; ve(1, true); PROF.uid = uid; HIST.bloqueio = false; ve(1, true); M.menu.capa(); return sai; });
  assert.match(r[0], /Aberto no menu do jogo[\s\S]*Rodadas na Miragem[\s\S]*Campo de Tiro[\s\S]*anda em silêncio[\s\S]*é a faca/); assert.match(r[1], /Nova História\+[\s\S]*Agência 413/); for (const t of r.slice(2)) assert.doesNotMatch(t, /Aberto no menu/);
});
test('traje ganho aparece na ficha e muda a roupa do boneco; quem não ganhou não vê', async () => {
  const r = await page.evaluate(async () => { const M = window.__T.M, h = M.hist; h.trajes = []; h.traje = ''; M.menu.ficha(); const sem = !!document.querySelector('[data-r="traje"]'); h.trajes = ['agencia-413']; M.menu.ficha(); const b = document.querySelector('[data-r="traje"][data-v="agencia-413"]'); b.click(); const antes = h.av; document.querySelector('#ok').click(); await new Promise(r => setTimeout(r, 1200)); return { sem, traje: h.traje, mudou: h.av !== antes, av: h.av, roupa: h.cores.roupa }; });
  assert.equal(r.sem, false); assert.equal(r.traje, 'agencia-413'); assert.ok(r.mudou); assert.match(r.av, /23252b/); assert.notEqual(r.roupa, '#23252b', 'a roupa escolhida continua guardada');
});
test('Nova História+: só depois da DOZE, pede confirmação, só pelo teclado', async () => {
  await page.evaluate(() => { const M = window.__T.M; M.hist.vencidas = 11; M.menu.capa(); }); assert.equal(await page.$('#ngp'), null); await page.evaluate(() => { const M = window.__T.M; Object.assign(M.hist, { vencidas: 12, recorde: 12, cartoes: 'ABCDEFGH', ngPlus: 0 }); M.menu.capa(); });
  await ate('#ngp'); await page.keyboard.press('Enter'); await ate('#s'); await page.keyboard.press('Enter'); assert.deepEqual(await page.evaluate(() => { const h = window.__T.M.hist; return [h.vencidas, h.recorde, h.ngPlus, h.cartoes]; }), [0, 12, 1, 'ABCDEFGH']); assert.match(await page.textContent('#hsM'), /Começar a Parte UM/); assert.deepEqual(j.erros, []);
});
test('caderneta: pistas de partes antigas continuam lá, e "Pra onde eu ia?" aparece mesmo com dica', async () => {
  const r = await page.evaluate(async () => { const M = window.__T.M, h = M.hist, { p, t } = await M.carregaParte(1), g = (await import('./js/historia/textos/geral.js')).default; const ids = Object.keys(t).filter(k => k.startsWith('p1.pi.')).slice(0, 2); Object.assign(h, { parte: 1, pistas: ids }); M.parte = p; M.tab = g; M.arq = null; M.arqN = 0; M.objetivo = ''; M.lugar = Object.keys(p.onde)[0]; M.pensar = 'ui.pista'; M.pensou = { t: 9999, erros: 9 }; M.etapa = p.etapas[0]; M.n = 1; h.dificuldade = 1;
    M.menu.caderneta('pistas'); await new Promise(r => setTimeout(r, 500)); const n = document.querySelectorAll('#hsPn li').length; h.falas = Object.keys(t).filter(k => /^p1\.te\.(mar|cor|ves)$/.test(k)); M.menu.caderneta('falas'); await new Promise(r => setTimeout(r, 100)); const fl = document.querySelectorAll('#hsPn details li').length; M.menu.caderneta('caso'); const po = !!document.querySelector('#po'), pq = !!document.querySelector('#pq'); document.querySelector('#po').click(); const resp = document.querySelector('#pos').textContent; return { n, fl, ids: ids.length, po, pq, resp, resta: !!document.querySelector('#pq') }; });
  assert.equal(r.n, r.ids); assert.equal(r.fl, 3); assert.ok(r.po && r.pq && r.resta); assert.ok(r.resp.length > 8); assert.deepEqual(j.erros, []);
});
