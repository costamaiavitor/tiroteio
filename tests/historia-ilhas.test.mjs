// Ilhas: lugares onde o jogador cai (de um telhado, de um caixote, de qualquer ponto alto que ele alcança) e de onde não sai nem andando, nem
// pulando. Vale para os mapas das doze partes, com as portas e os móveis que cada etapa cria. Sem navegador: ver tests/_ilhas.mjs.
// Rodar: node --test tests/historia-ilhas.test.mjs (HIST_PARTE=2,8 escolhe as partes)
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { jogo, ilhas, confere, procura, emParalelo } from './_ilhas.mjs';
const quais = process.env.HIST_PARTE ? process.env.HIST_PARTE.split(',').map(Number) : Array.from({ length: 12 }, (_, i) => i + 1);
const GRUPOS = [[2], [3, 4, 5, 8, 10], [11, 12, 1, 6, 7, 9]].map(g => g.filter(n => quais.includes(n))).filter(g => g.length), R = new Map(GRUPOS.flatMap(g => [...emParalelo(g)]));
after(() => setImmediate(() => process.exit())); // o jogo carregado deixa pedidos no ar que não terminam
const diz = i => `${i.mapa} (${i.etapas.join(', ')}): x ${i.x.join(' a ')}, z ${i.z.join(' a ')}, ${i.m2} m². Cai de [${i.de}] em [${i.cai}]. Subida: ${i.caminho.map(p => '[' + p + ']').join(' ')}`;

const cx = (x, z, w, d, h, y = 0) => ({ minX: x - w / 2, maxX: x + w / 2, minY: y, maxY: y + h, minZ: z - d / 2, maxZ: z + d / 2 });
const poco = (h, ...mais) => ({ mapa: 'poço', zumbi: false, etapas: new Set(), pos: new Map([['a', { p: [10, 0, 10] }]]), COL: [cx(0, 0, 40, 40, 1, -1), cx(-2.1, 0, .2, 4.4, h), cx(2.1, 0, .2, 4.4, h), cx(0, -2.1, 4, .2, h), cx(0, 2.1, 4, .2, h), ...mais] });
test('a busca acha um poço de verdade e não acusa o que tem saída', async () => {
  await jogo(); const fora = [cx(2.8, 0, 1, 1, .9), cx(2.8, 1.1, 1, 1, 1.8)], n = f => { const r = ilhas(f); return r.grupos.filter(g => { const c = confere(f, r, g); return c.entra && !c.sai && !c.perna; }).length; };
  assert.equal(n(poco(2)), 0, 'muro alto sem caixote: ninguém entra'); assert.equal(n(poco(2, ...fora)), 1, 'caixote só do lado de fora'); assert.equal(n(poco(2, ...fora, cx(-1.4, 0, 1, 1, 1))), 0, 'com um caixote dentro dá para sair'); assert.equal(n(poco(1.1, ...fora)), 0, 'muro de 1,1 m: sai no pulo');
});
test('reprova a escola da Parte OITO como estava (47742d3): a sala do meio, sem porta, embaixo do telhado', async t => {
  let src; try { src = execFileSync('git', ['show', '47742d3:js/historia/partes/p08.js'], { cwd: fileURLToPath(new URL('..', import.meta.url)), encoding: 'utf8', windowsHide: true, maxBuffer: 1e8, stdio: ['ignore', 'pipe', 'ignore'] }); } catch { return t.skip('commit 47742d3 fora deste clone'); } const velha = (await import('data:text/javascript;base64,' + Buffer.from(src).toString('base64'))).default;
  const r = await procura(8, velha); assert.equal(r.ilhas.length, 1, JSON.stringify(r)); const [i] = r.ilhas; assert.equal(i.mapa, 'escola'); assert.ok(i.x[0] > -8 && i.x[1] < 8 && i.z[0] > -12 && i.z[1] < -2 && i.m2 > 100, diz(i));
});
for (const n of quais) test(`Parte ${n}: não há onde cair e ficar preso`, async () => {
  const r = await R.get(n); console.log(`# parte ${n}: ${r.etapas} etapas, ${r.fotos} conjuntos de colisores, ${r.nos} lugares, ${(r.ms[0] / 1e3).toFixed(1)} + ${(r.ms[1] / 1e3).toFixed(1)} s`); for (const d of r.duvida) console.log('# a física do jogo não confirmou: ' + JSON.stringify(d));
  assert.deepEqual(r.falta, [], 'etapas que não rodaram'); assert.equal(r.soltas, 0, 'conjunto de colisores sem ponto de partida'); assert.deepEqual(r.ilhas.map(diz), []);
});
