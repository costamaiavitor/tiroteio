// Provas curtas, sem navegador, do que a banca de revisão achou nas Partes DOIS e TRÊS: caso que se perdia,
// destilador que terminava sozinho e corrida que travava para quem corta caminho.
import test from 'node:test'; import assert from 'node:assert/strict'; import { jogo } from './_ilhas.mjs';
const T = await jogo(), M = T.HS.m, me = T.me; console.warn = () => { };
const respira = () => new Promise(r => setImmediate(r)), anda = s => { for (let i = 0; i < s * 30; i++) T.sim(1 / 30, 1 / 30); };
async function entra(parte, etapa, vars = {}, hist = {}) {
  Object.assign(M.hist, { vencidas: parte - 1, dificuldade: 1, resolvidos: [], pistas: [], casos: {}, checkpoint: null, cpAto: null, mortesCp: 0, escolha: 'B', ...hist }); M.hist.conforto.semPressa = !!hist.calma;
  await M.comeca(parte, { etapa }); for (let i = 0; i < 4000 && !(M.etapa?.id === etapa && M.pronto !== false && M.principal); i++) { await respira(); if (i > 20) T.sim(1 / 30, 1 / 30); } assert.equal(M.etapa.id, etapa);
  Object.assign(M.vars, vars); M.hist.checkpoint = null; }
const pula = () => { if (M.dlg) M.dlg.avanca(); if (M.nota) M.nota.fecha(); };
const vai = (x, z) => { me.pos.x = x; me.pos.z = z; const p = T.S.players.get('h'); if (p.pos) { p.pos.x = x; p.pos.z = z; } };

test('Dentinho: quem sai entre a quarta conversa e a pergunta ainda recebe a pergunta', async () => {
  await entra(3, 'ferro', { den: 4, radio: 1, denP: [] }); let t = 0; while (!M.esc && t < 30) { anda(.2); pula(); t += .2; } assert.ok(M.esc, 'a pergunta não apareceu em 30 s'); });

for (const calma of [false, true]) test('Destilador: ninguém nos registros, ele não termina' + (calma ? ' (sem pressa)' : ''), async () => {
  await entra(3, 'laboratorio', { pr: 1 }, { calma }); for (let t = 0; t < 300; t += .2) { for (const a of [...M.atores.vivos()]) if (a.faccao !== 'amigo' && a.id !== 'hs:Lia') { a.cerebro = () => { }; a.vivo && (a.modo = 'parado'); } anda(.2); pula(); T.S.players.get('h').hp = me.hp = 100; } assert.equal(M.etapa.id, 'laboratorio'); assert.ok(!M.vars.dest, 'terminou sozinho'); });

test('Corrida da nuvem: cortar caminho não prende o avanço', async () => {
  await entra(2, 'corridaA'); for (let t = 0; t < 10; t += .2) { anda(.2); pula(); } const k = M.vars.k; for (let t = 0; t < 2; t += .2) { vai(-4, 22); anda(.2); } assert.ok(M.vars.k > 9, `do ponto ${k} foi para o ${M.vars.k}; está em ${me.pos.x.toFixed()},${me.pos.z.toFixed()} ${M.etapa.id}`); });

test('Seis casas: a caixa da serraria e o cofrinho voltam para quem já fechou o caso', async () => {
  await entra(2, 'vila', {}, { resolvidos: ['p2.casas'] }); anda(1); assert.ok(M.itens.has('python') && M.itens.has('cofrinho')); });

test('Cartão da Fábrica: continua lá depois do ponto salvo', async () => {
  await entra(2, 'fabrica', { fa1: 1 }, { cartoes: [] }); M.vars.fa1 = 1; anda(1); assert.ok([...M.usaveis].some(u => u.txt === M.tx('ui.pegar'))); });

test('Salvamento estragado não derruba a vila', async () => {
  await entra(2, 'vila'); for (const [k, v] of Object.entries({ ab: 5, casas: {}, guia: 'x', doc: 7, morse: null, salvo: {} })) M.vars[k] = v; const { default: p } = await import('../js/historia/partes/p02.js'); p.valida({ vars: M.vars }); assert.ok(Array.isArray(M.vars.ab) && Array.isArray(M.vars.casas) && M.vars.doc.length === 4 && M.vars.salvo.length === 12); });
