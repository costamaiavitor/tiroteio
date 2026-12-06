// Controles (teclas trocáveis): a tabela BIND (index.html, "Teclas: tabela de atalhos") e a aba Controles do menu.
// Confere: o padrão não tem tecla repetida no mesmo modo; trocar pela tela (teclado, botão do mouse); tecla repetida pergunta e
// "Trocar" / "Tirar de lá" resolvem; restaurar o padrão; fica salvo depois de recarregar; na partida a tecla nova faz a ação e a
// antiga não faz mais; mouse e roda; a mira de alternar; e as dicas do HUD mostram a tecla nova.
// Rodar: pnpm test (todos) ou node --test tests/controles.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { abrirJogo, criarSala, noJogo } from './_jogo.mjs';

let J;
before(async () => { J = await abrirJogo(); }, { timeout: 120000 });
after(async () => { await J?.fechar(); });
const aba = (page, t) => page.evaluate(t => setTimeout(() => document.querySelector(`#menu .tabs button[data-tab="${t}"]`).click(), 0), t);
const espera = ms => new Promise(r => setTimeout(r, ms));

test('padrão: todas as ações com as teclas de sempre e nenhuma tecla repetida no mesmo modo', { timeout: 60000 }, async () => {
  const r = await noJogo(J.page, T => {
    const rep = []; for (const [id, L] of Object.entries(T.BIND.cur)) for (const c of L) if (c && T.bindConflito(id, c).length) rep.push(id + ':' + c);
    return { rep, jump: T.BIND.cur.jump, crouch: T.BIND.cur.crouch, fire: T.BIND.cur.fire, aim: T.BIND.cur.aim, next: T.BIND.cur.next, use: T.BIND.cur.use, pick: T.BIND.cur.pick, kN: T.kN('use') };
  });
  assert.deepEqual(r.rep, []);
  assert.deepEqual(r.jump, ['Space', null]); assert.deepEqual(r.crouch, ['KeyC', 'ControlLeft']); assert.deepEqual(r.fire, ['Mouse0', null]);
  assert.deepEqual(r.aim, ['Mouse2', null]); assert.deepEqual(r.next, ['WheelDown', null]); assert.deepEqual(r.use, ['KeyF', null]); assert.deepEqual(r.pick, ['KeyE', null]); assert.equal(r.kN, 'F');
});

test('aba Controles: troca pela tela, tecla repetida (trocar / tirar de lá), botão do mouse, padrão e salvo ao recarregar', { timeout: 240000 }, async () => {
  const p = J.page;
  await aba(p, 'keys'); await p.waitForSelector('#ctlBox [data-ctl="jump"]');
  await p.click('#ctlBox [data-ctl="jump"][data-i="0"]'); await p.waitForSelector('#ctlBox .ctlK.cap');
  await p.keyboard.press('KeyJ'); await espera(100);
  assert.deepEqual(await noJogo(p, T => T.BIND.cur.jump), ['KeyJ', null]);
  // repetida: W no Recarregar (o W é do Andar para frente) -> Trocar: o Andar para frente fica com o R, a tecla antiga desta casa
  await p.click('#ctlBox [data-ctl="reload"][data-i="0"]'); await p.keyboard.press('KeyW'); await p.waitForSelector('#ctlBox .ctlMsg.warn');
  assert.match(await p.$eval('#ctlBox .ctlMsg.warn', e => e.textContent), /Andar para frente/);
  await p.click('#ctlBox [data-ctlm="troca"]'); await espera(100);
  assert.deepEqual(await noJogo(p, T => [T.BIND.cur.reload, T.BIND.cur.fwd]), [['KeyW', null], ['KeyR', null]]);
  // repetida -> Tirar de lá: o Recarregar perde o W
  await p.click('#ctlBox [data-ctl="fwd"][data-i="1"]'); await p.keyboard.press('KeyW'); await p.waitForSelector('#ctlBox .ctlMsg.warn');
  await p.click('#ctlBox [data-ctlm="limpa2"]'); await espera(100);
  assert.deepEqual(await noJogo(p, T => [T.BIND.cur.reload, T.BIND.cur.fwd]), [[null, null], ['KeyR', 'KeyW']]);
  // botão do mouse (lateral) na segunda casa do Recarregar; Esc cancela sem mudar nada
  await p.click('#ctlBox [data-ctl="reload"][data-i="1"]'); await p.mouse.click(600, 300, { button: 'middle' }); await espera(150);
  assert.ok((await p.$eval('#ctlBox', e => e.textContent)).includes('Marcar um ponto'), 'o botão do meio é do Marcar: pergunta');
  await p.click('#ctlBox [data-ctlm="cancela"]');
  await p.click('#ctlBox [data-ctl="reload"][data-i="0"]'); await p.keyboard.press('Escape'); await espera(100);
  assert.deepEqual(await noJogo(p, T => T.BIND.cur.reload), [null, null]);
  await p.click('#ctlBox [data-ctl="reload"][data-i="0"]'); await p.keyboard.press('KeyP'); await espera(100);
  assert.deepEqual(await noJogo(p, T => T.BIND.cur.reload), ['KeyP', null]);
  // modos diferentes podem dividir: Lanterna (Zumbis) no E (Usar do CS) não pergunta
  await p.click('#ctlBox [data-ctl="flashlight"][data-i="0"]'); await p.keyboard.press('KeyE'); await espera(100);
  assert.deepEqual(await noJogo(p, T => [T.BIND.cur.flashlight, T.BIND.cur.pick]), [['KeyE', null], ['KeyE', null]]);
  assert.equal(await p.$('#ctlBox .ctlMsg.warn'), null);
  // salvo: recarregar a página mantém
  const salvo = JSON.parse(await p.evaluate(() => localStorage.getItem('tiroteio.binds')));
  assert.deepEqual(salvo.jump, ['KeyJ', null]); assert.deepEqual(salvo.reload, ['KeyP', null]);
  await p.reload({ waitUntil: 'load', timeout: 180000 }); await p.waitForFunction(() => window.__T && !document.querySelector('#btnHost').disabled, null, { timeout: 90000 });
  assert.deepEqual(await noJogo(p, T => [T.BIND.cur.jump, T.BIND.cur.reload, T.BIND.cur.fwd, T.kN('reload')]), [['KeyJ', null], ['KeyP', null], ['KeyR', 'KeyW'], 'P']);
  // restaurar o padrão (com confirmação)
  await aba(p, 'keys'); await p.waitForSelector('#ctlReset'); await p.click('#ctlReset'); await p.click('#ucOk'); await espera(100);
  assert.deepEqual(await noJogo(p, T => [T.BIND.cur.jump, T.BIND.cur.reload, T.BIND.cur.fwd, T.BIND.cur.flashlight]), [['Space', null], ['KeyR', null], ['KeyW', null], ['KeyL', null]]);
  assert.equal(await p.evaluate(() => localStorage.getItem('tiroteio.binds')), '{}');
});

