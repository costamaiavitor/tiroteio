// Apoio dos testes das bordas dos mapas: de onde um jogador consegue sair da área jogável.
//
// alcance(T, v): conta estática (rápida, sem física) a partir do chão onde se anda. O chão vira uma grade de 0,5 m (célula bloqueada por
// caixa entre 0,5 e 1,7 m de altura) separada em pedaços; "dentro" é o pedaço com spawn (PvP: dentro do retângulo w x d; Zumbi: com alguma
// área do mapa, as portas fechadas não contam). As superfícies são os topos de caixa sem nada a menos de 1,8 m em cima. Do chão se sobe numa
// caixa de até 1,7 m (pulo de 1,21 m + degrau; no Zumbi até 1,21 m: acima disso a caixa é parede, zHigh), de uma superfície se pula para outra até 1,21 m mais alta dentro do alcance do pulo
// correndo a v m/s (mais 2 raios do jogador), e de cada superfície alcançada se cai no chão em volta (até 7 m), desde que nada mais alto que
// o pulo fique no caminho. Saída = cair num chão "de fora" ou onde não há chão. Exagera de propósito (não olha teto, pula sempre com a
// velocidade cheia): o que ela não acha, a física também não faz.
//
// alcance(T, v, { areas: true }) (Zumbi): também, de cada pedaço de chão com área (portas fechadas), as áreas de outros pedaços que se
// alcançam subindo nas coisas (pularia uma porta paga): res.areas = [{ k: 'B->F', cam: [área, caixas..., área, [x, z] onde cai] }]. Aqui
// a passagem para outro pedaço (chão -> caixa, caixa -> caixa, caixa -> chão) exige o caminho livre (nada mais alto que o pulo no meio),
// senão toda caixa perto de um muro "atravessaria" o muro. res.altos: os topos acima de 2 m alcançados (diagnóstico).
//
// pertoDaBorda(T, v): (mapas com muro de borda, que fica fora do retângulo w x d) qualquer topo dentro do mapa, alcançável ou não, de onde
// um pulo chega em cima da borda (como a laje da Favela, que não se alcança dos spawns mas ficava a 0,75 m da borda).
export const alcance = (T, V, O = {}) => {
  const M = T.curMap(), COL = T.COL(), zm = !!M.zombie, v = V || (zm ? 8 : 6.4), JV = 7.3, G = 22, PR = .34, JH = JV * JV / (2 * G);
  const reach = dy => { const disc = JV * JV - 2 * G * dy; if (disc < 0) return -1; return v * (JV + Math.sqrt(disc)) / G + 2 * PR; };
  const fl = COL.filter(b => b.maxY <= .05 && b.maxY > -.1 && b.minY < -.5);
  const X0 = Math.min(...fl.map(b => b.minX)) - 8, X1 = Math.max(...fl.map(b => b.maxX)) + 8, Z0 = Math.min(...fl.map(b => b.minZ)) - 8, Z1 = Math.max(...fl.map(b => b.maxZ)) + 8;
  const r = .5, NX = Math.ceil((X1 - X0) / r), NZ = Math.ceil((Z1 - Z0) / r), cell = new Int32Array(NX * NZ); // -2 vazio, -1 bloqueado, >=0 componente
  const cx = x => Math.floor((x - X0) / r), cz = z => Math.floor((z - Z0) / r), wx = i => X0 + (i + .5) * r, wz = k => Z0 + (k + .5) * r;
  cell.fill(-2);
  for (const b of fl) for (let k = Math.max(0, cz(b.minZ)); k <= Math.min(NZ - 1, cz(b.maxZ)); k++) for (let i = Math.max(0, cx(b.minX)); i <= Math.min(NX - 1, cx(b.maxX)); i++) cell[k * NX + i] = 0;
  for (const b of COL) { if (!(b.maxY > .5 && b.minY < 1.7)) continue; if (b.maxY <= .05) continue;
    for (let k = Math.max(0, cz(b.minZ - PR)); k <= Math.min(NZ - 1, cz(b.maxZ + PR)); k++) for (let i = Math.max(0, cx(b.minX - PR)); i <= Math.min(NX - 1, cx(b.maxX + PR)); i++) if (cell[k * NX + i] === 0) cell[k * NX + i] = -1; }
  // componentes do chão
  let nc = 0; const comp = new Int32Array(NX * NZ).fill(-1), csz = [], q = new Int32Array(NX * NZ);
  for (let s = 0; s < NX * NZ; s++) { if (cell[s] !== 0 || comp[s] >= 0) continue; let h = 0, t = 0; q[t++] = s; comp[s] = nc;
    while (h < t) { const c = q[h++], i = c % NX, k = (c / NX) | 0; for (const [di, dk] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const i2 = i + di, k2 = k + dk; if (i2 < 0 || k2 < 0 || i2 >= NX || k2 >= NZ) continue; const c2 = k2 * NX + i2; if (cell[c2] === 0 && comp[c2] < 0) { comp[c2] = nc; q[t++] = c2; } } }
    csz.push(t); nc++; }
  // dentro: componente com spawn, ou (zumbi) com algum ponto de área; (PvP) dentro do retângulo w x d
  const dentro = new Uint8Array(nc), sp = [...(M.spawns || []), ...(M.spawnsB || [])];
  for (const [x, z] of sp) { const c = comp[cz(z) * NX + cx(x)]; if (c >= 0) dentro[c] = 1; }
  if (zm && M.z?.zoneAt) for (let s = 0; s < NX * NZ; s++) { const c = comp[s]; if (c >= 0 && !dentro[c] && (csz[c] < 4000 || s % 7 === 0) && M.z.zoneAt(wx(s % NX), wz((s / NX) | 0))) dentro[c] = 1; } // pedaço pequeno: célula a célula
  if (!zm) for (let s = 0; s < NX * NZ; s++) if (comp[s] >= 0 && Math.abs(wx(s % NX)) < M.w / 2 && Math.abs(wz((s / NX) | 0)) < M.d / 2) dentro[comp[s]] = 1;
  // superfícies
  const tops = COL.filter(b => b.maxY > .5 && b.maxY - b.minY < 60 && !(b.ns && b.minY < .1)).filter(b =>
    !COL.some(o => o !== b && o.minY >= b.maxY - .01 && o.minY < b.maxY + 1.8 && o.minX <= b.minX + .3 && o.maxX >= b.maxX - .3 && o.minZ <= b.minZ + .3 && o.maxZ >= b.maxZ - .3));
  const gap = (a, b) => Math.hypot(Math.max(0, a.minX - b.maxX, b.minX - a.maxX), Math.max(0, a.minZ - b.maxZ, b.minZ - a.maxZ));
  const anel = (b, R, fn) => { for (let k = Math.max(0, cz(b.minZ - R)); k <= Math.min(NZ - 1, cz(b.maxZ + R)); k++) for (let i = Math.max(0, cx(b.minX - R)); i <= Math.min(NX - 1, cx(b.maxX + R)); i++) {
    const x = wx(i), z = wz(k), d = Math.hypot(Math.max(0, b.minX - x, x - b.maxX), Math.max(0, b.minZ - z, z - b.maxZ)); if (d <= R && fn(k * NX + i, x, z) === false) return; } };
  // BFS: nós = componentes (0..nc-1) e caixas (nc + j)
  let vis, de, Q; const onde = []; const inicia = cs => { vis = new Uint8Array(nc + tops.length); de = new Int32Array(nc + tops.length).fill(-1); Q = []; for (const c of cs) { vis[c] = 1; Q.push(c); } };
  const ini = []; for (let c = 0; c < nc; c++) if (dentro[c] && csz[c] > 4) ini.push(c);
  // grade de caixas por célula de 8 m para achar vizinhas
  const GB = new Map(), gk = (i, k) => i + ',' + k; tops.forEach((b, j) => { for (let i = Math.floor(b.minX / 8); i <= Math.floor(b.maxX / 8); i++) for (let k = Math.floor(b.minZ / 8); k <= Math.floor(b.maxZ / 8); k++) { const a = GB.get(gk(i, k)); if (a) a.push(j); else GB.set(gk(i, k), [j]); } });
  const viz = b => { const s = new Set(); for (let i = Math.floor((b.minX - 7) / 8); i <= Math.floor((b.maxX + 7) / 8); i++) for (let k = Math.floor((b.minZ - 7) / 8); k <= Math.floor((b.maxZ + 7) / 8); k++) for (const j of GB.get(gk(i, k)) || []) s.add(j); return s; };
  // chão -> caixa baixa (pulo do chão)
  const baixa = tops.map((b, j) => j).filter(j => tops[j].maxY <= JH + (zm ? 0 : .5)); // Zumbi: caixa acima de 1,21 m é parede para o jogador (zHigh: sem degrau)
  const GA = new Map(); COL.forEach(o => { if (o.maxY <= .05) return; for (let i = Math.floor(o.minX / 4); i <= Math.floor(o.maxX / 4); i++) for (let k = Math.floor(o.minZ / 4); k <= Math.floor(o.maxZ / 4); k++) { const a = GA.get(gk(i, k)); if (a) a.push(o); else GA.set(gk(i, k), [o]); } });
  const livre = (b, x, z, t) => { // do ponto da caixa mais perto até (x, z), nada mais alto que o pulo no caminho
    const px = Math.min(Math.max(x, b.minX), b.maxX), pz = Math.min(Math.max(z, b.minZ), b.maxZ), L = Math.hypot(x - px, z - pz), n = Math.ceil(L / .2);
    for (let m = 1; m <= n; m++) { const u = px + (x - px) * m / n, w = pz + (z - pz) * m / n; for (const o of GA.get(gk(Math.floor(u / 4), Math.floor(w / 4))) || []) if (o !== b && o !== t && u > o.minX - PR && u < o.maxX + PR && w > o.minZ - PR && w < o.maxZ + PR && o.maxY > b.maxY + JH - .02 && o.minY < b.maxY + 1.8) return false; }
    return true; };
  const salto = (b, t, R) => { // entre áreas: de um ponto de b a um de t (cantos, meios dos lados e centro de cada um, e o mais perto no outro), a no máximo R e com o caminho livre
    const pts = o => { const xs = [o.minX, (o.minX + o.maxX) / 2, o.maxX], zs = [o.minZ, (o.minZ + o.maxZ) / 2, o.maxZ], L = []; for (const x of xs) for (const z of zs) L.push([x, z]); return L; };
    const cl = (o, x, z) => [Math.min(Math.max(x, o.minX), o.maxX), Math.min(Math.max(z, o.minZ), o.maxZ)];
    const pares = [...pts(b).map(([x, z]) => cl(t, x, z)), ...pts(t)];
    for (const [qx, qz] of pares) { const [px, pz] = cl(b, qx, qz); if (Math.hypot(qx - px, qz - pz) <= R && livre(b, qx, qz, t)) return true; }
    return false; };
  const compPerto = new Map(); for (const j of baixa) { const b = tops[j], R = reach(Math.max(0, b.maxY - (zm ? 0 : .5))), cs = new Set(); anel(b, R, (s, x, z) => { if (comp[s] >= 0 && !cs.has(comp[s]) && (!O.areas || livre(b, x, z))) cs.add(comp[s]); }); compPerto.set(j, cs); } // entre áreas: só com o caminho livre (sem parede no meio)
  const anda = () => { const saidas = [];
  for (let h = 0; h < Q.length; h++) {
    const n = Q[h];
    if (n < nc) { for (const j of baixa) if (!vis[nc + j] && compPerto.get(j).has(n)) { vis[nc + j] = 1; de[nc + j] = n; Q.push(nc + j); } continue; }
    const b = tops[n - nc];
    for (const j of viz(b)) { const t = tops[j]; if (vis[nc + j]) continue; const R = reach(t.maxY - b.maxY); if (R > 0 && gap(b, t) <= Math.min(R, 7) && (!O.areas || salto(b, t, Math.min(R, 7)))) { vis[nc + j] = 1; de[nc + j] = n; Q.push(nc + j); } }
    let fora = null; anel(b, Math.min(7, reach(-b.maxY)), (s, x, z) => { const c = cell[s] === -2 ? -2 : comp[s]; if ((c === -2 || (c >= 0 && !dentro[c])) && livre(b, x, z)) { fora = [+x.toFixed(1), +z.toFixed(1), c === -2 ? 'vazio' : 'chao' + c]; return false; } if (c >= 0 && !vis[c] && (!O.areas || livre(b, x, z))) { vis[c] = 1; de[c] = n; Q.push(c); onde[c] = [+x.toFixed(1), +z.toFixed(1)]; } });
    if (fora) { const cam = []; for (let m = n; m >= 0 && cam.length < 12; m = de[m]) cam.push(m < nc ? 'c' + m : tops[m - nc] && [tops[m - nc].minX, tops[m - nc].maxX, tops[m - nc].maxY, tops[m - nc].minZ, tops[m - nc].maxZ].map(u => +u.toFixed(1))); saidas.push({ fora, cam }); }
  } return saidas; };
  inicia(ini); const saidas = anda();
  const fc = []; for (let c = 0; c < nc; c++) if (!dentro[c] && csz[c] > 40) { let s = comp.indexOf(c); fc.push([c, csz[c], +wx(s % NX).toFixed(1), +wz((s / NX) | 0).toFixed(1)]); }
  const res = { nc, dentro: [...dentro].filter(Boolean).length, tops: tops.length, alc: [...vis].slice(nc).filter(Boolean).length, saidas: saidas.slice(0, 60), ns: saidas.length, fc: fc.slice(0, 30), alto: Math.max(...tops.filter((b, j) => vis[nc + j]).map(b => b.maxY)) };
  if (O.areas && zm && M.z?.zoneAt) { // Zumbi: de cada pedaço de chão (portas fechadas), que área de outro pedaço se alcança subindo nas coisas (pula uma porta paga)
    res.altos = tops.filter((b, j) => vis[nc + j] && b.maxY > 2).map(b => [b.minX, b.maxX, b.maxY, b.minZ, b.maxZ].map(u => +u.toFixed(1))); // diagnóstico: topos altos alcançados
    const cnt = Array.from({ length: nc }, () => ({}));
    for (let s = 0; s < NX * NZ; s++) { const c = comp[s]; if (c < 0 || !dentro[c] || csz[c] <= 40) continue; const id = M.z.zoneAt(wx(s % NX), wz((s / NX) | 0)); if (id) cnt[c][id] = (cnt[c][id] || 0) + 1; }
    const zonas = cnt.map((o, c) => Object.keys(o).filter(k => o[k] >= csz[c] * .15).sort());
    const pares = new Map();
    for (let c = 0; c < nc; c++) { if (!zonas[c].length) continue; inicia([c]); anda();
      for (let c2 = 0; c2 < nc; c2++) { if (c2 === c || !vis[c2] || !zonas[c2].length || zonas[c2].every(k => zonas[c].includes(k))) continue;
        const k = zonas[c].join('') + '->' + zonas[c2].join(''); if (pares.has(k)) continue;
        const cam = []; for (let m = c2; m >= 0 && cam.length < 12; m = de[m]) cam.push(m < nc ? zonas[m].join('') || 'c' + m : [tops[m - nc].minX, tops[m - nc].maxX, tops[m - nc].maxY, tops[m - nc].minZ, tops[m - nc].maxZ].map(u => +u.toFixed(1)));
        pares.set(k, [...cam.reverse(), onde[c2]]); } }
    res.areas = [...pares].map(([k, cam]) => ({ k, cam })); res.zonas = zonas.map((z, c) => z.length ? z.join('') + ':' + csz[c] : '').filter(Boolean);
  }
  return res;
};

