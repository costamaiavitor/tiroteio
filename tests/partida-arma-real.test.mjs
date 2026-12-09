// sr1: na partida, a arma dos outros jogadores e dos bots (e a do chão, Caixa, baú e Pack-a-Punch, que são cópias do mesmo molde) nunca
// mostra a arma feita no código lisa (a "de reserva") enquanto o modelo baixado demora: a cópia entra vazia e troca pela definitiva
// quando ela fica pronta. As do começo da partida já ficam prontas na carga. E os caches entre sessões (miniaturas da loja, braços em
// voxel) mudam de versão sozinhos quando o jogo / os arquivos mudam.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { abrirJogo, noJogo } from './_jogo.mjs';

const LENTA = 'p90'; // o modelo desta arma demora (rede lenta): chega bem depois da carga
let J;
before(async () => {
  J = await abrirJogo();
  await J.ctx.route(new RegExp('assets/fps/w/' + LENTA + '/'), async r => { await new Promise(ok => setTimeout(ok, 90000)); r.continue().catch(() => { }); });
}, { timeout: 120000 });
after(async () => { await J?.fechar(); });

// estado da arma na mão de um bot: 'final' (modelo baixado ou, sem ele, a do código em voxel), 'vazia' / 'vazia-pr' (sem modelo baixado:
// a do código esperando o voxel, que anda logo depois da carga) ou 'codigo' (a de reserva)
function olhar() {
  const T = window.__T, L = [];
  for (const rp of T.R.values()) { if (!rp.model.visible || !rp.gun) continue; const u = rp.gunT.userData, mid = (u.rk || '').split('|')[0];
    let vis = false; rp.gun.traverse(o => { if (o.isMesh && o.visible) vis = true; });
    const k = rp.gun.userData.esp ? (T.FPM[T.fpw3(mid)?.m] ? 'vazia' : 'vazia-pr') : !vis ? 'sem-malha' : T.rgPronta(rp.gunT) ? 'final' : 'codigo'; L.push(mid + ':' + k); }
  return L;
}

test('Mata-mata com bots: na carga as armas do começo ficam prontas; a que demora entra vazia (nunca a do código) e troca depois', { timeout: 600000 }, async () => {
  const pg = J.page;
  await pg.click('#btnHost'); await pg.waitForSelector('#lbGo'); await pg.click('#lbEdit');
  await pg.click('#lbForm [data-mode="dm"]'); await pg.click('#lbForm [data-map="arena"]'); await pg.click('#lbForm [data-k="bots"][data-v="3"]');
  // no lobby os arquivos das armas do começo já vêm baixando (um por vez)
  await pg.waitForFunction(() => { const T = window.__T; return T.LBP.k === 'dm|arena' && ('m:m4' in T.FPC || T.FPF.fila.some(q => q[0] === 'm:m4')); }, null, { timeout: 30000 });
  await pg.evaluate(`window.__olhar = ${olhar.toString()}`); // (a página não aceita eval: CSP)
  await pg.evaluate(() => { // registra o que aparece na mão dos bots (a cada 40 ms) desde o clique em Começar partida
    window.__vis = new Set(); window.__jog = null; window.__errs = [];
    window.__iv = setInterval(() => { try { const T = window.__T, L = window.__olhar(); for (const k of L) window.__vis.add(k);
      if (!window.__jog && !T.WARM && T.S.players.get('h')?.alive && !document.getElementById('warmMsg')) window.__jog = L; } catch (e) { if (window.__errs.length < 5) window.__errs.push(String(e.stack || e)); } }, 40);
    setTimeout(() => document.querySelector('#lbGo').click(), 0);
  });
  await pg.waitForFunction(() => window.__jog || window.__errs.length, null, { timeout: 400000, polling: 200 });
  assert.deepEqual(await pg.evaluate(() => window.__errs), []);
  await pg.waitForTimeout(6000); // os primeiros segundos de jogo (bots nascendo, trocando de arma)
  const r = await pg.evaluate(() => { clearInterval(window.__iv); return { jog: window.__jog, vis: [...window.__vis], agora: window.__olhar() }; });
  assert.ok(r.jog.length > 0, 'nenhum bot na tela');
  for (const k of r.vis) assert.ok(!k.endsWith(':codigo') && !k.endsWith(':sem-malha'), 'arma de reserva na mão de um bot: ' + r.vis.join(', '));
  for (const k of r.jog) assert.ok(k.endsWith(':final') || k.endsWith(':vazia-pr') || k.startsWith(LENTA + ':'), 'arma do começo não ficou pronta na carga: ' + r.jog.join(', '));
  for (const k of r.agora) assert.ok(k.endsWith(':final') || k.startsWith(LENTA + ':'), 'arma sem modelo baixado ainda sem o voxel segundos depois da carga: ' + r.agora.join(', '));
  // as listas da carga: armas dos bots e o padrão do modo; as prováveis ficam no ócio depois
  const c = await noJogo(pg, T => ({ comeco: T.b08Comeco({}), ok: window.__B08() }));
  for (const w of ['m4', 'awp', 'deagle', 'ak47', 'nova']) assert.ok(c.comeco.includes(w), 'b08Comeco sem ' + w + ': ' + c.comeco);
  assert.match(c.ok, /c\|m:m4\b/);
  assert.deepEqual(J.erros, []);
});