test('na partida: a tecla nova faz a ação e a antiga não; botão do mouse, roda, mira de alternar e dicas do HUD', { timeout: 120000 }, async () => {
  const p = J.page;
  await aba(p, 'play'); await espera(300); await criarSala(p, { mode: 'dm', map: 'arena', bots: 0 });
  const r = await noJogo(p, T => {
    T.bindPadrao(); const G = T.G, out = {}, rec = () => { G.reloadEnd = 0; G.reload = null; const a = G.ammo[G.cur]; if (a) { a.mag = 1; a.res = 90; } };
    T.equip(G.inv.primary || 'ak47', true); G.switchEnd = 0; T.sim(.6);
    rec(); T.inputDown('KeyR'); out.padrao = G.reloadEnd > 0; T.inputUp('KeyR');
    T.bindPoe('reload', 0, 'KeyP'); T.bindPoe('reload', 1, 'Mouse4');
    rec(); T.inputDown('KeyR'); out.velha = G.reloadEnd > 0; T.inputUp('KeyR');
    rec(); T.inputDown('KeyP'); out.nova = G.reloadEnd > 0; T.inputUp('KeyP');
    rec(); T.inputDown('Mouse4'); out.mouse = G.reloadEnd > 0; T.inputUp('Mouse4'); rec(); T.sim(.1);
    T.bindPoe('slot3', 0, 'WheelUp'); T.inputDown('WheelUp'); out.roda = G.cur; T.inputUp('WheelUp');
    T.equip(G.inv.secondary, true); G.switchEnd = 0; T.sim(.6);
    T.inputDown('Mouse2'); out.segura = G.adsHold; T.inputUp('Mouse2'); out.solta = G.adsHold;
    T.CFG.adsToggle = true; T.inputDown('Mouse2'); T.inputUp('Mouse2'); out.alt1 = G.adsHold; T.inputDown('Mouse2'); T.inputUp('Mouse2'); out.alt2 = G.adsHold; T.CFG.adsToggle = false;
    // segurar: andar e pular pela tecla nova
    T.bindPoe('jump', 0, 'KeyJ'); T.me.vel.set(0, 0, 0); T.sim(.5); const y0 = T.me.pos.y; T.keys.KeyJ = true; T.sim(.15); out.pulo = T.me.pos.y - y0; T.keys.KeyJ = false; T.sim(1);
    T.keys.Space = true; const y1 = T.me.pos.y; T.sim(.15); out.espaco = T.me.pos.y - y1; T.keys.Space = false;
    T.bindPoe('buy', 0, 'KeyO'); T.openBuy(); out.loja = document.querySelector('#buy').innerHTML.includes('<b>O</b> ou <b>Esc</b>'); T.C.buyOpen = false;
    T.bindPoe('use', 0, 'KeyX'); out.kTxt = T.kN('use');
    T.bindPadrao(); return out;
  });
  assert.deepEqual(r, { padrao: true, velha: false, nova: true, mouse: true, roda: 'knife', segura: true, solta: false, alt1: true, alt2: false, pulo: r.pulo, espaco: r.espaco, loja: true, kTxt: 'X' });
  assert.ok(r.pulo > .2, `não pulou com a tecla nova: ${r.pulo}`); assert.ok(Math.abs(r.espaco) < .05, `pulou com a tecla velha: ${r.espaco}`);
});
