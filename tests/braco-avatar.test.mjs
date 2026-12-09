// Braços da primeira pessoa refeitos pelo boneco (js/avatar/braco.js, arquivo 'VXB3'): para vários bonecos (luvas, mangas, corpos),
// com os arquivos e os esqueletos de verdade dos braços do fuzil e da faca, a casca sai fechada (nenhuma face escondida dá para o
// lado de fora: sem isso a mão ficava transparente, via-se a arma por dentro), do tamanho dos braços do pacote (sem braço gigante),
// e cada mão sai inteira (um pedaço só, sem farelo). As entradas são as que o jogo manda ao Worker (avbPede: o arquivo 'VXB2' e os
// ossos/amarração da malha dos braços da arma na mão, lidos do jogo aberto no Campo de Tiro); o gerador roda aqui no Node (o mesmo
// módulo que o Worker importa). Rodar: node --test tests/braco-avatar.test.mjs
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import * as THREE from '../vendor/three@0.160.0/build/three.module.js';
import { gerarBraco } from '../js/avatar/braco.js';
import { normalizar, codificar, decodificar, aleatorio } from '../js/avatar/avatar.js';
import { abrirJogo, noJogo } from './_jogo.mjs';

const PACOTES = {};
before(async () => {
  const J = await abrirJogo();
  try {
    await J.page.evaluate(() => { window.__semAvb = true; }); /* o gerador roda no teste; o Worker do jogo não precisa rodar junto */
    await noJogo(J.page, T => T.abrirCampoTiro({ arma: 'ak47' }));
    for (const arma of ['ak47', 'knife', 'glock']) {
      if (arma !== 'ak47') await noJogo(J.page, (T, a) => { const w = T.W[a]; T.G.inv[w.slot] = a; T.G.ammo[a] = { mag: w.mag, res: 90 }; T.equip(a, true); T.G.switchEnd = 0; }, arma);
      await J.page.waitForFunction(a => { const T = window.__T; if (!(T.CAMPO?.on && T.me?.alive && T.G.cur === a)) return false; let ok = false; T.vmGun?.traverse(o => { if (o.name === 'voxBraco' && o.userData.avbOssos) ok = true; }); return ok; }, arma, { timeout: 240000 });
      const pk = await noJogo(J.page, T => { let vm = null; T.vmGun.traverse(o => { if (o.name === 'voxBraco' && o.userData.avbOssos) vm = o; }); return { nome: vm.userData.avbNome, ...vm.userData.avbOssos() }; });
      const b = gunzipSync(readFileSync(new URL('../assets/vox/' + pk.nome + '.bin.gz', import.meta.url)));
      PACOTES[arma] = { ...pk, vx: b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) };
    }
  } finally { await J.fechar(); }
}, { timeout: 480000 });

const ler = b => { const dv = new DataView(b), tres = dv.getUint32(0, true) === 0x33425856, tam = tres ? 18 : 17, nc = dv.getUint32(8, true), nf = dv.getUint32(12, true), V = []; let o = 16;
  for (let t = 0; t < nc + nf; t++, o += tam) { let bo = 0, w = -1; for (let q = 0; q < 4; q++) { const x = dv.getUint8(o + 13 + q); if (x > w) { w = x; bo = dv.getUint8(o + 9 + q); } }
    const s = t < nc ? 2 : 1; V.push({ s, i: dv.getInt16(o, true) * s, j: dv.getInt16(o + 2, true) * s, k: dv.getInt16(o + 4, true) * s, b: bo, mk: tres ? dv.getUint8(o + 17) : 63 }); }
  return { hf: dv.getFloat32(4, true), V }; };
const lado = n => { const m = /(?:^|[_\d])([LlRr])(?:$|[_\d])/.exec(n); return m ? m[1].toUpperCase() : ''; };
const F6 = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];

