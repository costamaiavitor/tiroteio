// Pegada das pistolas com as duas mãos (pm2): no Campo de Tiro, cada pistola do CS e do Zumbi, no quadril e mirando (relógio travado).
// Confere, no referencial da arma (x esquerda, y cima, z frente), que as duas mãos são duas: os dedos da esquerda não entram nos da
// direita (antes as duas fechavam no mesmo lugar embaixo do punho: um punho só), a esquerda fica do lado esquerdo do punho com os dedos
// na frente dos da direita e o polegar dela deitado para a frente; e, mirando, que nenhuma mão passa por cima da alça e da massa (os braços
// desenhados sozinhos, sem MSAA: nenhum pixel deles acima da linha da mira perto do centro). Rodar: node --test tests/pistola-maos.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { abrirJogo, noJogo } from './_jogo.mjs';

const PISTOLAS = ['glock', 'usp', 'p250', 'deagle', 'm1911', 'cz75', 'python', 'fiveseven', 'b23r', 'c96', 'tec9', 'five7', 'cz75a', 'r8'];
let J;
before(async () => {
  J = await abrirJogo();
  await J.page.evaluate(() => { window.__semAvb = true; }); /* a pose é do esqueleto: a malha do boneco não muda nada aqui */
  await noJogo(J.page, T => T.abrirCampoTiro({ arma: 'ak47' }));
  await J.page.waitForFunction(() => { const T = window.__T; return T.CAMPO.on && T.me.alive && T.G.cur === 'ak47' && !document.getElementById('warmMsg'); }, null, { timeout: 600000, polling: 1000 });
  await noJogo(J.page, T => { window.__simNow = T.NOW; T.sim(.1); });
}, { timeout: 660000 });
after(async () => { await J?.fechar(); });

const medir = (ads, on = true) => noJogo(J.page, (T, [ads, on]) => {
  T.PMAO.on = on; T.me.yaw = 0; T.me.pitch = 0; T.me.vel.set(0, 0, 0); T.G.adsHold = ads; T.G.punchP = T.G.punchY = 0; T.sim(1.2);
  const THREE = T.THREE, F = T.vmGun.userData.fps2, K = F.ik; T.vmScene.updateMatrixWorld(true);
  const Gi = K.body.matrixWorld.clone().multiply(K.Cb).invert(), V = new THREE.Vector3();
  const pos = n => { let b = null; F.root.traverse(o => { if (!b && o.isBone && new RegExp('^' + n + '_\\d+$').test(o.name)) b = o; }); return b && V.setFromMatrixPosition(b.matrixWorld).applyMatrix4(Gi).toArray(); };
  const dedos = sd => ['005', '006', '007', '007_end', '009', '010', '011', '011_end', '013', '014', '015', '015_end', '017', '018', '019', '019_end'].map(n => pos('Bone_' + sd + n));
  const r = { ads: T.G.ads, pulsoL: pos('Hand_L'), pulsoR: pos('Hand_R'), dL: dedos('L'), dR: dedos('R'), polL: ['020', '021', '022', '022_end'].map(n => pos('Bone_L' + n)), polR: ['020', '021', '022', '022_end'].map(n => pos('Bone_R' + n)) };
  if (ads) { // braços sozinhos, sem MSAA, fundo transparente: o pixel mais alto deles perto da coluna do centro e a altura da alça na tela
    const R = T.renderer, W = 960, H = 540, rt = new THREE.WebGLRenderTarget(W, H), bg = T.vmScene.background, cc = R.getClearColor(new THREE.Color()), ca = R.getClearAlpha(), asp = T.vmCam.aspect;
    T.vmScene.background = null; T.vmCam.aspect = W / H; T.vmCam.updateProjectionMatrix();
    const esc = []; for (const c of T.vmScene.children) if (!c.isLight && c !== T.vmRoot && c.visible) { esc.push(c); c.visible = false; }
    T.vmGun.traverse(o => { if (o.isMesh && o.visible && !(o.name === 'voxBraco' || o.material?.name === 'voxPele')) { esc.push(o); o.visible = false; } });
    R.setRenderTarget(rt); R.setClearColor(0, 0); R.clear(); R.render(T.vmScene, T.vmCam); const d = new Uint8Array(W * H * 4); R.readRenderTargetPixels(rt, 0, 0, W, H, d);
    R.setRenderTarget(null); for (const o of esc) o.visible = true; T.vmScene.background = bg; R.setClearColor(cc, ca); rt.dispose(); T.vmCam.aspect = asp; T.vmCam.updateProjectionMatrix();
    let topo = H, n = 0; for (let yy = 0; yy < H; yy++) for (let x = 0; x < W; x++) { if (!d[(yy * W + x) * 4 + 3]) continue; n++; if (Math.abs(x - W / 2) <= 60) topo = Math.min(topo, H - 1 - yy); }
    const p = F.pisM.olho.clone().applyMatrix4(F.pisMira.matrixWorld).project(T.vmCam);
    Object.assign(r, { topo: topo - H / 2, alca: (1 - p.y) / 2 * H - H / 2, frac: n / (W * H) });
  }
  T.PMAO.on = true; return r;
}, [ads, on]);

