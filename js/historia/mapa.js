// Mapa da história: o mapa do jogo com caixas e enfeites a mais. Nunca altera o objeto original de MAPS.
// def: { base, regime, extras(k) -> caixas [B(...)], tira(b) -> bool, tema, ceu: { sky, skyTop, fog, hemi, sun... }, lanterna, decora(d), arma, alvo }
export function derivaMapa(api, def, M0) {
  if (!def) return M0;
  const kit = { B: api.B, casa: api.casa, border: api.border, floor: api.floor, stairs: api.stairs, mir: api.mir };
  return { ...M0, ...(def.tam || {}), ...(def.sombra ? { shAlto: def.sombra } : {}), ...(def.ceu || {}), lanterna: !!def.lanterna, theme: { ...M0.theme, ...(def.tema || {}) },
    boxes: () => { const L = M0.boxes(); return [...(def.tira ? L.filter(b => !def.tira(b)) : L), ...(def.extras?.(kit) || [])]; },
    trees: def.semArvores ? undefined : M0.trees,
    build: M => { M0.build?.(M); if (def.decora) { const d = enfeites(api); def.decora(d); api.world.add(d.g); d.g.traverse(o => { if (o.isMesh) o.userData.own = true; }); juntaBrilho(api, d.g); api.mergeParts(d.g); } /* own: o disposeGroup do jogo solta o material (e a textura tmp) na troca de mapa */ } };
}
// peças com brilho do mesmo material viram uma malha só (o mergeParts do jogo só junta as lisas): a cobertura da DOZE cai de 84 para 7 chamadas de desenho
export function juntaBrilho(api, g) {
  const G = new Map(); for (const m of g.children) if (m.isMesh && !m.userData.dyn && !m.children.length && !m.material.map && !m.material.transparent && m.material.emissive?.getHex()) { const k = [m.material.type, m.material.color.getHex(), m.material.emissive.getHex(), m.material.emissiveIntensity, m.material.side].join() + '|' + m.castShadow + m.receiveShadow; (G.get(k) || G.set(k, []).get(k)).push(m); }
  for (const L of G.values()) { if (L.length < 2) continue; for (const m of L) m.updateMatrix(); const n = new api.THREE.Mesh(api.mergeMeshes(L, L.map(m => m.matrix), false, true), L[0].material); n.castShadow = L[0].castShadow; n.receiveShadow = L[0].receiveShadow; n.userData.own = true; for (const m of L) { g.remove(m); m.geometry.dispose(); } g.add(n); }
}
// enfeites: peças simples de caixa e cilindro, juntadas por material (poucas chamadas de desenho)
export function enfeites(api) {
  const { THREE } = api, g = new THREE.Group(), mats = new Map();
  const mat = (cor, brilho) => { const k = cor + '|' + (brilho || 0); let m = mats.get(k); if (!m) { m = new THREE.MeshLambertMaterial({ color: cor }); if (brilho) { m.emissive = new THREE.Color(cor); m.emissiveIntensity = brilho; m.color.multiplyScalar(1 - .7 * Math.min(1, brilho)); /* sol e brilho somados estouravam o bloom do Alto e cobriam placas e gente */ } mats.set(k, m); } return m; };
  const col = (x, z, w, d, y0, y1, livre) => api.COL.push({ minX: x - w / 2, maxX: x + w / 2, minY: y0, maxY: y1, minZ: z - d / 2, maxZ: z + d / 2, ...(livre ? { livre: 1 } : {}) });
  const D = { g, THREE, mat, colisor: col, vidro: new THREE.MeshLambertMaterial({ color: 0xcfe8ee, transparent: true, opacity: .22 }),
    // caixa com a base em y; op: { gira, brilho, solido, sombra }
    caixa(x, y, z, w, h, d, cor, op = {}) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(cor, op.brilho)); m.position.set(x, y + h / 2, z); if (op.gira) m.rotation.y = op.gira; if (op.incl) m.rotation.z = op.incl; m.castShadow = op.sombra !== false; m.receiveShadow = true; g.add(m); if (op.solido) col(x, z, w, d, y, y + h, true); return m; },
    tubo(x, y, z, r, h, cor, op = {}) { const m = new THREE.Mesh(new THREE.CylinderGeometry(op.r2 ?? r, r, h, op.lados || 12), mat(cor, op.brilho)); m.position.set(x, y + h / 2, z); if (op.rx) m.rotation.x = op.rx; if (op.rz) m.rotation.z = op.rz; m.castShadow = true; g.add(m); if (op.solido) col(x, z, r * 1.8, r * 1.8, y, y + h, true); return m; },
    bola(x, y, z, r, cor, op = {}) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), mat(cor, op.brilho)); m.position.set(x, y, z); if (op.sy) m.scale.y = op.sy; g.add(m); return m; },
    // placa com texto (w×h em metros), virada para gira (0 = lê-se de quem olha para -z)
    placa(x, y, z, w, h, txt, op = {}) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: texto(txt, w, h, op), transparent: !!op.vazado, side: op.dupla ? THREE.DoubleSide : THREE.FrontSide })); if (op.brilho) { m.material.emissive = new THREE.Color(0xffffff); m.material.emissiveMap = m.material.map; m.material.emissiveIntensity = op.brilho; } m.position.set(x, y, z); m.rotation.y = op.gira || 0; g.add(m); return m; },
    // quadro pintado em pixel (w×h em metros, pm = pixels por metro): pinta(R, W, H) com R(cor, x, y, w, h). gira como na placa; deita = no chão
    quadro(x, y, z, w, h, pinta, op = {}) { const c = document.createElement('canvas'), pm = op.pm || 16; c.width = Math.round(w * pm); c.height = Math.round(h * pm); const q = c.getContext('2d'); pinta((cor, X, Y, W = 1, H = 1) => { q.fillStyle = cor; q.fillRect(X | 0, Y | 0, W | 0, H | 0); }, c.width, c.height, q); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter; t.anisotropy = 4; t.userData = { tmp: true };
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: t, transparent: !!op.vazado, side: op.dupla ? THREE.DoubleSide : THREE.FrontSide })); if (op.brilho) { m.material.emissive = new THREE.Color(0xffffff); m.material.emissiveMap = t; m.material.emissiveIntensity = op.brilho; } m.position.set(x, y, z); if (op.deita) m.rotation.x = -Math.PI / 2; else m.rotation.y = op.gira || 0; m.receiveShadow = true; g.add(m); return m; },
  };
  function texto(txt, w, h, op) { const c = document.createElement('canvas'), H = 128 * Math.max(1, Math.min(4, Math.round(h * 2))); c.height = H; c.width = Math.max(32, Math.min(1024, Math.round(H * w / h))); const q = c.getContext('2d'); if (!op.vazado) { q.fillStyle = op.fundo || '#1b1d21'; q.fillRect(0, 0, c.width, c.height); if (op.borda) { q.strokeStyle = op.borda; q.lineWidth = H * .05; q.strokeRect(H * .05, H * .05, c.width - H * .1, H * .9); } }
    const L = String(txt).split('\n'); let f = H * .74 / L.length; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = op.cor || '#ffb020'; const fam = op.fonte || '600 {px}px Teko, Rajdhani, sans-serif'; q.font = fam.replace('{px}', f); const mw = Math.max(...L.map(s => q.measureText(s).width)); if (mw > c.width * .9) { f *= c.width * .9 / mw; q.font = fam.replace('{px}', f); } L.forEach((s, i) => q.fillText(s, c.width / 2, c.height / 2 + (i - (L.length - 1) / 2) * f * 1.05 + f * .06)); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.userData = { tmp: true }; return t; }
  return D;
}
