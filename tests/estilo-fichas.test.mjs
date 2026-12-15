// Fichas do estilo visual (js/estilo.js, docs/overhaul/estilo-visual.md): a própria tabela respeita as regras que ela impõe ao jogo.
// Só node, sem navegador. Rodar: node --test tests/estilo-fichas.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { U, VOXEL, LADRILHO_M, TEXEL_POR_M, PALETA, LIMITES, TIME, MATA_MATA, CORPO, CLIMA, CLIMA_MAPA, TRI_BONECO } from '../js/estilo.js';

const hsl = c => { const r = (c >> 16 & 255) / 255, g = (c >> 8 & 255) / 255, b = (c & 255) / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
  return [mx === mn ? 0 : (mx - mn) / (1 - Math.abs(2 * l - 1)), l]; };
const pot2 = x => { const n = Math.log2(x / U); return Math.abs(n - Math.round(n)) < 1e-9; };

test('todo voxel e o texel do mundo são u vezes uma potência de 2', () => {
  for (const [k, v] of Object.entries(VOXEL)) for (const x of [v].flat()) assert.ok(pot2(x), `${k}: ${x} não é u·2^n`);
  assert.ok(pot2(1 / TEXEL_POR_M)); assert.equal(LADRILHO_M * TEXEL_POR_M, 256);
  const B = VOXEL.boneco; assert.equal(B[1] / B[0], 2); assert.equal(B[2] / B[1], 2); // cada nível de detalhe é o dobro do anterior
  assert.ok(TRI_BONECO[0] > TRI_BONECO[1] && TRI_BONECO[1] > TRI_BONECO[2]);
});

test('cores do mundo dentro dos limites de saturação e luminosidade', () => {
  const mundo = ['reboco', 'concreto', 'tijolo', 'pedra', 'madeira', 'metalPintado', 'metalNu', 'terreno', 'folha', 'tecido'];
  const fora = [];
  for (const f of mundo) for (const [k, v] of Object.entries(PALETA[f])) {
    const [s, l] = hsl(v), lmax = k === 'neve' ? LIMITES.neveL : LIMITES.mundoL[1];
    if (s > LIMITES.mundoSat + .005 || l < LIMITES.mundoL[0] || l > lmax) fora.push(`${f}.${k} #${v.toString(16)} s=${s.toFixed(2)} l=${l.toFixed(2)}`);
  }
  for (const v of PALETA.acento.toldo) { const [s] = hsl(v); if (s > LIMITES.mundoSat + .005) fora.push('toldo #' + v.toString(16)); }
  assert.deepEqual(fora, []);
});

test('acentos de jogabilidade saturados o bastante para se destacar do mundo', () => {
  for (const c of [TIME.t.base, TIME.ct.base, ...MATA_MATA, PALETA.acento.alerta]) { const [s] = hsl(c); assert.ok(s >= LIMITES.acentoSat[0] - .005 && s <= LIMITES.acentoSat[1] + .1, `#${c.toString(16)} s=${s.toFixed(2)}`); }
  const L = MATA_MATA.map(c => hsl(c)[1]); assert.ok(Math.max(...L) - Math.min(...L) < .2, 'cores do Mata-mata com luminosidades parecidas');
});

test('proporções do boneco fecham: quadril = coxa + canela + tornozelo; a altura cabe', () => {
  assert.ok(Math.abs(CORPO.coxa + CORPO.canela + CORPO.tornozelo - CORPO.quadrilArt) < .005);
  assert.ok(CORPO.entreperna < CORPO.quadrilArt && CORPO.entreperna + CORPO.cabecaAlt < CORPO.altura);
});

test('todo mapa tem um clima', () => {
  for (const m of ['arena', 'dust', 'armazem', 'favela', 'neve', 'duna', 'miragem', 'vilarejo', 'sanatorio', 'vila', 'campo']) assert.ok(CLIMA[CLIMA_MAPA[m]], m);
});
