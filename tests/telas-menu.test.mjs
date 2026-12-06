// Telas fora da partida (QA onda 2): sala em 1280x720, contas fora do ar, Configurações em dia com a pausa, Esc nas abas,
// textos (acento, sem "gunsmith"), nome só com espaços, dica dos bots, lista de acessórios do armeiro em 720 px.
// Rodar: node --test tests/telas-menu.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { iniciarServidor } from './servidor.mjs';

let srv, browser, page; const erros = [];
const espera = ms => new Promise(r => setTimeout(r, ms));
before(async () => {
  const s = await iniciarServidor(0); srv = s.srv;
  browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  await ctx.route(/peerjs/, r => r.abort()); // sala offline (sem o servidor de pareamento)
  await ctx.route(/gstatic\.com|googleapis\.com/, r => r.abort()); // Firebase e fontes fora do ar: as contas ficam indisponíveis
  await ctx.addInitScript(() => { window.__semFundo3d = true; });
  page = await ctx.newPage(); page.setDefaultTimeout(120000);
  page.on('pageerror', e => erros.push(String(e)));
  await page.goto(s.url, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__T && !document.querySelector('#btnHost').disabled, null, { timeout: 120000 });
}, { timeout: 180000 });
after(async () => { await browser?.close(); srv?.close(); });

test('contas fora do ar: Amigos online diz que estão indisponíveis (não manda entrar numa conta que não abre)', { timeout: 60000 }, async () => {
  await page.waitForFunction(() => window.__T.PROF.fbErr, null, { timeout: 40000 });
  const t = await page.$eval('#sideFr', e => e.innerText);
  assert.match(t, /Contas indisponíveis/); assert.doesNotMatch(t, /Entre na conta/);
});

test('coluna da tela Jogar cabe em 1280x720 sem rolar', { timeout: 30000 }, async () => {
  const r = await page.$eval('.pcol', e => [e.scrollHeight, e.clientHeight]);
  assert.ok(r[0] <= r[1] + 1, `rola ${r[0]} > ${r[1]}`);
});

test('Esc nas abas volta para Jogar; nos Controles fecha antes o aviso de tecla repetida', { timeout: 60000 }, async () => {
  await page.click('.tabs [data-tab="cases"]'); await page.keyboard.press('Escape');
  assert.equal(await page.$eval('#menu', e => e.dataset.tab), 'play');
  await page.click('.tabs [data-tab="keys"]');
  await page.click('#ctlBox [data-ctl="fwd"][data-i="0"]'); await page.keyboard.press('KeyR'); // R já é Recarregar: aparece o aviso
  await page.waitForSelector('#ctlBox [data-ctlm="cancela"]');
  assert.match(await page.$eval('#ctlBox [data-ctlm="cancela"]', e => e.textContent), /Esc/);
  await page.keyboard.press('Escape');
  assert.equal(await page.$('#ctlBox [data-ctlm="cancela"]'), null);
  assert.equal(await page.$eval('#menu', e => e.dataset.tab), 'keys');
  await page.click('#ctlBox [data-ctl="fwd"][data-i="0"]'); await page.keyboard.press('Escape'); // Esc esperando a tecla: só cancela a captura
  assert.equal(await page.$eval('#menu', e => e.dataset.tab), 'keys');
  await page.keyboard.press('Escape');
  assert.equal(await page.$eval('#menu', e => e.dataset.tab), 'play');
});

test('Configurações do menu mostram o que mudou na pausa (outro formulário)', { timeout: 30000 }, async () => {
  await page.click('.tabs [data-tab="cfg"]'); await page.click('.tabs [data-tab="play"]');
  await page.evaluate(() => { window.__T.CFG.sens = 2.35; }); // como o formulário da pausa faz
  await page.click('.tabs [data-tab="cfg"]');
  assert.equal(await page.$eval('#menuSettings [data-v="sens"]', e => e.textContent), '2.35');
  await page.evaluate(() => { window.__T.CFG.sens = 1; }); await page.click('.tabs [data-tab="play"]');
});

test('nome só com espaços vira "Jogador"', { timeout: 30000 }, async () => {
  await page.fill('#inName', '   ');
  assert.equal(await page.evaluate(() => window.__T.CFG.name), 'Jogador');
  await page.fill('#inName', 'Teste');
});

test('textos: tom de pele "Média" com acento e o Arsenal sem "gunsmith"', { timeout: 120000 }, async () => {
  await page.click('.tabs [data-tab="arsenal"]');
  assert.doesNotMatch(await page.$eval('#arCats', e => e.innerText), /gunsmith/i);
  await page.click('.tabs [data-tab="char"]');
  await page.waitForSelector('#pgPanel [data-f="pele"]', { timeout: 100000 });
  const t = await page.$$eval('#pgPanel [data-f="pele"]', l => l.map(b => b.title));
  assert.ok(t.includes('Média') && !t.includes('Media'), t.join(','));
  await page.click('.tabs [data-tab="play"]');
  if (await page.$eval('#uiConf', e => !e.classList.contains('hidden'))) await page.click('#ucAlt');
});

test('sala em 1280x720: o código aparece inteiro; sem bots não tem a dica dos bots; convite diz que as contas estão fora', { timeout: 120000 }, async () => {
  await page.click('.tabs [data-tab="play"]');
  await page.click('#btnHost'); await page.waitForSelector('#lbGo:not(.hidden)');
  await page.click('#lbEdit'); await page.click('#lbForm [data-mode="rounds"]'); await page.click('#lbForm [data-k="bots"][data-v="0"]'); await page.click('#mfpOk');
  await page.evaluate(() => { window.__T.NET.code ||= 'K7P2Q'; window.__T.LB.erro = ''; window.__T.lobbyUI(); }); // sala offline não tem código: põe um para medir
  const c = await page.$eval('.lrC>b', e => [e.textContent, e.scrollWidth, e.clientWidth]);
  assert.ok(c[1] <= c[2], `código cortado: ${c.join(' ')}`);
  assert.equal(await page.$eval('#lbHint', e => e.textContent), '');
  assert.match(await page.$eval('#lbFr', e => e.innerText), /Contas indisponíveis/);
  await page.click('#lbOut'); await page.click('#ucOk'); await espera(500);
});

test('armeiro em 720 px: a lista do encaixe mostra várias opções e o título continua visível', { timeout: 300000 }, async () => {
  await page.click('.tabs [data-tab="arsenal"]');
  if (await page.$eval('#arSmith', e => !e.classList.contains('hidden'))) await page.click('#arBack');
  await page.evaluate(() => { const d = window.__T.PROF.data; d.wxp = d.wxp || {}; d.wxp.ak47 = 1e9; });
  await page.evaluate(() => { const i = [...document.querySelectorAll('#arCats [data-cat]')].findIndex(b => /Rifles/.test(b.textContent)); document.querySelectorAll('#arCats [data-cat]')[i].click(); });
  await page.click('#arGrid [data-w="ak47"]');
  await page.waitForSelector('#arTags [data-slot="mag"]', { timeout: 200000 });
  await page.click('#arTags [data-slot="mag"]');
  const h = await page.$eval('#arPanel .aropts', e => e.clientHeight);
  assert.ok(h >= 150, `lista com ${h} px`);
  const t = await page.$eval('#arTitle', e => e.getBoundingClientRect().height);
  assert.ok(t > 20, `título com ${t} px`);
  await page.keyboard.press('Escape');
  assert.equal(await page.$eval('#arSmith', e => e.classList.contains('hidden')), true);
  assert.deepEqual(erros, []);
});
