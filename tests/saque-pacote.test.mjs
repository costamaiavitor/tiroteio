// 1º saque com o pacote da arma (braços + modelo baixado) ainda baixando (QA onda 2): a arma feita no código, com mãos
// estranhas, aparecia ~1 s (Commando e Galil). Agora a arma da mão fica escondida até o pacote chegar; se ele não chegar
// (rede: o download falhou), a do código aparece depois de FP_ESPERA. sr1: enquanto o arquivo ainda baixa (rede lenta) ela continua
// escondida depois da espera (antes a do código aparecia aos 8 s e trocava quando o pacote chegava).
// Rodar: node --test tests/saque-pacote.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { abrirJogo, criarSala, noJogo } from './_jogo.mjs';

let J;
const espera = ms => new Promise(r => setTimeout(r, ms));
before(async () => { J = await abrirJogo(); await criarSala(J.page, { mode: 'rounds', map: 'duna', bots: 0 }); }, { timeout: 400000 });
after(async () => { await J?.fechar(); });

const dar = (id) => noJogo(J.page, (T, id) => { const w = T.W[id]; T.G.inv[w.slot] = id; T.G.ammo[id] = { mag: w.mag, res: 90 }; T.equip(id, true); T.sim(.05);
  const ud = T.vmGun.userData; return { fps2: !!ud.fps2, vis: T.vmGun.visible, braços: ud.armsGun ? T.ARMS.gunC.visible : null }; }, id);

test('pacote ainda baixando: nem a arma do código nem os braços dela aparecem; quando chega, aparece a arma baixada', { timeout: 240000 }, async () => {
  const r = await dar('commando');
  if (!r.fps2) { assert.equal(r.vis, false, 'arma do código escondida'); assert.notEqual(r.braços, true, 'braços da arma do código escondidos'); }
  let ok = false;
  for (let i = 0; i < 120 && !ok; i++) { await espera(1000); ok = await noJogo(J.page, T => { T.sim(.05); return !!T.vmGun.userData.fps2 && T.vmGun.visible; }); }
  assert.ok(ok, 'a arma baixada entra visível');
});

test('pacote que não chega: escondida enquanto baixa; se o download falha, a arma do código aparece depois da espera', { timeout: 60000 }, async () => {
  await noJogo(J.page, T => { if (!T.FPC['m:galil'] || T.FPC['m:galil'] instanceof Promise) T.FPC['m:galil'] = new Promise(() => {}); }); // nunca termina de baixar
  const r = await dar('galil');
  assert.equal(r.fps2, false); assert.equal(r.vis, false);
  const b = await noJogo(J.page, T => { T.sim(9); return T.vmGun.visible; });
  assert.equal(b, false, 'sr1: ainda baixando, a do código não aparece');
  const d = await noJogo(J.page, T => { delete T.FPC['m:galil']; T.sim(9); return { vis: T.vmGun.visible, braços: T.vmGun.userData.armsGun ? T.ARMS.gunC.visible : null }; }); // o download falhou (fpLoad tira a chave)
  assert.equal(d.vis, true); assert.notEqual(d.braços, false);
});

test('troca para uma arma já montada depois da espera: os braços voltam', { timeout: 120000 }, async () => {
  await noJogo(J.page, T => { T.equip('glock', true); T.sim(.3); T.equip('galil', true); T.sim(.05); }); // galil esconde de novo
  const r = await noJogo(J.page, T => { T.equip('knife', true); T.sim(.3); T.equip('glock', true); T.sim(.3); return { vis: T.vmGun.visible, braços: T.vmGun.userData.armsGun ? T.ARMS.gunC.visible : null }; });
  assert.equal(r.vis, true); assert.notEqual(r.braços, false);
  assert.deepEqual(J.erros, []);
});
