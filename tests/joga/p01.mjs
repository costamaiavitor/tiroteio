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
  aquece: { max: 600, passo: (J, M, dt) => { const me = M.api.me, q = J.casa ||= [me.pos.x, me.pos.z]; if (M.objetivo === 'p1.o.aq1') { J.aq = (J.aq || 0) + dt; const v = Math.floor(J.aq / 2) % 2; const ag = J.aq % 16 > 8; J.agacha = ag ? J.t + .5 : 0; J.tecla('crouch', ag); J.tecla('sprint', !ag); J.anda(q[0] + (v ? 3 : -3), q[1], dt, { raio: .3 }); return true; }
    if (M.objetivo === 'p1.o.aq5') { J.para(); J.toque('board', 1); return true; } J.tecla('sprint', false); J.agacha = 0; J.tecla('crouch', false); return false; } }, // correr faz barulho, agachar não; loja, bomba e placar têm limite de tempo
  teste: { max: 2400, travou: 400, passo: (J, M, dt) => { const api = M.api, me = api.me, eu = api.S.players.get('h'); if (!eu?.alive) { J.solta(); J.para(); return true; }
    const V = api.THREE.Vector3, L = [...api.S.players.values()].filter(p => p.alive && p.team !== eu.team).map(p => ({ id: p.id, pos: new V(p.pos[0], p.pos[1], p.pos[2]) })), v = L.filter(a => J.ve(a.pos.x, a.pos.y + 1.2, a.pos.z)); J.tecla('use', false);
    if (v.length) J.luta(dt, v, 1.25); else if (L.length) { J.solta(); const a = L.sort((a, b) => a.pos.distanceTo(me.pos) - b.pos.distanceTo(me.pos))[0]; J.anda(a.pos.x, a.pos.z, dt, { raio: 1 }); } else { J.solta(); J.para(); } return true; } },
};
