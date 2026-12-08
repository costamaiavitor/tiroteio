// mn2: o boneco do menu e a prévia do Arsenal nunca mostram a arma feita no código lisa (a "de reserva", cinza e sem detalhe) nem o
// boneco antigo no lugar do avatar: até a definitiva ficar pronta (o molde da 3ª pessoa em voxel/baixado e, depois, a do Arsenal: o
// pacote em voxel com a skin) a mão/o palco ficam vazios.
// E a troca de skin no Arsenal chega ao boneco do menu.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { abrirJogo, noJogo } from './_jogo.mjs';

let J;
before(async () => {
  J = await abrirJogo();
  // registra, a cada 40 ms, o que o boneco do menu mostra
  await noJogo(J.page, T => {
    window.__vis = []; setInterval(() => {
      const s = T.MSQ.slots[0]; if (!s || !s.g.visible) return;
      const gh = s.g.userData.gh, u = s.gunT?.userData, arma = !gh.children.length ? 'vazia' : gh.children[0].userData.msqVox ? 'pacote|' + s.gw : u ? (u.dl || u.vx ? 'final' : 'codigo') + '|' + u.rk : '?';
      const k = (s.e ? 'avatar' : T.AVT.falhou ? 'antigo-ok' : 'antigo') + ' ' + arma; if (window.__vis.at(-1) !== k) window.__vis.push(k);
    }, 40);
  });
}, { timeout: 120000 });
after(async () => { await J?.fechar(); });

test('boneco do menu entra com o avatar e a arma definitiva (nunca a do código lisa)', { timeout: 200000 }, async () => {
  await J.page.evaluate(() => { window.__T.THMENU.ms = 0; window.__T.THMENU.parado = 0; }); // a do pacote sem esperar o ócio do menu
  await J.page.waitForFunction(() => window.__vis.some(k => k.includes('pacote')), null, { timeout: 180000, polling: 500 });
  const vis = await J.page.evaluate(() => window.__vis);
  assert.ok(vis.length >= 1);
  for (const k of vis) {
    assert.ok(!k.startsWith('antigo '), 'boneco antigo no lugar do avatar: ' + vis.join(', '));
    assert.ok(!k.includes('codigo') && !k.includes('?'), 'arma de reserva na mão: ' + vis.join(', '));
  }
  assert.equal(vis.at(-1), 'avatar pacote|ak47|null');
});

test('skin equipada no Arsenal chega ao boneco do menu, sem mostrar a de antes no meio', { timeout: 200000 }, async () => {
  await noJogo(J.page, T => { const d = T.PROF.data; if (!d.items.includes('ak47:carbono')) d.items.push('ak47:carbono'); window.__vis.length = 0; d.equipped.ak47 = 'carbono'; });
  await J.page.waitForFunction(() => window.__vis.some(k => k === 'avatar pacote|ak47|carbono'), null, { timeout: 180000, polling: 500 });
  const vis = await J.page.evaluate(() => window.__vis);
  while (vis[0] === 'avatar pacote|ak47|null') vis.shift(); // o que estava na mão até o próximo olhar do grupo (4x por segundo)
  for (const k of vis) assert.ok(k === 'avatar vazia' || k === 'avatar final|ak47|carbono' || k === 'avatar pacote|ak47|carbono', 'só vazia ou a nova: ' + vis.join(', '));
});

test('Arsenal: com o pacote baixando o palco fica vazio (Carregando), nunca a arma do código', { timeout: 200000 }, async () => {
  await J.page.click('#menu .tabs [data-tab="arsenal"]');
  const r0 = await noJogo(J.page, T => {
    window.__ar = []; const olha = () => { const g = T.arModel()?.gun; const k = !g ? 'vazio' : g.userData.arVox ? 'voxel' : 'codigo'; if (window.__ar.at(-1) !== k) window.__ar.push(k); };
    window.__arIv = setInterval(olha, 30);
    Object.assign(T.AR, { w: 'awp', tab: 'cus', sel: null, slot: null }); T.arsenalUI(); olha();
    return { ld: document.getElementById('arSmith').classList.contains('arLd') };
  });
  await J.page.waitForFunction(() => window.__ar.includes('voxel'), null, { timeout: 180000, polling: 300 });
  const ar = await J.page.evaluate(() => { clearInterval(window.__arIv); return { ar: window.__ar, ld: document.getElementById('arSmith').classList.contains('arLd') }; });
  assert.ok(!ar.ar.includes('codigo'), 'prévia com a arma do código: ' + ar.ar.join(', '));
  assert.equal(ar.ld, false, 'sem o Carregando depois que a arma entra');
  if (ar.ar[0] === 'vazio') assert.equal(r0.ld, true, 'Carregando enquanto o pacote baixa');
  assert.deepEqual(J.erros, []);
});