// gera o 'VXB3' de um boneco e mede, comparando com o 'VXB2' do pacote (unidades do cubo fino):
//  buracos: faces escondidas (bit da máscara apagado) cujo vizinho está vazio e ligado ao lado de fora (enchente pelas células vazias)
//  grossura: por osso (>= 300 voxels no pacote), percentil 95 da distância ao osso, saída / pacote (a maior)
//  mãos: pedaços (26 vizinhos) dos voxels presos à mão de cada lado e a fração do maior; voxels e caixa do braço, saída / pacote
function medir(pk, cfg) {
  const r = gerarBraco(cfg.corpo ? normalizar(cfg) : decodificar(codificar(normalizar(cfg))), { vx: pk.vx.slice(0), bones: pk.bones, bm: pk.bm });
  const P = ler(pk.vx), X = ler(r.buf), nb = pk.bones.length, ld = pk.bones.map(b => lado(b.n));
  const fil = pk.bones.map(() => []); pk.bones.forEach((b, i) => { if (b.p >= 0) fil[b.p].push(i); });
  const mao = new Uint8Array(nb); pk.bones.forEach((b, i) => { if (/^(Hand_[LR]|[LR]_wrist)/.test(b.n)) { const S = [i]; while (S.length) { const x = S.pop(); mao[x] = 1; S.push(...fil[x]); } } });
  for (let i = 0; i < nb; i++) if (mao[i] && !ld[i]) { let p = pk.bones[i].p; while (p >= 0 && !ld[p]) p = pk.bones[p].p; if (p >= 0) ld[i] = ld[p]; } /* palma sem lado no nome: o do pulso */
  // buracos
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const v of X.V) { lo[0] = Math.min(lo[0], v.i); lo[1] = Math.min(lo[1], v.j); lo[2] = Math.min(lo[2], v.k); hi[0] = Math.max(hi[0], v.i + v.s); hi[1] = Math.max(hi[1], v.j + v.s); hi[2] = Math.max(hi[2], v.k + v.s); }
  const X0 = lo[0] - 1, Y0 = lo[1] - 1, Z0 = lo[2] - 1, NX = hi[0] - X0 + 1, NY = hi[1] - Y0 + 1, NZ = hi[2] - Z0 + 1, id = (x, y, z) => ((x - X0) * NY + (y - Y0)) * NZ + (z - Z0);
  const cel = new Uint8Array(NX * NY * NZ); /* 1 = ocupada, 2 = vazia do lado de fora */
  for (const v of X.V) for (let a = 0; a < v.s; a++) for (let b = 0; b < v.s; b++) for (let c = 0; c < v.s; c++) cel[id(v.i + a, v.j + b, v.k + c)] = 1;
  const pil = new Int32Array(cel.length); let np = 1; cel[0] = 2; /* pil[0] = 0 */
  while (np) { const q = pil[--np], z = q % NZ, r2 = (q - z) / NZ, y = r2 % NY, x = (r2 - y) / NY;
    for (const [dx, dy, dz] of F6) { const a = x + dx, b = y + dy, c = z + dz; if (a < 0 || b < 0 || c < 0 || a >= NX || b >= NY || c >= NZ) continue; const g = (a * NY + b) * NZ + c; if (!cel[g]) { cel[g] = 2; pil[np++] = g; } } }
  let buracos = 0;
  for (const v of X.V) for (let f = 0; f < 6; f++) { if (v.mk >> f & 1) continue; const d = F6[f], ax = d[0] ? 0 : d[1] ? 1 : 2, o1 = ax === 0 ? 1 : 0, o2 = ax === 2 ? 1 : 2; let ex = false;
    for (let u = 0; u < v.s && !ex; u++) for (let w = 0; w < v.s && !ex; w++) { const p = [v.i, v.j, v.k]; p[ax] += d[ax] > 0 ? v.s : -1; p[o1] += u; p[o2] += w; if (cel[id(p[0], p[1], p[2])] === 2) ex = true; }
    if (ex) buracos++; }
  // grossura por osso
  const bmI = new THREE.Matrix4().fromArray(pk.bm).invert(), PB = pk.bones.map(b => new THREE.Vector3().setFromMatrixPosition(bmI.clone().multiply(new THREE.Matrix4().fromArray(b.inv).invert())).multiplyScalar(1 / P.hf));
  const seg = PB.map((p, i) => [p, fil[i].length === 1 ? PB[fil[i][0]] : p]), _p = new THREE.Vector3(), _q = new THREE.Vector3(), _d = new THREE.Vector3();
  const raios = S => { const D = new Map(); for (const v of S.V) { _p.set(v.i + v.s / 2, v.j + v.s / 2, v.k + v.s / 2); const [a, c] = seg[v.b]; _d.subVectors(c, a); const l2 = _d.lengthSq(), t = l2 ? Math.max(0, Math.min(1, _q.subVectors(_p, a).dot(_d) / l2)) : 0;
    if (!D.has(v.b)) D.set(v.b, []); D.get(v.b).push(_p.distanceTo(_q.copy(a).addScaledVector(_d, t))); } const R = {}; for (const [b, L] of D) { L.sort((x, y) => x - y); R[b] = [L[Math.floor(L.length * .95)], L.length]; } return R; };
  const RP = raios(P), RX = raios(X); let grossura = [0, ''];
  for (const b in RP) if (RP[b][1] >= 300 && RX[b]) { const q = RX[b][0] / RP[b][0]; if (q > grossura[0]) grossura = [+q.toFixed(2), pk.bones[b].n]; }
  // braços e mãos
  const caixa = (S, s) => { const l = [1e9, 1e9, 1e9], h = [-1e9, -1e9, -1e9]; let n = 0; for (const v of S.V) { if (ld[v.b] !== s) continue; n++; l[0] = Math.min(l[0], v.i); l[1] = Math.min(l[1], v.j); l[2] = Math.min(l[2], v.k); h[0] = Math.max(h[0], v.i + v.s); h[1] = Math.max(h[1], v.j + v.s); h[2] = Math.max(h[2], v.k + v.s); } return n ? Math.hypot(h[0] - l[0], h[1] - l[1], h[2] - l[2]) : 0; };
  const K = (x, y, z) => ((x + 2000) * 4000 + y + 2000) * 4000 + z + 2000, maos = {};
  for (const s of ['L', 'R']) { let nP = 0; for (const v of P.V) if (mao[v.b] && ld[v.b] === s) nP += v.s ** 3; if (!nP) continue;
    const S = new Set(); for (const v of X.V) { if (!mao[v.b] || ld[v.b] !== s) continue; for (let a = 0; a < v.s; a++) for (let b = 0; b < v.s; b++) for (let c = 0; c < v.s; c++) S.add(K(v.i + a, v.j + b, v.k + c)); }
    const vis = new Set(); let maior = 0, pecas = 0; for (const k0 of S) { if (vis.has(k0)) continue; pecas++; let n = 0; const st = [k0]; vis.add(k0);
      while (st.length) { const k = st.pop(); n++; const z = k % 4000 - 2000, r3 = Math.floor(k / 4000), y = r3 % 4000 - 2000, x = Math.floor(r3 / 4000) - 2000;
        for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) { const g = K(x + a, y + b, z + c); if (S.has(g) && !vis.has(g)) { vis.add(g); st.push(g); } } }
      maior = Math.max(maior, n); }
    maos[s] = { pecas, maior: S.size ? +(maior / S.size).toFixed(3) : 0, voxels: +(S.size / nP).toFixed(2), caixa: +(caixa(X, s) / caixa(P, s)).toFixed(2) }; }
  return { buracos, grossura, maos, n: X.V.length, ms: r.info.ms };
}

