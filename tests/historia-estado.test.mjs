// Modo história: estado do perfil, checkpoint, recompensas e texto (sem navegador)
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import * as E from '../js/historia/estado.js'; import * as T from '../js/historia/texto.js'; import { HIST } from '../historia_config.js';

test('perfil estragado vira um estado válido, e um válido sobrevive à ida e volta', () => {
  for (const x of [null, 5, 'a', [], { parte: 99, vencidas: -3, checkpoint: { etapa: '<b>' }, casos: { __proto__: 1, pipas: 3, x: 1 }, nome: '<img src=x>', dificuldade: 'a', falas: [1, {}, 'ok'] }]) {
    const h = E.histLimpa(x); assert.ok(h.parte >= 1 && h.parte <= h.vencidas + 1); assert.ok(!/[<>]/.test(h.nome)); assert.equal(h.dificuldade, 1);
  }
  const h = E.histNovo(); Object.assign(h, { criado: true, nome: 'Daniela', sexo: 'f', vencidas: 4, recorde: 4, parte: 5, escolha: 'C', aldeoes: 8, cartoes: 'AB', casos: { segredoBia: 'guardou', pipas: 3 }, checkpoint: E.checkpoint({ parte: 5, etapa: 'p5.sobe', pos: [1, 0, 2], vida: 40, armas: [{ id: 'ak47', mag: 3, res: 60 }], prazo: 12, vars: { q: [1, 2], a: { b: 1 } } }) });
  assert.deepEqual(E.histLimpa(JSON.parse(JSON.stringify(h))), h);
});
test('checkpoint: 1.ª morte devolve o guardado, 2.ª seguida dá o piso, 3.ª oferece o ato', () => {
  const cp = E.checkpoint({ parte: 1, etapa: 'a', vida: 12, colete: 0, armas: [{ id: 'ak47', mag: 2, res: 5 }], prazo: 9 }), antes = structuredClone(cp), pente = () => 30;
  const a = E.cpRestaura(cp, 1, pente); assert.equal(a.vida, 12); assert.equal(a.armas[0].mag, 2); assert.equal(a.prazo, 9); assert.equal(a.ofereceAto, false);
  const b = E.cpRestaura(cp, 2, pente); assert.equal(b.vida, 60); assert.equal(b.colete, 50); assert.equal(b.armas[0].mag, 30); assert.equal(b.armas[0].res, 5); assert.equal(b.prazo, 45); assert.equal(b.ofereceAto, false);
  assert.equal(E.cpRestaura(cp, 3, pente).ofereceAto, true); assert.deepEqual(cp, antes);
  assert.equal(E.cpRestaura(E.checkpoint({ parte: 1, etapa: 'a' }), 2).prazo, null, 'sem prazo continua sem prazo');
  assert.equal(E.cpRestaura(E.checkpoint({ parte: 1, etapa: 'a', vida: 95 }), 2).vida, 95, 'o piso não tira vida');
});
test('recompensa sai uma vez só; treino não paga', () => {
  const h = E.histNovo(); assert.equal(E.paga(h, 'p1', true), false); assert.equal(E.paga(h, 'p1'), true); assert.equal(E.paga(h, 'p1'), false);
  assert.equal(E.venceParte(h, 1), true); assert.equal(h.parte, 2); assert.equal(E.venceParte(h, 1), false); assert.equal(h.parte, 2);
});
test('recomeçar da Parte N apaga só os destinos da N em diante', () => {
  const h = E.histNovo(); Object.assign(h, { vencidas: 10, parte: 11, escolha: 'A', corujaViva: true, maoAbenhata: true, cartoes: 'ABC', trajes: ['x'], pago: { p1: 1 }, casos: { segredoBia: 'guardou', pipas: 4 }, pistas: ['p2.a', 'p6.b'] });
  E.recomeca(h, 6); assert.equal(h.escolha, 'A'); assert.equal(h.corujaViva, false); assert.equal(h.maoAbenhata, null); assert.deepEqual(h.casos, { segredoBia: 'guardou', pipas: 4 }); assert.deepEqual(h.pistas, ['p2.a']);
  assert.equal(h.parte, 6); assert.equal(h.vencidas, 5); assert.equal(h.cartoes, 'ABC'); assert.deepEqual(h.pago, { p1: 1 }); assert.deepEqual(h.trajes, ['x']);
});
test('teste da Parte UM: a tabela do §1.4', () => {
  const h = E.histNovo(); h.tentativas = 1; assert.equal(E.resultadoTeste(h, 1).tipo, 'ouro'); assert.equal(E.resultadoTeste(h, 0).tipo, 'normal'); assert.equal(E.resultadoTeste(h, -1).nivel, 1);
  h.tentativas = 2; assert.equal(E.resultadoTeste(h, 3).tipo, 'max'); h.nivelTeste = -2; assert.equal(E.resultadoTeste(h, -4).passou, false); h.pisoTeste = true; assert.equal(E.resultadoTeste(h, -4).passou, true);
  assert.equal(E.kdHistoria({ inimigos: 3, mortes: 5, aliados: 2 }), -4);
});
test('texto: variáveis, gênero e teclas', () => {
  const m = { sexo: 'm', nome: 'Dan' }, f = { sexo: 'f', nome: 'Rafa' };
  assert.equal(T.monta('{Dani}, {querido}. Você é {o menino}?', m), 'Dani, querido. Você é o menino?'); assert.equal(T.monta('{Dani}, {Querido}. {Cansado/Cansada}?', f), 'Rafa, Querida. Cansada?');
  assert.equal(T.monta('Use {tecla:use}', m, a => a === 'use' ? 'F' : '?'), 'Use F');
});
test('os verificadores do cânone pegam cada erro (e deixam passar o permitido)', () => {
  const p = (tipo, txt, parte = 1) => T.problemas({ tipo, quem: tipo === 'fala' ? 'Dan' : '', txt }, parte).length;
  assert.ok(p('fala', 'a'.repeat(161))); assert.ok(p('fala', 'A Lisandra mandou.')); assert.equal(p('fala', 'A Lisandra mandou.', 12), 0); assert.equal(p('escrito', 'AQUINO, L.'), 0);
  for (const t of ['Abra a gaveta 7.', 'Casa 17', 'Cobaia Nº 1', 'PARTE 3', 'Aperte F para usar', 'oi 😀', '{sei la}']) assert.ok(p('nota', t), t);
  for (const t of ['O relógio marca 17h12.', 'Gaveta 214', 'Lote 12', 'Cela 71', 'Recruta 413', '{o menino} dos gatos']) assert.equal(p('nota', t), 0, t);
});
test('todas as tabelas de texto cumprem o cânone', async () => {
  const dir = new URL('../js/historia/textos/', import.meta.url); let n = 0;
  for (const f of fs.readdirSync(dir).filter(x => x.endsWith('.js'))) { const parte = +(/p(\d+)/.exec(f)?.[1] ?? 0), tab = (await import(new URL(f, dir))).default; for (const id of Object.keys(tab)) { n++; assert.deepEqual(T.problemas(T.entrada(tab, id), parte), [], f + ' › ' + id); } }
  assert.ok(n >= 0);
});
test('ritmo: toda parte liberada no menu tem os minutos de cada etapa', async () => {
  const pr = (await import('node:fs')).readFileSync(new URL('../js/historia/menu.js', import.meta.url), 'utf8').match(/PRONTAS = (\[[^\]]*\])/)[1];
  for (const n of JSON.parse(pr)) assert.ok(HIST.duracao.filter(l => l[0] === n).length > 5, `Parte ${n} sem linhas em HIST.duracao`);
});

