// Textos de todas as partes prontas: regras do cânone (§8 do roteiro), ids que existem, ids que sobram e quem fala tem retrato.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { entrada, problemas } from '../js/historia/texto.js';
import { CARAS } from '../js/historia/retratos.js';
const D = new URL('../js/historia/', import.meta.url), P = fs.readdirSync(new URL('partes/', D)).filter(f => /^p\d\d\.js$/.test(f) && (!process.env.HIST_PARTE || process.env.HIST_PARTE.split(',').includes(String(+f.slice(1, 3))))), geral = (await import('../js/historia/textos/geral.js')).default, SEM = new Set(['Narração', 'Rádio', 'Dan', 'Daniela']);
const usados = s => [...s.matchAll(/'((?:p\d+|ui)\.[\w.-]+)'/g)].map(m => m[1]);
test('textos gerais seguem o cânone', () => { for (const k in geral) assert.deepEqual(problemas(entrada(geral, k), 1), [], k); });
for (const f of P) { const n = +f.slice(1, 3), tab = (await import('../js/historia/textos/' + f)).default, src = fs.readFileSync(new URL('partes/' + f, D), 'utf8'), parte = (await import('../js/historia/partes/' + f)).default;
  test(`Parte ${n}: cada texto passa nas regras do cânone`, () => { const r = []; for (const k in tab) { const p = problemas(entrada(tab, k), n); if (p.length) r.push(k + ': ' + p.join('; ')); } assert.deepEqual(r, []); });
  test(`Parte ${n}: todo id usado existe e nenhum texto sobra`, () => { const U = new Set(usados(src)), ig = new Set([...(parte.semTexto || []), ...[...src.matchAll(/h\.cena\('([\w.-]+)'/g)].map(m => m[1])]), falta = [...U].filter(k => !tab[k] && !geral[k] && !ig.has(k) && !k.endsWith('.n')), dinam = [...U].filter(k => !tab[k]); assert.deepEqual(falta, []); assert.deepEqual(Object.keys(tab).filter(k => !U.has(k) && !dinam.some(d => k.startsWith(d))), []); });
  test(`Parte ${n}: quem fala tem retrato e as etapas são únicas`, () => { const q = new Set(Object.values(tab).filter(e => e[0] === 'fala').map(e => e[1])); assert.deepEqual([...q].filter(x => !SEM.has(x) && !CARAS[x] && !CARAS[x.replace(/^(Senhora|Sr\.|Agente) /, '')]), []); const E = parte.etapas.map(e => e.id); assert.equal(new Set(E).size, E.length); for (const e of parte.etapas) { assert.ok(parte.mapas[e.mapa], e.id); assert.match(e.id, /^[\w-]{1,24}$/); } assert.equal(parte.n, n); });
}