// bonecos: presets, sorteados, cada luva, manga longa/curta/arregaçada/sem manga, roupa grossa, os corpos (chunky, cartoon)
const BONECOS = [
  { preset: 'operador' }, { preset: 'casual' }, { preset: 'ghillie' }, { preset: 'swat' },
  { tronco: 'camiseta_longa', luvas: 'tatica', cores: { tronco: '#ffffff', luvas: '#111111' } }, /* manga branca, luva tática preta (o caso relatado) */
  { tronco: 'puffer', luvas: 'inverno', camo: 'woodland' }, { tronco: 'regata', luvas: 'nenhuma' }, { tronco: 'farda_arregacada', luvas: 'meio_dedo' },
  { tronco: 'jaqueta_couro', luvas: 'couro' }, { tronco: 'camiseta', luvas: 'latex' }, { tronco: 'jaqueta_campo', luvas: 'inverno', corpo: 'chunky' },
  { tronco: 'moletom', luvas: 'tatica', corpo: 'cartoon' }, { aleatorio: 3 }, { aleatorio: 17 },
];
for (const arma of ['ak47', 'knife']) for (const b of BONECOS) {
  test(`braço do boneco fechado e do tamanho do pacote: ${arma} ${JSON.stringify(b)}`, { timeout: 300000 }, () => {
    const pk = PACOTES[arma]; assert.ok(pk, 'entradas do Worker para ' + arma);
    const m = medir(pk, b.aleatorio ? aleatorio(b.aleatorio) : b), txt = JSON.stringify(m);
    assert.equal(m.buracos, 0, 'casca aberta (dá para ver por dentro): ' + txt);
    assert.ok(m.grossura[0] <= 1.5, 'osso grosso demais: ' + txt);
    const lados = Object.keys(m.maos); assert.ok(lados.length >= 1, txt);
    for (const s of lados) { const h = m.maos[s];
      assert.ok(h.maior >= .97, `mão ${s} em pedaços: ${txt}`);
      assert.ok(h.voxels >= .6 && h.voxels <= 1.6, `mão ${s} rala ou inchada: ${txt}`);
      assert.ok(h.caixa >= .85 && h.caixa <= 1.2, `braço ${s} fora do tamanho do pacote: ${txt}`); }
  });
}

