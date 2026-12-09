// Braços da primeira pessoa feitos do boneco (aba Personagem): a mesma roupa, luva, punho, manga, emblemas e pele do lobby, em voxel fino.
// Entrada: o arquivo de voxels dos braços do pacote (formato 'VXB2', assets/vox/bracos_*_0.bin.gz: casca do braço no passo 2h e da mão
// no passo h, cada voxel com até 4 ossos e pesos) e o esqueleto do pacote na pose de amarração. Cada osso do pacote ganha um mapa afim
// para o boneco (braço: ombro -> cotovelo; antebraço: cotovelo -> pulso; mão: pulso -> nós dos dedos, com a palma; cada falange do pacote
// para um trecho do dedo do boneco), com o comprimento do pacote e a grossura do boneco (a pele do boneco fica um pouco mais fina que a
// manga do pacote: com a roupa, o braço ocupa a tela como antes). Os cubos são os da grade do pacote (mesmo passo, mão mais fina): cada
// centro vai ao boneco pela média dos mapas dos ossos (pesos do voxel do pacote mais perto) e o campo do boneco (amostrador) diz se é
// cheio e de que cor. Sai um 'VXB3' (a casca e as faces de cada cubo), com os pesos do pacote: monta no mesmo Worker e liga ao mesmo esqueleto.
import * as THREE from '../../vendor/three@0.160.0/build/three.module.js';
import { construir, bracos } from './avatar.js';
import { amostrador, corPrim, hash3, wp, v } from './nucleo.js';

const V3 = THREE.Vector3;
const KEY = (i, j, k) => ((i + 4096) * 8192 + (j + 4096)) * 8192 + (k + 4096);
const VIZ6 = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], V6 = Int8Array.from(VIZ6.flat());
const V26 = []; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) if (a || b || c) V26.push(a, b, c);
export const BRACO = { pele: .86, jit: .035, banda: [4, 9], fora: [4, 9], farelo: [400, .05], miolo: [3, 2], folga: [2.5, 4], claro: .35, vinco: { dedo: .38, palma: .6, tom: [1, .86, 1, .86, .94], peso: .15 }, relevo: [.45, 1.5, 1, .35], rDedo: .011, rPol: .0145, mao: .95, rBraco: .085, rAnte: .07,
  peleCurva: [.12, .16], pose: { ao: .62, ao0: .12, raio: 15, contato: .5, junta: .74, largura: 1.3 } }; /* pele: raio da pele do boneco / raio do braço do pacote; banda: camadas em volta do arquivo em que cada cubo leva os pesos do voxel do pacote mais perto; fora: até quantas camadas da casca do pacote a superfície do boneco vai (depois disso é vazio: o braço não incha nem se abre); farelo: pedaço solto menor que min(n, fração do maior) sai; miolo: margem para dentro do envelope do pacote que é sempre cheia (grossa, fina); folga: além do envelope do pacote (unidades finas); r*: raio máximo em volta do trecho do boneco; vinco: escurecer do cubo de um dedo encostado em outro dedo / na palma, tom de cada dedo (mínimo ao indicador, polegar) e o peso de osso que já conta como dedo; relevo: luminância relativa da cor cozida do pacote na mão [mín, máx, força na luva e roupa, força na pele]; peleCurva: joelho e inclinação da luminância (linear) da pele, o VXB_PELE do index.html (a pele dos braços pintados pelo shader; sem isso a pele daqui saía quase branca com a luz do mapa); pose (fc3, só com pack.pose: a mão fechada da faca): oclusão (escurece até ao; abaixo de ao0 nada), alcance dela (unidades finas), dedo encostado em outro dedo ou na palma na pose (contato) e a linha das juntas dos dedos e dos nós (junta) */

function le(buf) { /* 'VXB2' -> grossa (unidades 2h) e fina (h) */
  const dv = new DataView(buf); if (buf.byteLength < 16 || dv.getUint32(0, true) !== 0x32425856) return null;
  const hf = dv.getFloat32(4, true), nc = dv.getUint32(8, true), nf = dv.getUint32(12, true); let o = 16;
  const ler = n => { const I = new Int32Array(n), J = new Int32Array(n), K = new Int32Array(n), BI = new Uint8Array(n * 4), BW = new Float32Array(n * 4), LU = new Float32Array(n); /* LU: luminância da cor cozida do pacote */
    for (let t = 0; t < n; t++, o += 17) { I[t] = dv.getInt16(o, true); J[t] = dv.getInt16(o + 2, true); K[t] = dv.getInt16(o + 4, true); let s = 0; LU[t] = (dv.getUint8(o + 6) * .2126 + dv.getUint8(o + 7) * .7152 + dv.getUint8(o + 8) * .0722) / 255;
      for (let q = 0; q < 4; q++) { BI[t * 4 + q] = dv.getUint8(o + 9 + q); s += BW[t * 4 + q] = dv.getUint8(o + 13 + q) / 255; } if (s > 0) for (let q = 0; q < 4; q++) BW[t * 4 + q] /= s; }
    return { n, I, J, K, BI, BW, LU }; };
  const C = ler(nc), F = ler(nf); return { hf, C, F };
}
function grava(hf, Vc, Vf) { /* 'VXB3': o do vxbPack e mais 1 byte por voxel com as faces a desenhar */
  const n = Vc.length + Vf.length, buf = new ArrayBuffer(16 + n * 18), dv = new DataView(buf); let o = 16;
  dv.setUint32(0, 0x33425856, true); dv.setFloat32(4, hf, true); dv.setUint32(8, Vc.length, true); dv.setUint32(12, Vf.length, true);
  for (const e of Vc.concat(Vf)) { dv.setInt16(o, e.i, true); dv.setInt16(o + 2, e.j, true); dv.setInt16(o + 4, e.k, true); for (let c = 0; c < 3; c++) dv.setUint8(o + 6 + c, e.c[c]);
    for (let q = 0; q < 4; q++) { dv.setUint8(o + 9 + q, e.bi[q]); dv.setUint8(o + 13 + q, e.bw[q]); } dv.setUint8(o + 17, e.mk); o += 18; }
  return buf;
}
const lado = n => { const m = /(?:^|[_\d])([LlRr])(?:$|[_\d])/.exec(n); return m ? m[1].toUpperCase() : ''; };
// quadro (colunas x, y, z) com y no eixo e x pela referência; espelha: z trocado de sinal (mão do boneco do outro lado: polegar do outro lado)
function quadro(a, b, ref, espelha = false) {
  const y = b.clone().sub(a).normalize(), x = ref.clone().addScaledVector(y, -ref.dot(y));
  if (x.lengthSq() < 1e-10) x.set(1, 0, 0).addScaledVector(y, -y.x); x.normalize(); const z = new V3().crossVectors(x, y);
  if (espelha) z.negate(); return [x, y, z];
}
// mapa afim (12 números, linhas) do segmento do pacote (P0 -> P1, quadro Fp) ao do boneco (A0 -> A1, quadro Fa): eixo com o comprimento do
// boneco, as outras duas direções com a escala rad
// (ex: as direções x e z com escala própria e o centro deslocado: pacote cp -> boneco ca; na mão, espessura e largura da palma)
function mapa(P0, P1, Fp, A0, A1, Fa, rad, ax = null, ex = null) {
  const sy = ax ?? A1.distanceTo(A0) / Math.max(1e-6, P1.distanceTo(P0)), S = [ex ? ex.sx : rad, sy, ex ? ex.sz : rad], M = new Float64Array(12);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { let s = 0; for (let q = 0; q < 3; q++) s += Fa[q].getComponent(r) * S[q] * Fp[q].getComponent(c); M[r * 4 + c] = s; }
  for (let r = 0; r < 3; r++) M[r * 4 + 3] = A0.getComponent(r) - (M[r * 4] * P0.x + M[r * 4 + 1] * P0.y + M[r * 4 + 2] * P0.z) + (ex ? Fa[0].getComponent(r) * (ex.ca - ex.sx * ex.cp) + Fa[2].getComponent(r) * (ex.caz - ex.sz * ex.cpz) : 0);
  return M;
}

