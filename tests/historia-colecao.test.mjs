// Colecionáveis e ligações entre as partes: 8 cartões, 8 fitas, 8 casos na UM e 3 nas outras e nada lido do perfil que ninguém grave.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { HIST } from '../historia_config.js';
const D = new URL('../js/historia/partes/', import.meta.url), src = {}; for (const f of fs.readdirSync(D).filter(f => /^p\d\d\.js$/.test(f))) src[+f.slice(1, 3)] = fs.readFileSync(new URL(f, D), 'utf8');
test('as doze partes existem', () => assert.deepEqual(Object.keys(src).map(Number), Array.from({ length: HIST.partes }, (_, i) => i + 1)));
test('os 8 cartões rasgados estão nas partes do §2.4', () => { const r = {}; for (const n in src) for (const m of src[n].matchAll(/cartaoLA\('(\w)'\)/g)) r[m[1]] = +n; assert.deepEqual(r, { A: 2, B: 4, C: 5, D: 6, E: 7, F: 8, G: 9, H: 10 }); });
test('as 8 fitas do Cabo Nogueira existem: 3 da história, 2 escondidas na Vila e 3 no caso', () => { const F = { 2: ['igreja', 'vila1', 'vila2'], 3: ['necroterio'], 11: ['mina', 'fundo1', 'fundo2', 'fundo3'] }; for (const n in F) for (const id of F[n]) assert.match(src[n], new RegExp(`'${id}'`), `Parte ${n}: fita ${id}`); assert.equal(Object.values(F).flat().length, 8); });
test('a Parte UM declara 8 casos e as outras 3, resolve os três e diz onde fica cada lugar', async () => { for (const n in src) { const p = (await import(new URL(`p${String(n).padStart(2, '0')}.js`, D))).default; assert.equal(p.casos?.length, n === '1' ? 8 : 3, 'Parte ' + n); /* a UM nova, publicada em 25/12, tem oito */ assert.ok(p.onde && Object.keys(p.onde).length, 'Parte ' + n + ' sem `onde`'); assert.match(src[n], /h\.quadro\(|julgamento/, 'Parte ' + n + ' sem Quadro'); } });
test('todo caso lido de outra parte existe lá', async () => { const casos = {}; for (const n in src) casos[n] = (await import(new URL(`p${String(n).padStart(2, '0')}.js`, D))).default.casos || []; const todos = new Set(Object.values(casos).flat()); for (const n in src) for (const m of src[n].matchAll(/(?:resolvidos\.includes|feito\(h,|ja\(h,)\s*\(?'([\w.-]+)'/g)) assert.ok(todos.has(m[1]), `Parte ${n} lê o caso ${m[1]}, que nenhuma parte declara`); });
