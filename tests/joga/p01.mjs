// Mecânicas da Parte UM que a regra geral do jogador simulado não resolve sozinha.
export default {
  bairro: { max: 1500, // os três casos de verdade; só então sai do bairro
    escolhe: M => { const c = (M.parte.casos || []).every(x => M.hist.resolvidos.includes(x)); return document.getElementById('hsEsc')?.textContent.includes('não dá para voltar') ? (c ? 1 : 0) : 0; },
    passo: (J, M, dt) => { const me = M.api.me, a = M.atores.L.find(x => x.id === 'terno'); if (!a || M.objetivo !== 'p1.o.terno' || M.uso?.txt?.includes('pegar')) { J.tecla('crouch', false); return false; }
      if ([...M.usaveis].some(u => u.txt.includes('seguir'))) return false; if ([...M.usaveis].some(u => /pegar/i.test(u.txt))) return false;
      const d = Math.hypot(a.pos.x - me.pos.x, a.pos.z - me.pos.z), para = a.modo === 'vigia'; if (para || d < 17) { J.para(); if (para && a.vendo) { const k = 1.5; J.anda(me.pos.x + (me.pos.x - a.pos.x) / d * k * 3, me.pos.z + (me.pos.z - a.pos.z) / d * k * 3, dt); } else J.tecla('crouch', true); return true; }
      J.tecla('crouch', false); J.anda(a.pos.x, a.pos.z, dt, { raio: 15 }); return true; } },
};
