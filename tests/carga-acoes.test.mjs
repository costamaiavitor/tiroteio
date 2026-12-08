// Primeiros segundos da 1ª partida (Arena, Mata-mata): depois do aquecimento, as primeiras ações (tiro, mira, recarga, troca de arma,
// faca, granada que explode) não compilam programa nem montam pipeline nenhum (cada um no meio da partida é um engasgo; medido em
// tools/bench/carga.mjs). O relógio do jogo fica travado (T.sim), mas os quadros de verdade continuam sendo desenhados.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { abrirJogo, criarSala, noJogo } from './_jogo.mjs';

let J, P0, solta;
before(async () => {
  J = await abrirJogo();
  // os braços do boneco (AVB) saem de um Worker segundos depois de a arma ir para a mão; numa placa rápida o aquecimento acaba antes
  // (TP3). Aqui o script do Worker só chega depois do aquecimento, como lá: é solto ~3 s antes da 1ª troca para a faca, para os braços
  // chegarem no meio das trocas (TP7; com a máquina carregada era assim que a faca chegava a 5-8 s).
  const liberado = new Promise(r => { solta = r; });
  await J.ctx.route(/js\/avatar\/trabalhador\.js/, async r => { await liberado; r.continue(); });
  // pipeline do ANGLE: programa + formato de cada atributo + tipo do índice + estado de desenho + alvo; o 1º desenho com vértices de
  // cada combinação monta um (TP1/TP2/TP4). Conta as combinações desenhadas desde antes da partida
  await J.page.evaluate(() => {
    const R = window.__T.renderer, rbd = R.renderBufferDirect, D = window.__pipes = { k: new Set(), novos: [], fim: false };
    const fmt = a => a ? (a.__vxb ? a.__tipo || 'vxb' : a.array?.constructor.name || a.data?.array?.constructor.name) + a.itemSize + (a.normalized ? 'n' : '') : '-';
    R.renderBufferDirect = function (cam, sc, g, m, o) {
      const r = rbd.apply(this, arguments);
      try { const pg = R.properties.get(m).currentProgram, n = g.index ? g.index.count : g.attributes.position?.count, rt = R.getRenderTarget();
        if (pg && n && g.drawRange.count) { const k = pg.id + '|' + Object.entries(g.attributes).map(([a, x]) => a + fmt(x)).join() + '|' + fmt(g.index) + '|' + [m.blending, m.side, m.depthTest, m.depthWrite, m.colorWrite, o.isMesh && o.matrixWorld.determinant() < 0].join() + '|' + (rt ? rt.texture.type + '/' + rt.texture.format + '/' + rt.samples : 'tela') + (o.isInstancedMesh ? 'I' : '') + (o.isPoints ? 'P' : o.isLine ? 'L' : o.isSprite ? 'S' : '');
          if (!D.k.has(k)) { D.k.add(k); if (D.fim) D.novos.push((m.name || m.type) + ' ' + (o.name || o.type) + ' na mão: ' + window.__T.G.cur + ' em ' + (() => { let x = o, L = []; while (x.parent && L.length < 6) { x = x.parent; L.push(x.name || x.type); } return L.join('<'); })() + ' {' + k + '}'); } } } catch (e) { }
      return r;
    };
  });
  await criarSala(J.page, { mode: 'dm', map: 'arena', bots: 1 });
  await J.page.waitForFunction(() => !document.getElementById('warmMsg'), null, { timeout: 300000, polling: 500 }); // fim do aquecimento
  P0 = await noJogo(J.page, T => { window.__pipes.fim = true; return T.renderer.info.programs.map(p => p.name + '#' + p.id); });
}, { timeout: 600000 });
after(async () => { await J?.fechar(); });

// cada passo: uma ação pelas teclas do jogo, meio segundo de jogo e alguns quadros desenhados (o programa nasce no 1º desenho)
const passo = async (fn, seg = .5) => { await noJogo(J.page, fn); await noJogo(J.page, (T, s) => T.sim(s), seg); for (let i = 0; i < 4; i++) await J.page.evaluate(() => new Promise(r => requestAnimationFrame(() => r()))); };

