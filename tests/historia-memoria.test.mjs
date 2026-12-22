// Memória e custo do motor da história: trocar de etapa e de mapa muitas vezes não pode deixar geometria, textura nem programa para trás,
// e o tick do motor com 12 atores lutando cabe em 1,5 ms por quadro (arquitetura.md §7). O FPS de verdade se mede em tools/bench.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { abrirHist, poeParte, entra, noJogo } from './_historia.mjs';
const LIM = { voltas: 8, prog: 2, medio: 1.5, pior: 16.7 }; // prog: folga para o material de uma arma baixada no meio; ms do tick (pior: um quadro inteiro a 60 FPS)
let j, page; const M_ = {}; before(async () => { j = await abrirHist(); page = j.page; await page.setViewportSize({ width: 320, height: 180 }); await page.evaluate(() => { const T = window.__T; T.CFG.gfx = 'baixo'; T.applyQuality?.();
  /* cada geometria e textura que o renderer inicia, com a volta em que nasceu. O jogo de base deixa 32 texturas de ossos de 8x8 e 12x12 por buildMap em qualquer modo (0,02 MB; medido em 22/12 sem a história): essas não contam */ const P = T.THREE.EventDispatcher.prototype, ad = P.addEventListener, rm = P.removeEventListener, V = window.__vivas = new Map(), nasce = new WeakMap(), vale = (t, e) => e === 'dispose' && (t.isBufferGeometry || t.isTexture && !(t.isDataTexture && t.image.width <= 20)); P.addEventListener = function (e, f) { if (vale(this, e)) { if (!nasce.has(this)) nasce.set(this, window.__volta ?? -1); V.set(this, nasce.get(this)); } return ad.call(this, e, f); }; P.removeEventListener = function (e, f) { if (vale(this, e)) V.delete(this); return rm.call(this, e, f); }; }); });
