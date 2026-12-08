// Placar (Tab), fim de partida e patente: o aviso "RODADA N" some com o placar aberto, perfil novo mostra "Sem patente" (não
// "Prata Elite Mestre" ao lado do "Nível 1"), a 1.ª partida de Rodadas dá a primeira patente, e a tela de fim mostra o lado de cada
// time no placar e a sua linha mesmo abaixo do 8.º lugar.
// Rodar: node --test tests/telas-placar.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { abrirJogo, criarSala, noJogo } from './_jogo.mjs';

let J;
before(async () => { J = await abrirJogo(); }, { timeout: 240000 });
after(async () => { await J?.fechar(); });

test('patente: perfil sem partida de Rodadas mostra "Sem patente"; a primeira partida dá a primeira patente', { timeout: 120000 }, async () => {
  const p = J.page;
  const r = await noJogo(p, T => ({ nada: T.patente(undefined), mil: T.patente(1000), baixo: T.patente(0), topo: T.patente(9999) }));
  assert.deepEqual(r, { nada: 'Sem patente', mil: 'Prata Elite Mestre', baixo: 'Prata I', topo: 'Global Elite' });
  await p.waitForFunction(() => window.__T.PROF.data && (window.__T.PROF.authVisto || window.__T.PROF.fbErr || !window.__T.PROF.fb && performance.now() > 30000), null, { timeout: 90000 }); // o login (Firebase) chegando no meio trocava o PROF.data entre as duas partidas
  await noJogo(p, T => { delete T.PROF.data.elo; T.mpUI(); });
  assert.match(await p.$eval('#mpSub', e => e.textContent), /^Sem patente/);
  const fim = await noJogo(p, T => { T.C.st = { mode: 'rounds', map: 'arena' }; T.C.ms = { s: 10, h: 5, k: 2, hk: 1, d: 1, dmg: 300, byW: {} }; T.fimPartida(true); return { elo: T.PROF.data.elo, txt: document.querySelector('#msum').textContent }; });
  assert.equal(fim.elo, 1025);
  assert.match(fim.txt, /Prata Elite Mestre \(primeira patente\)/);
  assert.doesNotMatch(fim.txt, /subiu|caiu/);
  const seg = await noJogo(p, T => { T.fimPartida(false); return document.querySelector('#msum').textContent; });
  assert.match(seg, /\(-20\)/);
  await noJogo(p, T => { delete T.PROF.data.elo; T.mpUI(); });
});

test('placar aberto (Tab): o aviso do centro ("RODADA N") some e volta quando o placar fecha', { timeout: 300000 }, async () => {
  const p = J.page;
  await criarSala(p, { mode: 'dm', map: 'arena', bots: 2 });
  await noJogo(p, T => { T.centerMsg('RODADA 3', 'Compre com B', 30); T.C.showBoard = true; T.sim(.1); });
  let r = await noJogo(p, () => ({ sb: document.querySelector('#hud').classList.contains('sb'), board: !document.querySelector('#board').classList.contains('hidden'), centro: getComputedStyle(document.querySelector('#center')).visibility, txt: document.querySelector('#center').textContent }));
  assert.deepEqual(r, { sb: true, board: true, centro: 'hidden', txt: 'RODADA 3Compre com B' });
  await noJogo(p, T => { T.C.showBoard = false; T.sim(.1); });
  r = await noJogo(p, () => ({ sb: document.querySelector('#hud').classList.contains('sb'), centro: getComputedStyle(document.querySelector('#center')).visibility }));
  assert.deepEqual(r, { sb: false, centro: 'visible' });
});

test('fim de partida: Mata-mata em times mostra os dois lados no placar e a sua linha aparece mesmo abaixo do 8.º lugar', { timeout: 120000 }, async () => {
  const p = J.page;
  const r = await noJogo(p, T => {
    T.C.st = { ...T.C.st, mode: 'dm', dmv: 1 }; T.C.sc = { t: 30, ct: 22 };
    const me = T.C.myId; T.C.players.clear();
    for (let i = 0; i < 11; i++) T.C.players.set('x' + i, { id: 'x' + i, n: 'Outro' + i, c: '#ccc', tm: i % 2 ? 't' : 'ct', k: 20 - i, d: 1, al: 1 });
    T.C.players.set(me, { id: me, n: 'Eu', c: '#fff', tm: 't', k: 0, d: 9, al: 1 });
    T.dsEndScreen(true);
    const el = document.querySelector('#dsEnd'), linhas = [...el.querySelectorAll('.ep table tr')].slice(1);
    return { sub: el.querySelector('.eh p').textContent, n: linhas.length, eu: linhas.some(tr => tr.classList.contains('me') && /Eu/.test(tr.textContent)) };
  });
  assert.equal(r.sub, 'Laranja 30 x 22 Azul');
  assert.equal(r.n, 8);
  assert.ok(r.eu, 'a linha do jogador aparece');
  assert.deepEqual(J.erros, []);
});
