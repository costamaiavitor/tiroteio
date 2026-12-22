// Boneco da ficha: o Dan (ou a Daniela) em blocos, girando, em canvas 2D. Proporção de 14 anos: cabeça grande, corpo curto e sem arma.
// Só olha as cores; nada de segundo contexto WebGL no menu.
const CX = (c, f) => { const n = parseInt(c.slice(1), 16), k = s => Math.max(0, Math.min(255, Math.round((n >> s & 255) * f))); return `rgb(${k(16)},${k(8)},${k(0)})`; };
function blocos(c, longo) { // [x, y, z (centro), largura, altura, profundidade, cor]; frente = +z, y para cima, em unidades do canvas
  const L = [], b = (...a) => L.push(a);
  for (const s of [-1, 1]) { b(s * 7, 4, 2, 11, 8, 17, c.tenis); b(s * 7, 1, 2, 11.5, 2, 17.5, '#f2eee4'); b(s * 7, 22, 0, 11, 28, 11, c.calca); b(s * 19, 50, 0, 8, 30, 10, c.roupa); b(s * 19, 32, 0, 7, 6, 8, c.pele); }
  b(0, 52, 0, 28, 34, 14, c.roupa); b(0, 52, 7.4, 3, 34, 1, '#efe6d2'); b(0, 71, 0, 10, 4, 9, c.pele); b(0, 88, 0, 30, 30, 28, c.pele);
  b(0, 103, -1, 32, 6, 30, c.cab); b(0, 92, -14, 32, 26, 5, c.cab); for (const s of [-1, 1]) { b(s * 15.6, 95, -3, 2, 14, 20, c.cab); b(s * 6.5, 88, 14.3, 5, 6, 1, '#f6f2ea'); b(s * 6, 88, 14.9, 3, 5, .6, c.olho); }
  if (longo) { b(0, 76, -15, 28, 26, 5, c.cab); } b(0, 79, 14.3, 8, 2, .8, '#7a3b32'); b(0, 107, 0, 33, 7, 31, c.bone); b(0, 104.5, 20, 26, 2.4, 14, c.bone); return L;
}
export function desenha(cv, c, longo, ang) {
  const g = cv.getContext('2d'), W = cv.width, H = cv.height, K = H / 128, S = Math.sin(ang), C = Math.cos(ang), q = .16, F = []; g.clearRect(0, 0, W, H);
  const P = (x, y, z) => { const X = x * C + z * S, Z = z * C - x * S; return [W / 2 + X * K, H - 9 * K - (y - Z * q) * K, Z + y * q]; }; g.fillStyle = 'rgba(43,33,23,.22)'; g.beginPath(); g.ellipse(W / 2, H - 9 * K, 27 * K, 7 * K, 0, 0, 7); g.fill();
  for (const [x, y, z, w, h, d, cor] of blocos(c, longo)) { const a = w / 2, b = h / 2, e = d / 2; for (const [nx, nz, f] of [[0, 1, 1], [0, -1, .8], [1, 0, .86], [-1, 0, .74], [0, 0, 1.16]]) { if ((nx || nz) && nz * C - nx * S <= .001) continue; const Q = nx ? [[nx * a, -b, -e], [nx * a, b, -e], [nx * a, b, e], [nx * a, -b, e]] : nz ? [[-a, -b, nz * e], [-a, b, nz * e], [a, b, nz * e], [a, -b, nz * e]] : [[-a, b, -e], [a, b, -e], [a, b, e], [-a, b, e]], p = Q.map(v => P(x + v[0], y + v[1], z + v[2])); F.push({ p, z: p.reduce((s, v) => s + v[2], 0) / 4, cor: CX(cor, f) }); } }
  F.sort((a, b) => a.z - b.z); for (const { p, cor } of F) { g.fillStyle = g.strokeStyle = cor; g.lineWidth = .6; g.beginPath(); p.forEach((v, i) => i ? g.lineTo(v[0], v[1]) : g.moveTo(v[0], v[1])); g.closePath(); g.fill(); g.stroke(); }
}
export function gira(cv, cores, parado) { // cores() devolve { c, longo }; para sozinho quando o canvas sai da página
  let a = .5, t0 = 0; const q = t => { if (!cv.isConnected) return; const dt = t0 ? Math.min(.1, (t - t0) / 1000) : 0; t0 = t; if (!parado()) a += dt * .8; const { c, longo } = cores(); desenha(cv, c, longo, a); requestAnimationFrame(q); }; requestAnimationFrame(q);
}