// TP5: custo de uma troca de arma = a troca em si (JS) + os 2 quadros seguintes até a placa terminar (finish depois de cada render);
// base = a mesma medida sem ação nenhuma (mediana de 5). No SwiftShader a 1ª troca para a faca chegava a 1,7-11 s (montagem da arma
// e subida das malhas na hora); o limite é folgado para o ruído da máquina (base ~10-50 ms)
const custo = acao => noJogo(J.page, (T, src) => new Promise(ok => {
  const R = T.renderer, gl = R.getContext(), r0 = R.render, fn = new Function('T', 'return (' + src + ')(T)'); let acc = 0, q = 0;
  gl.finish(); const t = performance.now(); fn(T); const js = performance.now() - t;
  R.render = function (sc) { const t1 = performance.now(), r = r0.apply(this, arguments); gl.finish(); acc += performance.now() - t1; if (sc === T.vmScene && ++q >= 2) { R.render = r0; ok(Math.round(js + acc)); } return r; };
}), acao.toString());
const TROCAS = {};
const troca = async (nome, fn) => { TROCAS[nome] = await custo(fn); await noJogo(J.page, T => T.sim(1)); };

test('Arena: as primeiras ações (e a 1ª troca de arma) não compilam programa, não montam pipeline e não travam depois do aquecimento', { timeout: 600000 }, async () => {
  const p = await noJogo(J.page, T => { const p = T.S.players.get('h'); p.hp = 1e9; return T.G.inv; });
  assert.ok(p.primary && p.secondary, 'sem primária/pistola');
  await passo(T => { T.inputDown('Mouse0'); });
  await passo(T => { T.inputUp('Mouse0'); T.inputDown('Mouse2'); });
  await passo(T => { T.inputDown('Mouse0'); });
  await passo(T => { T.inputUp('Mouse0'); T.inputUp('Mouse2'); T.inputDown('KeyR'); }, 3);
  // quadro comum sem subida no ócio (TP7: os braços do boneco que chegam sobem um atributo por quadro; esses quadros não são "comuns")
  const base = []; for (let i = 0; i < 5; i++) { await J.page.waitForFunction(() => !window.__T.TP5.fila?.length, null, { timeout: 120000, polling: 100 }); base.push(await custo(() => { })); }
  await troca('pistola', T => { T.inputDown('Digit2'); });
  await passo(T => { T.inputDown('Mouse0'); });
  await passo(T => { T.inputUp('Mouse0'); });
  solta(); await J.page.waitForTimeout(3000); // os braços do boneco começam a chegar
  await troca('faca', T => { T.inputDown('Digit3'); });
  await passo(T => { T.inputDown('Mouse0'); });
  await passo(T => { T.inputUp('Mouse0'); });
  await troca('granada', T => { T.G.inv.he = Math.max(1, T.G.inv.he || 0); T.equip('he'); });
  await passo(T => { T.inputDown('Mouse0'); });
  await passo(T => { T.inputUp('Mouse0'); }, 3); // a granada cai e explode
  await troca('primária', T => { T.inputDown('Digit1'); });
  const b0 = base.sort((x, y) => x - y)[2], limite = 1500 + 15 * Math.min(b0, 100); // o quadro comum entra no limite até 100 ms (máquina carregada), não mais
  console.log('# 1ª troca (ms, js + 2 quadros com finish):', JSON.stringify(TROCAS), 'quadro comum', b0);
  for (const [k, ms] of Object.entries(TROCAS)) assert.ok(ms <= limite, `1ª troca para ${k}: ${ms} ms (quadro comum ${b0} ms, limite ${limite}): ${JSON.stringify(TROCAS)}`);
  await J.page.waitForFunction(() => [...window.__T.AVB.ent.values()].some(e => e?.geo), null, { timeout: 180000, polling: 500 }); // os braços do boneco chegaram
  for (let i = 0; i < 10; i++) await passo(() => { }, .1);
  const P1 = await noJogo(J.page, T => T.renderer.info.programs.map(p => p.name + '#' + p.id)), novos = P1.filter(n => !P0.includes(n));
  assert.deepEqual(novos, [], `programas compilados depois do aquecimento: ${novos.join(', ')}`);
  const pipes = await J.page.evaluate(() => window.__pipes.novos);
  assert.deepEqual(pipes, [], `pipelines montados depois do aquecimento (TP5: ${JSON.stringify(await noJogo(J.page, T => T.TP5.ult))}): ${pipes.join(' ; ')}`);
  assert.ok(P1.length <= 90, `programas demais na Arena: ${P1.length}`); // teto (medido: ~70)
  assert.deepEqual(J.erros, []);
});