// menor distância entre as juntas dos dedos de uma mão e as da outra (unidades do referencial da arma: a mão do pacote tem ~0,15 do pulso aos nós)
const perto = (A, B) => { let m = 1e9; for (const a of A) for (const b of B) m = Math.min(m, Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])); return m; };

for (const a of PISTOLAS) {
  test(`pegada da pistola ${a}: duas mãos distintas e a mira livre`, { timeout: 300000 }, async () => {
    await noJogo(J.page, (T, a) => { const w = T.W[a]; T.CAMPO.sk[a] = null; T.G.inv[w.slot] = a; T.G.ammo[a] = { mag: w.mag, res: 90 }; T.G.adsHold = false; T.equip(a, true); T.G.switchEnd = 0; T.sim(.1); }, a);
    await J.page.waitForFunction(a => { const T = window.__T; T.sim(.05); return T.G.cur === a && !!T.vmGun?.userData.fps2?.pisM; }, a, { timeout: 240000, polling: 500 });
    for (const ads of [false, true]) {
      const m = await medir(ads), txt = JSON.stringify({ ads, topo: m.topo, alca: m.alca, frac: m.frac });
      assert.ok([m.pulsoL, m.pulsoR, ...m.dL, ...m.dR].every(p => p && p.every(Number.isFinite)), `${a}: ossos sem posição: ${txt}`);
      if (ads) assert.ok(m.ads > .99, `${a}: não chegou à mira: ${txt}`);
      // os dedos da esquerda passam por fora dos da direita (antes: juntas a < 1 cm umas das outras, as mãos uma dentro da outra)
      const dd = perto(m.dL, m.dR); assert.ok(dd >= .018, `${a}: dedos da esquerda dentro dos da direita (${dd.toFixed(3)}): ${txt}`);
      // a esquerda do lado esquerdo do punho, os dedos dela na frente dos da direita, o polegar deitado para a frente
      const nosL = [0, 4, 8, 12].map(i => m.dL[i]), xR = Math.max(...m.dR.map(p => p[0])), zR = Math.max(...[4, 5, 8, 9, 12, 13].map(i => m.dR[i][2]));
      assert.ok(nosL.every(p => p[0] > xR - .01), `${a}: nós da mão esquerda não ficam do lado esquerdo do punho: ${txt}`);
      assert.ok([5, 9, 13].every(i => m.dL[i][2] > zR), `${a}: dedos da esquerda não passam na frente dos da direita: ${txt}`);
      const pol = m.polL[3].map((v, i) => v - m.polL[1][i]); assert.ok(pol[2] > Math.abs(pol[1]) && pol[2] > Math.abs(pol[0]), `${a}: polegar esquerdo não aponta para a frente (${pol.map(v => v.toFixed(3))}): ${txt}`);
      // mirando: nada dos braços acima da alça perto do centro da tela (a mira fica à vista)
      if (ads) assert.ok(m.topo > m.alca + 12, `${a}: mão por cima da mira (topo dos braços ${m.topo} px, alça ${m.alca.toFixed(1)} px do centro): ${txt}`);
    }
    // a pegada antiga (PMAO.on = false) é a que punha as mãos uma dentro da outra: o teste mede de verdade
    if (a === 'glock') { const v = await medir(false, false); assert.ok(perto(v.dL, v.dR) < .018, 'a pose antiga já separava as mãos? ' + perto(v.dL, v.dR)); }
  });
}

test('sem erros na página', () => { assert.deepEqual(J.erros, []); });