test('ritmo: nenhuma atividade passa do limite e a novidade chega a tempo', () => {
  const R = HIST.ritmo; for (let p = 1; p <= HIST.partes; p++) { let ativ = '', soma = 0, seco = 0; for (const [parte, id, min, tipo, novo, caso] of HIST.duracao) { if (parte !== p || caso) continue; soma = tipo === ativ ? soma + min : min; ativ = tipo; seco = novo ? min : seco + min; assert.ok(soma <= R.atividade, `${id}: ${soma} min seguidos de ${tipo}`); assert.ok(seco <= R.novidade, `${id}: ${seco} min sem novidade`); } }
});
test('recomeçar: os casos da parte voltam a existir e o recorde (que abre os modos) não cai', () => {
  const h = E.histNovo(); for (const n of [1, 2, 3, 4]) E.venceParte(h, n); h.resolvidos = ['bicicleta', 'terno', 'p4.livro']; assert.equal(h.recorde, 4);
  E.recomeca(h, 3); assert.deepEqual([h.vencidas, h.recorde, h.resolvidos], [2, 4, ['bicicleta', 'terno']]); E.recomeca(h, 1); assert.deepEqual([h.vencidas, h.recorde, h.resolvidos], [0, 4, []]); assert.equal(E.histLimpa(JSON.parse(JSON.stringify(h))).recorde, 4); assert.equal(E.histLimpa({ vencidas: 5 }).recorde, 5);
});
test('Nova História+: volta ao começo com os veteranos no máximo e nada do que foi ganho some', async () => {
  const { histNovo, histLimpa, novaHistoria, resultadoTeste, venceParte } = await import('../js/historia/estado.js'), h = histNovo(); for (let n = 1; n <= 12; n++) venceParte(h, n); Object.assign(h, { escolha: 'B', trajes: ['agencia-413'], traje: 'agencia-413', cartoes: 'ABCDEFGH', nivelTeste: -1 }); novaHistoria(h);
  assert.deepEqual([h.vencidas, h.recorde, h.ngPlus, h.escolha, h.nivelTeste, h.cartoes, h.traje], [0, 12, 1, '', 2, 'ABCDEFGH', 'agencia-413']); const R = resultadoTeste(h, -3); assert.deepEqual(R, { passou: false, nivel: 2, piso: true }); h.pisoTeste = true; assert.equal(resultadoTeste(h, -3).passou, true); // nunca prende
  assert.equal(histLimpa(JSON.parse(JSON.stringify(h))).traje, 'agencia-413'); assert.equal(histLimpa({ ...h, traje: 'inventado' }).traje, '');
});
test('a lista de desbloqueios em palavras cobre as doze partes e bate com HIST.abre', async () => {
  const src = (await import('node:fs')).readFileSync(new URL('../js/historia/menu.js', import.meta.url), 'utf8'), A = new Function('return ' + /export const ABRE = (\{.*?\});/.exec(src)[1])(); assert.deepEqual(Object.keys(A).map(Number), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  const { HIST } = await import('../historia_config.js'), N = { miragem: 'Miragem', duna: 'Duna', vilarejo: 'Vilarejo', arena: 'Arena', armazem: 'Armazém', favela: 'Favela', neve: 'Posto de Neve', dust: 'Deserto', vila: 'Vila', sanatorio: 'Sanatório' }; for (const m of Object.values(HIST.abre)) for (const [k, p] of Object.entries(m.mapas || {})) assert.ok(A[p].join(' ').includes(N[k]), `${k} abre na parte ${p}`);
  ['Todos contra todos', 'Times', 'Corrida armada', 'Só cabeça', 'Treino'].forEach((t, i) => assert.ok(A[HIST.abre.dm.dmv[i]].join(' ').includes(t), t)); assert.ok(A[HIST.abre.rounds.wing].join(' ').includes('Wingman')); ['Fácil', 'Normal', 'Difícil', 'Pesadelo'].forEach((t, i) => assert.ok(A[HIST.abre.zombies.zdiff[i]].join(' ').includes(t), t));
});
test('duas abas: quem foi mais longe vale, e o que se ganhou nunca some nem paga de novo', () => {
  const a = E.histNovo(), b = E.histNovo(); a.vencidas = a.recorde = 1; a.pago = { p01: 1 }; a.cartoes = 'AC'; a.medalhas = { arena: 3 }; a.trajes = ['x']; b.checkpoint = { parte: 1, etapa: 'quarto' }; b.cartoes = 'B'; b.medalhas = { arena: 1, vila: 2 }; b.conforto.reduzir = true;
  const j = E.junta(b, E.histLimpa(a)); assert.equal(j.vencidas, 1); assert.equal(j.checkpoint, null); assert.equal(E.paga(j, 'p01'), false); assert.equal(j.cartoes, 'ABC'); assert.deepEqual(j.medalhas, { arena: 3, vila: 2 }); assert.deepEqual(j.trajes, ['x']); assert.equal(j.conforto.reduzir, true);
  const c = E.histNovo(); c.vencidas = c.recorde = 3; const k = E.junta(c, E.histLimpa(a)); assert.equal(k.vencidas, 3); assert.equal(E.paga(k, 'p01'), false);
});
test('perfil com objeto no lugar de texto ou número não derruba a leitura', () => { for (const k of ['nome', 'cartoes', 'vencidas', 'parte', 'visto']) assert.equal(E.histLimpa({ [k]: JSON.parse('{"toString":1,"valueOf":1}') }).nome, 'Dan'); });
test('roupa dos personagens: toda peça existe, cada um tem sempre a mesma, e só militar e capanga usam roupa de combate', async () => {
  const { vestir, pecas } = await import('../js/historia/vestir.js'), { decodificar } = await import('../js/avatar/avatar.js'), { CARAS } = await import('../js/historia/retratos.js'), Q = pecas(), O = Q.OPCOES;
  for (const p of [...Object.values(Q.JEITO), ...Q.BANDO, ...Q.POVO]) for (const k of ['tronco', 'calca', 'calcado', 'chapeu', 'colete', 'luvas']) if (p[k]) assert.ok(k in O && p[k] in O[k], k + ': ' + p[k]); for (const k of Q.PELE) assert.ok(k in O.pele, k); for (const k of [...Q.CAB, ...Object.values(Q.CABELO)]) assert.ok(k in O.cabelo, k);
  for (const n in CARAS) { const c = decodificar(vestir(n, 'a')); assert.equal(vestir(n, 'a'), vestir(n, 'a')); if (!['Nogueira', 'Coronel Ramiro'].includes(n)) assert.ok(!/farda|combate|ghillie|policia/.test(c.tronco) && !/capacete|selva|balaclava/.test(c.chapeu), n); }
  const c = decodificar(vestir('Célia', 'hs:Célia')); assert.deepEqual([c.cabelo, c.chapeu, c.colete, c.cores.tronco], ['coque', 'nenhum', 'nenhum', '#c9a7ff']); assert.ok(new Set([...'abcdefghijklmnop'].map(x => vestir('Capanga', x, true))).size >= 4);
});
