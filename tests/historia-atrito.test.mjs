// Uso torto: Entrar que esperava o PeerJS, erro do jogo no meio do Teste, desistir da carga e abrir outra sala. Nenhum pode misturar a história com os outros modos.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirHist, entra, noJogo } from './_historia.mjs';
import { abrirJogo } from './_jogo.mjs';
test('Entrar pendente que o PeerJS destrava tarde não tira ninguém da história', { timeout: 200000 }, async () => {
  const j = await abrirJogo(), p = j.page; let solta; const g = new Promise(r => solta = r);
  try {
    await j.ctx.route(/peerjs/, async r => { await g; await r.fulfill({ contentType: 'text/javascript', body: 'window.Peer = class { constructor() { window.__pc = (window.__pc || 0) + 1; } on() { return this; } once() { return this; } off() { } connect() { return this; } destroy() { } };' }).catch(() => { }); });
    await p.evaluate(() => { document.querySelector('#inCode').value = 'ABCDE'; document.querySelector('#btnJoin').click(); window.__simLock = true; document.querySelector('#btnHist').click(); }); await p.waitForFunction(() => document.querySelector('#hsM'), null, { timeout: 60000 });
    await p.evaluate(() => { const T = window.__T; T.M = T.HS.m; T.M.hist.criado = true; T.M.hist.conforto.avisoFoto = true; }); await entra(p, 1, {}); solta(); await p.waitForTimeout(2500); await noJogo(p, T => { T.sim(1); });
    assert.deepEqual(await noJogo(p, T => ({ peers: window.__pc || 0, on: T.HS.on, id: T.C.myId, entrando: !!T.NET.joining, mapa: T.M.mapaId, etapa: !!T.M.etapa })), { peers: 0, on: true, id: 'h', entrando: false, mapa: await noJogo(p, T => T.M.mapaId), etapa: true });
  } finally { await j.fechar(); }
});
test('erro do jogo no meio do Teste: volta ao menu com o aviso à vista e não conta como reprovado', { timeout: 300000 }, async () => {
  const j = await abrirHist(), p = j.page;
  try {
    await entra(p, 1, { etapa: 'teste' }); const a = await noJogo(p, T => { const M = T.M; T.sim(1); M.erros = 1; return { nivel: M.hist.nivelTeste, aberto: M.hist.testeAberto }; }); assert.equal(a.aberto, true);
    await Promise.all([p.waitForEvent('load', { timeout: 120000 }), p.evaluate(() => { setTimeout(() => window.__T.M.cai(new Error('erro de prova')), 0); })]); await p.waitForFunction(() => window.__T && !document.querySelector('#btnHost').disabled, null, { timeout: 90000 }); await p.waitForTimeout(1500);
    const b = await p.evaluate(() => { const h = JSON.parse(localStorage.getItem('tiroteio.hist.guest')); return { nivel: h.nivelTeste, aberto: h.testeAberto, capa: !!document.querySelector('#hsM'), aviso: document.body.innerText.includes('encontrou um erro') }; });
    assert.deepEqual(b, { nivel: a.nivel, aberto: true, capa: false, aviso: true });
  } finally { await j.fechar(); }
});
test('Começar com a rede lenta, voltar ao menu e abrir uma sala: a história não toma a sala', { timeout: 200000 }, async () => {
  const j = await abrirJogo(), p = j.page; let pediu = false;
  try {
    await p.evaluate(() => localStorage.setItem('tiroteio.hist.guest', JSON.stringify({ v: 1, criado: true, conforto: { avisoFoto: true } }))); await p.route(/textos\/p01\.js/, async r => { pediu = true; await new Promise(f => setTimeout(f, 5000)); await r.continue(); });
    await p.evaluate(() => window.__T.histAbre()); await p.waitForSelector('#nova', { timeout: 60000 }); await p.click('#nova'); await p.click('#sai'); await p.click('#btnHost'); await p.waitForFunction(() => window.__T.LB.on, null, { timeout: 60000 }); await p.waitForTimeout(8000); assert.equal(pediu, true);
    assert.deepEqual(await p.evaluate(() => ({ sala: window.__T.LB.on, hist: window.__T.HS.on, jogo: window.__T.histApi().inGame, indo: !!window.__T.HS.m.indo, carga: !!document.querySelector('#warmMsg') })), { sala: true, hist: false, jogo: false, indo: false, carga: false });
  } finally { await j.fechar(); }
});