export function gerarBraco(cfg0, pack) {
  const t0 = (typeof performance !== 'undefined' ? performance : Date).now();
  const A = le(pack.vx); if (!A) throw new Error('braço: arquivo não é VXB2');
  const { hf, C, F } = A, bones = pack.bones, nb = bones.length;
  // ossos na pose de amarração, em unidades do cubo fino (posição da geometria / hf)
  const bmI = new THREE.Matrix4().fromArray(pack.bm).invert(), PB = bones.map(b => new V3().setFromMatrixPosition(bmI.clone().multiply(new THREE.Matrix4().fromArray(b.inv).invert())).multiplyScalar(1 / hf));
  const filhos = bones.map(() => []); bones.forEach((b, i) => { if (b.p >= 0) filhos[b.p].push(i); });
  const ws = new Float64Array(nb); for (const S of [C, F]) for (let t = 0; t < S.n * 4; t++) ws[S.BI[t]] += S.BW[t];
  const vale = i => ws[i] > 1e-3;
  // centro de cada voxel do arquivo (unidades finas)
  const pc = (S, t, g) => g ? [S.I[t] * 2 + 1, S.J[t] * 2 + 1, S.K[t] * 2 + 1] : [S.I[t] + .5, S.J[t] + .5, S.K[t] + .5];
  // ---- papéis dos ossos por lado: 3 mão (pulso e tudo abaixo), 2 antebraço, 1 braço
  const papel = new Int8Array(nb), ladoO = bones.map(b => lado(b.n)), L = {};
  for (const s of ['L', 'R']) {
    let H = -1; bones.forEach((b, i) => { if (ladoO[i] === s && /hand|wrist/i.test(b.n) && vale(i) && (H < 0 || ws[i] > ws[H])) H = i; }); if (H < 0) continue;
    const sub = new Set(), pilha = [H]; while (pilha.length) { const i = pilha.pop(); sub.add(i); papel[i] = 3; pilha.push(...filhos[i]); }
    bones.forEach((b, i) => { if (sub.has(i) || ladoO[i] !== s) return; if (/forearm|elbow|twist|lowerarm/i.test(b.n)) papel[i] = 2; else if (/arm|clav|shoulder/i.test(b.n)) papel[i] = 1; });
    L[s] = { s, H, sub };
  }
  const ladoDe = new Array(nb).fill(''); for (const s in L) bones.forEach((b, i) => { if (papel[i] && (ladoO[i] === s || L[s].sub.has(i))) ladoDe[i] = s; });
  // ---- juntas do pacote por lado
  for (const s in L) {
    const X = L[s];
    let up = -1; bones.forEach((b, i) => { if (ladoDe[i] === s && papel[i] === 1 && vale(i) && (up < 0 || ws[i] > ws[up])) up = i; });
    X.W = PB[X.H].clone();
    const mist = new V3(); let nm = 0, wsum = 0;
    for (const [S, g] of [[C, true], [F, false]]) for (let t = 0; t < S.n; t++) { let w1 = 0, w2 = 0; for (let q = 0; q < 4; q++) { const b = S.BI[t * 4 + q], w = S.BW[t * 4 + q]; if (ladoDe[b] !== s) continue; if (papel[b] === 1) w1 += w; else if (papel[b] === 2) w2 += w; }
      if (w1 > .2 && w2 > .2) { const p = pc(S, t, g), w = Math.min(w1, w2) * (g ? 8 : 1); mist.x += p[0] * w; mist.y += p[1] * w; mist.z += p[2] * w; wsum += w; nm++; } }
    let el = -1; bones.forEach((b, i) => { if (ladoDe[i] === s && papel[i] === 2 && vale(i) && (el < 0 || PB[i].distanceTo(PB[up] || X.W) < PB[el].distanceTo(PB[up] || X.W))) el = i; });
    X.E = nm > 20 ? mist.multiplyScalar(1 / wsum) : el >= 0 ? PB[el].clone() : null;
    X.S = up >= 0 ? PB[up].clone() : null;
    if (!X.E || !X.S) { delete L[s]; continue; }
    // dedos: cadeias que acabam numa folha, subindo até o pulso ou um galho (palma); falanges = os 3 últimos ossos com peso
    const cad = [];
    for (const i of X.sub) { if (filhos[i].some(f => X.sub.has(f))) continue; const ch = []; let b = i; while (b >= 0 && b !== X.H) { ch.unshift(b); const p = bones[b].p; if (p < 0 || p === X.H || filhos[p].length !== 1) break; b = p; }
      const ok = ch.filter(vale); if (ok.length >= 2) cad.push(ok.slice(-3)); }
    if (cad.length >= 5) {
      const j0 = c => PB[c[0]], dmin = c => Math.min(...cad.filter(d => d !== c).map(d => j0(d).distanceTo(j0(c))));
      let pol = cad.find(c => c.some(b => /thumb/i.test(bones[b].n))) || cad.reduce((a, c) => dmin(c) > dmin(a) ? c : a);
      let resto = cad.filter(c => c !== pol); let ex = [0, 1], md = -1; for (let a = 0; a < resto.length; a++) for (let b = a + 1; b < resto.length; b++) { const d = j0(resto[a]).distanceTo(j0(resto[b])); if (d > md) { md = d; ex = [a, b]; } }
      const ind = j0(resto[ex[0]]).distanceTo(j0(pol)) < j0(resto[ex[1]]).distanceTo(j0(pol)) ? resto[ex[0]] : resto[ex[1]];
      resto.sort((a, b) => j0(a).distanceTo(j0(ind)) - j0(b).distanceTo(j0(ind))); X.dedos = resto.slice(0, 4).filter(c => c.length === 3); X.pol = pol.length === 3 ? pol : null;
    } else { X.dedos = []; X.pol = null; }
    // ponta de cada dedo: o voxel (do último osso) mais longe ao longo da última falange
    X.ponta = c => { const a = PB[c[1]], b = PB[c[2]], d = b.clone().sub(a).normalize(); let m = b.distanceTo(a) * .8;
      for (const [S, g] of [[C, true], [F, false]]) for (let t = 0; t < S.n; t++) { let w = 0; for (let q = 0; q < 4; q++) if (S.BI[t * 4 + q] === c[2]) w += S.BW[t * 4 + q]; if (w < .5) continue; const p = pc(S, t, g), e = (p[0] - b.x) * d.x + (p[1] - b.y) * d.y + (p[2] - b.z) * d.z; if (e > m) m = e; }
      return b.clone().addScaledVector(d, m); };
  }
  if (!Object.keys(L).length) throw new Error('braço: esqueleto sem mão');
  // ---- boneco: primitivas dos braços (quadros do braço, antebraço e mão; as soltas pelo segmento mais perto), na pose do lobby
  const { B, k, cfg } = construir(cfg0), PR = B.P, ladoAv = { L: 1, R: -1 }, infL = { tatica: .0035, meio_dedo: .0035, couro: .003, latex: .0012, inverno: .008 }[cfg.luvas] || 0;
  const segs = [], mapaF = new Map(); for (const s of [1, -1]) { const L1 = k['La' + s][0], L2 = k['La' + s][1];
    k['E' + s] = wp(k['ua' + s], [0, L1, 0]); k['W' + s] = wp(k['la' + s], [0, L2, 0]);
    mapaF.set(k['ua' + s], s).set(k['la' + s], s).set(k['hd' + s], s); segs.push([k['S' + s], k['E' + s], .06], [k['E' + s], k['W' + s], .05], [k['W' + s], k['G' + s], .05]); }
  const tronco = [v(0, 0, 0).applyMatrix4(k.Fp), v(0, 0, 0).applyMatrix4(k.Fn), .16];
  const dseg = (p, [a, b, r]) => { const ab = b.clone().sub(a), t = Math.max(0, Math.min(1, p.clone().sub(a).dot(ab) / Math.max(1e-9, ab.lengthSq()))); return a.clone().addScaledVector(ab, t).distanceTo(p) - r; };
  const centro = p => p.t === 2 ? v((p.p[0] + p.p[3]) / 2, (p.p[1] + p.p[4]) / 2, (p.p[2] + p.p[5]) / 2).applyMatrix4(p.M) : v(0, 0, 0).applyMatrix4(p.M);
  const tronco0 = new Set([k.Fp, k.Fw, k.Fc, k.Fn, k.Fh, k.Fr, ...[1, -1].flatMap(s => [k['th' + s], k['sh' + s], k['ft' + s]])]);
  const doBraco = p => { if (mapaF.has(p.F)) return true; if (['uarm', 'larm', 'hand'].includes(p.reg)) return true; if (p.reg || tronco0.has(p.F)) return false;
    const c = centro(p), da = Math.min(...segs.map(s => dseg(c, s))); return da < dseg(c, tronco) && da < .03; };
  const PA = PR.filter(doBraco);
  const amo = amostrador(PA), pele = amostrador(PA.filter(p => p.body && p.kind === 'add')), out = { D: 1, O: -1, PT: -1 };
  const raio = (a, b, f, am) => { const d = b.clone().sub(a), c = a.clone().addScaledVector(d, f); d.normalize(); const u = new V3(1, 0, 0).addScaledVector(d, -d.x); if (u.lengthSq() < .01) u.set(0, 1, 0).addScaledVector(d, -d.y); u.normalize(); const w = new V3().crossVectors(d, u);
    let s = 0, n = 0; for (let q = 0; q < 12; q++) { const th = q / 12 * Math.PI * 2, dir = u.clone().multiplyScalar(Math.cos(th)).addScaledVector(w, Math.sin(th)); let r = 0; for (; r < .15; r += .0005) { const p = c.clone().addScaledVector(dir, r); if (am(p.x, p.y, p.z, .002, out).D > 0) break; } if (r > .005 && r < .15) { s += r; n++; } } return n ? s / n : null; };
  const raioP = (s, P0, P1, pap, f0, f1) => { const d = P1.clone().sub(P0), l2 = d.lengthSq(); let s2 = 0, n = 0;
    for (const [S, g] of [[C, true], [F, false]]) for (let t = 0; t < S.n; t++) { let w = 0; for (let q = 0; q < 4; q++) { const b = S.BI[t * 4 + q]; if (ladoDe[b] === s && papel[b] === pap) w += S.BW[t * 4 + q]; } if (w < .8) continue;
      const p = pc(S, t, g), e = ((p[0] - P0.x) * d.x + (p[1] - P0.y) * d.y + (p[2] - P0.z) * d.z) / l2; if (e < f0 || e > f1) continue; const q = P0.clone().addScaledVector(d, e); s2 += q.distanceTo(new V3(...p)); n++; }
    return n ? s2 / n : null; };
  // ---- mapas por osso
  // envelope do pacote: por grupo de ossos (braço, antebraço, mão, cada falange), o raio máximo da casca do pacote em volta do eixo, por
  // faixa ao longo do eixo e por ângulo. Um cubo só pode ser cheio dentro dele (com folga): a roupa do boneco não incha para longe da
  // malha do pacote (nem tapa o vão entre os dedos) e o miolo continua cheio
  const ENV = [], GR = new Int16Array(nb).fill(-1), NT = 18, NA = 16;
  const envNovo = (P0, P1, ref) => { const Fq = quadro(P0, P1, ref); ENV.push({ P0: P0.clone(), x: Fq[0], y: Fq[1], z: Fq[2], L: Math.max(1, P1.distanceTo(P0)), R: new Float32Array(NT * NA), t0: 1e9, t1: -1e9 }); return ENV.length - 1; };
  const envBin = (g, x, y, z) => { const E = ENV[g], dx = x - E.P0.x, dy = y - E.P0.y, dz = z - E.P0.z, t = (dx * E.y.x + dy * E.y.y + dz * E.y.z) / E.L, a = dx * E.x.x + dy * E.x.y + dz * E.x.z, c = dx * E.z.x + dy * E.z.y + dz * E.z.z;
    envT = t; const it = Math.max(0, Math.min(NT - 1, Math.floor((t + .4) / 1.8 * NT))), ia = Math.floor((Math.atan2(c, a) / (2 * Math.PI) + .5) * NA) % NA; envR = Math.hypot(a, c); return it * NA + ia; };
  let envR = 0, envT = 0;
  const temPose = Array.isArray(pack.pose) && pack.pose.length === nb;
  const JS = new Array(nb).fill(null); /* falange do pacote: [junta de cima, junta de baixo, a de baixo é junta (não a ponta)] (fc3: linha das juntas) */
  const DEDO = new Int8Array(nb).fill(-1); /* vinco: palma 0, dedos 1-4 (do mínimo ao indicador), polegar 5; -1 fora da mão */
  const MAOL = new Int8Array(nb); /* pm2: de que mão é o osso (0 ou 1): na pose da pistola as duas mãos se tocam e o contato entre elas também marca */
  const H0 = {}, MB = new Array(nb).fill(null), CK = new Array(nb).fill(null), info = { lados: {} }; /* CK: onde o ponto levado pode cair (falange: perto do trecho do dedo do boneco; mão: fora dos dedos dobrados do boneco) */
  for (const s in L) {
    const X = L[s], sa = ladoAv[s], H = k['hd' + sa], Sa = k['S' + sa], Ea = k['E' + sa], Wa = k['W' + sa];
    const dobraP = X.W.clone().sub(X.E), dobraA = Wa.clone().sub(Ea), voltaP = X.S.clone().sub(X.E), voltaA = Sa.clone().sub(Ea);
    // mão do boneco (local do quadro hd): nós (MCP) e pontas dos dedos (indicador primeiro), polegar
    const ts = sa < 0 ? -1 : 1, xf = f => ts * (.0293 - f * .0195), dyf = f => f === 3 ? -.007 : f === 0 ? -.002 : f === 1 ? .002 : 0;
    const dedA = [3, 2, 1, 0].map(f => [wp(H, [xf(f), .1 + dyf(f), .002]), wp(H, [xf(f), .101 + dyf(f), -.047])]);
    const polA = [wp(H, [-ts * .036, .018, -.008]), wp(H, [-ts * .034, .058, -.034]), wp(H, [-ts * .032, .072, -.05])];
    const nosP = X.dedos.map(c => PB[c[0]]), KP = nosP.reduce((a, p) => a.add(p), new V3()).multiplyScalar(1 / Math.max(1, nosP.length));
    const KA = dedA.reduce((a, d) => a.add(d[0]), new V3()).multiplyScalar(1 / 4);
    // palma: para onde as pontas dos dedos e o polegar vão (fora do plano pulso-nós)
    const palmaP = new V3(); for (const c of X.dedos) palmaP.add(X.ponta(c).sub(PB[c[0]])); if (X.pol) palmaP.add(X.ponta(X.pol).sub(X.W).multiplyScalar(.5));
    const palmaA = new V3(); for (const d of dedA) palmaA.add(d[1].clone().sub(d[0])); palmaA.add(polA[2].clone().sub(Wa).multiplyScalar(.5));
    const FhP = quadro(X.W, X.dedos.length ? KP : X.W.clone().add(X.W.clone().sub(X.E)), palmaP), FhA0 = quadro(Wa, KA, palmaA);
    const quir = (F, pol, W) => Math.sign(pol.clone().sub(W).dot(F[2]) || 1);
    const esp = X.pol ? quir(FhP, X.ponta(X.pol), X.W) !== quir(FhA0, polA[2], Wa) : false, FhA = quadro(Wa, KA, palmaA, esp);
    const largP = X.dedos.length >= 2 ? PB[X.dedos[0][0]].distanceTo(PB[X.dedos[X.dedos.length - 1][0]]) : null, largA = dedA[0][0].distanceTo(dedA[3][0]);
    const syH = KA.distanceTo(Wa) / Math.max(1e-6, (X.dedos.length ? KP : X.W).distanceTo(X.W) || 1), radH = largP ? largA / largP : syH;
    // grossura do braço: a pele do boneco um pouco mais fina que o braço do pacote
    const rUP = raioP(s, X.S, X.E, 1, .35, .8), rFP = raioP(s, X.E, X.W, 2, .3, .7), rUA = raio(Sa, Ea, .55, pele), rFA = raio(Ea, Wa, .5, pele);
    const syU = Ea.distanceTo(Sa) / X.E.distanceTo(X.S), syF = Wa.distanceTo(Ea) / X.W.distanceTo(X.E);
    const lim = (r, sy) => Math.min(sy * 1.8, Math.max(sy * .55, r));
    const radU = lim(rUP && rUA ? rUA / (BRACO.pele * rUP) : syU, syU), radF = lim(rFP && rFA ? rFA / (BRACO.pele * rFP) : syF, syF);
    const Mup = mapa(X.S, X.E, quadro(X.S, X.E, dobraP), Sa, Ea, quadro(Sa, Ea, dobraA), radU);
    const Mfo = mapa(X.E, X.W, quadro(X.E, X.W, voltaP), Ea, Wa, quadro(Ea, Wa, voltaA), radF);
    // palma: espessura (x) e largura (z) da pele do boneco na mão do pacote (voxels da mão fora dos dedos, 3% a 97%), centro com centro
    const fal = new Set([...X.dedos, ...(X.pol ? [X.pol] : [])].flat()), px = [], pz = [];
    for (let t = 0; t < F.n; t++) { let w = 0; for (let q = 0; q < 4; q++) { const b = F.BI[t * 4 + q]; if (ladoDe[b] === s && papel[b] === 3 && !fal.has(b)) w += F.BW[t * 4 + q]; } if (w < .8) continue;
      const p = new V3(F.I[t] + .5, F.J[t] + .5, F.K[t] + .5).sub(X.W), y = p.dot(FhP[1]) / Math.max(1, KP.distanceTo(X.W)); if (y < .25 || y > .85) continue; px.push(p.dot(FhP[0])); pz.push(p.dot(FhP[2])); }
    const faixa = (L2, eixo, dir) => { let a0 = 0, a1 = 0, na = 0; for (const y of [.035, .05, .065]) { let lo = null, hi = null; for (let z = -.07; z <= .07; z += .001) { const l = [0, y, 0]; l[eixo] = z; const q = wp(H, l); if (pele(q.x, q.y, q.z, .002, out).D <= 0) { if (lo === null) lo = z; hi = z; } }
      if (lo === null) continue; const l0 = [0, y, 0], l1 = [0, y, 0]; l0[eixo] = lo; l1[eixo] = hi; const ql = wp(H, l0).sub(Wa).dot(dir), qh = wp(H, l1).sub(Wa).dot(dir); a0 += Math.min(ql, qh); a1 += Math.max(ql, qh); na++; } return na ? [a0 / na, a1 / na] : null; };
    const pct = A2 => { A2.sort((a, b) => a - b); return [A2[Math.floor(A2.length * .03)], A2[Math.floor(A2.length * .97)]]; };
    let ex = null; const ax = faixa(2, 2, FhA[0]), az = faixa(0, 0, FhA[2]);
    if (px.length > 50 && ax && az) { const [p0, p1] = pct(px), [q0, q1] = pct(pz), k2 = BRACO.mao, sx = (ax[1] - ax[0]) / (k2 * (p1 - p0)), sz = (az[1] - az[0]) / (k2 * (q1 - q0));
      ex = { sx: Math.min(radH * 1.8, Math.max(radH * .5, sx)), cp: (p0 + p1) / 2, ca: (ax[0] + ax[1]) / 2, sz: Math.min(radH * 1.8, Math.max(radH * .5, sz)), cpz: (q0 + q1) / 2, caz: (az[0] + az[1]) / 2 }; }
    X.exH = ex; H0[s] = H.clone().invert();
    const Mhd = mapa(X.W, X.W.clone().add(FhP[1]), FhP, Wa, Wa.clone().add(FhA[1]), FhA, radH, syH, ex);
    X.res = { 1: radU, 2: radF, 3: radH }; X.Mup = Mup; const Hi = H.clone().invert().elements;
    const gU = envNovo(X.S, X.E, dobraP); ENV[gU].ombro = 1; const gF = envNovo(X.E, X.W, voltaP), gH = envNovo(X.W, X.W.clone().add(FhP[1].clone().multiplyScalar(KP.distanceTo(X.W) || 30)), FhP[0]);
    bones.forEach((b, i) => { if (ladoDe[i] !== s) return; GR[i] = papel[i] === 3 ? gH : papel[i] === 2 ? gF : gU; MB[i] = papel[i] === 3 ? Mhd : papel[i] === 2 ? Mfo : Mup; CK[i] = papel[i] === 3 ? { t: 2, Hi } : papel[i] === 2 ? { t: 1, a: Ea, b: Wa, r: BRACO.rAnte } : { t: 1, a: Sa, b: Ea, r: BRACO.rBraco }; });
    // falanges: o trecho do dedo do boneco na proporção das falanges do pacote
    const falange = (c, poli) => { const J = [PB[c[0]], PB[c[1]], PB[c[2]], X.ponta(c)], lp = [J[1].distanceTo(J[0]), J[2].distanceTo(J[1]), J[3].distanceTo(J[2])], tp = lp[0] + lp[1] + lp[2];
      const seg = [], la = []; let ta = 0; for (let q = 0; q + 1 < poli.length; q++) { la.push(poli[q + 1].distanceTo(poli[q])); ta += la[q]; }
      const em = f => { let d = f * ta; for (let q = 0; q < la.length; q++) { if (d <= la[q] || q === la.length - 1) return poli[q].clone().lerp(poli[q + 1], Math.min(1, d / la[q])); d -= la[q]; } };
      const JA = [0, lp[0] / tp, (lp[0] + lp[1]) / tp, 1].map(em);
      let rp = 0, np = 0; for (let t = 0; t < F.n; t++) { let w = 0, q2 = -1; for (let q = 0; q < 4; q++) { const k3 = c.indexOf(F.BI[t * 4 + q]); if (k3 >= 0 && F.BW[t * 4 + q] > w) { w = F.BW[t * 4 + q]; q2 = k3; } } if (w < .8 || q2 < 0) continue;
        const p = new V3(F.I[t] + .5, F.J[t] + .5, F.K[t] + .5), d = J[q2 + 1].clone().sub(J[q2]), e = Math.max(0, Math.min(1, p.clone().sub(J[q2]).dot(d) / d.lengthSq())); if (e < .2 || e > .8) continue; rp += p.distanceTo(J[q2].clone().addScaledVector(d, e)); np++; }
      const ra = raio(JA[0], JA[2], .5, pele), rr = np > 20 && ra ? Math.min(radH * 1.8, Math.max(radH * .5, ra / (BRACO.mao * rp / np))) : radH;
      for (let q = 0; q < 3; q++) { const Fp = quadro(J[q], J[q + 1], FhP[0]), Fa = quadro(JA[q], JA[q + 1], FhA[0], esp); seg.push(mapa(J[q], J[q + 1], Fp, JA[q], JA[q + 1], Fa, rr)); }
      c.forEach((b, q) => { JS[b] = [J[q], J[q + 1], q < 2]; GR[b] = envNovo(J[q], J[q + 1], FhP[0]); MB[b] = seg[q]; CK[b] = { t: 1, a: JA[q], b: JA[q + 1], r: (poli.length === 3 ? BRACO.rPol : BRACO.rDedo) + infL }; }); };
    X.dedos.forEach((c, n) => falange(c, dedA[n]));
    if (X.pol) falange(X.pol, polA);
    for (const b of X.sub) MAOL[b] = s === 'L' ? 1 : 0;
    for (const b of X.sub) if (!fal.has(b)) DEDO[b] = 0; X.dedos.forEach((c, n) => { for (const b of c) DEDO[b] = n + 1; }); if (X.pol) for (const b of X.pol) DEDO[b] = 5;
    info.lados[s] = { avatar: sa, espelho: esp, palma: ex, rUP, rFP, rUA, rFA, radU, radF, radH, syU, syF, syH, dedos: X.dedos.length, pol: !!X.pol, S: X.S.toArray().map(x => +x.toFixed(1)), E: X.E.toArray().map(x => +x.toFixed(1)), W: X.W.toArray().map(x => +x.toFixed(1)) };
  }
  for (const [S, g] of [[C, true], [F, false]]) for (let t = 0; t < S.n; t++) { let bw = 0, b = -1; for (let q = 0; q < 4; q++) if (S.BW[t * 4 + q] > bw) { bw = S.BW[t * 4 + q]; b = S.BI[t * 4 + q]; } if (bw < .5 || GR[b] < 0) continue;
    const p = pc(S, t, g), k2 = envBin(GR[b], p[0], p[1], p[2]), E = ENV[GR[b]]; if (envR > E.R[k2]) E.R[k2] = envR; if (envT < E.t0) E.t0 = envT; if (envT > E.t1) E.t1 = envT; }
  for (const E of ENV) { let soma = 0, n2 = 0; for (const r of E.R) if (r > 0) { soma += r; n2++; }
    for (let it = 0; it < 4; it++) { const R2 = E.R.slice(); for (let a = 0; a < NT; a++) for (let b = 0; b < NA; b++) { const k2 = a * NA + b; if (R2[k2] > 0) continue; let m = 0; for (const [da, db] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a2 = a + da; if (a2 < 0 || a2 >= NT) continue; m = Math.max(m, R2[a2 * NA + (b + db + NA) % NA]); } E.R[k2] = m; } }
    for (let k2 = 0; k2 < E.R.length; k2++) if (!E.R[k2]) E.R[k2] = n2 ? soma / n2 : 1e9; }
  const dentroEnv = (b, x, y, z, folga) => { const g = GR[b]; if (g < 0) return true; const k2 = envBin(g, x, y, z), E = ENV[g]; return envR <= E.R[k2] + folga && !(E.ombro && envT < E.t0); }; /* ombro: a ponta cortada do braço do pacote fecha ali */
  // miolo: dentro da casca do pacote (envelope menos uma margem, no trecho do osso): cheio sempre. O boneco só acrescenta (manga, punho,
  // luva grossa); onde o mapa leva o ponto para fora do boneco (cotovelo dobrado, base do polegar, vão entre os dedos) a mão e o braço
  // continuam inteiros como os do pacote, sem pedaço solto nem vão
  const miolo = (src, x, y, z, m) => { let bw = -1, b = 0; for (let q = 0; q < 4; q++) if (SBW[src * 4 + q] > bw) { bw = SBW[src * 4 + q]; b = SBI[src * 4 + q]; } const g = GR[b]; if (g < 0) return false;
    const k2 = envBin(g, x, y, z), E = ENV[g]; return envT >= E.t0 && envT <= E.t1 && envR <= E.R[k2] - m; };
  const ladoMaisPerto = (x, y, z) => { let m = null, md = 1e18; for (const s in L) { const d = L[s].S.distanceToSquared(new V3(x, y, z)) + L[s].W.distanceToSquared(new V3(x, y, z)); if (d < md) { md = d; m = s; } } return m; };
  // ---- fonte dos pesos: os voxels do arquivo (grossa e fina) numa tabela
  const NS = C.n + F.n, SBI = new Uint8Array(NS * 4), SBW = new Float32Array(NS * 4); SBI.set(C.BI); SBI.set(F.BI, C.n * 4); SBW.set(C.BW); SBW.set(F.BW, C.n * 4);
  const SLU = new Float32Array(NS); SLU.set(C.LU); SLU.set(F.LU, C.n);
  const pmao = src => { let w = 0; for (let q = 0; q < 4; q++) if (papel[SBI[src * 4 + q]] === 3) w += SBW[src * 4 + q]; return w; };
  // centro de um cubo -> boneco (média dos mapas dos ossos); devolve a escala (m do boneco por unidade fina) do osso de maior peso
  const pa = [0, 0, 0];
  const leva = (x, y, z, src) => { let ax = 0, ay = 0, az = 0, wt = 0, rm = 0, bw = -1;
    for (let q = 0; q < 4; q++) { const w = SBW[src * 4 + q]; if (!(w > 0)) continue; const b = SBI[src * 4 + q]; let M = MB[b], s = ladoDe[b];
      if (!M) { s = ladoMaisPerto(x, y, z); M = s && L[s].Mup; } if (!M) continue;
      ax += w * (M[0] * x + M[1] * y + M[2] * z + M[3]); ay += w * (M[4] * x + M[5] * y + M[6] * z + M[7]); az += w * (M[8] * x + M[9] * y + M[10] * z + M[11]); wt += w;
      if (w > bw) { bw = w; rm = L[s]?.res[papel[b] || 1] || 0; } }
    if (!wt) return 0; pa[0] = ax / wt; pa[1] = ay / wt; pa[2] = az / wt; return rm; };
  // o ponto levado (pa) cabe no osso de maior peso? (fora da mão do pacote os mapas dos dedos e da palma caíam em outros dedos do boneco)
  const _a = new V3(), _b = new V3(), _p = new V3();
  const pode = (src, cx, cy, cz, folga) => { let bw = -1, b = 0; for (let q = 0; q < 4; q++) if (SBW[src * 4 + q] > bw) { bw = SBW[src * 4 + q]; b = SBI[src * 4 + q]; } if (!dentroEnv(b, cx, cy, cz, folga)) return false; const c = CK[b]; if (!c) return true;
    if (c.t === 1) { _p.set(pa[0], pa[1], pa[2]); _a.subVectors(c.b, c.a); const t = Math.max(0, Math.min(1, _b.subVectors(_p, c.a).dot(_a) / _a.lengthSq())); return _p.distanceTo(_b.copy(c.a).addScaledVector(_a, t)) <= c.r; }
    const e = c.Hi, y = e[1] * pa[0] + e[5] * pa[1] + e[9] * pa[2] + e[13], z = e[2] * pa[0] + e[6] * pa[1] + e[10] * pa[2] + e[14], x = e[0] * pa[0] + e[4] * pa[1] + e[8] * pa[2] + e[12]; return !((y > .03 && z < -.02) || (y > .09 && z < -.012) || y < -.05 || y > .13 || x < -.065 || x > .065 || z > .05 || z < -.04); };
  // ---- uma grade (passo 2 = grossa, 1 = fina): banda em volta do arquivo, depois a superfície do boneco seguida para fora da banda.
  // Células em blocos de 8x8x8 (índice dos blocos denso na caixa das sementes com margem: toda célula nasce a no máximo max(R, Rf) + 1
  // passos da banda; cada célula guarda a fonte dos pesos, o estado, a distância da banda e se já foi para a saída). O índice de uma célula
  // não muda quando os arrays crescem (antes: tabela de espalhamento, o tempo ia quase todo em procurar a célula)
  let amostras = 0;
  const PK = (i, j, k) => ((i + 2048) * 4096 + (j + 2048)) * 4096 + (k + 2048);
  const grade = (st, R, Rf, quer) => {
    const S0 = st === 2 ? C : F, S1 = st === 2 ? F : C, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    const caixa = (i, j, k) => { if (i < lo[0]) lo[0] = i; if (j < lo[1]) lo[1] = j; if (k < lo[2]) lo[2] = k; if (i > hi[0]) hi[0] = i; if (j > hi[1]) hi[1] = j; if (k > hi[2]) hi[2] = k; };
    for (let t = 0; t < S0.n; t++) caixa(S0.I[t], S0.J[t], S0.K[t]);
    for (let t = 0; t < S1.n; t++) if (st === 2) caixa(Math.floor(S1.I[t] / 2), Math.floor(S1.J[t] / 2), Math.floor(S1.K[t] / 2)); else { caixa(S1.I[t] * 2, S1.J[t] * 2, S1.K[t] * 2); caixa(S1.I[t] * 2 + 1, S1.J[t] * 2 + 1, S1.K[t] * 2 + 1); }
    const MG = Math.max(R, Rf) + 3, X0 = lo[0] - MG, Y0 = lo[1] - MG, Z0 = lo[2] - MG, LX = hi[0] + MG - X0 + 1, LY = hi[1] + MG - Y0 + 1, LZ = hi[2] + MG - Z0 + 1;
    const NBY = (LY >> 3) + 1, NBZ = (LZ >> 3) + 1, BR = new Int32Array(((LX >> 3) + 1) * NBY * NBZ).fill(-1), BO = [];
    /* US: célula existe; SU: resposta de sup guardada (1 sim, 2 não); FO: célula já na saída */
    let cap = 1 << 18, nbk = 0, n = 0, US = new Uint8Array(cap), SRC = new Int32Array(cap), ST = new Uint8Array(cap), DD = new Uint8Array(cap), SU = new Uint8Array(cap), FO = new Uint8Array(cap);
    const cresce = () => { cap *= 2; const g = (A, T) => { const B2 = new T(cap); B2.set(A); return B2; }; US = g(US, Uint8Array); SRC = g(SRC, Int32Array); ST = g(ST, Uint8Array); DD = g(DD, Uint8Array); SU = g(SU, Uint8Array); FO = g(FO, Uint8Array); };
    const acha = (i, j, k) => { const a = i - X0, b = j - Y0, c = k - Z0; if (a < 0 || b < 0 || c < 0 || a >= LX || b >= LY || c >= LZ) return -1;
      const bk = BR[((a >> 3) * NBY + (b >> 3)) * NBZ + (c >> 3)]; if (bk < 0) return -1; const h = bk << 9 | (a & 7) << 6 | (b & 7) << 3 | (c & 7); return US[h] ? h : -1; };
    const KI = h => BO[(h >> 9) * 3] + (h >> 6 & 7), KJ = h => BO[(h >> 9) * 3 + 1] + (h >> 3 & 7), KK = h => BO[(h >> 9) * 3 + 2] + (h & 7);
    const poe = (i, j, k, src, d) => { if (acha(i, j, k) >= 0) return -1; const a = i - X0, b = j - Y0, c = k - Z0;
      if (a < 0 || b < 0 || c < 0 || a >= LX || b >= LY || c >= LZ) throw new Error('braço: célula fora da caixa');
      const ib = ((a >> 3) * NBY + (b >> 3)) * NBZ + (c >> 3); let bk = BR[ib]; if (bk < 0) { bk = BR[ib] = nbk++; if (nbk << 9 > cap) cresce(); BO.push(X0 + (a & ~7), Y0 + (b & ~7), Z0 + (c & ~7)); }
      const h = bk << 9 | (a & 7) << 6 | (b & 7) << 3 | (c & 7); US[h] = 1; SRC[h] = src; ST[h] = 0; DD[h] = d; n++; return h; };
    const QU = new Uint8Array(NS); for (let s2 = 0; s2 < NS; s2++) QU[s2] = quer(s2) ? 1 : 0; quer = s2 => QU[s2] === 1;
    let fila = [];
    const semente = (i, j, k, src) => { const h = poe(i, j, k, src, 0); if (h >= 0) fila.push(h); };
    for (let t = 0; t < S0.n; t++) semente(S0.I[t], S0.J[t], S0.K[t], st === 2 ? t : C.n + t);
    for (let t = 0; t < S1.n; t++) { const src = st === 2 ? C.n + t : t;
      if (st === 2) semente(Math.floor(S1.I[t] / 2), Math.floor(S1.J[t] / 2), Math.floor(S1.K[t] / 2), src);
      else if (pmao(src) > .25) for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) for (let c = 0; c < 2; c++) semente(S1.I[t] * 2 + a, S1.J[t] * 2 + b, S1.K[t] * 2 + c, src); }
    const banda = fila.slice();
    for (let r = 1; r <= R; r++) { const nova = []; for (const x of fila) { const i = KI(x), j = KJ(x), k = KK(x), src = SRC[x]; for (let q = 0; q < 18; q += 3) { const h = poe(i + V6[q], j + V6[q + 1], k + V6[q + 2], src, r); if (h >= 0) { nova.push(h); banda.push(h); } } } fila = nova; }
    const cheio = h => { if (ST[h]) return ST[h] === 1; if (DD[h] > Rf) { ST[h] = 2; return false; } /* além do alcance da busca: vazio (a casca fecha ali; cheio sem casca deixava a face escondida e um buraco) */
      const x = (KI(h) + .5) * st, y = (KJ(h) + .5) * st, z = (KK(h) + .5) * st; amostras++;
      if (miolo(SRC[h], x, y, z, BRACO.miolo[st - 1])) { ST[h] = 1; return true; } /* o miolo não depende do ponto levado: leva só depois */
      const rm = leva(x, y, z, SRC[h]);
      if (!rm || !pode(SRC[h], x, y, z, BRACO.folga[st - 1])) { ST[h] = 2; return false; } /* fora do envelope do pacote: vazio, a superfície fecha ali */ ST[h] = amo(pa[0], pa[1], pa[2], rm * st, out).D <= 0 ? 1 : 2; return ST[h] === 1; };
    const cel = (i, j, k, src, d) => { const h = acha(i, j, k); if (h >= 0) return h; /* distância da banda: a menor dos vizinhos que já existem + 1 */
      for (let q = 0; q < 18; q += 3) { const g = acha(i + V6[q], j + V6[q + 1], k + V6[q + 2]); if (g >= 0 && DD[g] + 1 < d) d = DD[g] + 1; } return poe(i, j, k, src, Math.min(255, d)); };
    const sup = h => { if (SU[h]) return SU[h] === 1; let r = false; /* a resposta não muda depois da primeira vez (os vizinhos ficam criados e o cheio guardado): guardada */
      if (cheio(h)) { const i = KI(h), j = KJ(h), k = KK(h), src = SRC[h], d = DD[h] + 1;
        for (let q = 0; q < 18; q += 3) { const g = cel(i + V6[q], j + V6[q + 1], k + V6[q + 2], src, d); if (!cheio(g) || !quer(SRC[g])) { r = true; break; } } } /* vizinho da outra grade (costura braço | mão) também expõe: a casca de cada grade fecha sozinha */
      SU[h] = r ? 1 : 2; return r; };
    const saida = []; let fila2 = [];
    for (const h of banda) if (sup(h) && quer(SRC[h])) { FO[h] = 1; saida.push(h); fila2.push(h); }
    while (fila2.length) { const nova = []; for (const x of fila2) { const i = KI(x), j = KJ(x), k = KK(x), src = SRC[x], d = DD[x] + 1;
      for (let q = 0; q < 78; q += 3) { const a = i + V26[q], b = j + V26[q + 1], c = k + V26[q + 2]; let h = acha(a, b, c); if (h >= 0) { if (FO[h]) continue; } else h = cel(a, b, c, src, d); if (DD[h] > Rf) continue;
        if (sup(h) && quer(SRC[h])) { FO[h] = 1; saida.push(h); nova.push(h); } } } fila2 = nova; }
    // pedaços soltos (casca fechada pequena, longe do resto: farelo em volta dos dedos) saem inteiros; nenhuma face escondida aponta para
    // eles (vizinho de face é do mesmo pedaço), então a casca que fica continua fechada
    { const comp = new Int32Array(nbk << 9).fill(-1), tam = []; for (const h0 of saida) { if (comp[h0] >= 0) continue; const c0 = tam.length; let n2 = 0; comp[h0] = c0; const pil = [h0];
        while (pil.length) { const y = pil.pop(), i = KI(y), j = KJ(y), k = KK(y); n2++; for (let q = 0; q < 78; q += 3) { const z = acha(i + V26[q], j + V26[q + 1], k + V26[q + 2]); if (z >= 0 && FO[z] && comp[z] < 0) { comp[z] = c0; pil.push(z); } } } tam.push(n2); }
      const mx = Math.max(0, ...tam), min = Math.min(BRACO.farelo[0], mx * BRACO.farelo[1]), s2 = [];
      for (const h of saida) if (tam[comp[h]] >= min) s2.push(h); else FO[h] = 0;
      info['farelo' + st] = saida.length - s2.length; saida.length = 0; for (const e of s2) saida.push(e); }
    // faces de cada cubo (bit f = vizinho f vazio no boneco, ou cheio mas da outra grade: a costura braço | mão fica fechada). O arquivo
    // leva as faces prontas ('VXB3'): o lado de dentro da casca nunca é desenhado (sem isso, quase o dobro de triângulos)
    // vinco (só a mão, grade fina): na mão fechada (faca) os dedos encostam uns nos outros e na palma e a luva virava um bloco só. O cubo
    // de um dedo que tem (26 vizinhos) um cubo de outro dedo ou da palma na saída escurece; os dedos vizinhos alternam um pouco o tom.
    // Só a cor muda (a forma e as faces continuam as mesmas)
    const res = [], vc = st === 1 ? new Float32Array(saida.length).fill(1) : null;
    if (vc) { const LB = new Int8Array(nbk << 9).fill(-1), V = BRACO.vinco, lab = src => { const ac = [0, 0, 0, 0, 0, 0]; let mao = 0; for (let q = 0; q < 4; q++) { const d = DEDO[SBI[src * 4 + q]], w = SBW[src * 4 + q]; if (d >= 0) { mao += w; ac[d] += w; } }
        let l = mao > .5 ? 0 : -1, mw = V.peso; for (let d = 1; d < 6; d++) if (ac[d] >= mw) { mw = ac[d]; l = d; } return l; }; /* dedo com peso >= V.peso (o nó do dedo, que o pacote pesa mais na palma, entra no dedo) */
      for (const h of saida) LB[h] = lab(SRC[h]);
      saida.forEach((h0, n) => { const d = LB[h0]; if (d < 0) return; const i = KI(h0), j = KJ(h0), k = KK(h0); let m = d > 0 ? V.tom[d - 1] : 1;
        if (!temPose) for (let q = 0; q < 78; q += 3) { const g = acha(i + V26[q], j + V26[q + 1], k + V26[q + 2]); if (g < 0 || !FO[g]) continue; const f = LB[g]; if (f >= 0 && f !== d && (d > 0 || f > 0)) m = Math.min(m, d > 0 && f > 0 ? V.dedo : V.palma); } /* fc3: com a pose, o contato é o da mão fechada (sombraPose); o daqui (mão aberta) riscava o dorso da mão */
        vc[n] = m; }); }
    for (const h0 of saida) { const i = KI(h0), j = KJ(h0), k = KK(h0); let mk = 0;
      for (let q = 0, f = 0; q < 18; q += 3, f++) { const g = cel(i + V6[q], j + V6[q + 1], k + V6[q + 2], SRC[h0], DD[h0] + 1); if (!cheio(g) || !quer(SRC[g])) mk |= 1 << f; } res.push(i, j, k, SRC[h0] * 64 + mk); }
    info['cel' + st] = n; if (vc) res.vc = vc; return res;
  };
  info.tPrep = Math.round((typeof performance !== 'undefined' ? performance : Date).now() - t0);
  const Vc = grade(2, BRACO.banda[0], BRACO.fora[0], src => pmao(src) <= .5), Vf = grade(1, BRACO.banda[1], BRACO.fora[1], src => pmao(src) > .5);
  info.tGrade = Math.round((typeof performance !== 'undefined' ? performance : Date).now() - t0);
  // ---- fc3: sombra da mão na pose em que ela aparece (pack.pose: a mão fechada da faca). Na amarração a mão do pacote é aberta: o vinco
  // acima só via os dedos que já se tocam abertos, e a mão fechada no cabo ficava um bloco liso da cor da pele. Cada cubo vai à pose pelos
  // mesmos pesos (como no jogo) e, lá: oclusão (raios na meia esfera da normal numa grade das células ocupadas: o vão entre os dedos dobrados,
  // a dobra entre os dedos e a palma, o polegar sobre o indicador), contato (cubo de um dedo a até 2 células de outro dedo ou da palma: a linha
  // que separa os dedos) e, na amarração, a junta (perto do plano de cada junta de cada dedo: as falanges e a linha dos nós). Só a cor muda: a casca, as faces e a contagem de cubos são as mesmas
  const sombraPose = (Vc, Vf) => {
    const P0 = BRACO.pose, SM = new Float64Array(nb * 16); for (let b = 0; b < nb; b++) { const m = pack.pose[b]; if (!m || m.length !== 16) return null; SM.set(m, b * 16); }
    const lado0 = L.R || L[Object.keys(L)[0]], e = lado0.H * 16, det = SM[e] * (SM[e + 5] * SM[e + 10] - SM[e + 9] * SM[e + 6]) - SM[e + 4] * (SM[e + 1] * SM[e + 10] - SM[e + 9] * SM[e + 2]) + SM[e + 8] * (SM[e + 1] * SM[e + 6] - SM[e + 5] * SM[e + 2]);
    const kz = 1 / (hf * Math.cbrt(Math.abs(det))); if (!isFinite(kz) || kz <= 0) return null; /* a pose sai em unidades finas (o espaço da malha pode ter outra escala) */
    const posa = (x, y, z, src, o, n, nx, ny, nz) => { const gx = x * hf, gy = y * hf, gz = z * hf; let a = 0, b = 0, c = 0, d = 0, f = 0, g = 0;
      for (let q = 0; q < 4; q++) { const w = SBW[src * 4 + q]; if (!(w > 0)) continue; const m = SBI[src * 4 + q] * 16;
        a += w * (SM[m] * gx + SM[m + 4] * gy + SM[m + 8] * gz + SM[m + 12]); b += w * (SM[m + 1] * gx + SM[m + 5] * gy + SM[m + 9] * gz + SM[m + 13]); c += w * (SM[m + 2] * gx + SM[m + 6] * gy + SM[m + 10] * gz + SM[m + 14]);
        if (n) { d += w * (SM[m] * nx + SM[m + 4] * ny + SM[m + 8] * nz); f += w * (SM[m + 1] * nx + SM[m + 5] * ny + SM[m + 9] * nz); g += w * (SM[m + 2] * nx + SM[m + 6] * ny + SM[m + 10] * nz); } }
      o[0] = a * kz; o[1] = b * kz; o[2] = c * kz; if (n) { const l = Math.hypot(d, f, g) || 1; n[0] = d / l; n[1] = f / l; n[2] = g / l; } };
    const nf = Vf.length / 4, QP = new Float32Array(nf * 3), QN = new Float32Array(nf * 3), LBf = new Int8Array(nf), o3 = [0, 0, 0], n3 = [0, 0, 0];
    const osso = src => { let bw = -1, b = 0; for (let q = 0; q < 4; q++) if (SBW[src * 4 + q] > bw) { bw = SBW[src * 4 + q]; b = SBI[src * 4 + q]; } return b; };
    const labD = src => { const ac = [0, 0, 0, 0, 0, 0]; let mao = 0; for (let q = 0; q < 4; q++) { const d = DEDO[SBI[src * 4 + q]], w = SBW[src * 4 + q]; if (d >= 0) { mao += w; ac[d] += w; } }
      let l = mao > .5 ? 0 : -1, mw = BRACO.vinco.peso; for (let d = 1; d < 6; d++) if (ac[d] >= mw) { mw = ac[d]; l = d; } return l < 0 ? l : l + 6 * MAOL[osso(src)]; }; /* pm2: rótulo + 6 na outra mão */
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let t = 0; t < nf; t++) { const x = t * 4, src = Math.floor(Vf[x + 3] / 64), mk = Vf[x + 3] % 64; let nx = 0, ny = 0, nz = 0; for (let f = 0; f < 6; f++) if (mk >> f & 1) { nx += VIZ6[f][0]; ny += VIZ6[f][1]; nz += VIZ6[f][2]; }
      posa(Vf[x] + .5, Vf[x + 1] + .5, Vf[x + 2] + .5, src, o3, n3, nx, ny, nz); if (!(nx || ny || nz)) n3[0] = n3[1] = n3[2] = 0;
      for (let c = 0; c < 3; c++) { QP[t * 3 + c] = o3[c]; QN[t * 3 + c] = n3[c]; if (o3[c] < lo[c]) lo[c] = o3[c]; if (o3[c] > hi[c]) hi[c] = o3[c]; } LBf[t] = labD(src); }
    const MG = P0.raio + 4, X0 = Math.floor(lo[0]) - MG, Y0 = Math.floor(lo[1]) - MG, Z0 = Math.floor(lo[2]) - MG, NX = Math.ceil(hi[0]) + MG - X0, NY = Math.ceil(hi[1]) + MG - Y0, NZ = Math.ceil(hi[2]) + MG - Z0;
    if (!(NX > 0 && NY > 0 && NZ > 0) || NX * NY * NZ > 6e7) return null;
    const G = new Uint8Array(NX * NY * NZ), cela = (x, y, z) => { const a = Math.floor(x) - X0, b = Math.floor(y) - Y0, c = Math.floor(z) - Z0; return a < 0 || b < 0 || c < 0 || a >= NX || b >= NY || c >= NZ ? -1 : (a * NY + b) * NZ + c; };
    const marca = (x, y, z, v) => { for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) for (let c = 0; c < 2; c++) { const h = cela(x - .5 + a, y - .5 + b, z - .5 + c); if (h >= 0 && (v > 1 || !G[h])) G[h] = v; } }; /* 1 = braço (grossa); mão: 3 + rótulo (o do vinco: -1 fora da mão, 0 palma, 1-5 dedos; + 6 na mão esquerda) */
    for (let x = 0; x < Vc.length; x += 4) { const src = Math.floor(Vc[x + 3] / 64); for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) for (let c = 0; c < 2; c++) { posa(Vc[x] * 2 + a + .5, Vc[x + 1] * 2 + b + .5, Vc[x + 2] * 2 + c + .5, src, o3); marca(o3[0], o3[1], o3[2], 1); } }
    for (let t = 0; t < nf; t++) marca(QP[t * 3], QP[t * 3 + 1], QP[t * 3 + 2], LBf[t] + 3);
    // direções (espiral na esfera) e passos dos raios
    const ND = 32, DIR = new Float32Array(ND * 3); for (let q = 0; q < ND; q++) { const y = 1 - 2 * (q + .5) / ND, r = Math.sqrt(1 - y * y), th = q * 2.399963; DIR[q * 3] = Math.cos(th) * r; DIR[q * 3 + 1] = y; DIR[q * 3 + 2] = Math.sin(th) * r; }
    const PAS = []; for (let t = 2; t <= P0.raio; t *= 1.45) PAS.push(t);
    const OFS = []; for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) for (let c = -2; c <= 2; c++) { const d2 = a * a + b * b + c * c; if (d2 && d2 <= 4) OFS.push((a * NY + b) * NZ + c); }
    // junta: na amarração, o cubo da falange a até BRACO.pose.largura (unidades finas) do plano de uma junta (perpendicular ao osso): a linha
    // dos nós (a junta de cima da primeira falange) e as das outras juntas, uma por junta
    const naJunta = (b, x, y, z) => { const j = JS[b]; if (!j) return false; const [a, c, fim] = j, dx = c.x - a.x, dy = c.y - a.y, dz = c.z - a.z, l = Math.hypot(dx, dy, dz) || 1, e = ((x - a.x) * dx + (y - a.y) * dy + (z - a.z) * dz) / l;
      return Math.abs(e) < P0.largura || fim && Math.abs(l - e) < P0.largura; };
    const so = new Float32Array(nf), HI = new Uint32Array(10); let aoS = 0, nC = 0, nJ = 0, nM = 0;
    for (let t = 0; t < nf; t++) {
      let m = 1; const px = QP[t * 3], py = QP[t * 3 + 1], pz = QP[t * 3 + 2], nx = QN[t * 3], ny = QN[t * 3 + 1], nz = QN[t * 3 + 2];
      if (nx || ny || nz) { let oc = 0, wt = 0; const sx = px + nx * 1.5, sy = py + ny * 1.5, sz = pz + nz * 1.5;
        for (let q = 0; q < ND; q++) { const dx = DIR[q * 3], dy = DIR[q * 3 + 1], dz = DIR[q * 3 + 2], cs = dx * nx + dy * ny + dz * nz; if (cs < .15) continue; wt += cs;
          for (const s2 of PAS) { const h = cela(sx + dx * s2, sy + dy * s2, sz + dz * s2); if (h >= 0 && G[h]) { oc += cs * (1 - .5 * s2 / P0.raio); break; } } }
        const ao = wt ? oc / wt : 0; aoS += ao; HI[Math.min(9, Math.floor(ao * 10))]++; m *= 1 - P0.ao * Math.max(0, (ao - P0.ao0) / (1 - P0.ao0)); } /* ao0: o que a superfície lisa já dá (raios rasantes na grade) não escurece */
      const d = LBf[t]; if (d >= 0) { const h = cela(px, py, pz); if (h >= 0) for (const o of OFS) { const f = G[h + o] - 3; if (f >= 0 && (f >= 6) !== (d >= 6) || f >= 0 && f !== d && (d % 6 > 0 || f % 6 > 0)) { m *= P0.contato; nC++; if ((f >= 6) !== (d >= 6)) nM++; break; } /* pm2: a outra mão sempre marca */ } }
      const x = t * 4; if (naJunta(osso(Math.floor(Vf[x + 3] / 64)), Vf[x] + .5, Vf[x + 1] + .5, Vf[x + 2] + .5)) { m *= P0.junta; nJ++; }
      so[t] = m; }
    info.pose = { ao: +(aoS / Math.max(1, nf)).toFixed(3), hist: Array.from(HI), contato: nC, maos: nM, junta: nJ, grade: [NX, NY, NZ] };
    return so;
  };
  const SO = temPose ? sombraPose(Vc, Vf) : null; if (SO) Vf.so = SO;
  info.tPose = Math.round((typeof performance !== 'undefined' ? performance : Date).now() - t0);
  // ---- cor (sRGB 0..255, chuvisco do voxel fino) e pesos
  const lin = x => Math.pow(x, 2.2), srgb = x => Math.pow(x, 1 / 2.2);
  // relevo do pacote na mão: a cor cozida do arquivo (costuras e dobras da luva do pacote, que marcam os dedos) multiplica a do boneco
  // pela luminância relativa (a média da mão = 1); na pele à mostra entra fraco (as costuras são da luva)
  // pele: a curva do VXB_PELE (index.html) pela cor da pele do boneco (um fator só: o chuvisco e o relevo continuam), como nos braços
  // pintados pelo shader; antes a pele daqui ficava sem ela e saía quase branca (a faca, num braço de frente para a luz, mais)
  const fPele = (() => { const h = /^#?([0-9a-f]{6})$/i.exec(String(bracos(cfg).pele || '')); if (!h) return 1; const n = parseInt(h[1], 16), cl = [n >> 16 & 255, n >> 8 & 255, n & 255].map(y => lin(y / 255)), Lp = .2126 * cl[0] + .7152 * cl[1] + .0722 * cl[2], [kp, sp] = BRACO.peleCurva; return Lp > kp ? (kp + (Lp - kp) * sp) / Lp : 1; })();
  let luM = 0, luN = 0; for (let t = 0; t < NS; t++) if (pmao(t) > .5) { luM += SLU[t]; luN++; } luM = luN ? luM / luN : 1;
  const fecha = (V, st) => { const r = [], vc = V.vc, so = V.so;
    for (let x = 0; x < V.length; x += 4) { const i = V[x], j = V[x + 1], k = V[x + 2], src = Math.floor(V[x + 3] / 64), mk = V[x + 3] % 64, rm = leva((i + .5) * st, (j + .5) * st, (k + .5) * st, src); amo(pa[0], pa[1], pa[2], rm * st, out);
      let c = corPrim(PA, out.O, out.PT, pa[0], pa[1], pa[2]); if (!c) { amo(pa[0], pa[1], pa[2], .06, out); c = corPrim(PA, out.O, out.PT, pa[0], pa[1], pa[2]) || [.5, .5, .5]; }
      const pele = (out.PT >= 0 ? PA[out.PT] : PA[out.O])?.tag === 'pele', jt = 1 + (hash3(i, j, k) - .5) * 2 * BRACO.jit; c = [c[0] * jt, c[1] * jt, c[2] * jt];
      if (pele) { if (fPele !== 1) c = c.map(y => srgb(lin(Math.max(0, y)) * fPele)); else { const l = c[0] * .3 + c[1] * .59 + c[2] * .11; if (l > .75) c = c.map(y => y * .75 / l); } }
      else { const cl = c.map(y => lin(Math.min(1, Math.max(0, y)))), mm = .2126 * cl[0] + .7152 * cl[1] + .0722 * cl[2]; if (mm > BRACO.claro) c = cl.map(y => srgb(y * BRACO.claro / mm)); }
      if (st === 1) { let m = (vc ? vc[x / 4] : 1) * (so ? so[x / 4] : 1); if (pmao(src) > .5 && luM > 0) { const z = Math.min(BRACO.relevo[1], Math.max(BRACO.relevo[0], SLU[src] / luM)); m *= 1 + (z - 1) * (pele ? BRACO.relevo[3] : BRACO.relevo[2]); } if (m !== 1) c = c.map(y => y * m); }
      const bi = [], bw = []; let tot = 0; for (let q = 0; q < 4; q++) { bi.push(SBI[src * 4 + q]); const w = Math.round(SBW[src * 4 + q] * 255); bw.push(w); tot += w; } bw[0] += 255 - tot;
      r.push({ i, j, k, mk, c: c.map(y => Math.round(Math.min(1, Math.max(0, y)) * 255)), bi, bw }); }
    return r; };
  const oc = fecha(Vc, 2), of = fecha(Vf, 1);
  info.voxels = [oc.length, of.length]; info.arquivo = [C.n, F.n]; info.amostras = amostras; info.prims = PA.length;
  info.ms = Math.round((typeof performance !== 'undefined' ? performance : Date).now() - t0);
  return { buf: grava(hf, oc, of), info };
}
