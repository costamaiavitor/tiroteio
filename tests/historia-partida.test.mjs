// O teste da Parte UM com partida de verdade (o robô pula): bots jogam as Rodadas, KD em todos os casos, resultado e abandono.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { abrirHist, entra, estado, noJogo } from './_historia.mjs';
let j, page;
before(async () => { j = await abrirHist(); page = j.page; await page.setViewportSize({ width: 320, height: 180 }); await page.evaluate(() => { window.__T.CFG.gfx = 'baixo'; }); });
after(async () => { await j?.fechar(); });
test('BOT_DIFF: a cópia da história é igual à do jogo e o nível -1 não vira Normal', async () => {
  const fs = await import('node:fs'), src = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8'), { HIST } = await import('../historia_config.js');
  const jogo = new Function('return ' + src.match(/^const BOT_DIFF = (\[.*?\]);/m)[1])(); assert.deepEqual(HIST.botJogo, jogo); assert.ok(HIST.botDiff['-1'].react > jogo[1].react);
});
test('Rodadas: times e nomes certos, os bots jogam rodadas sozinhos e o xp comum não muda', async () => {
  await entra(page, 1, { etapa: 'teste' }); const xp = await noJogo(page, T => T.PROF.data.xp);
  const a = await noJogo(page, T => { T.sim(1); return { modo: T.S.st.mode, n: [...T.S.players.values()].map(p => p.name).sort(), fase: T.S.phase, peers: window.__peers }; }); assert.equal(a.modo, 'rounds'); for (const n of ['Marreta', 'Vespa', 'Pardal']) assert.ok(a.n.includes(n), a.n.join()); assert.equal(a.peers, 0); assert.ok(!a.n.some(n => /^Bot /.test(n)), a.n.join());
  let s; for (let i = 0; i < 14; i++) { s = await noJogo(page, T => { T.sim(15, 1 / 30); return { r: T.S.round, p: { ...T.S.score }, f: T.S.phase, e: T.M.registro }; }); if (s.p.t + s.p.ct >= 1) break; } assert.deepEqual(s.e, []); assert.ok(s.p.t + s.p.ct >= 1, JSON.stringify(s)); assert.equal(await noJogo(page, T => T.PROF.data.xp), xp);
});
test('KD: inimigo +1, aliado -1 mesmo com 0 abates, suicídio e bomba -1', async () => {
  const r = await noJogo(page, T => { const S = T.S, h = S.players.get('h'), P = T.M.partida, B = [...S.players.values()].filter(p => p.isBot), am = B.find(p => p.team === h.team), ini = B.find(p => p.team !== h.team), o = [], zera = () => { P.kd.inimigos = P.kd.mortes = P.kd.aliados = 0; S.phase = 'live'; for (const p of S.players.values()) { p.alive = true; p.hp = 100; } };
    zera(); T.srvKill(am, h, 'ak47', false); o.push(['aliado', P.valor]); zera(); T.srvKill(ini, h, 'ak47', false); o.push(['inimigo', P.valor]); zera(); T.srvKill(h, null, 'he', false); o.push(['suicidio', P.valor]); zera(); T.srvKill(h, null, 'c4', false); o.push(['bomba', P.valor]); zera(); T.srvKill(h, ini, 'ak47', false); T.srvKill(ini, h, 'ak47', false); o.push(['troca', P.valor]); zera(); S.phase = 'warmup'; T.srvKill(ini, h, 'ak47', false); o.push(['aquecimento', P.valor]); S.phase = 'live'; for (const p of S.players.values()) { p.alive = true; p.hp = 100; } return o; });
  assert.deepEqual(r, [['aliado', -1], ['inimigo', 1], ['suicidio', -1], ['bomba', -1], ['troca', 0], ['aquecimento', 0]]);
});
test('fim da partida leva ao resultado, com o nível mexido pelo KD', async () => {
  const antes = await noJogo(page, T => { const S = T.S, h = S.players.get('h'), P = T.M.partida; P.kd = Object.assign(P.kd, { inimigos: 0, mortes: 9, aliados: 0 }); const o = h.team === 't' ? 'ct' : 't'; S.score[o] = 4; S.phase = 'live'; T.srvEndRound(o, 'eliminação'); return T.M.hist.nivelTeste; });
  for (let i = 0; i < 40; i++) { const e = await noJogo(page, T => { T.sim(.5); return T.M.etapa.id; }); if (e === 'resultado') break; await page.waitForTimeout(300); } await page.waitForFunction(() => window.__T.M.etapa.id === 'resultado' && !window.__T.histApi().WARM, null, { timeout: 120000 }); const e = await estado(page); assert.equal(e.etapa, 'resultado'); assert.equal(e.vars.r, 'nao'); assert.deepEqual(e.erros, []); assert.equal(await noJogo(page, T => T.M.hist.nivelTeste), antes - 1); assert.equal(await noJogo(page, T => T.M.hist.testeAberto), false);
});
test('resultado: a distinção paga uma vez só; passar sem distinção não paga', async () => {
  const faz = async (r, kd) => { await page.evaluate(async ([r, kd]) => { const M = window.__T.M, { checkpoint } = await import('./js/historia/estado.js'); M.hist.vencidas = 0; M.hist.checkpoint = checkpoint({ parte: 1, etapa: 'resultado', vars: { r, kd } }); }, [r, kd]); const antes = await noJogo(page, T => T.PROF.data.xp); await entra(page, 1, { cp: true, etapa: 'resultado' }, true);
    for (let i = 0; i < 60; i++) { if (await noJogo(page, T => { T.sim(.5); return T.M.etapa.id; }) !== 'resultado') break; await page.waitForTimeout(100); } return noJogo(page, (T, a) => ({ foi: T.M.etapa.id !== 'resultado', pago: T.M.hist.pago.distincao | 0, xp: T.PROF.data.xp - a, erros: T.M.registro }), antes); };
  assert.deepEqual(await faz('normal', 0), { foi: true, pago: 0, xp: 0, erros: [] }); const o = await faz('ouro', 3); assert.deepEqual([o.foi, o.pago, o.erros], [true, 1, []]); assert.ok(o.xp > 0, JSON.stringify(o)); assert.deepEqual(await faz('max', 1), { foi: true, pago: 1, xp: 0, erros: [] });
});
test('abandonar no meio conta como reprovado e baixa o nível', async () => {
  await entra(page, 1, { etapa: 'teste' }); const r = await noJogo(page, T => { T.sim(1); const M = T.M; M.hist.nivelTeste = 0; const ab = M.hist.testeAberto; M.sair(); return { ab, depois: M.hist.testeAberto, nivel: M.hist.nivelTeste }; }); assert.deepEqual(r, { ab: true, depois: false, nivel: -1 }); assert.deepEqual(j.erros, []);
});
