// Apoio do historia-ilhas: o jogo inteiro (index.html + módulos da história) no Node, sem navegador e sem desenhar, e a busca de "ilhas".
//
// 1. jogo(): roda o módulo do index.html com um DOM de mentira (oco: aceita qualquer coisa e não faz nada). O buildMap, a física, o tick e o motor da
//    história são os de verdade; só ficam de fora o WebGL, a tela e o aquecimento. Um ajuste no index.html que quebre isto aparece como erro na carga.
// 2. fotos(n): o robô joga a parte; cada vez que os colisores mudam (porta que abre, móvel que a etapa cria) guarda-se uma foto deles e os lugares
//    onde o jogador esteve enquanto ela valia. As etapas dos outros caminhos (escolhas que o robô não fez) entram uma a uma depois.
// 3. ilhas(foto): em grade de 0,25 m, tudo o que se alcança dali andando, subindo degrau, caindo e pulando (as contas do moveBody e do ar), e de lá, o
//    que não tem volta a nenhum dos lugares da história. Porta trancada é parede: o que não se alcança não conta.
// 4. confere(): cada suspeita é repetida com o moveBody do jogo: tem de dar para entrar e não dar para sair.
import { registerHooks } from 'node:module'; import fs from 'node:fs'; import { fileURLToPath } from 'node:url'; import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
const base = new URL('../', import.meta.url).href, RAIZ = fileURLToPath(base), V = base + 'vendor/three@0.160.0/', JOGO = base + '__jogo_sem_tela.mjs';
registerHooks({
  resolve(s, c, n) { if (s === 'three') return { url: V + 'build/three.module.js', format: 'module', shortCircuit: true }; if (s.startsWith('three/addons/')) return { url: V + 'examples/jsm/' + s.slice(13), format: 'module', shortCircuit: true }; if (s === JOGO) return { url: s, format: 'module', shortCircuit: true }; const r = n(s, c); if (r.url.startsWith(base)) r.format = 'module'; return r; },
  load(u, c, n) { if (u !== JOGO) return n(u, c);
    const h = fs.readFileSync(RAIZ + 'index.html', 'utf8'), a = h.indexOf('<script type="module">') + 22, b = h.lastIndexOf('</script>'); let s = h.slice(a, b);
    s = s.replace(/new THREE\.(WebGLRenderer|PMREMGenerator|AudioListener)\(/g, 'new __Oco(').replace(/new (EffectComposer|RenderPass|UnrealBloomPass|OutputPass|RoomEnvironment)\(/g, 'new __Oco(');
    s = s.replace(/\nfunction (updateHud|warmUp|zHud|drawMinimap)\(([^)]*)\) \{/g, '\nfunction $1($2) { return;');
    return { format: 'module', source: s, shortCircuit: true }; } });
const nulo = new Set(['firstChild', 'lastChild', 'activeElement', 'pointerLockElement', 'fullscreenElement', 'then', 'toJSON','onclick']);
const num = /^(width|height|offset|client|scroll|natural|currentTime|duration|sampleRate|length|size|left|top|x$|y$)/;
export function oco(ini = {}) {
  const f = function () { }, m = new Map(Object.entries(ini)); let p;
  return p = new Proxy(f, { get(_, k) { if (m.has(k)) return m.get(k); if (k === Symbol.toPrimitive) return h => h === 'string' ? '' : 0; if (k === Symbol.iterator) return function* () { }; if (typeof k === 'symbol' || nulo.has(k)) return null ?? undefined; if (num.test(k)) return 0; if (k === 'prototype') return f.prototype; if (/^(textContent|innerHTML|innerText|className|id|tagName|title|cssText|src|href|data)$/.test(k)) return ''; if (k==='querySelector') return s => oco(); if (k==='querySelectorAll') return () => Array.from({ length: 8 }, () => oco()); if (k==='forEach') return ()=>{}; if (/^(map|filter|slice)$/.test(k)) return () => []; const v = oco(); m.set(k, v); return v; },
    set(_, k, v) { m.set(k, v); return true; }, has: (_, k) => m.has(k), apply: () => oco(), construct: () => oco(), deleteProperty(_, k) { m.delete(k); return true; }, getPrototypeOf: () => Function.prototype });
}
const img = (w, h) => ({ width: w | 0, height: h | 0, data: new Uint8ClampedArray(Math.max(4, (w | 0) * (h | 0) * 4)) });
function tela() { const c = oco({ width: 300, height: 150, style: oco(), nodeName: 'CANVAS', toDataURL: () => 'data:,' }); const x = oco({ canvas: c, getImageData: (_, __, w, h) => img(w, h), createImageData: (w, h) => img(w?.width ?? w, w?.height ?? h), measureText: t => ({ width: String(t).length * 8 }), }); c.getContext = () => x; return c; }
const G = globalThis, el = t => t === 'canvas' ? tela() : oco({ style: oco(), classList: oco({ contains: () => false }), dataset: {}, nodeName: String(t).toUpperCase() });
const cache = new Map(), q = s => { if (!cache.has(s)) cache.set(s, /canvas|cv$|Cv$|^#c$/.test(s) ? tela() : el('div')); return cache.get(s); };
const ls = new Map(), armaz = { getItem: k => ls.get(k) ?? null, setItem: (k, v) => ls.set(k, String(v)), removeItem: k => ls.delete(k), clear: () => ls.clear(), key: () => null, length: 0 };
const poe = (k, v) => Object.defineProperty(G, k, { value: v, writable: true, configurable: true });
poe('window', G); poe('self', G); poe('localStorage', armaz); poe('sessionStorage', armaz); poe('__Oco', class { constructor() { return oco({ domElement: tela(), info: { render: {}, memory: {}, programs: [] }, capabilities: { isWebGL2: true, getMaxAnisotropy: () => 1, maxTextures: 16 }, extensions: { has: () => false, get: () => null }, shadowMap: {}, passes: [], fromScene: () => ({ texture: null }), getPixelRatio: () => 1 }); } });
poe('document', oco({ createElement: el, createElementNS: (_, t) => el(t), getElementById: i => q('#' + i), querySelector: q, querySelectorAll: () => [], body: el('body'), head: el('head'), documentElement: el('html'), fonts: oco({ ready: new Promise(() => { }), load: () => new Promise(() => { }) }), hidden: false, visibilityState: 'visible', hasFocus: () => true, addEventListener() { }, removeEventListener() { }, dispatchEvent() { }, createTextNode: () => el('t'), cookie: '' }));
poe('location', { hostname: 'localhost', href: 'http://localhost/', search: '', hash: '', protocol: 'http:', origin: 'http://localhost', pathname: '/', host: 'localhost', reload() { } }); poe('navigator', oco({ userAgent: 'node', platform: 'node', language: 'pt-BR', languages: ['pt-BR'], onLine: false, hardwareConcurrency: 4, maxTouchPoints: 0, getGamepads: () => [] }));
poe('history', oco()); poe('screen', { width: 960, height: 540 }); Object.assign(G, { innerWidth: 960, innerHeight: 540, devicePixelRatio: 1, addEventListener() { }, removeEventListener() { }, dispatchEvent() { }, requestAnimationFrame: () => 0, cancelAnimationFrame() { }, requestIdleCallback: () => 0, cancelIdleCallback() { }, setInterval: () => 0, matchMedia: () => ({ matches: false, addEventListener() { }, addListener() { } }), getComputedStyle: () => oco({ getPropertyValue: () => '' }), fetch: () => new Promise(() => { }), alert() { }, scrollTo() { } });
for (const k of ['Image', 'Audio', 'AudioContext', 'ResizeObserver', 'MutationObserver', 'IntersectionObserver', 'Worker', 'HTMLElement', 'HTMLCanvasElement', 'HTMLInputElement', 'KeyboardEvent', 'FontFace', 'ImageData', 'Path2D', 'OffscreenCanvas', 'FileReader', 'XMLHttpRequest', 'RTCPeerConnection', 'BroadcastChannel', 'WebSocket', 'ImageBitmap','Node','Element']) poe(k, k === 'OffscreenCanvas' ? function () { return tela(); } : k === 'ImageData' ? function (w, h) { return img(w, h); } : /^(HTML|Node|Element|ImageBitmap)/.test(k) ? class { } : class { constructor() { return oco(); } });
G.__semSorteio = true; G.__semObjetivos = true; G.__simLock = true;

poe('Request', class { constructor(u) { this.url = u; } });

let T, M, api;
export async function jogo() {
  if (T) return T; const log = console.log, avisa = console.warn; console.log = console.warn = () => { }; // o aviso do Firebase (sem internet aqui) não interessa
  try { await import(JOGO); for (let i = 0; i < 5; i++) await new Promise(r => setImmediate(r)); } finally { console.log = log; console.warn = avisa; } T = G.__T; G.requestAnimationFrame = f => { setImmediate(() => f(performance.now())); return 0; };
  G.setTimeout = (f, d) => d > 0 ? 0 : setImmediate(f); // só o "logo em seguida" do motor; o resto é efeito
  const m = await import(base + 'js/historia/motor.js'); T.HS.m ||= m.cria(Object.defineProperties({}, { ...Object.getOwnPropertyDescriptors(T.histApi()), facaPronta: { value: null } })); /* aqui modelo 3D não carrega nem relógio anda: esperar a faca travava para sempre (no navegador há limite de 2,5 s, provado em historia-joga) */ M = T.HS.m; api = M.api; M.carrega(); M.hist.criado = true; return T;
}
const assina = C => C.reduce((s, c, i) => (s * 31 + (c.minX * 7 + c.maxX * 13 + c.minZ * 17 + c.maxZ * 19 + c.maxY * 23 + c.minY * 29) * 100 + i) % 1e9, 0), igual = c => ({ ...c });

// ---------- 2. fotos dos colisores ----------
export async function fotos(n, parte) { // parte: módulo no lugar do que está no disco (a versão antiga, na prova)
  await jogo(); const P = parte || (await M.carregaParte(n)).p, G0 = M.carregaParte, F = new Map(), viu = new Set(), falta = [], log = console.warn; let ult0 = null, tele = false, et0 = null; // tele: quem pôs o jogador ali foi o robô (ele vai direto ao alvo e pode parar num telhado), não o roteiro
  if (parte) M.carregaParte = async k => k === n ? { p: parte, t: (await G0(n)).t } : G0(k);
  const guarda = () => { const e = M.etapa, C = api.COL; if (!e || !C.length) return; const k = M.mapaId + '|' + C.length + '|' + assina(C); let f = F.get(k); if (!f) F.set(k, f = { n, mapa: M.mapaId, zumbi: !!api.curMap.zombie, w: api.curMap.w, d: api.curMap.d, etapas: new Set(), COL: C.map(igual), pos: new Map() }); f.etapas.add(e.id); if (e !== et0) { et0 = e; if (e.pos) f.pos.set('e' + e.id, { p: e.pos.length > 3 ? e.pos.slice(0, 3) : [e.pos[0], 0, e.pos[1]], tele: false }); } const p = api.me.pos; if (M.teleRobo) { tele = true; M.teleRobo = false; } else if (ult0 && Math.hypot(p.x - ult0[0], p.z - ult0[2]) > 1) tele = false; ult0 = [p.x, p.y, p.z]; if (api.me.alive && api.me.onGround && !M.cam) { const c = Math.round(p.x * 2) + ',' + Math.round(p.y * 2) + ',' + Math.round(p.z * 2), v = f.pos.get(c); if (!v) f.pos.set(c, { p: ult0, tele }); else v.tele &&= tele; } };
  const joga = async (id, so) => { M.hist = Object.assign(M.hist, { vencidas: n - 1 }); M.robo = { passos: [], erro: null, sem: [], kd: 1, etapas: [], anda() { M.teleRobo = true; } }; M.registro.length = 0; ult0 = et0 = null; tele = M.teleRobo = false; let ult = '', par = 0;
    await M.comeca(n, id ? { etapa: id } : {}); for (let i = 0; i < 1500; i++) { for (let k = 0; k < 3; k++) { T.sim(1 / 6, 1 / 30); guarda(); } const e = M.etapa?.id; if (so && e !== id) break; viu.add(e); if (M.robo.erro || M.fimParte) break; const q = e + M.robo.passos.length; par = q === ult ? par + 1 : 0; ult = q; if (par > 40) break; await new Promise(r => setImmediate(r)); } };
  console.warn = () => { };
  try { await joga(); for (const e of P.etapas) if (!viu.has(e.id)) try { await joga(e.id, true); } catch (x) { falta.push(e.id + ': ' + x.message); } } finally { M.carregaParte = G0; console.warn = log; }
  for (const e of P.etapas) if (!viu.has(e.id)) falta.push(e.id); return { fotos: [...F.values()], falta, etapas: P.etapas.length };
}

// ---------- 3. busca ----------
const PR = .34, GR = 22, PULO = 7.3, DEGRAU = .5, S = .25, HA = 1.25 /* agachado: passa onde dá */, ZTOP = PULO * PULO / (2 * GR), DT = 1 / 30, DIRS = Array.from({ length: 8 }, (_, i) => [Math.cos(i * Math.PI / 4), Math.sin(i * Math.PI / 4)]);
function mundo(f) { // caixas por balde de 1 m, já com a folga do corpo
  const C = f.COL.filter(b => b.maxY > b.minY || b.maxY > 0), z = f.zumbi, x0 = Math.min(...C.map(b => b.minX)) - 1, z0 = Math.min(...C.map(b => b.minZ)) - 1, nz = Math.ceil(Math.max(...C.map(b => b.maxZ)) - z0) + 2, nx = Math.ceil(Math.max(...C.map(b => b.maxX)) - x0) + 2, L = new Array(nx * nz);
  for (const o of C) { const agua = z && o.ns && o.minY < .1 && o.maxY > .1, hi = z && !o.livre && (o.maxY > ZTOP || (o.ns && o.minY < .1)), b = { a: o.minX - PR, b: o.maxX + PR, c: o.minZ - PR, d: o.maxZ + PR, y0: agua ? -99 : o.minY, y1: agua ? 99 : o.maxY, hi, agua };
    for (let i = Math.max(0, Math.floor(b.a - x0)); i <= Math.min(nx - 1, Math.floor(b.b - x0)); i++) for (let j = Math.max(0, Math.floor(b.c - z0)); j <= Math.min(nz - 1, Math.floor(b.d - z0)); j++) (L[i * nz + j] ||= []).push(b); }
  const V = []; return { em: (x, z) => { const i = Math.floor(x - x0), j = Math.floor(z - z0); return i < 0 || j < 0 || i >= nx || j >= nz ? V : L[i * nz + j] || V; } };
}
const chave = (x, y, z) => ((Math.round(x / S) + 2000) * 4000 + Math.round(z / S) + 2000) * 2048 + Math.round((y + 4) * 20);
const perto = (R, p, N) => { for (const a of [0, S, -S]) for (const b of [0, S, -S]) for (const c of [0, .05, -.05]) { const i = R.idx.get(chave(p[0] + a, p[1] + c, p[2] + b)); if (i !== undefined && R.vez[i] === N) return i; } };
const LONGE = 12, marca = b => [b.minX, b.maxX, b.minY, b.maxY, b.minZ, b.maxZ, b.ns | 0, b.livre | 0].join(); // LONGE: mais que o maior salto (correndo, de um telhado)
export function ilhas(f, K = {}) { // K: memória do mapa. Entre duas fotos só muda uma porta ou um móvel: as ligações longe dele valem de novo
  const W = mundo(f), M0 = new Set(f.COL.map(marca)), nova = !K.nos; if (nova) Object.assign(K, { nos: [], idx: new Map(), saida: [], vez: [], n: 0, ini: [] });
  const { nos, idx, saida, vez } = K, N0 = K.n, N = ++K.n, fila = [], de = [], para = [];
  if (!nova) { const D = [...M0].filter(m => !K.caixas.has(m)).concat([...K.caixas].filter(m => !M0.has(m))).map(m => m.split(',').map(Number)); if (D.length) for (let i = 0; i < nos.length; i++) if (saida[i]) { const p = nos[i]; for (const d of D) if (p[0] > d[0] - LONGE && p[0] < d[1] + LONGE && p[2] > d[4] - LONGE && p[2] < d[5] + LONGE) { saida[i] = undefined; break; } } }
  K.caixas = M0; const antes = N0 ? { idx, vez, N: N0 } : null;
  const livre = (x, y, z, h = HA) => { const L = W.em(x, z); for (let k = 0; k < L.length; k++) { const b = L[k]; if (x > b.a && x < b.b && z > b.c && z < b.d && y + h > b.y0 && y < b.y1 - 1e-4) return false; } return true; };
  const apoio = (x, y, z) => { let m = -Infinity; const L = W.em(x, z); for (let k = 0; k < L.length; k++) { const b = L[k]; if (!b.agua && b.y1 <= y + 2e-3 && b.y1 > m && x > b.a && x < b.b && z > b.c && z < b.d) m = b.y1; } return m; };
  const no = (x, y, z) => { const k = chave(x, y, z); let i = idx.get(k); if (i === undefined) { idx.set(k, i = nos.length); nos.push([x, y, z]); } return i; }, chega = i => { if (vez[i] !== N) { vez[i] = N; fila.push(i); } };
  const pousa = (x, y, z) => { const gx = Math.round(x / S) * S, gz = Math.round(z / S) * S; if (livre(gx, y, gz) && Math.abs(apoio(gx, y, gz) - y) < .01) return no(gx, y, gz); return no(x, y, z); }; // fora da grade só onde ela não cabe (vão de um corpo)
  const alto = (x, y, z) => { const L = W.em(x, z); for (let k = 0; k < L.length; k++) { const b = L[k]; if (x > b.a && x < b.b && z > b.c && z < b.d && y + HA > b.y0 && y < b.y1 - 1e-3 && b.y1 - y > ZTOP + .02) return true; } return false; }; // parede que nenhum pulo passa: não vale simular o salto dali
  const passo = (x, y, z) => { // chão do passo dado até (x, z), ou null se há parede
    let t = -Infinity; const L = W.em(x, z); for (let k = 0; k < L.length; k++) { const b = L[k]; if (x > b.a && x < b.b && z > b.c && z < b.d && y + HA > b.y0 && y < b.y1 - 1e-3) { if (b.hi || b.y1 - y > DEGRAU) return null; if (b.y1 > t) t = b.y1; } }
    if (t > -Infinity) return livre(x, t + .001, z) ? t : null; t = apoio(x, y, z); return t > -Infinity ? t : NaN; }; // NaN: buraco, cai do mapa e volta ao ponto salvo
  let ini = [...f.pos.values()].filter(v => !v.tele || (antes && perto(antes, v.p, N0) !== undefined)).map(v => v.p); if (!ini.length) ini = K.ini; if (!ini.length) ini = [...f.pos.values()].map(v => v.p); K.ini = ini; const sem = []; for (const [x, y, z] of ini) for (const d of [.02, .6, 1.3, 3]) { const a = apoio(x, y + d, z); if (a > -Infinity && livre(x, a + .001, z)) { const s = pousa(x, a, z); chega(s); sem.push(s); break; } }
  for (let q = 0; q < fila.length; q++) { const i = fila[q], [x, y, z] = nos[i]; if (saida[i]) { for (const b of saida[i]) { de.push(i); para.push(b); chega(b); } continue; } const L = saida[i] = [], lig = (a, b) => { if (a !== b) { L.push(b); de.push(a); para.push(b); chega(b); } }; let beira = false;
    for (let d = 0; d < 4; d++) { const dx = d === 0 ? S : d === 1 ? -S : 0, dz = d === 2 ? S : d === 3 ? -S : 0; let X = Math.round((x + dx) / S) * S, Z = Math.round((z + dz) / S) * S, t = passo(X, y, Z); if (t === null && (X !== x + dx || Z !== z + dz)) { X = x + dx; Z = z + dz; t = passo(X, y, Z); }
      if (t === null) { beira ||= !alto(X, y, Z); continue; } if (t !== t) { beira = true; continue; } if (y - t > .25) beira = true; lig(i, pousa(X, t, Z)); }
    if (!beira) continue; const viu = new Set();
    for (const [ux, uz] of DIRS) for (const v of [7.4, 3]) { let px = x, py = y, pz = z, vx = ux * v, vz = uz * v, vy = PULO; const wx = vx, wz = vz; // o ar do jogo: puxa 2/s para onde se anda
      for (let k = 0; k < 90; k++) { vx += (wx - vx) * 2 * DT; vz += (wz - vz) * 2 * DT; let c = px + vx * DT; if (livre(c, py, pz)) px = c; else vx = 0; c = pz + vz * DT; if (livre(px, py, c)) pz = c; else vz = 0; vy -= GR * DT; const ny = py + vy * DT; if (vy > 0) { if (livre(px, ny, pz)) py = ny; else vy = 0; continue; } const a = apoio(px, py, pz); if (a >= ny) { py = a; k = 999; const t = pousa(px, py, pz); if (!viu.has(t)) { viu.add(t); lig(i, t); } } else py = ny; if (py < -20) break; } } }
  for (const v of f.pos.values()) { const i = v.tele ? perto({ idx, vez }, v.p, N) : undefined; if (i !== undefined) sem.push(i); } /* o alvo da história também vale como lugar de volta */ const n = nos.length, c0 = new Int32Array(n + 2); for (const b of para) c0[b + 2]++; for (let k = 2; k < n + 2; k++) c0[k] += c0[k - 1]; const vo = new Int32Array(de.length); for (let k = 0; k < de.length; k++) vo[c0[para[k] + 1]++] = de[k]; const volta = b => vo.subarray(c0[b], c0[b + 1]);
  const B = new Uint8Array(nos.length), P = []; for (const s of sem) if (!B[s]) { B[s] = 1; P.push(s); } while (P.length) for (const a of volta(P.pop())) if (!B[a]) { B[a] = 1; P.push(a); }
  // junta os sem volta em ilhas (vizinhos na grade)
  const grupo = new Int32Array(nos.length).fill(-1), S2 = []; const frente = new Map(), so = fila.filter(b => !B[b]); for (const b of so) for (const a of volta(b)) if (!B[a]) { (frente.get(a) || frente.set(a, []).get(a)).push(b); (frente.get(b) || frente.set(b, []).get(b)).push(a); }
  for (const s of so) { if (grupo[s] >= 0) continue; const g = S2.length, L = [s]; grupo[s] = g; for (let q = 0; q < L.length; q++) for (const b of frente.get(L[q]) || []) if (grupo[b] < 0) { grupo[b] = g; L.push(b); } S2.push(L); }
  return { nos, idx, B, saida, sem, vez, N, n: fila.length, sementes: sem.length, livre, grupos: S2.map(L => { const e = []; for (const b of L) for (const a of volta(b)) if (B[a]) e.push([a, b]); const r = c => { let a = 1e9, b = -1e9; for (const i of L) { a = Math.min(a, nos[i][c]); b = Math.max(b, nos[i][c]); } return [+a.toFixed(2), +b.toFixed(2)]; }; return { L, entradas: e, x: r(0), y: r(1), z: r(2) }; }) };
}

// ---------- 4. a física do jogo ----------
const poeCOL = f => { const C = api.COL; C.length = 0; for (const b of f.COL) C.push({ ...b }); api.ZC.on = f.zumbi; };
function voo(p, ux, uz, v, pula, h, freio) { // corre e, no passo `pula`, pula; para quando pousa (ou anda 0,3 s). Devolve onde parou
  const me = api.me; me.pos.set(p[0], p[1] + .002, p[2]); me.vel.set(ux * v * .5, 0, uz * v * .5); me.h = h; me.onGround = true; let saiu = false; const dt = 1 / 60;
  for (let k = 0; k < 150; k++) { const w = k > freio ? 0 : v, a = me.onGround ? Math.min(1, dt * 12) : w ? dt * 2 : 0; me.vel.x += (ux * w - me.vel.x) * a; me.vel.z += (uz * w - me.vel.z) * a; if (k === pula && me.onGround) { me.vel.y = PULO; me.onGround = false; saiu = true; } api.moveBody(me, dt); if (me.onGround && k > (pula ?? 0) && (saiu || k > 17)) break; if (me.pos.y < -20) return null; }
  return me.onGround ? [me.pos.x, me.pos.y, me.pos.z] : null;
}
const salto = (a, b) => Math.hypot(b[0] - a[0], b[2] - a[2]) > .36 || Math.abs(b[1] - a[1]) > .5;
function rota(R, fim, nao) { // do lugar da história até a beira com o menor número de pulos e quedas
  const { nos, saida } = R, C = new Map(), pai = new Map(); let L = R.sem.filter(i => { if (C.has(i)) return false; C.set(i, 0); return true; }), c = 0;
  while (L.length) { const D = []; for (let q = 0; q < L.length; q++) { const i = L[q]; if (C.get(i) !== c) continue; if (i === fim) { const T = []; for (let k = i; k !== undefined; k = pai.get(k)) T.push(nos[k]); return T.reverse(); } for (const j of saida[i] || []) { const p = salto(nos[i], nos[j]) ? 1 : 0; if (p && nao.has(i + '>' + j)) continue; if ((C.get(j) ?? 1e9) > c + p) { C.set(j, c + p); pai.set(j, i); (p ? D : L).push(j); } } } L = D; c++; }
  return null;
}
function refaz(R, i) { // repete com a física do jogo cada pulo e cada queda do caminho até a beira; se um não sai, tenta outro caminho
  const nao = new Set(), feito = new Set(); let falha = null;
  for (let vez = 0; vez < 40; vez++) { const L = rota(R, i, nao); if (!L) return { falha }; let ruim = null;
    for (let k = 1; k < L.length && !ruim; k++) { const a = L[k - 1], b = L[k], e = R.nos.indexOf(a) + '>' + R.nos.indexOf(b); if (!salto(a, b) || feito.has(e)) continue; const dx = b[0] - a[0], dz = b[2] - a[2]; let ok = false; const g0 = Math.atan2(dz, dx);
      for (const g of [0, .2, -.2, .45, -.45, .8, -.8]) for (const [v, pu] of [[7.4, 1], [5.1, 1], [3, 1], [5.1, null], [3, null], [2.1, 1], [7.4, 5]]) for (const fr of [999, 20, 10]) { if (ok) break; const p = voo(a, Math.cos(g0 + g), Math.sin(g0 + g), v, pu, api.blockedAt(a[0], a[1] + .01, a[2], 1.8) ? 1.25 : 1.8, fr), l = p && Math.hypot(p[0] - b[0], p[2] - b[2]); ok = !!p && Math.abs(p[1] - b[1]) < .06 && l < (b[1] > .3 ? 1.6 : 1); }
      if (ok) feito.add(e); else { ruim = e; falha = [a, b].map(p => p.map(v => +v.toFixed(2))); } }
    if (!ruim) return { falha: null, caminho: L.filter((p, k) => !k || k === L.length - 1 || salto(L[k - 1], p) || salto(p, L[k + 1])).map(p => p.map(v => +v.toFixed(2))) }; nao.add(ruim); }
  return { falha };
}
export function confere(f, R, g, teto = 700) { // { entra, sai }: entra = o salto que cai na ilha; sai = achou volta
  poeCOL(f); const dentro = new Set(g.L.map(i => chave(...R.nos[i]))), D16 = Array.from({ length: 16 }, (_, i) => [Math.cos(i * Math.PI / 8), Math.sin(i * Math.PI / 8)]);
  const classe = p => { const i = R.idx.get(chave(...p)); if (i !== undefined && R.vez[i] === R.N) return R.B[i] ? 'fora' : dentro.has(chave(...p)) ? 'ilha' : 'outra'; for (const [a, b] of [[S, 0], [-S, 0], [0, S], [0, -S], [S, S], [-S, S], [S, -S], [-S, -S]]) { const j = R.idx.get(chave(p[0] + a, p[1], p[2] + b)); if (j !== undefined && R.vez[j] === R.N) return R.B[j] ? 'fora' : dentro.has(chave(...R.nos[j])) ? 'ilha' : 'outra'; } return '?'; };
  let entra = null; const E = g.entradas, passoE = Math.max(1, Math.floor(E.length / 40)); for (let q = 0; q < E.length && !entra; q += passoE) { const a = R.nos[E[q][0]], b = R.nos[E[q][1]], l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, U = [[(b[0] - a[0]) / l, (b[2] - a[2]) / l], ...D16.filter(u => u[0] * (b[0] - a[0]) + u[1] * (b[2] - a[2]) >= .3 * l)]; if (api.blockedAt(a[0], a[1] + .01, a[2], 1.25)) continue; const h = api.blockedAt(a[0], a[1] + .01, a[2], 1.8) ? 1.25 : 1.8;
    for (const u of U) for (const [v, pu] of [[7.4, 1], [5.1, 1], [2.5, 1], [5.1, null], [2, null], [7.4, 6]]) for (const fr of [999, 14]) { if (entra) break; const p = voo(a, u[0], u[1], v, pu, h, fr); if (p && classe(p) === 'ilha') entra = { i: E[q][0], de: a.map(t => +t.toFixed(2)), cai: p.map(t => +t.toFixed(2)) }; } }
  if (!entra) return { entra: null, sai: null }; const T0 = refaz(R, entra.i); const Q = [entra.cai], viu = new Set([chave(...entra.cai)]); let sai = null;
  for (let q = 0; q < Q.length && q < teto && !sai; q++) { const h = api.blockedAt(Q[q][0], Q[q][1] + .01, Q[q][2], 1.8) ? 1.25 : 1.8; for (const u of D16) for (const [v, pu] of [[7.4, 1], [5.1, null], [5.1, 1], [7.4, 8], [2.1, null]]) { const p = voo(Q[q], u[0], u[1], v, pu, v < 3 ? 1.25 : h, 999); if (!p) { if (!sai && api.me.pos.y < -20) sai = 'cai do mapa e volta ao ponto salvo'; continue; } if (classe(p) === 'fora') { sai = p.map(t => +t.toFixed(2)); break; } const k = chave(...p); if (!viu.has(k)) { viu.add(k); Q.splice(q + 1 + Math.floor((Q.length - q) * ((q * 7919 % 97) / 97)), 0, p); } } }
  return { entra, sai, perna: T0.falha, caminho: T0.caminho, andou: viu.size };
}
const cobre = (a, b) => { const m = (p, q) => Math.max(0, Math.min(p[1], q[1]) - Math.max(p[0], q[0])), A = r => Math.max(.1, r[1] - r[0]); return a.mapa === b.mapa && m(a.x, b.x) * m(a.z, b.z) > .5 * Math.max(A(a.x) * A(a.z), A(b.x) * A(b.z)); };
export async function procura(n, parte, log) { // ilhas de uma parte; a mesma em várias etapas sai uma vez só
  const t0 = Date.now(), { fotos: F, falta, etapas } = await fotos(n, parte), t1 = Date.now(), L = [], duvida = [], K = {}; let nos = 0, soltas = 0;
  for (const f of F) { const R = ilhas(f, K[f.mapa] ||= {}); nos += R.n; if (!R.sementes) soltas++;
    for (const g of R.grupos) { const a = L.find(a => cobre(a, { mapa: f.mapa, x: g.x, z: g.z })); if (a) { for (const e of f.etapas) a.etapas.add(e); continue; }
      const c = confere(f, R, g), i = { mapa: f.mapa, etapas: new Set(f.etapas), x: g.x, y: g.y, z: g.z, m2: +(g.L.length * S * S).toFixed(1), de: c.entra?.de, cai: c.entra?.cai, sai: c.sai, perna: c.perna, caminho: c.caminho }; log?.(JSON.stringify({ ...i, etapas: [...f.etapas] })); if (c.entra && !c.sai && !c.perna) L.push(i); else if (!duvida.some(d => cobre(d, i))) duvida.push({ ...i, etapas: [...f.etapas] }); } }
  return { ilhas: L.map(a => ({ ...a, etapas: [...a.etapas] })), duvida, fotos: F.length, etapas, falta, nos, soltas, ms: [t1 - t0, Date.now() - t1] };
}
// cada grupo de partes num processo leve à parte: as doze saem no tempo da mais pesada (a DOIS, que tem a Vila)
export const emParalelo = partes => { const w = new Worker(new URL(import.meta.url), { workerData: { ilhas: partes }, resourceLimits: { maxOldGenerationSizeMb: 4096 } }), P = new Map(partes.map(n => [n, Promise.withResolvers()])); w.on('message', ({ n, r, erro }) => erro ? P.get(n).reject(new Error(erro)) : P.get(n).resolve(r)); w.on('error', e => { for (const p of P.values()) p.reject(e); }); for (const p of P.values()) p.promise.catch(() => { }); return new Map([...P].map(([n, p]) => [n, p.promise])); };
if (!isMainThread && workerData?.ilhas) { for (const n of workerData.ilhas) try { parentPort.postMessage({ n, r: await procura(n) }); } catch (e) { parentPort.postMessage({ n, erro: String(e?.stack || e) }); } process.exit(); }
