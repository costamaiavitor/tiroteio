// O que ficava na placa a cada mapa montado (24/12): os esqueletos das armas do aquecimento (32 texturas de ossos por buildMap, em qualquer
// modo) e os adversários do Teste da Parte UM (bonecos esquecidos na cena). E a prova de que soltar não estraga a arma da mão: a mesma
// arma desenha os mesmos pixels depois de trocar de arma e de remontar o mapa (textura solta em uso deixaria a arma preta ou invisível).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { abrirHist, entra, noJogo } from './_historia.mjs';
const ARMAS = ['m4', 'awp', 'm1911', 'deagle'], VOLTAS = 4; let j, page; // as três primeiras são as montadas pelo aquecimento
before(async () => { j = await abrirHist(); page = j.page; await page.evaluate(() => { const T = window.__T; T.CFG.gfx = 'baixo'; T.applyQuality?.(); const P = T.THREE.EventDispatcher.prototype, a = P.addEventListener, r = P.removeEventListener, V = window.__ossos = new Set(), osso = (o, t) => t === 'dispose' && o.isDataTexture && o.image.width <= 20; P.addEventListener = function (t, f) { if (osso(this, t)) V.add(this); return a.call(this, t, f); }; P.removeEventListener = function (t, f) { if (osso(this, t)) V.delete(this); return r.call(this, t, f); }; }); });
after(async () => { await j?.fechar(); });
const saca = async a => { await noJogo(page, (T, a) => { const w = T.W[a]; T.G.inv[w.slot] = a; T.G.ammo[a] = { mag: w.mag, res: 90 }; T.G.adsHold = false; T.equip(a, true); T.G.switchEnd = 0; T.sim(.1); }, a); await page.waitForFunction(a => { const T = window.__T; T.sim(.05); return T.G.cur === a && !!T.vmGun?.userData.fps2 && !T.histApi().WARM; }, a, { timeout: 240000, polling: 300 }); };
const pinta = async () => { const L = []; for (let i = 0; i < 9; i++) L.push(await quadro(i ? .37 : 1.5)); const m = k => L.map(x => x[k]).sort((a, b) => a - b)[4]; return { n: m('n'), luz: +m('luz').toFixed(1), min: Math.min(...L.map(x => x.n)), max: Math.max(...L.map(x => x.n)) }; }; // mediana de 9 momentos: a arma respira na mão
const quadro = dt => noJogo(page, (T, dt) => { // a cena da arma sozinha, em fundo transparente: quantos pixels ela cobre e a luz média deles
  T.me.yaw = T.me.pitch = 0; T.me.vel.set(0, 0, 0); T.sim(dt); const R = T.renderer, W = 480, H = 270, rt = new T.THREE.WebGLRenderTarget(W, H), esc = [], bg = T.vmScene.background, cc = R.getClearColor(new T.THREE.Color()), ca = R.getClearAlpha();
  for (const c of T.vmScene.children) if (!c.isLight && c !== T.vmRoot && c.visible) { esc.push(c); c.visible = false; } T.vmScene.background = null; T.vmScene.updateMatrixWorld(true); R.setRenderTarget(rt); R.setClearColor(0, 0); R.clear(); R.render(T.vmScene, T.vmCam); const d = new Uint8Array(W * H * 4); R.readRenderTargetPixels(rt, 0, 0, W, H, d); R.setRenderTarget(null); R.setClearColor(cc, ca); T.vmScene.background = bg; for (const c of esc) c.visible = true; rt.dispose();
  let n = 0, l = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3]) { n++; l += (d[i] + d[i + 1] + d[i + 2]) / 3; } return { n, luz: n ? l / n : 0 }; }, dt);
const igual = (a, b, q) => { const t = `${q}: ${JSON.stringify(a)} -> ${JSON.stringify(b)}`; assert.ok(a.n > 1500 && a.luz > 4, 'a arma não apareceu já no começo, ' + t); assert.ok(Math.abs(b.n / a.n - 1) < .06 && Math.abs(b.luz / a.luz - 1) < .12, 'a arma mudou na tela, ' + t); };
test('Teste da Parte UM: ao sair, os adversários saem da cena e a arma da mão segue igual na volta', { timeout: 600000 }, async () => {
  await entra(page, 1, { etapa: 'teste' }); const antes = {}; for (const a of ARMAS) await saca(a); await page.waitForTimeout(4000); /* 1ª passada: os braços do boneco chegam do Worker depois da arma */ for (const a of ARMAS) { await saca(a); antes[a] = await pinta(); }
  const n = await noJogo(page, T => { window.__bon = [...T.histApi().R.values()].map(r => r.model); return window.__bon.length; }); assert.ok(n >= 3, 'o Teste não tem adversários: ' + n);
  await entra(page, 1, { etapa: 'aquece' }); const ficou = await noJogo(page, () => window.__bon.filter(m => m.parent).length);
  await entra(page, 1, { etapa: 'teste' }); const difs = []; await page.waitForTimeout(4000); for (const a of [...ARMAS].reverse()) { await saca(a); const d = await pinta(); console.log('# etapas: ' + a + ' ' + JSON.stringify([antes[a], d])); difs.push([a, d]); } for (const [a, d] of difs) igual(antes[a], d, a); assert.equal(ficou, 0, 'bonecos do Teste continuam na cena');
});
test('montar o mapa de novo não deixa esqueleto de arma na placa', { timeout: 600000 }, async () => {
  const L = []; for (let i = 0; i < VOLTAS + 1; i++) { await entra(page, 1, { etapa: i % 2 ? 'aquece' : 'teste' }); await page.waitForTimeout(1500); L.push(await page.evaluate(() => window.__ossos.size)); } console.log('# etapas: ossos vivos ' + L.join(' '));
  assert.ok(L.at(-1) - L[0] < 32, 'texturas de ossos acumulam a cada mapa: ' + L.join(' ')); assert.deepEqual(j.erros, []);
});
test('mapas de zumbi seguidos: as cópias em voxel das armas do aquecimento não se acumulam', { timeout: 600000 }, async () => { // 25/12: +84 materiais e ~0,5 MB por mapa montado
  const n = []; for (const e of ['abre', 'estacao', 'abre', 'estacao']) { await entra(page, 2, { etapa: e }); await page.waitForFunction(() => !window.__T.histApi().WARM, null, { timeout: 240000 }); n.push(await page.evaluate(() => Object.keys(window.__T.GM.vxz).length)); }
  assert.ok(n[1] > 0 && n[3] - n[1] < 20, 'cópias guardadas: ' + n); });
