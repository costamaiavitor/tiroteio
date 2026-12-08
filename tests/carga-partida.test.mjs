// Primeira partida depois de abrir o jogo (tempo até jogável e picos dos primeiros segundos; medida em tools/bench/carga.mjs).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { abrirJogo, criarSala, noJogo } from './_jogo.mjs';

let J;
before(async () => { J = await abrirJogo(); await criarSala(J.page, { mode: 'zombies' }); }, { timeout: 420000 });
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
