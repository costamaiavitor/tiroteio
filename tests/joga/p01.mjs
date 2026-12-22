// Mecânicas da Parte UM que a regra geral do jogador simulado não resolve sozinha.
export default {
  prologo: { passo: (J, M, dt) => { const p = M.api.me.pos, y = J.pisoY = M.api.me.onGround ? p.y : J.pisoY ?? p.y; if (M.objetivo === 'p1.o.luz') { J.para(); J.toque('flashlight', 1); return true; } if (M.objetivo !== 'p1.o.sobe') return false;
    const U = J.usaveis()[0]; if (y > 3.5) { if (U && Math.hypot(U.p.x - p.x, U.p.z - p.z) < 2.4) { J.para(); J.mira(U.p.x, U.p.y, U.p.z, dt, .1); if (M.uso) J.toque('use', .6); return true; } J.direto(U ? U.p.x + 1.6 : -1.2, U ? U.p.z : -13.6, dt); return true; }
    if (y < .5) { if (J.subindo && p.z < -7 && p.z > -9.2 && Math.abs(p.x - 2) < .6) J.direto(2, -10, dt); else { J.subindo = J.anda(2, -7.9, dt, { raio: .4 }); } return true; } J.direto(...(y < 1.7 ? [2, -12] : y < 2.6 ? [2, -14] : [-1.2, -13.8]), dt); return true; } },
  bairro: { max: 1500, // os três casos de verdade; só então sai do bairro
    escolhe: M => { const c = (M.parte.casos || []).every(x => M.hist.resolvidos.includes(x)); return document.getElementById('hsEsc')?.textContent.includes('não dá para voltar') ? (c ? 1 : 0) : null; },
    passo: (J, M, dt) => { const me = M.api.me, a = M.atores.L.find(x => x.id === 'hs:terno'); if (!a || M.objetivo !== 'p1.o.terno' || M.uso?.txt?.includes('pegar')) { J.tecla('crouch', false); return false; }
      if ([...M.usaveis].some(u => u.txt.includes('seguir'))) return false; if ([...M.usaveis].some(u => /pegar/i.test(u.txt))) return false;
      const d = Math.hypot(a.pos.x - me.pos.x, a.pos.z - me.pos.z), para = a.modo === 'vigia'; if (para || d < 17) { J.para(); if (para && a.vendo) { const k = 1.5; J.anda(me.pos.x + (me.pos.x - a.pos.x) / d * k * 3, me.pos.z + (me.pos.z - a.pos.z) / d * k * 3, dt); } else J.tecla('crouch', true); return true; }
      J.tecla('crouch', false); J.anda(a.pos.x, a.pos.z, dt, { raio: 15 }); return true; } },
  percurso: { max: 1200, escolhe: 1, // "nunca fiz": passa pelos 8 trechos, cada um com a tecla que ele ensina
    passo: (J, M, dt) => { const api = M.api, me = api.me, cur = api.G.cur, o = M.objetivo, A = [...M.alvos.values()].filter(a => a.vivo), na = (s, w) => cur === w || (J.toque(s, .5), J.solta(), J.para(), false), D = (x, z) => Math.hypot(x - me.pos.x, z - me.pos.z);
      if (o !== J.pObj) { J.pObj = o; J.pT = J.t; J.jogou = 0; J.solta(); } const t = J.t - J.pT;
      if (/p1\.o\.t(1|1b|2a|4)$/.test(o) && !na('slot2', 'usp')) return true; if (/p1\.o\.t(2b|3|8)$/.test(o) && !na('slot1', 'mp5')) return true;
      if (o === 'p1.o.t2c') { const a = A[0]; if (!na('slot3', 'knife') || !a) return true; const p = a.g.position; if (D(p.x, p.z) > 1.25) J.anda(p.x, p.z, dt, { raio: 1.2 }); else { J.para(); if (J.mira(p.x, p.y, p.z, dt, .1)) J.toque('fire', .7); } return true; }
      if (o === 'p1.o.t3') { const a = A.filter(a => a.o.y < 1.5)[0]; if (!a) return true; const p = a.g.position; if (J.ve(p.x, p.y, p.z + .2)) J.atira(p.x, p.y - .15, p.z, dt); else { J.solta(); J.anda(p.x, p.z + 3, dt); } return true; }
      if (o === 'p1.o.t4' && A.length) { const a = A.find(a => J.ve(a.g.position.x, a.g.position.y + .6, a.g.position.z)) || A[0], p = a.g.position; if (J.ve(p.x, p.y + .6, p.z)) J.atira(p.x, p.y + a.o.h * .46, p.z, dt); else { J.solta(); J.anda(p.x + 3, p.z, dt); } return true; }
      if (o === 'p1.o.t5') { if (D(3.5, -.4) > 1) { J.anda(3.5, -.4, dt, { raio: .8 }); return true; } J.para(); if (na('he', 'he') && J.mira(12, 2.6, -.5, dt, .05)) J.toque('fire', 2); return true; }
      if (o === 'p1.o.t6') { if (!J.jogou) { if (D(11, 0) > .8) { J.anda(11, 0, dt, { raio: .6 }); return true; } J.para(); if (na('smoke', 'smoke') && J.mira(19.5, 2.4, -.6, dt, .05)) { J.toque('fire', 2); J.jogou = J.t; } return true; } if (J.t - J.jogou < 3) { J.para(); return true; } if (J.t - J.jogou > 12) J.jogou = 0; return false; }
      if (o === 'p1.o.t7') { if (A.length) return !na('slot2', 'usp'); const q = [[12.5, -7.8], [8, -9.7]][(J.t7 | 0) % 2]; if (!J.ve(q[0], 1.1, q[1]) && D(q[0], q[1]) > 4) { J.anda(q[0], q[1], dt, { raio: 3 }); return true; } J.para(); if (J.mira(q[0], 1.1, q[1], dt, .03) && J.toque('mark', .9)) { J.n7 = (J.n7 | 0) + 1; if (J.n7 > 2) { J.n7 = 0; J.t7 = (J.t7 | 0) + 1; } } return true; }
      void t; return false; } },
  aquece: { max: 600, passo: (J, M, dt) => { const me = M.api.me, q = J.casa ||= [me.pos.x, me.pos.z]; if (M.objetivo === 'p1.o.aq1') { J.aq = (J.aq || 0) + dt; const v = Math.floor(J.aq / 2) % 2; const ag = J.aq % 16 > 8; J.agacha = ag ? J.t + .5 : 0; J.tecla('crouch', ag); J.tecla('sprint', !ag); J.anda(q[0] + (v ? 3 : -3), q[1], dt, { raio: .3 }); return true; }
    if (M.objetivo === 'p1.o.aq5') { J.para(); J.toque('board', 1); return true; } J.tecla('sprint', false); J.agacha = 0; J.tecla('crouch', false); return false; } }, // correr faz barulho, agachar não; loja, bomba e placar têm limite de tempo
  teste: { max: 2400, travou: 400, passo: (J, M, dt) => { const api = M.api, me = api.me, eu = api.S.players.get('h'); if (!eu?.alive) { J.solta(); J.para(); return true; }
    const V = api.THREE.Vector3, L = [...api.S.players.values()].filter(p => p.alive && p.team !== eu.team).map(p => ({ id: p.id, pos: new V(p.pos[0], p.pos[1], p.pos[2]) })), v = L.filter(a => J.ve(a.pos.x, a.pos.y + 1.2, a.pos.z)); J.tecla('use', false);
    if (v.length) J.luta(dt, v, 1.25); else if (L.length) { J.solta(); const a = L.sort((a, b) => a.pos.distanceTo(me.pos) - b.pos.distanceTo(me.pos))[0]; J.anda(a.pos.x, a.pos.z, dt, { raio: 1 }); } else { J.solta(); J.para(); } return true; } },
};
