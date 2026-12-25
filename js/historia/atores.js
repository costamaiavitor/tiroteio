// Atores da história: gente, capangas, Sonâmbulos, zumbis de cena e o gato. Não são jogadores nem entram na rede.
// Cada ator tem facção, vida, visão em cone, caminho só na região da cena e um `modo` (o que está fazendo). A API vem do index.html.
import { vestir } from './vestir.js';
import { HIST } from '../../historia_config.js';

const PIOR = { jogador: ['gangue', 'zumbi', 'la'], amigo: ['gangue', 'zumbi', 'la'], gangue: ['jogador', 'amigo', 'zumbi'], la: ['jogador', 'amigo', 'zumbi'], zumbi: ['jogador', 'amigo', 'gangue', 'la'], neutro: [] };
export const inimigos = (a, b) => (PIOR[a] || []).includes(b);
const dist2 = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const dAng = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
export const yawPara = (de, para) => Math.atan2(-(para.x - de.x), -(para.z - de.z));

// malha de caminho só da região [x0, x1, z0, z1]: grade com 8 vizinhos e largura do corpo. Só vale no térreo (footFree olha a partir de y = 0): em andar de cima, use posto fixo ou voo
export function criaRegiao(api, [x0, x1, z0, z1], passo = 1) {
  const nx = Math.floor((x1 - x0) / passo) + 1, nz = Math.floor((z1 - z0) / passo) + 1, ok = new Uint8Array(nx * nz), px = i => x0 + i * passo, pz = j => z0 + j * passo, r = .38;
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) ok[i * nz + j] = api.footFree(px(i), pz(j), r) ? 1 : 0;
  const perto = p => { let b = -1, bd = 1e9; const ci = Math.round((p.x - x0) / passo), cj = Math.round((p.z - z0) / passo); for (let R = 0; R < 7 && b < 0; R++) for (let i = ci - R; i <= ci + R; i++) for (let j = cj - R; j <= cj + R; j++) { if (i < 0 || j < 0 || i >= nx || j >= nz || !ok[i * nz + j]) continue; const d = Math.hypot(px(i) - p.x, pz(j) - p.z); if (d < bd) { bd = d; b = i * nz + j; } } return b; };
  const ant = new Int32Array(nx * nz), custo = new Float32Array(nx * nz);
  return { nx, nz, ok, dentro: p => p.x >= x0 - 1 && p.x <= x1 + 1 && p.z >= z0 - 1 && p.z <= z1 + 1,
    caminho(a, b) { // A* com fila por baldes; devolve pontos [x, z] já encurtados, ou null
      if (api.segClear(a.x, a.z, b.x, b.z, r)) return [[b.x, b.z]];
      const s = perto(a), g = perto(b); if (s < 0 || g < 0) return null; custo.fill(1e9); ant.fill(-1); custo[s] = 0;
      const gi = g / nz | 0, gj = g % nz, h = c => { const dx = Math.abs((c / nz | 0) - gi), dz = Math.abs(c % nz - gj); return Math.max(dx, dz) + .414 * Math.min(dx, dz); }, B = []; const poe = (c, f) => (B[f | 0] ||= []).push(c); poe(s, h(s)); let achou = false;
      for (let f = 0; f < B.length && !achou; f++) while (B[f]?.length) { const c = B[f].pop(); if (c === g) { achou = true; break; } const i = c / nz | 0, j = c % nz;
        for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) { if (!di && !dj) continue; const ii = i + di, jj = j + dj; if (ii < 0 || jj < 0 || ii >= nx || jj >= nz || !ok[ii * nz + jj]) continue; if (di && dj && (!ok[i * nz + jj] || !ok[ii * nz + j])) continue; const n = ii * nz + jj, k = custo[c] + (di && dj ? 1.414 : 1); if (k < custo[n] - 1e-4) { custo[n] = k; ant[n] = c; poe(n, Math.max(f, k + h(n))); } } }
      if (!achou) return null; const P = []; for (let c = g; c >= 0; c = ant[c]) P.push([px(c / nz | 0), pz(c % nz)]); P.reverse(); if (api.footFree(b.x, b.z, r)) P.push([b.x, b.z]);
      const out = []; let cur = [a.x, a.z], i = 0; while (i < P.length) { let j = i; while (j + 1 < P.length && api.segClear(cur[0], cur[1], P[j + 1][0], P[j + 1][1], r)) j++; out.push(P[j]); cur = P[j]; i = j + 1; } return out;
    } };
}

