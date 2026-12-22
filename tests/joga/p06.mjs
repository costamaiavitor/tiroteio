// Mecânicas da Parte SEIS que a regra geral do jogador simulado não resolve sozinha. Só teclas: nada aqui muda o estado do jogo.
// `com` junta a cada `passo` as ajudas (A), guardadas uma vez em J.A6. `esc` responde às escolhas e liga o piloto do trenó: no trenó a câmera é da história (M.cam) e a regra geral não chama `passo`.
const ajudas = (J, M) => {
  const api = M.api, me = api.me, hip = Math.hypot, A = {
    d: (x, z) => hip(x - me.pos.x, z - me.pos.z), feito: c => M.hist.resolvidos.includes(c), agacha(s) { J.agacha = s ? J.t + .5 : 0; J.tecla('crouch', !!s); },
    cabeca(dt, raio) { // Congelados: só a cabeça cede. Atira em quem está perto e à vista; true = cuidou do quadro
      const L = M.atores.vivos('zumbi').filter(a => A.d(a.pos.x, a.pos.z) < raio && J.ve(a.pos.x, a.pos.y + 1.68, a.pos.z)).sort((a, b) => A.d(a.pos.x, a.pos.z) - A.d(b.pos.x, b.pos.z)); if (!L.length) { J.solta(); return false; } J.tecla('use', false); if (api.G.cur === 'knife') J.toque('slot2', 1); else if (api.G.ammo[api.G.cur]?.mag <= 0) J.toque('reload', 1.5); J.ex *= .6; J.ey *= .6; const p = L[0].pos; J.atira(p.x, p.y + 1.68, p.z, dt); return true; },
    segura(x, y, z, dt, raio = 1.5) { if (A.d(x, z) > raio) { J.tecla('use', false); J.anda(x, z, dt, { raio: raio * .8 }); } else { J.para(); J.mira(x, y, z, dt, .1); if (M.uso) J.tecla('use', true); } return true; },
    alvo(p, x, z, dt) { if (A.d(x, z) > .8 && !(A.d(x, z) < 2.5 && J.ve(p.x, p.y, p.z))) { J.solta(); J.anda(x, z, dt, { raio: .6 }); } else { J.ex *= .6; J.ey *= .6; J.atira(p.x, p.y, p.z, dt); } return true; },
    alvos: () => [...M.alvos.values()].filter(a => a.vivo).map(a => a.g.position),
    usa(dt, filtro) { // a regra geral de usar, sem a luta: o ponto menos usado e mais perto
      if (M.digita) { J.geral(J, M, dt); return true; } J.solta(); J.usos ||= new Map(); const U = J.usaveis().filter(o => !filtro || filtro(o)).map(o => { const k = o.txt + '|' + Math.round(o.p.x) + '|' + Math.round(o.p.z); return { ...o, k, n: J.usos.get(k) | 0, d: A.d(o.p.x, o.p.z) }; }).sort((a, b) => a.n - b.n || a.d - b.d);
      if (J.foco && (J.t - J.foco.t > 14 || !U.some(o => o.u === J.foco.u))) { J.usos.set(J.foco.k, (J.usos.get(J.foco.k) | 0) + 1); J.foco = null; J.tecla('use', false); } if (!U.length) return false; J.foco ||= { u: U[0].u, k: U[0].k, t: J.t }; const o = U.find(o => o.u === J.foco.u); if (!o) return true;
      const p = o.p; if (M.uso === o.u) { J.para(); J.mira(p.x, p.y, p.z, dt, .1); if (o.u.segura) J.tecla('use', true); else J.toque('use', .6); return true; } J.tecla('use', false); if (A.d(p.x, p.z) < 1.5 || A.d(p.x, p.z) < 2.3 && J.t % 4 < 2) { J.para(); J.mira(p.x, p.y, p.z, dt, .1); } else J.anda(p.x, p.z, dt, { raio: 1.1 }); return true; },
    casos(dt) { // o refeitório e o posto da guarda, assim que o vapor os descongela
      const v = M.vars, R = p => p.x > 6 && p.z > 10, P = p => p.x < -8 && p.z > -1.2 && p.z < 10; if (v.f < 2) return false;
      if (!A.feito('p6.refeitorio')) { const q = v.rf ? P : R; if (!q(me.pos)) { J.solta(); J.anda(...(v.rf ? [-12, 7] : [9, 14]), dt); return true; } if (A.usa(dt, o => q(o.p) && !/crachá|bater/.test(o.txt))) return true; }
      if (!A.feito('p6.guarda')) { if (!P(me.pos)) { J.solta(); J.anda(-12, 7, dt); return true; } if (A.usa(dt, o => P(o.p) && !/Breno|Dácio|Nora/.test(o.txt))) return true; J.para(); return true; } return false; },
  }; return A;
};
const piloto = J => { // vê as pedras, os pinhos, os troncos, as sombras, as folhas e o cão, e decide a faixa com 0,2 s de atraso
  if (J.pil6) return; const M = window.__T.M, api = M.api, me = api.me, q0 = J.quadro.bind(J), fila = [], SL = ['treno', 'torre', 'papeis', 'galeria', 'descida'], N = { 0x6a4a30: 'to', 0x16304a: 'fe', 0xfff3c4: 'fo', 0x7f97aa: 'so', 0x5d6872: 'pe', 0x5a4030: 'tr' }; let P = [], vez = 0; J.pil6 = 1;
  J.quadro = (dt, passo) => { if (!SL.includes(M.etapa?.id) || !M.cam || M.dlg || M.esc || M.nota || M.morto) { if (P.length) { P = []; for (const k of ['left', 'right', 'jump']) J.tecla(k, false); } return q0(dt, passo); } J.t += dt;
    if (vez++ % 30 === 0 || !P.length) { P = []; api.scene.traverse(o => { if (o.isInstancedMesh && N[o.material.color?.getHex()]) P.push([N[o.material.color.getHex()], o]); }); } const V = {}; for (const [n, o] of P) { V[n] = []; const a = o.instanceMatrix.array; for (let k = 0; k < o.count; k++) V[n].push([a[k * 16 + 12], a[k * 16 + 14]]); }
    const obs = [...(V.pe || []), ...(V.tr || [])].filter(q => q[1] > -34 && q[1] < 1.5 && Math.abs(q[0]) < 10.2), cao = M.atores.L.find(a => /fuba/.test(a.id)), cabo = M.atores.L.find(a => /cabo/.test(a.id)); let quer = cao ? cao.pos.x : me.pos.x * .9, alvo = 0, best = 1e9;
    const fo = (V.fo || []).filter(q => q[1] < 1 && q[1] > -40).sort((a, b) => b[1] - a[1])[0]; if (fo) { quer = fo[0]; for (let i = obs.length; i--;) if (obs[i][1] < fo[1] - 3) obs.splice(i, 1); } /* a pedra atrás da folha fica para depois */ if (cabo && cabo.pos.z > -45 && cabo.pos.z < 1) quer = -5.4;
    for (let c = -8.5; c <= 8.5; c += .5) { let k = Math.abs(c - quer); for (const q of obs) { const d = Math.abs(q[0] - c); if (d < 2.1) k += (2.1 - d) * (36 + q[1]) * .9; if (q[1] > -9 && (q[0] - me.pos.x) * (c - me.pos.x) > 0 && Math.abs(q[0] - me.pos.x) < Math.abs(c - me.pos.x) + 1.6) k += 25; } for (const s of V.so || []) if (Math.abs(s[0] - c) < 2.1) k += 14; if (k < best) { best = k; alvo = c; } }
    fila.push(alvo); const e = (fila.length > 6 ? fila.shift() : fila[0]) - me.pos.x; J.tecla('right', e > .4); J.tecla('left', e < -.4); J.tecla('jump', [...(V.to || []), ...(V.fe || [])].some(q => q[1] > -8.5 && q[1] < -4)); };
};
const responde = M => { // lê a pergunta e as opções na tela
  const E = document.getElementById('hsEsc'), t = E?.textContent || '', B = [...(E?.querySelectorAll('button') || [])].map(b => b.textContent), acha = s => { const i = B.findIndex(x => x.includes(s)); return i < 0 ? null : i; };
  if (/não dá para voltar/.test(t)) return ['p6.guarda', 'p6.refeitorio'].every(c => M.hist.resolvidos.includes(c)) || M.etapa.id === 'travessia' ? 1 : null;
  for (const s of ['Já sei o bastante', 'A, V, L', 'Quebrar. Ninguém', 'Ilda, da cozinha', 'fileira P, de pão', 'Desconfiar e pensar', 'Desviar e buscar']) { const i = acha(s); if (i !== null) return i; } if (/prova a mentira/.test(t)) return acha({ A: 'sobrenome da Célia', C: 'cheira a cigarro' }[M.hist.escolha] || 'rádio da Rocha'); if (/Encaixe da/.test(t)) return acha(/esquerda/.test(t) ? 'fileira A' : 'fileira V'); return null;
};
const esc = { toString: () => `(() => { (${piloto})(window.__J); return ${responde}; })()` }, com = fn => ({ toString: () => `(J, M, dt) => { const A = J.A6 ||= (${ajudas})(J, M); return (${fn})(J, M, dt, A); }` });
const dentro = com((J, M, dt, A) => { // frio, espelho e gaveta: estátua perto primeiro, depois os casos, depois a etapa
  const v = M.vars, me = M.api.me, ES = [[-15.8, 15.2], [-3, 15], [11.6, 3], [13, -12.2], [-9.5, -15.5]], AL = A.alvos(), f = v.f | 0; A.agacha(false); if (M.digita || M.painel) return false;
  if (M.etapa.id === 'frio' && f === 4 && AL.length) { const a = AL[0], perto = Math.hypot(a.x + 6, a.z + 16.5) < 2.9; if (perto) { J.ex *= .6; J.ey *= .6; J.atira(a.x, a.y, a.z, dt); return true; } J.solta(); if (A.d(...ES[4]) > 1) J.anda(...ES[4], dt, { raio: .8 }); else { J.para(); me.yaw += Math.max(-.15, Math.min(.15, Math.atan2(Math.sin(1.57 - me.yaw), Math.cos(1.57 - me.yaw)))); } return true; }
  if (A.cabeca(dt, 7)) return true; if (A.casos(dt)) return true;
  if (M.etapa.id === 'frio') { const L = f === 3 ? AL.filter(p => p.x > 11.2) : AL; if (L.length) { A.agacha(f === 2 && A.d(...ES[2]) < 1); return A.alvo(L[0], ...ES[f], dt); } J.anda(...ES[Math.min(f, 4)], dt); return true; }
  if (M.objetivo === 'p6.o.calor') { if (!M.api.CFG.lant) J.toque('flashlight', 1); if (A.d(-20.8, -16) > .6) J.anda(-20.8, -16, dt, { raio: .5 }); else { J.para(); J.mira(-22.85, .6, -16, dt); } return true; }
  const falta = M.etapa.id === 'gaveta' && !v.cartao; if (A.usa(dt, o => !/fita|trenó|estante|empurrar/.test(o.txt) && !(falta && /sair do cofre/.test(o.txt)))) return true; if (M.meta) J.anda(M.meta.p.x, M.meta.p.z, dt, { raio: .5 }); return true; });