after(async () => { if (process.env.HIST_MEDIDAS) fs.writeFileSync(process.env.HIST_MEDIDAS, JSON.stringify(M_, null, 1)); await j?.fechar(); });
const parte = () => {
  const decora = nome => D => { for (let i = 0; i < 6; i++) D.placa(-18 + i * 7, 2, -18, 3, .8, nome + ' ' + i, { brilho: i % 2 ? .5 : 0 }); for (let i = 0; i < 12; i++) D.caixa(-18 + i * 3, 4, 18, 1, 1, .2, 0xffd58a, { brilho: .5 }); };
  const cena = function* (h) { // uma de cada coisa que as partes criam em toda etapa
    h.npc('Lia', [-2, -6], { placa: 1 }); h.gato([-1, -5]); h.capanga([2, -6], { id: 'c1', modo: 'parado' }); h.zumbi([1, -5], { id: 'z1', modo: 'parado' }); h.zumbi([0, -6], { id: 'z2', modo: 'parado' }); h.alvo({ x: 0, y: 1, z: -7, w: 1, h: 1 }); h.porta({ x: 3, z: -7, w: 2, d: .2, h: 2 });
    for (let i = 0; i < 10; i++) h.adereco(g => { const m = h.malha(.5, .5, .5, 0x808080 + i, i % 2 ? .5 : 0); m.position.set(-3 + i * .6, .3, -5); g.add(m); }); h.adereco((g, T) => { const c = document.createElement('canvas'); c.width = c.height = 64; g.add(new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshLambertMaterial({ map: new T.CanvasTexture(c) }))); g.position.set(0, 2, -6); }); /* placa dentro de adereço, como a da Parte SETE, p07.js:162 */ yield h.ate(() => false);
  };
  const luta = function* (h) { // 12 atores: 6 amigos contra 6 capangas, todos com caminho e visão. Ninguém morre
    h.invencivel(true); for (let i = 0; i < 6; i++) { h.npc('Amigo', [-18 + i * 2, -18], { id: 'a' + i, faccao: 'amigo', modo: 'luta', arma: 'mp5', alerta: 1 }); h.capanga([-18 + i * 6, 18], { id: 'k' + i, vida: 1e6, alerta: 1 }); } yield h.ate(() => false);
  };
  const E = (id, mapa, roda) => ({ id, ato: 1, mapa, pos: [0, 0, 0], regiao: [-23, 23, -19, 19], *roda(h) { yield* roda(h); } });
  return { parte: { n: 1, mapas: { rua: { base: 'arena', decora: decora('RUA') }, patio: { base: 'arena', decora: decora('PÁTIO') } }, etapas: [E('a', 'rua', cena), E('b', 'rua', cena), E('c', 'patio', cena), E('luta', 'patio', luta)] }, textos: {} };
};
const vai = async id => { // troca de etapa como no jogo e espera o aquecimento do mapa novo
  await noJogo(page, (T, id) => { T.M.vaiPara(id); T.sim(.05); }, id); await page.waitForFunction(id => { const T = window.__T; if (T.M.etapa?.id !== id || T.histApi().WARM) return false; T.sim(.05); return T.M.pronto; }, id, { timeout: 180000, polling: 100 }); await noJogo(page, T => { T.sim(.3); const { scene, camera } = T.histApi(), fora = []; scene.traverse(o => { if (o.isMesh || o.isSprite) { fora.push([o, o.frustumCulled]); o.frustumCulled = false; } }); T.renderer.render(scene, camera); for (const [o, f] of fora) o.frustumCulled = f; }); // o T.sim não desenha: sem este quadro nada do que a etapa cria subiria para a placa
};
const mede = () => noJogo(page, T => { const I = T.renderer.info; return { geo: I.memory.geometries, tex: I.memory.textures, prog: I.programs.length, saida: (T.M.saida || []).length, cena: T.histApi().scene.children.length }; });
// vazou = em pelo menos metade das voltas nasceu algo que ainda está vivo no fim. Modelo de arma, que o jogo baixa uma vez e guarda, aparece numa volta só
const vazou = N => N.filter(n => n > 0).length >= N.length / 2;
test('a conta do vazamento separa cache de vazamento', () => { assert.ok(vazou([1, 1, 1, 1, 1, 1, 1, 1])); assert.ok(vazou([1, 0, 2, 0, 1, 0, 1, 0])); assert.ok(!vazou([0, 31, 0, 0, 12, 0, 0, 0])); assert.ok(!vazou([0, 0, 0, 0, 0, 0, 0, 0])); });
test('trocar de etapa no mesmo mapa e trocar de mapa não acumulam nada', { timeout: 500000 }, async () => {
  await poeParte(page, parte); await entra(page, 1, { etapa: 'a' }); const etapa = async () => { await vai('a'); await vai('b'); }, mapa = async () => { await vai('c'); await vai('a'); }, falta = [];
  for (const [nome, volta] of [['etapa', etapa], ['mapa', mapa]]) {
    for (let i = 0; i < 2; i++) await volta(); await page.waitForTimeout(3000); await volta(); // a primeira volta enche os caches do jogo (moldes, avatares)
    const L = [await mede()]; for (let i = 0; i < LIM.voltas; i++) { await page.evaluate(v => { window.__volta = v; }, nome + i); await volta(); L.push(await mede()); } M_[nome] = L; const a = L[0], b = L.at(-1);
    console.log(`# etapas: ${LIM.voltas} trocas de ${nome}: ${JSON.stringify(a)} -> ${JSON.stringify(b)}`); await page.evaluate(() => { window.__volta = 'fim'; }); await volta(); await volta(); /* o que está em uso agora não é das voltas medidas */ const S = await noJogo(page, (T, [nome, n]) => { const R = { geo: Array(n).fill(0), tex: Array(n).fill(0) }; for (const [o, v] of window.__vivas) if (String(v).startsWith(nome)) R[o.isTexture ? 'tex' : 'geo'][+String(v).slice(nome.length)]++; return R; }, [nome, LIM.voltas]); console.log(`# etapas: vivas por volta em que nasceram: ${JSON.stringify(S)}`); for (const k of ['geo', 'tex']) if (vazou(S[k])) falta.push(`${nome}: ${k} de cada volta continua viva: ${S[k]}`); if (b.prog - a.prog > LIM.prog) falta.push(`${nome}: prog subiu de ${a.prog} para ${b.prog} (limite +${LIM.prog})`); if (b.cena > a.cena) falta.push(`${nome}: a cena guardou ${b.cena - a.cena} objetos`);
  }
  assert.deepEqual(falta, []); assert.deepEqual(await noJogo(page, T => T.M.registro), []);
});
test('o tick do motor com 12 atores lutando cabe no orçamento', { timeout: 300000 }, async () => {
  await vai('luta'); const r = await noJogo(page, T => { const M = T.M, t0 = M.tick, q0 = M.hudQuadro, r0 = T.renderer.render, R = []; T.renderer.render = () => { }; let L = [], Q = [], k = 0;
    M.tick = dt => { k += dt; T.me.pos.x = Math.cos(k * .7) * 9; T.me.pos.z = Math.sin(k * .7) * 7; const a = performance.now(); t0(dt); L.push(performance.now() - a); }; M.hudQuadro = dt => { const a = performance.now(); q0(dt); Q.push(performance.now() - a); }; // o jogador corre em volta: os caminhos e a visão mudam sem parar
    try { T.sim(3); for (let v = 0; v < 4; v++) { L = []; Q = []; T.sim(10); const s = [...L].sort((a, b) => a - b), m = X => X.reduce((x, y) => x + y, 0) / X.length; R.push({ n: L.length, medio: m(L), p99: s[s.length * .99 | 0], pior: s.at(-1), hud: m(Q) }); } } finally { M.tick = t0; M.hudQuadro = q0; T.renderer.render = r0; }
    return { R, vivos: M.atores.L.filter(a => a.vivo).length, erros: M.registro }; });
  M_.tick = r; const min = k => Math.min(...r.R.map(x => x[k])), txt = JSON.stringify(r.R.map(x => Object.fromEntries(Object.entries(x).map(([k, v]) => [k, +v.toFixed(2)])))); console.log('# etapas: tick ' + txt); // a melhor de 4 medidas de 10 s: a máquina dividida com outros testes não conta contra o motor
  assert.deepEqual(r.erros, []); assert.ok(r.R[0].n > 500, 'o tick não rodou: ' + txt); assert.equal(r.vivos, 12); assert.ok(min('medio') <= LIM.medio, `tick médio ${min('medio').toFixed(2)} ms > ${LIM.medio}: ${txt}`); assert.ok(min('pior') <= LIM.pior, `pior tick ${min('pior').toFixed(2)} ms > ${LIM.pior}: ${txt}`);
});
