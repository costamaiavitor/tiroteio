// O bairro que se mexe e faz barulho: sons de lugar, chão que muda o passo, pombos que fogem, roupa ao vento, folhas e fumaça.
// Roda em cada computador (anfitrião e amigo) pelo gancho `vida` do mapa: nada disso passa pela rede nem conta como personagem.
import { VARAIS } from './p01-vila.js';
// [som, x, y, z, alcance, intervalo mínimo, máximo, 0 = sempre, 1 = só de dia, 2 = só à noite]
const SONS = [
  ['hsAve', -10, 5, 36, 30, 2.5, 7, 1], ['hsAve', 14, 7, 60, 30, 2, 6, 1], ['hsAve', -38, 5, 62, 30, 3, 8, 1], ['hsAve', 52, 5, 24, 28, 3, 9, 1], ['hsAve', 78, 5, -20, 30, 3, 8, 1], ['hsAve', -17, 4, 11, 24, 4, 10, 1],
  ['hsAgua', -14, 1, 42, 17, 1.5, 1.6, 0], ['hsAgua', -87, 0, 0, 24, 1.5, 1.7, 0], ['hsAgua', -87, 0, 30, 24, 1.6, 1.8, 0], ['hsAgua', -87, 0, -40, 24, 1.6, 1.8, 0],
  ['hsDomino', -18, 1, 52, 16, 2, 6, 1], ['hsMartelo', -10, 1, 13, 26, 5, 14, 1], ['hsBola', -64, 0, 52, 32, 3, 9, 1], ['hsFeira', 48, 1, -9, 26, 2.2, 5, 1], ['hsForno', 46, 1, 28, 12, 3, 6, 0], ['hsTesoura', 43, 1, 50, 11, 1.4, 4, 1], ['hsMaquina', 44, 1, 62, 11, 3, 7, 1],
  ['hsPano', -51, 4, 0, 15, 2, 5, 0], ['hsPano', -65, 4, 0, 15, 2, 5, 0], ['hsPano', -78, 4, 0, 15, 2, 5, 0], ['hsLata', -56, 2, -46, 30, 6, 15, 0], ['hsSinoLonge', -14, 6, 70, 90, 55, 90, 1], ['hsTrem', 90, 1, 78, 130, 70, 120, 0], ['hsLatido', 30, 0, 74, 34, 14, 30, 0], ['hsVozes', 68, 3, 38, 22, 7, 14, 2],
  ['hsGrilo', -20, 0, 40, 30, 1.2, 2.6, 2], ['hsGrilo', 20, 0, 60, 30, 1.4, 3, 2], ['hsGrilo', -18, 0, 8, 26, 1.4, 3, 2], ['hsGrilo', 62, 0, 22, 30, 1.4, 3, 2], ['hsZumbido', 9, 8, -21, 26, 1.7, 1.8, 0],
];
const den = (x, z, a, b, w, d) => Math.abs(x - a) < w / 2 && Math.abs(z - b) < d / 2;
// que chão é este? devolve o nome do som do passo
export function piso(x, y, z) {
  if (y > 2.6) return 'hsPassoMadeira'; if (den(x, z, -87, 0, 8, 166)) return Math.abs(z) < 3 ? 'hsPassoMadeira' : 'hsPassoAgua'; if (Math.abs(z - 78.4) < 2.4) return y > .9 ? 'hsPassoMadeira' : 'hsPassoPedra';
  if (den(x, z, 43, 45, 10, 40) || den(x, z, 66, 13, 12, 10) || den(x, z, -64, 30, 30, 9) || den(x, z, 7, 13, 14, 8) || den(x, z, -77, 42, 5, 5)) return 'hsPassoMadeira';
  for (const [a, b, w, d] of [[-60, 0, 66, 12.6], [58, 0, 62, 12.6], [0, 28, 60, 11.6], [-30.5, 0, 11.6, 160], [30.5, 25, 11.6, 110], [46, 68.6, 90, 8], [-64, 52, 31, 19], [0, 50, 47, 32]]) if (den(x, z, a, b, w, d)) return 'hsPassoDuro';
  return den(x, z, -56, -52, 56, 56) || den(x, z, 48, -9.4, 26, 14) || den(x, z, -60, 0, 50, 34) ? 'hsPassoTerra' : 'hsPassoGrama';
}
export function vida(noite) { // devolve { monta(D), quadro(api, dt) }
  let P = [], R = [], F = [], C = [], Q = [], I = null, t = 0, tema = 9; const S = SONS.filter(s => s[7] === 0 || s[7] === (noite ? 2 : 1)).map(s => ({ s, t: Math.random() * s[6] }));
  return {
    monta(D) {
      P = []; R = []; F = []; C = []; t = 0; I?.dispose(); Q = []; const T = D.THREE, solto = (x, y, z, w, h, d, cor) => { const m = new T.Object3D(); m.position.set(x, y, z); m.tam = [w, h, d]; m.k = 1; m.cor = cor; Q.push(m); return m; }; // tudo o que se mexe sai numa malha só
      if (!noite) for (let i = 0; i < 16; i++) { const x = (i < 11 ? -8 : 44) + (i * 5.3) % (i < 11 ? 15 : 8), z = i < 11 ? 39 + (i * 3.1) % 6 : 2 + (i * 1.7) % 3; P.push({ m: [solto(x, .06, z, .14, .14, .26, i % 3 ? 0x8a94a0 : 0xd8d4cc), solto(x, .18, z + .13, .09, .1, .09, 0x5a6a7a), solto(x, .13, z, .5, .03, .16, 0x747f8c)], x, z, y: 0, gx: x, gz: z, f: Math.random() * 6, v: 0 }); }
      for (const [x, y, L] of VARAIS) L.forEach((c, i) => { if (c) { const a = 1 + (i % 2) * .15, m = solto(x, y - a / 2, -6.4 + i * 1.65, .05, a, 1, c); R.push({ m, x, y, a: a / 2, f: i * .7 + x }); } });
      for (let i = 0; i < 26; i++) F.push({ m: solto(0, -5, 0, .1, .015, .07, noite ? 0xffe9a0 : [0xc98a3a, 0x8fa84a, 0xb8602f][i % 3]), x: 0, y: -1, z: 0, f: i });
      for (let i = 0; i < 9; i++) C.push({ m: solto(46, 4, 27.4, .5, .4, .5, 0xd8d0c8), k: i / 9 });
      I = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T[noite ? 'MeshBasicMaterial' : 'MeshLambertMaterial'](), Q.length); I.userData.dyn = 1; I.frustumCulled = false; I.instanceMatrix.setUsage(T.DynamicDrawUsage); /* reenviada a cada quadro: como "fixa", a placa integrada parava para esperar */ const c = new T.Color(); Q.forEach((m, i) => I.setColorAt(i, c.set(m.cor).multiplyScalar(noite && m.cor !== 0xffe9a0 ? .16 : 1))); D.g.add(I); // à noite só os vaga-lumes acendem
    },
    quadro(api, dt) {
      const me = api.me.pos, c = api.camera?.position || me; if (!dt || !I) return; t += dt;
      for (const s of S) if ((s.t -= dt) <= 0) { const [n, x, y, z, r, a, b] = s.s; s.t = a + Math.random() * (b - a); if (Math.hypot(x - c.x, z - c.z) < r) api.play(n, new api.THREE.Vector3(x, y, z), 1); }
      if ((tema -= dt) <= 0) { tema = 150 + Math.random() * 60; api.play(noite ? 'hsTemaNoite' : 'hsTema'); }
      for (const p of P) { const d = Math.hypot(me.x - p.x, me.z - p.z), cor = Math.hypot(api.me.vel.x, api.me.vel.z) > 2; if (!p.v && d < (cor ? 4.5 : 2)) { p.v = 1; const a = Math.atan2(p.x - me.x, p.z - me.z) + (Math.random() - .5); p.gx = p.x + Math.sin(a) * 9; p.gz = p.z + Math.cos(a) * 9; p.T = 0; p.x0 = p.x; p.z0 = p.z; api.play('hsAsas', new api.THREE.Vector3(p.x, .5, p.z), 1); }
        if (p.v) { p.T += dt / 2.4; const k = Math.min(1, p.T); p.x = p.x0 + (p.gx - p.x0) * k; p.z = p.z0 + (p.gz - p.z0) * k; p.y = Math.sin(k * Math.PI) * 4; if (k === 1) { p.v = 0; p.y = 0; if (Math.hypot(p.x, p.z - 45) > 26) { p.gx = 0; } } }
        const g = Math.atan2(p.gx - p.x, p.gz - p.z), b = p.v ? 0 : Math.max(0, Math.sin(t * 5 + p.f)) * (Math.sin(t * .6 + p.f) > .3 ? .1 : 0), rot = p.v ? g : p.f; p.m[0].position.set(p.x, p.y + .13, p.z); p.m[1].position.set(p.x + Math.sin(rot) * .13, p.y + .23 - b, p.z + Math.cos(rot) * .13); p.m[2].visible = !!p.v; if (p.v) { p.m[2].position.set(p.x, p.y + .17, p.z); p.m[2].rotation.z = Math.sin(t * 34) * .7; } for (const m of p.m) m.rotation.y = rot; }
      for (const r of R) { const v = Math.sin(t * 1.7 + r.f) * .16 + Math.sin(t * .43 + r.f * .3) * .2; r.m.rotation.z = v; r.m.position.x = r.x + Math.sin(v) * r.a; r.m.position.y = r.y - Math.cos(v) * r.a; }
      for (const f of F) { if (f.y < .02 || Math.hypot(f.x - c.x, f.z - c.z) > 22) { f.x = c.x + (Math.random() - .5) * 30; f.z = c.z + (Math.random() - .5) * 30; f.y = 1 + Math.random() * 5; } if (noite) { f.y = Math.max(.4, f.y + Math.sin(t + f.f) * dt * .4 - dt * .02); f.x += Math.sin(t * .7 + f.f * 2) * dt * .6; f.m.visible = Math.sin(t * 2 + f.f * 3) > 0; } else { f.y -= dt * .55; f.x += (Math.sin(t * 1.3 + f.f) + .7) * dt; f.z += Math.cos(t + f.f) * dt * .5; f.m.rotation.set(t * 2 + f.f, t + f.f, 0); } f.m.position.set(f.x, f.y, f.z); }
      for (const s of C) { s.k = (s.k + dt * .16) % 1; s.m.position.set(46 + s.k * 1.8, 4.6 + s.k * 4, 27.4 + Math.sin(s.k * 7) * .3); s.m.k = .4 + s.k * 1.4; s.m.rotation.y = s.k * 3; s.m.visible = s.k < .85; }
      Q.forEach((m, i) => { const k = m.visible ? m.k : 0; m.scale.set(m.tam[0] * k, m.tam[1] * k, m.tam[2] * k); m.updateMatrix(); I.setMatrixAt(i, m.matrix); }); I.instanceMatrix.needsUpdate = true;
    },
  };
}
