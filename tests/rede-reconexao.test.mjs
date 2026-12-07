// Rede de verdade entre três abas (PeerJS + WebRTC, servidor de pareamento local de tests/peer-stub.mjs):
// dois entrando ao mesmo tempo, chat do lobby e da partida, aba escondida e ligação lenta que não derrubam, queda da ligação com
// reconexão automática que mantém abates, mortes e time, e o host saindo (todos voltam ao menu com o motivo, sem tentar reconectar).
// Rodar: node --test tests/rede-reconexao.test.mjs (lento: três abas com SwiftShader)
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { abrirRede, abrirLobby, entrar, comecar, noJogo, espera } from './_rede.mjs';

let R, H, A, B;
before(async () => { R = await abrirRede({ log: !!process.env.LOG }); H = await R.aba('Hosta'); A = await R.aba('Bia'); B = await R.aba('Caio'); }, { timeout: 900000 });
after(async () => { await R?.fechar(); });

const conexaoDe = (nome) => noJogo(H.page, (T, nome) => { const p = [...T.S.players.values()].find(q => q.name === nome); const c = p && T.NET_().conns.get(p.id); return p ? { id: p.id, oculto: !!c?.oculto, kills: p.kills, deaths: p.deaths, team: p.team, viva: T.ligacaoViva(c) } : null; }, nome);

