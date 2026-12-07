// QA onda 4: o começo da partida espera quem ainda monta o mapa (srvSeguraCarga). Antes o congelamento das Rodadas (15 s) e o
// relógio do Mata-mata corriam enquanto o host/cliente via a tela de carga (num PC lento, a 1ª rodada inteira passava atrás dela).
// Um cliente "carregando" é uma ligação falsa em NET.conns com carga = agora e pid = um bot da sala.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { abrirJogo, criarSala, noJogo } from './_jogo.mjs';

let J;
before(async () => {
  J = await abrirJogo();
  await criarSala(J.page, { mode: 'rounds', map: 'duna', bots: 1 });
  await J.page.waitForFunction(() => !document.getElementById('warmMsg'), null, { timeout: 300000, polling: 500 }); // o aquecimento do próprio host também segura
  // cliente falso "carregando": ligação em NET.conns com carga = agora e pid = um bot da sala
  await J.page.evaluate(() => { window.__liga = T => { const bot = [...T.S.players.values()].find(p => p.isBot); const c = { carga: performance.now(), pid: bot.id, open: true, send() { }, close() { } }; T.NET.conns.set('falso', c); return c; }; });
}, { timeout: 420000 });
after(async () => { await J?.fechar(); });


test('Rodadas: o congelamento não anda enquanto um cliente carrega; anda depois do "carregou"', { timeout: 120000 }, async () => {
  const r = await noJogo(J.page, T => {
    const c = window.__liga(T); T.srvStartMatch();
    const f0 = T.S.phase; T.sim(25); const f1 = T.S.phase;
    c.carga = 0; T.sim(16); const f2 = T.S.phase;
    T.NET.conns.delete('falso');
    return { f0, f1, f2 };
  });
  assert.equal(r.f0, 'freeze');
  assert.equal(r.f1, 'freeze', 'o congelamento acabou com o cliente ainda carregando');
  assert.equal(r.f2, 'live');
});

// onda 5: o now só anda no quadro seguinte (a montagem inteira passa de uma vez) e o dt do quadro é limitado (.05 s): o tempo que o now
// pulou entre o srvStartMatch e o 1º tick também fica segurado (antes o 'pre' dos Zumbis acabava na tela de carga do host)
test('Rodadas: o tempo da montagem (now que pula com o dt limitado) também fica segurado', { timeout: 120000 }, async () => {
  const r = await noJogo(J.page, T => {
    const c = window.__liga(T); T.srvStartMatch(); const pe0 = T.S.phaseEnd - T.NOW;
    T.S.cargaNow -= 20; // como se a montagem tivesse levado 20 s depois de marcar o congelamento
    T.sim(.1); const pe1 = T.S.phaseEnd - T.NOW;
    c.carga = 0; T.sim(.1); T.NET.conns.delete('falso'); return { pe0, pe1 };
  });
  assert.ok(r.pe1 - r.pe0 > 19, `o congelamento não recebeu o tempo da montagem (${r.pe0} -> ${r.pe1})`);
});

test('Rodadas: um cliente travado não segura a sala para sempre (prazo)', { timeout: 120000 }, async () => {
  const r = await noJogo(J.page, T => {
    const c = window.__liga(T); T.srvStartMatch(); T.S.cargaT0 -= 100000; // o começo foi há 100 s (passou do prazo)
    T.sim(16); const f = T.S.phase; T.NET.conns.delete('falso'); return f;
  });
  assert.equal(r, 'live');
});

test('Mata-mata: o relógio espera e quem carrega fica protegido', { timeout: 120000 }, async () => {
  const r = await noJogo(J.page, T => {
    T.S.st.mode = 'dm'; T.S.st.dmv = 0; T.S.st.frags = 50;
    const c = window.__liga(T); T.srvStartMatch(); const end0 = T.S.phaseEnd - T.NOW;
    T.sim(10); const end1 = T.S.phaseEnd - T.NOW; const bot = T.S.players.get(c.pid); const prot = bot.prot > T.NOW;
    c.carga = 0; T.sim(3); const end2 = T.S.phaseEnd - T.NOW; T.NET.conns.delete('falso');
    return { end0, end1, end2, prot };
  });
  assert.ok(Math.abs(r.end1 - r.end0) < .5, `o relógio andou ${r.end0 - r.end1} s com alguém carregando`);
  assert.ok(r.prot, 'quem carrega ficou sem proteção');
  assert.ok(r.end1 - r.end2 > 2.5, 'depois do "carregou" o relógio não voltou a andar');
  assert.deepEqual(J.erros, []);
});