export const pertoDaBorda = (T, v) => {
  const M = T.curMap(), COL = T.COL(), w = M.w / 2, d = M.d / 2, JV = 7.3, G = 22, PR = .34;
  const reach = dy => { const disc = JV * JV - 2 * G * dy; if (disc < 0) return -1; return v * (JV + Math.sqrt(disc)) / G + 2 * PR; };
  const fora = b => b.minX >= w - .01 || b.maxX <= -w + .01 || b.minZ >= d - .01 || b.maxZ <= -d + .01;
  const bord = COL.filter(b => fora(b) && b.maxY > .05), out = [];
  const topo = W => Math.max(...bord.filter(o => o.minX < W.maxX && o.maxX > W.minX && o.minZ < W.maxZ && o.maxZ > W.minZ && o.minY <= W.maxY + .01 && o.maxY >= W.maxY).map(o => o.maxY)); // a tampa empilhada conta
  for (const b of COL) {
    if (fora(b) || b.maxY <= .05 || COL.some(o => o !== b && o.minY >= b.maxY - .01 && o.minY < b.maxY + 1.8 && o.minX <= b.minX + .3 && o.maxX >= b.maxX - .3 && o.minZ <= b.minZ + .3 && o.maxZ >= b.maxZ - .3)) continue;
    for (const W of bord) {
      const g = Math.hypot(Math.max(0, W.minX - b.maxX, b.minX - W.maxX), Math.max(0, W.minZ - b.maxZ, b.minZ - W.maxZ)), R = reach(topo(W) - b.maxY);
      if (R > 0 && g <= R) out.push([b.minX, b.maxX, b.maxY, b.minZ, b.maxZ, '->', W.minX, W.maxX, topo(W), W.minZ, W.maxZ].map(u => typeof u === 'number' ? +u.toFixed(2) : u));
    }
  }
  return { bordas: bord.length, perto: out };
};
