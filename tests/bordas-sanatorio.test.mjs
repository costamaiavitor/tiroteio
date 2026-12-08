// Bordas do Sanatório: andando e pulando a partir do chão das áreas (conta estática exagerada de _bordas.mjs, com a velocidade do
// deslize do Zumbi, 9,5 m/s) não se cai fora da área jogável (o vão entre o prédio e o anel, o mundo além do muro de fora). Hoje não
// há buraco: nenhuma tampa foi preciso; o teste segura que continue assim.
// Rodar: node --test tests/bordas-sanatorio.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { abrirJogo, criarSala, noJogo } from './_jogo.mjs';
import { alcance } from './_bordas.mjs';

let J;
before(async () => { J = await abrirJogo(); await criarSala(J.page, { mode: 'zombies', map: 'sanatorio' }); }, { timeout: 400000 });
after(async () => { await J?.fechar(); });

test('Sanatório: do chão das áreas não se sai do mapa subindo em nada', { timeout: 300000 }, async () => {
  const r = await noJogo(J.page, (T, a) => { const A = (0, eval)('(' + a + ')')(T, 9.5); return { saidas: A.saidas, alc: A.alc, dentro: A.dentro }; }, alcance.toString());
  assert.deepEqual(r.saidas, [], 'sai do mapa');
  assert.ok(r.alc > 100 && r.dentro > 10, `a conta quase não andou: ${JSON.stringify(r)}`);
  assert.deepEqual(J.erros, []);
});

test('Sanatório: de uma área não se chega em outra sem passar pela porta (portas fechadas, 9,5 m/s)', { timeout: 300000 }, async () => {
  const r = await noJogo(J.page, (T, a) => { const A = (0, eval)('(' + a + ')')(T, 9.5, { areas: true }); return { areas: A.areas, zonas: A.zonas.length }; }, alcance.toString());
  assert.deepEqual(r.areas, [], 'pula uma porta paga');
  assert.ok(r.zonas >= 10, `pedaços de chão com área: ${r.zonas}`);
  assert.deepEqual(J.erros, []);
});
