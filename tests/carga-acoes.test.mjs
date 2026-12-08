// Primeiros segundos da 1ª partida (Arena, Mata-mata): depois do aquecimento, as primeiras ações (tiro, mira, recarga, troca de arma,
// faca, granada que explode) não compilam programa nenhum (cada programa novo no meio da partida é um engasgo; medido em
// tools/bench/carga.mjs). O relógio do jogo fica travado (T.sim), mas os quadros de verdade continuam sendo desenhados.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { abrirJogo, criarSala, noJogo } from './_jogo.mjs';

let J, P0, solta;
before(async () => {
  J = await abrirJogo();
  // os braços do boneco (AVB) saem de um Worker segundos depois de a arma ir para a mão; numa placa rápida o aquecimento acaba antes
  // (TP3). Aqui o script do Worker só chega depois do aquecimento, como lá.
  const liberado = new Promise(r => { solta = r; });
  await J.ctx.route(/js\/avatar\/trabalhador\.js/, async r => { await liberado; r.continue(); });
  await criarSala(J.page, { mode: 'dm', map: 'arena', bots: 1 });
  await J.page.waitForFunction(() => !document.getElementById('warmMsg'), null, { timeout: 300000, polling: 500 }); // fim do aquecimento
  P0 = await noJogo(J.page, T => T.renderer.info.programs.map(p => p.name + '#' + p.id));
  solta();
}, { timeout: 600000 });
after(async () => { await J?.fechar(); });

// cada passo: uma ação pelas teclas do jogo, meio segundo de jogo e alguns quadros desenhados (o programa nasce no 1º desenho)
const passo = async (fn, seg = .5) => { await noJogo(J.page, fn); await noJogo(J.page, (T, s) => T.sim(s), seg); for (let i = 0; i < 4; i++) await J.page.evaluate(() => new Promise(r => requestAnimationFrame(() => r()))); };

test('Arena: as primeiras ações não compilam programa novo depois do aquecimento', { timeout: 600000 }, async () => {
  const p = await noJogo(J.page, T => { const p = T.S.players.get('h'); p.hp = 1e9; return T.G.inv; });
  assert.ok(p.primary && p.secondary, 'sem primária/pistola');
  await passo(T => { T.inputDown('Mouse0'); });
  await passo(T => { T.inputUp('Mouse0'); T.inputDown('Mouse2'); });
  await passo(T => { T.inputDown('Mouse0'); });
  await passo(T => { T.inputUp('Mouse0'); T.inputUp('Mouse2'); T.inputDown('KeyR'); }, 3);
  await passo(T => { T.inputDown('Digit2'); }, 1);
  await passo(T => { T.inputDown('Mouse0'); });
  await passo(T => { T.inputUp('Mouse0'); T.inputDown('Digit3'); }, 1);
  await passo(T => { T.inputDown('Mouse0'); });
  await passo(T => { T.inputUp('Mouse0'); T.G.inv.he = 1; T.equip('he'); }, 1);
  await passo(T => { T.inputDown('Mouse0'); });
  await passo(T => { T.inputUp('Mouse0'); }, 3); // a granada cai e explode
  await passo(T => { T.inputDown('Digit1'); }, 1);
  await J.page.waitForFunction(() => [...window.__T.AVB.ent.values()].some(e => e?.geo), null, { timeout: 180000, polling: 500 }); // os braços do boneco chegaram
  for (let i = 0; i < 10; i++) await passo(() => { }, .1);
  const P1 = await noJogo(J.page, T => T.renderer.info.programs.map(p => p.name + '#' + p.id)), novos = P1.filter(n => !P0.includes(n));
  assert.deepEqual(novos, [], `programas compilados depois do aquecimento: ${novos.join(', ')}`);
  assert.ok(P1.length <= 90, `programas demais na Arena: ${P1.length}`); // teto (medido: ~70)
  assert.deepEqual(J.erros, []);
});
