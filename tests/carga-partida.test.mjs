// Primeira partida depois de abrir o jogo (tempo até jogável e picos dos primeiros segundos; medida em tools/bench/carga.mjs).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { abrirJogo, criarSala, noJogo } from './_jogo.mjs';

let J;
before(async () => {
  J = await abrirJogo(); await criarSala(J.page, { mode: 'zombies' });
  await J.page.waitForFunction(() => !document.getElementById('warmMsg'), null, { timeout: 300000, polling: 500 }); // fim do aquecimento
}, { timeout: 600000 });
after(async () => { await J?.fechar(); });

// o fundo e a névoa do minimapa eram canvas 2D acelerados: a 1ª cópia deles para o minimapa travava a aba dezenas de segundos no SwiftShader
test('minimapa: fundo, névoa e o canvas da tela são de CPU (willReadFrequently)', { timeout: 120000 }, async () => {
  const r = await noJogo(J.page, T => {
    T.sim(.2); const at = c => c.getContext('2d').getContextAttributes().willReadFrequently;
    return { bg: !!T.RMM.bg && at(T.RMM.bg), fog: !!T.RMM.fog && at(T.RMM.fog), tela: at(document.querySelector('#mmap')) };
  });
  assert.deepEqual(r, { bg: true, fog: true, tela: true });
  assert.deepEqual(J.erros, []);
});

// TP1: o quadro final do aquecimento entrava com 0 vértices em tudo e o ANGLE só monta o pipeline no 1º desenho com vértices (o 1º
// quadro da partida pagava tudo); agora cada geometria entra com o 1º triângulo e a carga espera a placa terminar
test('aquecimento: o quadro final desenha de verdade (1 triângulo por malha) e espera a placa', { timeout: 120000 }, async () => {
  const r = await noJogo(J.page, T => ({ ult: T.TP1.ult, passos: (window.__CARGA || []).map(p => p[0]) }));
  assert.ok(r.ult && r.ult.calls > 200, `poucos desenhos no quadro final: ${JSON.stringify(r.ult)}`);
  assert.ok(r.ult.prim >= r.ult.calls * .5, `quadro final sem primitivas: ${JSON.stringify(r.ult)}`);
  assert.ok(r.passos.includes('aquece: placa terminou'), 'a carga não esperou a placa');
});
