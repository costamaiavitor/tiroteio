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

// TP2: o pipeline do ANGLE depende do formato dos atributos e do tipo do índice; as malhas de voxel vêm em formatos diferentes e o
// aquecimento usava uma caixa (float32 com uv) que nenhuma tem: a 1ª troca de arma montava pipelines no meio da partida
test('aquecimento: todo formato de malha de voxel em cena está entre os aquecidos (vxFormatos)', { timeout: 180000 }, async () => {
  const r = await noJogo(J.page, T => {
    const fmt = g => { const a = g.attributes, f = x => x ? x.array.constructor.name + (x.normalized ? 'n' : '') : '-'; return [f(a.position), f(a.normal), f(a.color), g.index ? g.index.array.constructor.name : '-'].join(); };
    const aq = new Set(T.vxFormatos().map(fmt)), cena = new Set();
    for (const g of [T.scene, T.vmScene]) g.traverse(o => { if (o.isMesh && !o.isSkinnedMesh && /^vox/.test(o.material?.name || '') && o.geometry.attributes.color) cena.add(fmt(o.geometry)); });
    return { aq: [...aq], cena: [...cena], fora: [...cena].filter(k => !aq.has(k)) };
  });
  assert.equal(r.aq.length, 6, `formatos aquecidos: ${r.aq}`);
  assert.ok(r.cena.length > 0, 'nenhuma malha de voxel em cena');
  assert.deepEqual(r.fora, [], `formatos em cena que o aquecimento não monta: ${r.fora}`);
});
