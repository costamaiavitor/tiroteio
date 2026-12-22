// Textos de todas as partes prontas: regras do cânone (§8 do roteiro), ids que existem, ids que sobram e quem fala tem retrato.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { entrada, problemas } from '../js/historia/texto.js';
import { CARAS } from '../js/historia/retratos.js';
const D = new URL('../js/historia/', import.meta.url), P = fs.readdirSync(new URL('partes/', D)).filter(f => /^p\d\d\.js$/.test(f) && (!process.env.HIST_PARTE || process.env.HIST_PARTE.split(',').includes(String(+f.slice(1, 3))))), geral = (await import('../js/historia/textos/geral.js')).default, SEM = new Set(['Alto-falante', 'Voz de mulher', 'Narração', 'Rádio', 'Dan', 'Daniela']);
const usados = s => [...s.matchAll(/'((?:p\d+|ui)\.[\w.-]+)'/g)].map(m => m[1]);
test('textos gerais seguem o cânone', () => { for (const k in geral) assert.deepEqual(problemas(entrada(geral, k), 1), [], k); });
test('Desafios do Faísca: textos no cânone, ids completos e nenhum sobrando', async () => {
  const { HIST } = await import('../historia_config.js'), tab = (await import('../js/historia/textos/desafios.js')).default, src = fs.readFileSync(new URL('desafios.js', D), 'utf8'); for (const k in tab) assert.deepEqual(problemas(entrada(tab, k), 1), [], k);
  const U = new Set([...src.matchAll(/'(df\.[\w.]+\w)'/g)].map(m => m[1])); for (const d of HIST.desafios.lista) for (const k of ['df.l.' + d.id, 'df.o.' + d.tipo, 'df.fa.' + d.tipo]) U.add(k); for (const m of [0, 1, 2, 3]) U.add('df.f.' + m); for (const m of [1, 2, 3]) U.add('df.m.' + m); assert.deepEqual([...U].filter(k => !tab[k]), []); assert.deepEqual(Object.keys(tab).filter(k => !U.has(k)), []); assert.ok(CARAS['Faísca']);
});
// {tecla:x} com ação que não existe vira "—" na tela
const IDX = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8'), BD = IDX.slice(IDX.indexOf('const BIND_DEF = ['), IDX.indexOf('const BIND_A =')), ACOES = new Set([...BD.matchAll(/\['(\w+)', '[^']+', '(?:g|cs|z|r|campo|hist)'/g)].map(m => m[1]));
test('toda tecla citada nos textos existe nos Controles', async () => { assert.ok(ACOES.size > 25 && ACOES.has('aim') && ACOES.has('board')); for (const f of ['geral.js', 'desafios.js', ...P]) { const t = (await import('../js/historia/textos/' + f)).default; for (const k in t) for (const m of t[k].at(-1).matchAll(/\{tecla:(\w+)\}/g)) assert.ok(ACOES.has(m[1]), `${k}: {tecla:${m[1]}}`); } });
test('toda opção de conforto é lida em algum lugar além do menu', async () => { const { confortoPadrao, histNovo } = await import('../js/historia/estado.js'), c = Object.keys(histNovo().conforto), src = fs.readdirSync(D).filter(f => f.endsWith('.js') && !['menu.js', 'estado.js'].includes(f)).map(f => fs.readFileSync(new URL(f, D), 'utf8')).join('\n'); void confortoPadrao; for (const k of c) if (k !== 'avisoFoto') assert.match(src, new RegExp('(?:conforto|conf\\(\\)|\\bc|\\bop)\\.' + k + '\\b'), k); });
for (const f of P) { const n = +f.slice(1, 3), tab = (await import('../js/historia/textos/' + f)).default, src = fs.readFileSync(new URL('partes/' + f, D), 'utf8'), parte = (await import('../js/historia/partes/' + f)).default;
  test(`Parte ${n}: cada texto passa nas regras do cânone`, () => { const r = []; for (const k in tab) { const p = problemas(entrada(tab, k), n); if (p.length) r.push(k + ': ' + p.join('; ')); } assert.deepEqual(r, []); });
  test(`Parte ${n}: as placas do cenário passam nas regras do cânone`, () => { // ficam no código da parte (D.placa), fora da tabela de textos
    const r = [...src.matchAll(/\bplaca\([^'"`]{0,120}'((?:[^'\\]|\\.)*)'/g)].map(m => m[1].replaceAll('\\n', ' ')).filter(t => /\p{L}/u.test(t) && t[0] !== '#').flatMap(t => problemas(entrada({ placa: ['escrito', t] }, 'placa'), n).map(p => t + ': ' + p)); assert.deepEqual(r, []); });
  test(`Parte ${n}: todo id usado existe e nenhum texto sobra`, () => { const U = new Set(usados(src)), ig = new Set([...(parte.semTexto || []), ...[...src.matchAll(/h\.cena\('([\w.-]+)'/g)].map(m => m[1])]), falta = [...U].filter(k => !tab[k] && !geral[k] && !ig.has(k) && !k.endsWith('.n')), dinam = [...U].filter(k => !tab[k]); assert.deepEqual(falta, []); assert.deepEqual(Object.keys(tab).filter(k => !U.has(k) && !dinam.some(d => k.startsWith(d))), []); });
  test(`Parte ${n}: quem fala tem retrato e as etapas são únicas`, () => { const q = new Set(Object.values(tab).filter(e => e[0] === 'fala').map(e => e[1])); assert.deepEqual([...q].filter(x => !SEM.has(x) && !CARAS[x] && !CARAS[x.replace(/^(Senhora|Sr\.|Agente) /, '')]), []); const E = parte.etapas.map(e => e.id); assert.equal(new Set(E).size, E.length); for (const e of parte.etapas) { assert.ok(parte.mapas[e.mapa], e.id); assert.match(e.id, /^[\w-]{1,24}$/); } assert.equal(parte.n, n); });
}
