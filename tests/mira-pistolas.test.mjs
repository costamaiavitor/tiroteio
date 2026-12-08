// Mira das pistolas (pm1): no Campo de Tiro, cada pistola do CS e do Zumbi mirando (botão direito, relógio travado). Confere que o
// topo da alça (centro da fenda) e o topo da massa caem no centro da tela (o tiro sai do centro da câmera: a massa marca o impacto),
// que a arma desenhada sozinha não tem pixels magenta/ciano saturados (sem skin; a Neon pinta exatamente essas cores de propósito),
// que o ponto mais alto da arma na coluna do centro é a ponta da massa (nada do modelo passa por cima da linha da mira), que o ferrolho
// tem um tamanho razoável na tela (nem o bloco de 24 px de antes, nem enchendo a tela) e que no quadril a alça e a massa novas não
// aparecem. Rodar: node --test tests/mira-pistolas.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { abrirJogo, noJogo } from './_jogo.mjs';

const PISTOLAS = ['glock', 'usp', 'p250', 'deagle', 'm1911', 'cz75', 'python', 'fiveseven', 'b23r', 'c96', 'tec9', 'five7', 'cz75a', 'r8'];
let J;
before(async () => {
  J = await abrirJogo();
  await noJogo(J.page, T => T.abrirCampoTiro({ arma: 'ak47' }));
  await J.page.waitForFunction(() => { const T = window.__T; return T.CAMPO.on && T.me.alive && T.G.cur === 'ak47' && !document.getElementById('warmMsg'); }, null, { timeout: 600000, polling: 1000 });
  await noJogo(J.page, T => { window.__simNow = T.NOW; T.sim(.1); }); /* relógio travado: só T.sim anda */
}, { timeout: 660000 });
after(async () => { await J?.fechar(); });

// mede a arma na mira (ou no quadril): projeção da alça e da massa na tela e a arma desenhada sozinha (sem os braços) num alvo sem
// MSAA com fundo transparente (o alfa diz o que é arma; sem misturar com o fundo nas bordas)
const medir = (ads) => noJogo(J.page, (T, ads) => {
  T.me.yaw = 0; T.me.pitch = 0; T.me.vel.set(0, 0, 0); T.G.adsHold = ads; T.G.punchP = T.G.punchY = 0; T.sim(1.2);
  const R = T.renderer, W = 960, H = 540, cx = W / 2, cy = H / 2, F = T.vmGun.userData.fps2;
  T.vmScene.updateMatrixWorld(true);
  const pj = v => { const p = v.clone().applyMatrix4(F.pisMira.matrixWorld).project(T.vmCam); return [(p.x + 1) / 2 * W - cx, (1 - p.y) / 2 * H - cy]; };
  const rt = new T.THREE.WebGLRenderTarget(W, H); rt.texture.colorSpace = T.THREE.SRGBColorSpace;
  const bg = T.vmScene.background, cc = R.getClearColor(new T.THREE.Color()), ca = R.getClearAlpha(), asp = T.vmCam.aspect;
  T.vmScene.background = null; T.vmCam.aspect = W / H; T.vmCam.updateProjectionMatrix();
  const esc = []; for (const c of T.vmScene.children) if (!c.isLight && c !== T.vmRoot && c.visible) { esc.push(c); c.visible = false; } /* só a arma da mão (o aquecimento põe armas na cena da arma enquanto não há quadro desenhado; aqui desenhamos fora do frame()) */
  T.vmGun.traverse(o => { if (o.isMesh && o.visible && (o.name === 'voxBraco' || o.material?.name === 'voxPele')) { esc.push(o); o.visible = false; } });
  R.setRenderTarget(rt); R.setClearColor(0, 0); R.clear(); R.render(T.vmScene, T.vmCam); const d = new Uint8Array(W * H * 4); R.readRenderTargetPixels(rt, 0, 0, W, H, d);
  R.setRenderTarget(null); for (const o of esc) o.visible = true; T.vmScene.background = bg; R.setClearColor(cc, ca); rt.dispose(); T.vmCam.aspect = asp; T.vmCam.updateProjectionMatrix();
  let x0 = W, x1 = -1, n = 0, mc = 0, topo = H;
  for (let yy = 0; yy < H; yy++) for (let x = 0; x < W; x++) { const i = (yy * W + x) * 4; if (!d[i + 3]) continue; const y = H - 1 - yy; n++; x0 = Math.min(x0, x); x1 = Math.max(x1, x);
    if (Math.abs(x - cx) <= 1) topo = Math.min(topo, y);
    const r = d[i], g = d[i + 1], b = d[i + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    if (mx > 90 && mx - mn > 70 && ((r > g + 50 && b > g + 50) || (g > r + 50 && b > r + 50))) mc++; }
  return { cur: T.G.cur, ads: T.G.ads, vis: F.pisMira?.visible ?? null, alca: F.pisM && pj(F.pisM.olho), massa: F.pisM && pj(F.pisM.massa), larg: x1 - x0, n, mc, topo: topo - cy };
}, ads);

for (const a of PISTOLAS) {
  test(`mira da pistola ${a}: alça e massa no centro, sem magenta/ciano, tamanho razoável`, { timeout: 300000 }, async () => {
    await noJogo(J.page, (T, a) => { const w = T.W[a]; T.CAMPO.sk[a] = null; T.G.inv[w.slot] = a; T.G.ammo[a] = { mag: w.mag, res: 90 }; T.G.adsHold = false; T.equip(a, true); T.G.switchEnd = 0; T.sim(.1); }, a);
    await J.page.waitForFunction(a => { const T = window.__T; T.sim(.05); return T.G.cur === a && !!T.vmGun?.userData.fps2?.pisM; }, a, { timeout: 240000, polling: 500 });
    const q = await medir(false);
    assert.equal(q.vis, false, `${a}: alça e massa novas só aparecem na mira`);
    const m = await medir(true), txt = JSON.stringify(m);
    assert.ok(m.ads > .99, `${a}: não chegou à mira: ${txt}`);
    assert.equal(m.vis, true, `${a}: alça e massa não aparecem na mira: ${txt}`);
    for (const [k, p] of [['alça', m.alca], ['massa', m.massa]]) assert.ok(Math.hypot(p[0], p[1]) <= 1.5, `${a}: topo da ${k} fora do centro da tela (${p.map(v => v.toFixed(1))} px): ${txt}`);
    assert.ok(Math.abs(m.topo) <= 3, `${a}: o ponto mais alto da arma no centro não é a ponta da massa (${m.topo} px do centro): ${txt}`);
    assert.ok(m.mc <= 3, `${a}: pixels magenta/ciano saturados na arma sem skin: ${txt}`);
    assert.ok(m.larg >= 40 && m.larg <= 260, `${a}: largura da arma na tela fora do razoável (${m.larg} px de 960): ${txt}`);
  });
}

test('sem erros na página', () => { assert.deepEqual(J.erros, []); });
