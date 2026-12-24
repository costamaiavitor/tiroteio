// Proteção de quem nasce no Mata-mata com o "Clique para jogar" na tela (CTL_MAX): antes eram só 2 s (ou até o 1º tiro) e um bot
// matava o novato antes do primeiro clique. Agora a proteção não vence até o jogador assumir o controle ('ctl' ao travar o mouse,
// tiro, ou andar), no máximo CTL_MAX s; depois corre a janela normal de 2 s. No headless o mouse nunca trava (o host fica "no clique").
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { abrirJogo, criarSala, noJogo } from './_jogo.mjs';

let J;
before(async () => {
  J = await abrirJogo();
  await criarSala(J.page, { mode: 'dm', map: 'arena', bots: 1 });
  await J.page.waitForFunction(() => !document.getElementById('warmMsg'), null, { timeout: 300000, polling: 500 }); // o aquecimento do host (srvSeguraCarga) também protege
  await J.page.evaluate(() => { window.__renasce = T => { const h = T.S.players.get('h'); T.srvKill(h, null, 'world', false); T.sim(3.2); return h; }; }); // mata o host e espera renascer (3 s)
}, { timeout: 420000 });
after(async () => { await J?.fechar(); });

test('com o "Clique para jogar" na tela a proteção dura além dos 2 s e o bot não tira vida; acaba no teto', { timeout: 120000 }, async () => {
  const r = await noJogo(J.page, T => {
    const h = window.__renasce(T), bot = [...T.S.players.values()].find(p => p.isBot);
    const vivo = h.alive, esp = h.ctlW > 0, botEsp = bot.ctlW > 0;
    T.sim(5); const prot5 = h.prot > T.NOW, hud = T.C.protEnd > T.NOW;
    const hp0 = h.hp; T.srvDamage('h', bot.id, 30, 'body', 'ak47'); const hp1 = h.hp;
    T.sim(8); const prot13 = h.prot > T.NOW; // passou do teto (10 s) + a janela de 2 s
    return { vivo, esp, botEsp, prot5, hud, hp0, hp1, prot13 };
  });
  assert.ok(r.vivo && r.esp, 'o host não renasceu esperando o controle');
  assert.ok(!r.botEsp, 'bot não espera o clique');
  assert.ok(r.prot5, 'a proteção acabou com o "Clique para jogar" ainda na tela');
  assert.ok(r.hud, 'o HUD não mostra a proteção enquanto espera o clique');
  assert.equal(r.hp1, r.hp0, 'o bot tirou vida de quem ainda não assumiu o controle');
  assert.ok(!r.prot13, 'a proteção passou do teto (CTL_MAX)');
});

test('depois do clique ("ctl") correm só os 2 s normais; atirar tira na hora; andar conta como controle', { timeout: 120000 }, async () => {
  const r = await noJogo(J.page, T => {
    let h = window.__renasce(T); T.sim(1); T.sendToHost({ t: 'ctl' }); const zerou = h.ctlW === 0;
    T.sim(1.5); const protA = h.prot > T.NOW; T.sim(1); const protB = h.prot > T.NOW;
    h = window.__renasce(T); T.sim(.5); h.pos = [h.pos[0] + 3, h.pos[1], h.pos[2]]; T.sim(2.5); const andou = h.prot > T.NOW;
    h = window.__renasce(T); T.sim(.5); h.prot = 0; T.sim(.5); const atirou = h.prot > T.NOW; // o 'shot' zera a proteção
    return { zerou, protA, protB, andou, atirou };
  });
  assert.ok(r.zerou, "o 'ctl' não marcou o controle");
  assert.ok(r.protA, 'a janela de 2 s depois do clique sumiu');
  assert.ok(!r.protB, 'a proteção continuou depois dos 2 s do clique');
  assert.ok(!r.andou, 'andar não contou como assumir o controle');
  assert.ok(!r.atirou, 'atirar não tirou a proteção');
});

test("'ctl' no meio da luta não protege (só vale antes do 1º controle depois do spawn)", { timeout: 120000 }, async () => {
  const r = await noJogo(J.page, T => {
    const h = window.__renasce(T); T.sendToHost({ t: 'ctl' }); T.sim(3); const a = h.prot > T.NOW;
    T.sendToHost({ t: 'ctl' }); T.sim(.5); const b = h.prot > T.NOW;
    return { a, b };
  });
  assert.ok(!r.a && !r.b, `proteção fora do spawn: ${JSON.stringify(r)}`);
  assert.deepEqual(J.erros, []);
});

// primeira morte do novato: "ficou com N de vida" é a vida de quem matou na hora do abate (vinha do 'state' de depois: matador que
// já tinha morrido ou se curado mostrava 0 ou 100) e o "Renascendo..." conta os segundos
test('morte no Mata-mata: vida do matador na hora e contagem do renascer', { timeout: 120000 }, async () => {
  const r = await noJogo(J.page, T => {
    const h = window.__renasce(T), bot = [...T.S.players.values()].find(p => p.isBot); // renasce antes: o teste de cima deixa o host sem proteção, e às vezes o bot já o tinha matado (de verdade, com 100 de vida)
    T.sim(.2); if (!h.alive || h.hp !== 100) throw new Error('o host não chegou inteiro à medida'); h.prot = 0; h.ctlW = 0; bot.alive = true; bot.hp = 37;
    T.srvDamage('h', bot.id, 500, 'head', 'ak47'); bot.hp = 100; T.sim(.5); const a = document.querySelector('#spec').innerText;
    T.sim(1); const b = document.querySelector('#spec').innerText;
    T.sim(2); const vivo = h.alive;
    return { a, b, vivo };
  });
  assert.match(r.a, /ficou com 37 de vida/);
  assert.match(r.a, /Renascendo em 3 s/);
  assert.match(r.b, /Renascendo em 2 s/);
  assert.ok(r.vivo, 'não renasceu');
  assert.deepEqual(J.erros, []);
});