let N = 0, cheio = null;
export function criaAtores(api, M) { // M: o motor (dific, danoJog, jogador morreu etc.)
  const calma = () => M.hist.conforto.semPressa ? HIST.semPressa : 1; // "sem pressa": reação e mordida mais lentas; a pontaria não muda
  const L = [], porId = new Map(), { THREE } = api, V3 = THREE.Vector3; let regiao = null; const _a = new V3(), _b = new V3(), tiros = [];
  const dif = () => HIST.dific[M.hist.dificuldade];
  const A = {
    L, porId, regiao(r) { regiao = r ? criaRegiao(api, r) : null; }, get temRegiao() { return !!regiao; },
    // o: { nome, faccao, pos: [x, z] ou [x, y, z], olha: [x, z], arma, av (código do avatar), cor, vida, essencial, modo, id, voo (ignora paredes) }
    novo(tipo, o = {}) {
      const id = 'hs:' + (o.id || ++N); A.tira(porId.get(id)); const p = o.pos, pos = new V3(p[0], p.length > 2 ? p[1] : 0, p[p.length - 1]);
      if (!o.voo && tipo !== 'gato' && naParede(pos)) { const f = pos.y < .5 && livrePerto(pos.x, pos.z); M.registro.push(`ERRO ${M.etapa?.id}: ${o.nome || tipo} nasceu dentro de uma parede em [${p.join(', ')}]` + (f ? `; livre: [${f.map(v => v.toFixed(1)).join(', ')}]` : '')); if (f) { pos.x = f[0]; pos.z = f[1]; } } // dentro da parede a física joga o boneco para cima dela, e ninguém mais fala com ele
      const K = tipo === 'zumbi' ? HIST.zumbi : HIST.capanga, vida = (o.vida ?? (tipo === 'zumbi' || tipo === 'capanga' ? K.vida : 100)) * (o.faccao === 'amigo' ? 1 : dif().vida);
      const a = { id, tipo, nome: o.nome || '', faccao: o.faccao || (tipo === 'zumbi' ? 'zumbi' : tipo === 'capanga' ? 'gangue' : 'neutro'), pos, vel: new V3(), h: tipo === 'gato' ? .4 : 1.75, onGround: true, yaw: 0, vida, vidaMax: vida, vivo: true, cai: 0,
        essencial: !!o.essencial, modo: o.modo || 'parado', arma: o.arma || null, alvo: null, rota: null, rotaT: 0, preso: 0, ult: pos.clone(), spd: 0, anim: Math.random() * 6, ve: 0, vendo: false, sabe: null, esc: o.escala || 1, voo: !!o.voo, pose: o.pose || '', o, rp: null, g: null };
      if (o.olha) a.yaw = yawPara(pos, { x: o.olha[0], z: o.olha[1] }); a.yaw0 = a.yaw; a.base = pos.clone(); modelo(a); L.push(a); porId.set(id, a); desenha(a, 1);
      const n = L.filter(x => x.vivo && x.tipo !== 'gato').length; if (n > HIST.maxAtores && cheio !== M.etapa) { cheio = M.etapa; M.registro.push(`ERRO ${M.etapa?.id}: ${n} personagens vivos ao mesmo tempo (máximo ${HIST.maxAtores})`); } return a;
    },
    tira(a) { if (!a) return; const i = L.indexOf(a); if (i >= 0) L.splice(i, 1); porId.delete(a.id); if (a.rp) api.soltaBoneco(a.rp); if (a.g) { api.scene.remove(a.g); if (a.tipo === 'gato') api.disposeGroup(a.g); else if (a.tipo === 'zumbi') { a.g.userData.skel?.dispose(); a.g.traverse(o => { if (!o.geometry?.userData.keep) o.geometry?.dispose(); }); } /* a malha do zumbi é um molde de todos: só o esqueleto é dele */ } },
    acertou: 0, limpa() { A.acertou = api.now; for (const a of [...L]) A.tira(a); regiao = null; tiros.length = 0; }, acha: id => porId.get('hs:' + id),
    vai(a, p, corre) { a.modo = 'vai'; a.dest = { x: p[0], z: p[p.length - 1] }; a.corre = !!corre; a.rota = null; a.chegou = false; },
    segue(a, quem = null) { a.modo = 'segue'; a.lider = quem; a.rota = null; },
    // tiro/faca/explosão do jogador num ator; devolve { morte, d } ou null (nada a mostrar)
    fere(a, d, zona, de) {
      if (!a?.vivo || !(d > 0)) return null; if (a.fereAmigo) { a.fereAmigo(d, de?.pos); return null; } /* amigo de verdade (13B): a vida dele é do jogo */ const quem = de || 'jogador';
      if (a.essencial || a.faccao === 'neutro' || a.faccao === 'amigo' && quem === 'jogador') { /* amigo que não é essencial cai na mão do inimigo, nunca na do jogador */ if (quem === 'jogador' && !M.deAmigo) M.atirouEm(a, zona); return null; }
      if (a.intocavel?.()) return null; if (a.tipo === 'zumbi' && quem === 'jogador') api.zFlinch(a.zc, zona, Math.min(1, .3 + d / 200), M.deAmigo || api.me.pos);
      if (a.faccao === 'amigo') d *= HIST.amigo.casca; a.vida -= d; a.tranco = .18; if (quem === 'jogador') { a.sabe = (M.deAmigo || api.me.pos).clone(); a.ve = 1; }
      if (quem === 'jogador') A.acertou = api.now;
      if (a.vida > 0) return { morte: false, d }; derruba(a, zona, quem); return { morte: true, d };
    },
    derruba, desenha, acorda(a) { a.vivo = true; a.cai = 0; a.vida = a.vidaMax; a.modo = 'parado'; if (a.rp) { a.rp.dead = false; a.rp.alive = true; } },
    cands() { const out = []; for (const a of L) if (a.vivo && a.tipo !== 'gato' && a.g.visible) out.push({ id: a.id, pos: a.pos, crouch: a.pose === 'agachado' || a.pose === 'planta' || a.pose === 'sentado' || a.pose === 'domino', boxes: a.zc ? api.zBoxes(a.zc) : a.esc !== 1 ? caixas(a) : undefined }); return out; },
    vivos: (f) => L.filter(a => a.vivo && (!f || a.faccao === f || a.tipo === f)),
    tick(dt) { for (const a of [...L]) { if (a.vivo) pensa(a, dt); desenha(a, dt); if (!a.vivo && a.some && (a.some -= dt) <= 0) A.tira(a); } },
    quadro(dt) { api.avatares(L.filter(a => a.rp).map(a => a.rp), dt); },
  };
  const caixas = a => { const s = a.esc, p = a.pos, b = (r, y0, y1) => ({ minX: p.x - r * s, maxX: p.x + r * s, minZ: p.z - r * s, maxZ: p.z + r * s, minY: p.y + y0 * s, maxY: p.y + y1 * s }); return [['head', b(.19, 1.44, 1.84)], ['body', b(.32, .85, 1.44)], ['legs', b(.27, 0, .85)]]; };
  function modelo(a) {
    if (a.tipo === 'gato') { a.g = gato(); api.scene.add(a.g); return; }
    if (a.tipo === 'zumbi') { a.zc = api.criaZumbi(a.id, a.o.kind | 0, a.pos, a.yaw); a.g = a.zc.model; api.scene.add(a.g); return; }
    a.rp = api.criaBoneco(a.id, { cor: a.o.cor || '#8a8f96', av: a.o.av && !a.o.av.startsWith('bot:') ? a.o.av : vestir(a.nome, a.o.av || a.id, a.tipo === 'capanga'), arma: a.arma, nome: a.o.placa ? a.nome : '' }); a.rp.semBanda = a.tipo !== 'capanga'; a.g = a.rp.model; a.g.scale.setScalar(a.esc);
  }
  function gato() { // Biscoito: laranja rajado, 45 cm, tudo em caixa
    const g = new THREE.Group(), m = c => new THREE.MeshLambertMaterial({ color: c }), la = m(0xd9822b), cl = m(0xf2c48a), es = m(0x9a4f16), pr = m(0x1c1512), P = (w, h, d, x, y, z, mt, par = g) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mt); o.position.set(x, y, z); o.castShadow = true; par.add(o); return o; };
    P(.17, .16, .4, 0, .25, 0, la); for (const z of [-.1, .02, .14]) P(.174, .06, .035, 0, .31, z, es); const c = new THREE.Group(); c.position.set(0, .36, -.23); g.add(c); P(.17, .15, .15, 0, 0, 0, la, c); P(.09, .06, .04, 0, -.03, -.09, cl, c); for (const s of [-1, 1]) { P(.045, .07, .03, s * .055, .1, 0, es, c); P(.03, .035, .01, s * .045, .02, -.078, pr, c); }
    const ps = []; for (const [x, z] of [[-.055, -.14], [.055, -.14], [-.055, .14], [.055, .14]]) { const p = new THREE.Group(); p.position.set(x, .2, z); g.add(p); P(.045, .2, .05, 0, -.1, 0, cl, p); ps.push(p); } const r = new THREE.Group(); r.position.set(0, .31, .2); g.add(r); P(.045, .045, .3, 0, .02, .14, es, r); g.userData = { c, ps, r }; return g;
  }
  function derruba(a, zona = 'body', quem = '') {
    if (!a.vivo) return; a.vivo = false; a.cai = api.now; a.vel.set(0, 0, 0); a.ve = 0; a.vendo = false; a.some = a.o.fica ? 0 : HIST.capanga.some;
    if (a.rp) { a.rp.dead = true; a.rp.deadT = api.now; a.rp.alive = false; } if (a.zc) { a.zc.dead = true; a.zc.deadT = api.now; } api.play(a.zc ? 'groan' : 'hsCai', a.pos); M.caiu(a, zona, quem);
  }
  // anda até p desviando pela região; devolve true quando chegou
  function anda(a, p, vel, dt, para = .5) {
    const d = dist2(a.pos, p); if (d <= para) { a.vel.x = a.vel.z = 0; a.preso = 0; return true; }
    let q = p; if (regiao && !a.voo) { a.rotaT -= dt; if (!a.rota || a.rotaT <= 0 || (a.rotaP && dist2(a.rotaP, p) > 1.2)) { a.rota = regiao.caminho(a.pos, p) || [[p.x, p.z]]; a.rotaT = 1.1 + Math.random() * .5; a.rotaP = { x: p.x, z: p.z }; } while (a.rota.length > 1 && Math.hypot(a.rota[0][0] - a.pos.x, a.rota[0][1] - a.pos.z) < .45) a.rota.shift(); q = { x: a.rota[0][0], z: a.rota[0][1] }; }
    const dx = q.x - a.pos.x, dz = q.z - a.pos.z, l = Math.hypot(dx, dz) || 1; a.vel.x = dx / l * vel; a.vel.z = dz / l * vel; vira(a, yawPara(a.pos, q), dt, 9);
    for (const b of L) if (b !== a && b.vivo && b.tipo !== 'gato') { const e = dist2(a.pos, b.pos); if (e < .75 && e > .01) { a.vel.x += (a.pos.x - b.pos.x) / e * 1.2; a.vel.z += (a.pos.z - b.pos.z) / e * 1.2; } }
    // preso no cenário: depois de HIST.npc.preso s querendo andar, vai para o ponto livre mais perto do caminho, longe da vista
    if (dist2(a.pos, a.ult) > .35) { a.ult.copy(a.pos); a.preso = 0; } else if ((a.preso += dt) > HIST.npc.preso && !noOlho(a.pos)) { const r = a.rota?.[Math.min(1, a.rota.length - 1)] || [p.x, p.z]; const f = livrePerto(r[0], r[1]); if (f && !noOlho(_a.set(f[0], a.pos.y, f[1]))) { a.pos.x = f[0]; a.pos.z = f[1]; a.preso = 0; a.rota = null; a.realoc = (a.realoc | 0) + 1; } }
    return false;
  }
  const naParede = p => api.COL.some(c => c.maxY - p.y > 1.6 && c.minY - p.y < 1.2 && c.minX < p.x + .12 && c.maxX > p.x - .12 && c.minZ < p.z + .12 && c.maxZ > p.z - .12);
  function livrePerto(x, z) { for (let r = 0; r < 4; r += .5) for (let k = 0; k < 8; k++) { const X = x + Math.cos(k * .785) * r, Z = z + Math.sin(k * .785) * r; if (api.footFree(X, Z, .4)) return [X, Z]; } return null; }
  function noOlho(p) { const c = api.camera; _b.set(p.x, p.y + 1, p.z); const d = _b.clone().sub(c.position), l = d.length(); if (l < 2) return true; c.getWorldDirection(_a); return d.multiplyScalar(1 / l).dot(_a) > .55 && api.losClear(c.position, _b); }
  const vira = (a, y, dt, v = 7) => { a.yaw += dAng(a.yaw, y) * Math.min(1, dt * v); };
  const olho = (a, v = new V3()) => v.set(a.pos.x, a.pos.y + (a.pose === 'agachado' ? 1.05 : 1.6) * a.esc, a.pos.z);
  const olhoJog = () => _b.copy(api.me.pos).setY(api.me.pos.y + (api.me.crouch ? 1 : 1.55));
  // visão em cone: enche a.ve (0..1). Agachado e no escuro demora mais. Devolve true enquanto vê.
  function visao(a, dt) {
    const K = HIST.visao, me = api.me; let ve = false, f = 0;
    if (me.alive && !M.escondido) { const d = dist2(a.pos, me.pos), ang = Math.abs(dAng(a.yaw, yawPara(a.pos, me.pos))) * 57.3, longe = K.longe * (a.o.visao || 1) * (me.crouch ? K.agachado : 1) * (M.escuro && !api.lanterna() ? K.escuro : 1); if ((d < longe && ang < K.ang || d < K.perto) && Math.abs(me.pos.y - a.pos.y) < (a.o.visaoY || 4) && api.losClear(olho(a), olhoJog())) { ve = true; f = 1.6 - d / Math.max(longe, 1); } }
    a.vendo = ve; a.ve = Math.max(0, Math.min(1, a.ve + (ve ? dt * f / (K.enche * dif().reacao * (M.hist.conforto.semPressa ? HIST.semPressa : 1)) : -dt / K.esquece))); if (ve && a.ve >= 1) a.sabe = me.pos.clone(); return ve;
  }
  function escolheAlvo(a) { // o inimigo visível mais perto (o jogador é um deles)
    let m = null, md = 1e9; const de = olho(a); const me = api.me; if (me.alive && !M.escondido && inimigos(a.faccao, 'jogador')) { const d = dist2(a.pos, me.pos); if ((a.tipo === 'zumbi' || a.ve >= 1 || a.o.alerta) && (a.tipo === 'zumbi' || api.losClear(de, olhoJog()))) { m = 'eu'; md = d; } }
    for (const b of A.amigos?.length ? [...L, ...A.amigos] : L) if (b.vivo && b !== a && b.tipo !== 'gato' && inimigos(a.faccao, b.faccao)) { const d = dist2(a.pos, b.pos); if (d < md && d < HIST.capanga.alvo && !(a.nega?.get(b) > api.now) && (a.tipo === 'zumbi' || api.losClear(de, olho(b, new V3())))) { m = b; md = d; } } return m;
  }
  function pensa(a, dt) {
    a.vel.x = a.vel.z = 0; if (a.tranco) a.tranco = Math.max(0, a.tranco - dt); const K = HIST.npc, me = api.me; if (a.cerebro) a.cerebro(a, dt, { anda, vira, visao, dist2, yawPara });
    else if (a.modo === 'vai') { if (anda(a, a.dest, a.vel_ || (a.corre ? K.corre : K.passo), dt, a.o.para ?? .45)) { a.modo = 'parado'; a.chegou = true; } }
    else if (a.modo === 'segue') { const q = a.lider?.vivo ? a.lider.pos : me.pos, d = dist2(a.pos, q); if (d > K.folga + (a.fila | 0) * .1) anda(a, q, d > 4.5 ? K.corre * (d > K.longe ? 1.35 : 1) : K.passo * 1.5, dt, K.folga); else vira(a, yawPara(a.pos, q), dt, 4); }
    else if (a.modo === 'ronda') { visao(a, dt); const P = a.o.ronda, i = a.ri | 0; if (a.ve > .35 && a.sabe) vira(a, yawPara(a.pos, me.pos), dt, 4); else if (a.esp > 0) a.esp -= dt; else if (anda(a, { x: P[i][0], z: P[i][1] }, K.passo * .8, dt, .4)) { a.ri = (i + 1) % P.length; a.esp = P[i][2] ?? 1.2; } if (a.ve >= 1) M.vistoPor(a); }
    else if (a.modo === 'vigia') { visao(a, dt); if (a.vendo) vira(a, yawPara(a.pos, me.pos), dt, 3); else vira(a, a.yaw0 + Math.sin(api.now * .5 + a.anim) * (a.o.gira ?? .7), dt, 2); if (a.ve >= 1) M.vistoPor(a); }
    else if (a.modo === 'luta') luta(a, dt); else if (a.modo === 'olha') vira(a, yawPara(a.pos, me.pos), dt, 5);
    if (a.voo) { a.pos.x += a.vel.x * dt; a.pos.z += a.vel.z * dt; } else if (a.pose !== 'sentado' && a.pose !== 'domino' && a.pose !== 'deitado') api.moveBody(a, dt);
    a.spd += (Math.min(9, dist2(a.pos, a.antes || a.pos) / Math.max(dt, 1e-3)) - a.spd) * .25; (a.antes ||= new V3()).copy(a.pos);
  }
  function luta(a, dt) {
    if (a.tipo === 'zumbi') return morde(a, dt); const K = HIST.capanga, D = dif(), me = api.me; visao(a, dt); if ((a.pensaT = (a.pensaT || 0) - dt) <= 0) { a.pensaT = .25; const v = escolheAlvo(a); if (v && a.alvo !== v) a.pronto = K.reacao * D.reacao * calma() * (a.o.reacao || 1) * (.8 + Math.random() * .5); a.alvo = v; }
    const v = a.alvo, vp = v === 'eu' ? me.pos : v?.vivo ? v.pos : null;
    if (!vp) { a.rj = 0; if (a.sabe && a.o.posto && (a.faccao === 'amigo' || a.base.y > .5)) { /* quem guarda um posto (ou uma laje) não larga o lugar: olha e volta */ vira(a, yawPara(a.pos, a.sabe), dt, 4); if ((a.olhaT = (a.olhaT || 0) + dt) > 1.5) { a.olhaT = 0; a.sabe = null; } } else if (a.sabe) { if (anda(a, a.sabe, K.vel * .8, dt, 1.5)) a.sabe = null; } else if (a.o.posto) { if (anda(a, { x: a.o.posto[0], z: a.o.posto[1] }, K.vel * .7, dt, .6)) vira(a, a.yaw0, dt); } else if (a.o.alerta && inimigos(a.faccao, 'jogador')) anda(a, me.pos, K.vel * .7, dt, 7); return; }
    a.sabe = { x: vp.x, z: vp.z }; const d = dist2(a.pos, vp), bom = a.o.dist || 11; vira(a, yawPara(a.pos, vp), dt, 8);
    if (a.o.posto) { if (dist2(a.pos, { x: a.o.posto[0], z: a.o.posto[1] }) > 1.2) anda(a, { x: a.o.posto[0], z: a.o.posto[1] }, K.vel, dt, .6); } else if (d > bom) anda(a, vp, K.vel * .75, dt, bom - 1); else { a.ladoT = (a.ladoT || 0) - dt; if (a.ladoT <= 0) { a.lado = [-1, 0, 1][Math.random() * 3 | 0]; a.ladoT = .8 + Math.random(); } const y = a.yaw + Math.PI / 2; a.vel.x = -Math.sin(y) * a.lado * K.vel * .5; a.vel.z = -Math.cos(y) * a.lado * K.vel * .5; }
    if (a.cegoAte > api.now) return; vira(a, yawPara(a.pos, vp), 1, 1); if ((a.pronto -= dt) > 0) return; if (!a.rj) a.rj = a.o.rajada || K.rajada; atira(a, v, d); a.rj--; a.pronto = a.rj > 0 ? (a.o.cadencia || K.cadencia) * .4 : (a.o.pausa || K.pausa) * D.reacao * calma() * (.8 + Math.random() * .5);
  }
  function atira(a, v, d) {
    const K = HIST.capanga, D = dif(), alvo = v === 'eu' ? olhoJog().clone() : olho(v, new V3()); alvo.y -= .3; const o = olho(a, new V3()), erro = (a.o.erro || K.erro) * D.reacao * (v === 'eu' && api.me.crouch ? 1.25 : 1) * (v === 'eu' && api.me.sprinting ? 1.3 : 1), dir = alvo.clone().sub(o).normalize(); dir.x += (Math.random() - .5) * 2 * erro; dir.y += (Math.random() - .5) * 1.4 * erro; dir.z += (Math.random() - .5) * 2 * erro; dir.normalize();
    const c = v === 'eu' ? [{ id: 'eu', pos: api.me.pos, crouch: api.me.crouch }] : [{ id: v.id, pos: v.pos }], r = api.trace(o, dir, K.alcance + 10, c), boca = api.bocaArma(a.rp, o); a.rp.shotT = api.now; a.tiroEm = [r.p.x, r.p.y, r.p.z]; api.tracer(boca, r.p, a.o.tinta || undefined); api.muzzleFlash(boca, true, .3); api.play(a.o.som || 'pistol', o); if (!r.id) { api.impact(r.p, r.n); return; }
    const dano = (a.o.dano || K.dano) * (r.zone === 'head' ? K.cabeca : r.zone === 'legs' ? K.pernas : 1) * Math.max(.5, 1 - d / K.queda); if (r.id === 'eu') M.danoJog(dano * D.dano, a.pos, a); else A.fere(v, dano * ajuda(a), r.zone, a);
  }
  const ajuda = a => a.faccao === 'amigo' && !M.semArma && !M.maosVazias && api.now - A.acertou > HIST.amigo.espera ? HIST.amigo.sozinho : 1; // com o jogador armado e parado, o amigo segura, mas não vence por ele
  function morde(a, dt) {
    const K = HIST.zumbi, D = dif(), zc = a.zc; if ((a.pensaT = (a.pensaT || 0) - dt) <= 0) { a.pensaT = .3; a.alvo = escolheAlvo(a); } const v = a.alvo, vp = v === 'eu' ? api.me.pos : v?.vivo ? v.pos : a.o.rumo ? { x: a.o.rumo[0], z: a.o.rumo[1], y: 0 } : null; const vel = (a.o.veloz ? K.veloz : a.o.vel || K.vel) * (a.lento || 1);
    zc.f = (a.o.veloz ? 2 : vel > 2 ? 1 : 0) | (a.bate > 0 ? 4 : 0); if (a.bate > 0) { a.bate -= dt; if (a.bate <= 0 && vp && dist2(a.pos, vp) < K.alcance + .45 && Math.abs(vp.y - a.pos.y) < 1.4) { const g = Math.min(40, (a.o.dano || K.dano) * D.dano); if (v === 'eu') M.danoJog(g, a.pos, a); else if (v?.vivo) A.fere(v, g, 'body', a); } return; }
    if (!vp) return; const d = dist2(a.pos, vp); if (v && v !== 'eu' && d < 2.5 && Math.abs(vp.y - a.pos.y) >= 1.6) { if ((a.embaixo = (a.embaixo || 0) + dt) > HIST.zumbi.desiste) { a.embaixo = 0; (a.nega ||= new Map()).set(v, api.now + HIST.zumbi.esquece); a.pensaT = 0; } } else a.embaixo = 0; if (v && d < K.alcance && Math.abs(vp.y - a.pos.y) < 1.6) { vira(a, yawPara(a.pos, vp), 1, 1); if ((a.espera = (a.espera || 0) - dt) <= 0) { a.bate = .42 * calma(); a.espera = K.golpe * calma(); zc.atk0 = api.now; api.play('snarl', a.pos); } } else { a.espera = Math.max(0, (a.espera || 0) - dt); anda(a, vp, vel, dt, v ? K.alcance * .8 : 1); }
  }
  function desenha(a, dt) {
    if (a.tipo === 'gato') { const u = a.g.userData; a.anim += dt * (a.spd * 5 + .8); a.g.position.copy(a.pos); a.g.rotation.y = a.yaw; const s = Math.sin(a.anim), m = Math.min(1, a.spd / 1.5); u.ps.forEach((p, i) => { p.rotation.x = s * (i % 3 ? -1 : 1) * .8 * m; }); u.r.rotation.x = -.9 + Math.sin(a.anim * .6) * .15; u.r.rotation.y = Math.sin(a.anim * .43) * .5; u.c.rotation.y = Math.sin(a.anim * .21) * .4 * (1 - m); return; }
    if (a.zc) { const zc = a.zc; zc.pos.copy(a.pos); zc.yaw = a.yaw; zc.spd = a.spd; zc.lastSeen = api.now; api.animaZumbi(zc, dt); return; }
    api.animaBoneco(a.rp, { pos: a.pos, yaw: a.yaw, spd: a.spd, dt, alive: a.vivo, dead: !a.vivo, pose: a.pose, pitch: a.pitch || 0, agachado: a.pose === 'agachado' || a.pose === 'planta', oculto: a.oculto });
  }
  return A;
}