export default {
  chegada: { escolhe: esc },
  travessia: { escolhe: esc, max: 1200, passo: com((J, M, dt, A) => {
    const v = M.vars, m = v.m | 0, MA = [[14, 30], [2, 24], [-13, 21], [-28, 21.6], [-30, 9], [-13, -1], [-4, -17], [4, -32]], P = [[30, 14], [9, 12], [30, -14], [23.5, -31]];
    if (v.cdA && !v.cao && m >= 1 && m !== 4) { const c = v.cd | 0, q = P[Math.min(3, c)]; A.agacha(m === 2 || c > 2 && A.d(...q) < 6); if (c > 2 && A.d(...q) < 6) return A.segura(q[0], .5, q[1], dt, 1.6); J.anda(...q, dt, { raio: 1 }); return true; }
    J.tecla('use', false); A.agacha(m === 2 || m === 4); if (m === 5 && J.t % 9 < 1) J.toque('mark', 2); J.anda(...MA[Math.min(7, m)], dt, { raio: 1 }); return true; }) },
  patio: { escolhe: esc, passo: com((J, M, dt, A) => { const v = M.vars; if (v.viuE && A.cabeca(dt, 8)) return true; const q = !v.viuE ? [-6, 1.4, -15] : !v.v1 ? [-18, 1.25, -24.1] : [23.3, 1.25, -14]; return A.segura(...q, dt, 1.7); }) },
  luneta: { escolhe: esc, passo: com((J, M, dt, A) => { // a mais perto do Dan primeiro; a luneta sai sozinha a cada tiro, por causa do ferrolho
    const G = M.api.G, D = M.atores.acha('dan').pos, L = M.atores.vivos('zumbi').sort((a, b) => a.pos.distanceTo(D) - b.pos.distanceTo(D)); if (G.cur !== 'awp') { J.toque('slot1', 1); return true; } if (G.ammo.awp.mag <= 0) { J.solta(); J.toque('reload', 1.5); return true; } if (!G.scope && !G.rezoom && !G.reload) J.toque('aim', .7); if (!L.length) { J.solta(); return true; }
    J.ex = Math.max(-.004, Math.min(.004, J.ex)); J.ey = Math.max(-.004, Math.min(.004, J.ey)); const p = L[0].pos; if (G.scope > 0 && J.ve(p.x, p.y + 1.68, p.z)) { if ((J.tiro -= dt) > 0) { if (J.tiro < 1.2) J.solta(); J.mira(p.x, p.y + 1.68, p.z, dt); } else if (J.mira(p.x, p.y + 1.68, p.z, dt, .005)) { J.tecla('fire', true); J.tiro = 1.5; } } else { J.solta(); J.mira(p.x, p.y + 1.5, p.z, dt); } return true; }) },
  porta: { escolhe: esc, passo: com((J, M, dt, A) => A.cabeca(dt, 6) || A.segura(0, 1.2, -32, dt, 1.7)) },
  frio: { escolhe: esc, max: 1500, passo: dentro }, espelho: { escolhe: esc, max: 1200, passo: dentro }, gaveta: { escolhe: esc, max: 1200, passo: dentro },
  fuga: { escolhe: esc, max: 400, passo: com((J, M, dt, A) => { const AL = A.alvos(); J.tecla('sprint', true); if (A.cabeca(dt, 3)) return true; if (AL.length) return A.alvo(AL[0], 2.5, 5, dt); const U = J.usaveis().find(o => /subir/.test(o.txt)); if (U) return J.usa(U.p, dt), true; J.anda(-19.6, 16.4, dt, { raio: .6 }); return true; }) },
  treno: { escolhe: esc, max: 600 }, torre: { escolhe: esc, max: 600 }, papeis: { escolhe: esc, max: 600 }, galeria: { escolhe: esc, max: 600 }, descida: { escolhe: esc, max: 600 }, sope: { escolhe: esc },
  barraco: { escolhe: esc },
};