test('rede: entrada simultânea, chats, aba escondida, reconexão com o placar e o host saindo', { timeout: 1500000 }, async () => {
  const code = await abrirLobby(H.page, { mode: 'rounds', map: 'duna' });
  // 1. dois entrando ao mesmo tempo: dois jogadores distintos, sem fantasma nem nome repetido
  await Promise.all([entrar(A.page, code), entrar(B.page, code)]);
  await Promise.all([A, B].map(x => x.page.waitForFunction(() => window.__T.LB.on && window.__T.LB.data?.pl?.length === 3, null, { timeout: 120000 })));
  const sala = await noJogo(H.page, T => [...T.S.players.values()].map(p => [p.id, p.name]).sort((a, b) => a[1].localeCompare(b[1])));
  assert.deepEqual(sala.map(x => x[1]), ['Bia', 'Caio', 'Hosta']);
  assert.equal(new Set(sala.map(x => x[0])).size, 3);
  assert.equal(await noJogo(H.page, T => T.NET_().conns.size), 2);

  // 2. chat do lobby: aparece para os três; mensagem vazia (só espaço e caractere invisível) não sai
  await A.page.fill('#lbChatIn', 'oi sala'); await A.page.press('#lbChatIn', 'Enter');
  for (const x of [H, A, B]) await x.page.waitForFunction(() => /Bia:\s*oi sala/.test(document.querySelector('#lbChat')?.textContent || ''), null, { timeout: 30000 });
  await noJogo(B.page, T => T.sendToHost({ t: 'chat', txt: '  ​ ' }));
  await espera(1500);
  assert.equal(await noJogo(H.page, T => T.LB_().chat.length), 1, 'mensagem vazia não vai para o chat');

  // 3. partida: todos montam o mapa e entram
  await comecar(H.page);
  for (const x of [H, A, B]) await x.page.waitForFunction(() => { const T = window.__T; return T.C.players.size === 3 && document.querySelector('#menu').classList.contains('hidden'); }, null, { timeout: 300000 });

  // 4. chat da partida (os dois vivos: nas Rodadas morto só fala com morto)
  for (const x of [A, B]) await x.page.waitForFunction(() => window.__T.me.alive, null, { timeout: 120000 });
  await noJogo(A.page, () => { window.__chatVisto = ''; new MutationObserver(() => { window.__chatVisto += document.querySelector('#chatlog').textContent + '|'; }).observe(document.querySelector('#chatlog'), { childList: true }); }); // a linha some em 9 s
  await noJogo(B.page, T => T.sendToHost({ t: 'chat', txt: 'bora' }));
  await A.page.waitForFunction(() => /Caio:\s*bora/.test(window.__chatVisto), null, { timeout: 30000 });

  // 5. ligação lenta/aba travada: 40 s calado com a ligação WebRTC de pé não derruba (antes caía em 20 s)
  await A.page.waitForFunction(() => window.__T.ligacaoViva(window.__T.NET_().hostConn), null, { timeout: 60000 });
  assert.equal((await conexaoDe('Bia')).viva, true);
  // a Bia para de mandar qualquer coisa (como uma aba travada numa coleta de lixo longa ou montando o mapa), mas a ligação continua de pé
  await noJogo(A.page, () => { const c = window.__T.NET_().hostConn; c.fastOk = false; c.send = () => { }; });
  await noJogo(H.page, T => { const p = [...T.S.players.values()].find(q => q.name === 'Bia'); T.NET_().conns.get(p.id).lastSeen = performance.now() - 40000; });
  await espera(2500);
  assert.ok(await conexaoDe('Bia'), 'calado 40 s com a ligação viva continua na sala');
  // aba escondida: avisa o host, que espera até 10 min (aqui, 2 min calado e continua)
  await noJogo(A.page, () => { const c = window.__T.NET_().hostConn; delete c.send; Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); c.send = () => { }; }); // o aviso sai e ela volta a ficar calada
  await H.page.waitForFunction(() => { const T = window.__T, p = [...T.S.players.values()].find(q => q.name === 'Bia'); return T.NET_().conns.get(p.id)?.oculto; }, null, { timeout: 30000 });
  await noJogo(H.page, T => { const p = [...T.S.players.values()].find(q => q.name === 'Bia'); T.NET_().conns.get(p.id).lastSeen = performance.now() - 120000; });
  await espera(2500);
  assert.ok(await conexaoDe('Bia'), 'aba escondida calada 2 min continua na sala');
  assert.equal(await noJogo(H.page, T => T.limiteSilencio({ open: false }, false)), 20000, 'ligação caída: 20 s');
  await noJogo(A.page, () => { const c = window.__T.NET_().hostConn; delete c.send; c.fastOk = true; Object.defineProperty(document, 'hidden', { configurable: true, get: () => false }); document.dispatchEvent(new Event('visibilitychange')); });
  await H.page.waitForFunction(() => { const T = window.__T, p = [...T.S.players.values()].find(q => q.name === 'Bia'); return T.NET_().conns.get(p.id)?.oculto === false; }, null, { timeout: 30000 });

  // 6. a ligação cai de verdade: a Bia volta sozinha para a mesma partida, com abates, mortes e time
  const antes = await noJogo(H.page, T => { const p = [...T.S.players.values()].find(q => q.name === 'Bia'); p.kills = 4; p.deaths = 2; return { id: p.id, team: p.team }; });
  await noJogo(A.page, () => { window.__semRecarga = 1; window.__T.NET_().hostConn.peerConnection.close(); });
  await H.page.waitForFunction(id => { const T = window.__T, p = [...T.S.players.values()].find(q => q.name === 'Bia'); return p && p.id !== id; }, antes.id, { timeout: 120000 });
  const depois = await conexaoDe('Bia');
  assert.deepEqual({ kills: depois.kills, deaths: depois.deaths, team: depois.team }, { kills: 4, deaths: 2, team: antes.team });
  await A.page.waitForFunction(() => { const T = window.__T, N = T.NET_(); return !N.lost && N.hostConn?.open && T.C.players.size === 3; }, null, { timeout: 60000 });
  assert.equal(await A.page.evaluate(() => window.__semRecarga), 1, 'reconectou sem recarregar a página');
  assert.equal(await noJogo(H.page, T => [...T.S.players.values()].filter(p => p.name.startsWith('Bia')).length), 1, 'sem fantasma nem "Bia (2)"');

  // 7. o host sai: os dois voltam ao menu com o motivo, sem ficar tentando reconectar
  const navA = A.page.waitForEvent('load', { timeout: 300000 }), navB = B.page.waitForEvent('load', { timeout: 300000 });
  await noJogo(H.page, T => T.leaveGame());
  await Promise.all([navA, navB]);
  for (const x of [A, B]) await x.page.waitForFunction(() => /host saiu/i.test(document.querySelector('#joinStatus')?.textContent || ''), null, { timeout: 240000 });
  for (const x of [H, A, B]) assert.deepEqual(x.erros, [], 'sem erro de página em ' + x.nome);
});
