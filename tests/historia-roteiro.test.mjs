// Modo história: agendador de roteiros (sem navegador)
import test from 'node:test'; import assert from 'node:assert/strict'; import * as R from '../js/historia/roteiro.js';
test('esperas: número, função, lista, corrida e gerador dentro de gerador', () => {
  const log = []; let porta = false; function* sub() { yield 1; return 'sub'; }
  const t = R.tarefa((function* () { yield 1; log.push('1s'); log.push(yield () => porta ? { v: 'abriu' } : undefined); log.push(yield [2, sub()]); log.push(yield R.qualquer([9, sub()])); return 'fim'; })());
  for (let i = 0; i < 9; i++) t.avanca(.1); assert.deepEqual(log, []); t.avanca(.11); assert.deepEqual(log, ['1s']); t.avanca(5); assert.equal(log.length, 1);
  porta = true; t.avanca(.1); assert.equal(log[1], 'abriu'); for (let i = 0; i < 21; i++) t.avanca(.1); assert.deepEqual(log[2], [undefined, 'sub']); let r; for (let i = 0; i < 12; i++) r = t.avanca(.1) || r; assert.deepEqual(log[3], [1, 'sub']); assert.equal(r.v, 'fim');
});
test('cancelar limpa a espera em curso uma vez só, inclusive as de dentro, e roda o finally', () => {
  const c = []; const e = n => R.espera(() => undefined, () => c.push(n));
  const t = R.tarefa((function* () { try { yield R.qualquer([e('a'), [e('b'), e('c')]]); } finally { c.push('f'); } })()); t.avanca(.1); t.cancela(); t.cancela(); assert.deepEqual(c, ['a', 'b', 'c', 'f']); assert.ok(t.avanca(1).cancelada);
});
test('quem termina também limpa; a perdedora da corrida é cancelada', () => {
  const c = []; const t = R.tarefa((function* () { yield R.qualquer([R.espera(R.segundos(.1), () => c.push('ganhou')), R.espera(() => undefined, () => c.push('perdeu'))]); })()); t.avanca(.2); assert.deepEqual(c, ['ganhou', 'perdeu']);
});
test('a tarefa pode cancelar a própria agenda no meio (troca de etapa) sem quebrar', () => {
  const A = R.agenda(); let depois = false; A.poe((function* () { yield .1; A.limpa(); yield 1; depois = true; })()); A.poe((function* () { yield 9; })()); A.avanca(.2); A.avanca(5); assert.equal(A.L.size, 0); assert.equal(depois, false);
});
test('laço sem espera é denunciado', () => { assert.throws(() => R.tarefa((function* () { for (;;) yield () => ({ v: 1 }); })()).avanca(.1), /laço/); });