test('chão, Caixa e Pack-a-Punch (cópias do molde): a arma que ainda baixa entra vazia e troca pela baixada quando chega', { timeout: 300000 }, async () => {
  const r0 = await noJogo(J.page, T => {
    const m = T.arma3('p250', 1), t = m.userData.t; let vis = 0; m.traverse(o => { if (o.isMesh && o.visible) vis++; });
    let vt = 0; t.traverse(o => { if (o.isMesh && o.visible) vt++; }); // o molde continua inteiro (o voxel e a pose leem dele)
    window.__m3 = m; return { esp: !!m.userData.esp, vis, vt, dl: !!t.userData.dl, pronta: T.rgPronta(t) };
  });
  if (!r0.dl) { assert.equal(r0.esp, true); assert.equal(r0.vis, 0, 'malha da arma do código à mostra'); assert.ok(r0.vt > 0); assert.equal(r0.pronta, false); }
  await noJogo(J.page, T => T.b08Prever(['p250']));
  await J.page.waitForFunction(() => window.__T.arma3Nova(window.__m3) || window.__T.rgPronta(window.__m3.userData.t), null, { timeout: 240000, polling: 500 });
  const r1 = await noJogo(J.page, T => { const m = T.arma3('p250', 1); let vis = 0; m.traverse(o => { if (o.isMesh && o.visible) vis++; }); return { esp: !!m.userData.esp, vis, dl: !!m.userData.t.userData.dl }; });
  assert.deepEqual({ esp: r1.esp, dl: r1.dl }, { esp: false, dl: true }); assert.ok(r1.vis > 0);
  // a do modelo lento: vazia, e o pedido não segura nada (a partida já está rodando)
  const r2 = await noJogo(J.page, T => { const m = T.arma3('p90', 1); return { esp: !!m.userData.esp, baixando: T.FPC['m:p90'] instanceof Promise || T.FPF.fila.some(q => q[0] === 'm:p90') }; });
  assert.equal(r2.esp, true); assert.equal(r2.baixando, true);
  assert.deepEqual(J.erros, []);
});

test('1ª pessoa: com o pacote ainda baixando a arma da mão continua escondida (a do código só se o download falhar)', { timeout: 120000 }, async () => {
  const r = await noJogo(J.page, T => {
    const FPC = T.FPC, k = 'm:p90', antes = FPC[k]; FPC[k] = new Promise(() => { }); const baixando = T.fpBaixando('p90'); if (antes === undefined) delete FPC[k]; else FPC[k] = antes;
    return { baixando, pronto: T.fpBaixando('glock') };
  });
  assert.deepEqual(r, { baixando: true, pronto: false });
});

test('caches entre sessões: miniaturas pela versão do código; braços pela versão dos arquivos', { timeout: 120000 }, async () => {
  const r = await noJogo(J.page, async T => {
    const v = T.thv(), src = document.querySelector('script[type="module"]').textContent;
    // uma miniatura de outra versão (de antes da atualização) sai do IndexedDB na leitura
    const db = await T.thDb(); await new Promise(ok => { const tx = db.transaction('th', 'readwrite'); tx.objectStore('th').put(new Blob(['x']), '9.2|zz:velha'); tx.objectStore('th').put(new Blob(['x']), v + '|zz:nova'); tx.oncomplete = ok; });
    await T.thDbLe();
    const chaves = await new Promise(ok => { const q = db.transaction('th').objectStore('th').getAllKeys(); q.onsuccess = () => ok(q.result.map(String)); });
    // braços: a chave muda quando um arquivo do gerador muda no servidor (mesmo sem subir o AVB_VER) e quando mudam os ossos
    const a = await T.avbFonte('bracos_rifle_0', { b: 1 }), b = await T.avbFonte('bracos_rifle_0', { b: 2 });
    T.AVB_TAG.set('js/avatar/braco.js', Promise.resolve('"outra-versao"')); const c = await T.avbFonte('bracos_rifle_0', { b: 1 });
    T.AVB_TAG.set('js/avatar/braco.js', Promise.resolve(null)); const d = await T.avbFonte('bracos_rifle_0', { b: 1 }); T.AVB_TAG.delete('js/avatar/braco.js');
    return { v, hash: v === '9.2.' + T.fnv(src) || v.endsWith('.' + T.fnv(src)), velha: chaves.includes('9.2|zz:velha'), nova: chaves.includes(v + '|zz:nova'), a, b, c, d };
  });
  assert.ok(r.hash, 'versão das miniaturas sem o hash do código: ' + r.v);
  assert.equal(r.velha, false, 'miniatura de outra versão continuou no IndexedDB');
  assert.equal(r.nova, true);
  assert.ok(r.a && r.b && r.c); assert.notEqual(r.a, r.b); assert.notEqual(r.a, r.c);
  assert.equal(r.d, null, 'sem saber a versão do arquivo, não lê do cache');
});