// fc3: a faca manda a pose da mão fechada (primeiro quadro do idle) e o gerador sombreia a mão nela (oclusão entre os dedos dobrados,
// contato de um dedo com outro e com a palma, juntas). Só a cor muda: com e sem a pose, os mesmos cubos com as mesmas faces (a casca
// fechada e a contagem de cubos, o custo na tela, continuam). A pele da mão nua passa a variar de tom (antes: um bloco liso) e a média
// dela fica na pele do boneco com a curva do VXB_PELE (não quase branca)
test('faca: mão fechada sombreada na pose, mesma casca', { timeout: 300000 }, () => {
  const pk = PACOTES.knife; assert.ok(pk?.pose, 'a faca manda a pose da mão (avbOssos().pose)');
  const cfg = decodificar(codificar(normalizar({ tronco: 'camiseta', luvas: 'nenhuma', pele: 'media' })));
  const com = gerarBraco(cfg, { vx: pk.vx.slice(0), bones: pk.bones, bm: pk.bm, pose: pk.pose }), sem = gerarBraco(cfg, { vx: pk.vx.slice(0), bones: pk.bones, bm: pk.bm });
  assert.ok(com.info.pose && com.info.pose.contato > 1000 && com.info.pose.junta > 500, 'sombra da pose: ' + JSON.stringify(com.info.pose));
  assert.equal(com.buf.byteLength, sem.buf.byteLength, 'mesma contagem de cubos');
  const A = new Uint8Array(com.buf), B = new Uint8Array(sem.buf), nc = new DataView(com.buf).getUint32(8, true), n = nc + new DataView(com.buf).getUint32(12, true), lum = [];
  for (let t = 0, o = 16; t < n; t++, o += 18) {
    for (const d of [0, 1, 2, 3, 4, 5, 9, 10, 11, 12, 17]) if (A[o + d] !== B[o + d]) assert.fail(`cubo ${t}: posição, ossos ou faces mudaram com a pose`);
    if (t >= nc) lum.push(.2126 * A[o + 6] + .7152 * A[o + 7] + .0722 * A[o + 8]); }
  lum.sort((a, b) => a - b); const q = f => lum[Math.floor(lum.length * f)];
  assert.ok(q(.9) - q(.1) > 40, `mão da faca lisa demais (p10 ${q(.1)}, p90 ${q(.9)})`);
  assert.ok(q(.5) < 190, `pele da mão quase branca (mediana ${q(.5)})`);
});

// pm2: a pistola manda a pose da pegada com as duas mãos (a esquerda em concha por fora da direita) e o gerador sombreia as duas mãos nela:
// o contato entre uma mão e a outra também marca (sem isso a mão nua virava um bloco só da cor da pele, as duas mãos uma coisa só). A
// pistola usa o mesmo arquivo dos braços do fuzil e só a cor muda (mesmos cubos e faces: a casca fechada e as mãos inteiras são as do fuzil)
test('pistola: as duas mãos sombreadas na pegada nova, mesma casca', { timeout: 300000 }, () => {
  const pk = PACOTES.glock; assert.ok(pk?.pose, 'a pistola manda a pose das mãos (avbOssos().pose)');
  assert.equal(pk.nome, PACOTES.ak47.nome, 'mesmo arquivo de voxels dos braços do fuzil');
  const cfg = decodificar(codificar(normalizar({ tronco: 'camiseta', luvas: 'nenhuma', pele: 'media' })));
  const com = gerarBraco(cfg, { vx: pk.vx.slice(0), bones: pk.bones, bm: pk.bm, pose: pk.pose }), sem = gerarBraco(cfg, { vx: pk.vx.slice(0), bones: pk.bones, bm: pk.bm });
  assert.ok(com.info.pose && com.info.pose.maos > 300 && com.info.pose.contato > 1000, 'contato entre as mãos na pose: ' + JSON.stringify(com.info.pose));
  assert.equal(com.buf.byteLength, sem.buf.byteLength, 'mesma contagem de cubos');
  const A = new Uint8Array(com.buf), B = new Uint8Array(sem.buf), nc = new DataView(com.buf).getUint32(8, true), n = nc + new DataView(com.buf).getUint32(12, true);
  for (let t = 0, o = 16; t < n; t++, o += 18) for (const d of [0, 1, 2, 3, 4, 5, 9, 10, 11, 12, 17]) if (A[o + d] !== B[o + d]) assert.fail(`cubo ${t}: posição, ossos ou faces mudaram com a pose`);
});
