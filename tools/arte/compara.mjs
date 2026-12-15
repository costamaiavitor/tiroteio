// Compara duas rodadas do tools/arte/capturas.mjs (antes x depois): uma página HTML com as imagens lado a lado (e um controle para
// alternar/sobrepor) e, no terminal, a tabela do orçamento por vista (draw calls e triângulos do quadro, do capturas.json).
//
// Uso: node tools/arte/compara.mjs <pasta-antes> <pasta-depois> [--saida comparacao.html] [--limite 10] [--filtro mapa_]
//   --limite  % a mais de draw calls que ainda passa (padrão 10, a regra do docs/overhaul/estilo-visual.md)
//   --filtro  só as imagens cujo nome começa com isso
// Código de saída 1 se alguma vista passou do limite de draw calls (ou tem imagem faltando de um dos lados).
import fs from 'node:fs';
import path from 'node:path';

const [A, B] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
if (!A || !B) { console.error('uso: node tools/arte/compara.mjs <antes> <depois> [--saida f.html] [--limite 10] [--filtro prefixo]'); process.exit(2); }
const LIM = +arg('limite', 10), FIL = arg('filtro', ''), SAIDA = path.resolve(arg('saida', path.join(B, 'comparacao.html')));
const meta = d => { try { return JSON.parse(fs.readFileSync(path.join(d, 'capturas.json'), 'utf8')); } catch { return {}; } };
const MA = meta(A), MB = meta(B);
const png = d => new Set(fs.readdirSync(d).filter(f => f.endsWith('.png') && f.startsWith(FIL)).map(f => f.slice(0, -4)));
const PA = png(A), PB = png(B), nomes = [...new Set([...PA, ...PB])].sort();
let ruim = 0; const linhas = [];
for (const n of nomes) {
  const a = MA[n], b = MB[n], dc = a && b ? (b.calls - a.calls) / Math.max(1, a.calls) * 100 : null, dt = a && b ? (b.tri - a.tri) / Math.max(1, a.tri) * 100 : null;
  const falta = !PA.has(n) ? 'só depois' : !PB.has(n) ? 'só antes' : '';
  const passou = dc !== null && dc > LIM; if (passou || falta) ruim++;
  linhas.push({ n, a, b, dc, dt, falta, passou });
}
const f = x => x === null ? '—' : (x > 0 ? '+' : '') + x.toFixed(1) + '%';
console.log('vista'.padEnd(44), 'calls antes→depois'.padEnd(20), 'Δcalls'.padEnd(9), 'Δtri');
for (const l of linhas) console.log((l.passou ? '!! ' : l.falta ? '?? ' : '   ') + l.n.padEnd(41), (l.a && l.b ? `${l.a.calls}→${l.b.calls}` : l.falta).padEnd(20), f(l.dc).padEnd(9), f(l.dt));
const rel = (d, n) => path.relative(path.dirname(SAIDA), path.join(d, n + '.png')).split(path.sep).join('/');
const html = `<!doctype html><meta charset="utf-8"><title>Antes x depois</title>
<style>body{margin:0;background:#15171a;color:#ddd;font:14px system-ui,sans-serif}h1{font-size:18px;margin:16px}.v{margin:0 16px 28px}.v h2{font-size:14px;margin:6px 0}
.par{display:grid;grid-template-columns:1fr 1fr;gap:6px}.par img{width:100%;display:block;background:#000}.ruim{color:#ff7a6a}.ok{color:#8fd18f}
.sobre{position:relative}.sobre img+img{position:absolute;inset:0;opacity:0}.sobre:hover img+img{opacity:1}small{color:#999}
label{margin:0 16px}</style>
<h1>Antes (${A}) × depois (${B})</h1><label><input type="checkbox" id="m"> sobrepor (passe o mouse para ver o depois)</label>
${linhas.map(l => `<div class="v"><h2>${l.n} <small>${l.a && l.b ? `calls ${l.a.calls}→${l.b.calls} <span class="${l.passou ? 'ruim' : 'ok'}">${f(l.dc)}</span> · tri ${f(l.dt)}` : l.falta}</small></h2>
<div class="par">${PA.has(l.n) ? `<img src="${rel(A, l.n)}">` : '<div></div>'}${PB.has(l.n) ? `<img src="${rel(B, l.n)}">` : '<div></div>'}</div></div>`).join('\n')}
<script>m.onchange=()=>document.querySelectorAll('.par').forEach(p=>{p.classList.toggle('sobre',m.checked);p.style.gridTemplateColumns=m.checked?'1fr':''})</script>`;
fs.writeFileSync(SAIDA, html);
console.log(`\n${nomes.length} vistas, ${ruim} com problema (limite +${LIM}% de draw calls). Página: ${SAIDA}`);
process.exit(ruim ? 1 : 0);
