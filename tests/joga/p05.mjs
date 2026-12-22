// Mecânicas da Parte CINCO que a regra geral do jogador simulado não resolve: subir de laje em laje, telhado podre, canos, ônibus, som, emendar na rajada, segurar a antena, ensaio, escolta no escuro, degraus e a corrida de janela em janela.
// Tudo pelas teclas; o que o jogador "sabe" é o que está na tela ou no cenário (texto, legenda de som, parafusos, cano que jorra, luz no chão).
const AJUDA = `
  const me = M.api.me, v = M.vars, O = M.objetivo, tx = id => M.tx(id), D = (x, z) => Math.hypot(x - me.pos.x, z - me.pos.z), R = c => M.hist.resolvidos.includes(c), alto = me.onGround ? J.chao = me.pos.y : J.chao ?? me.pos.y;
  const acha = id => J.usaveis().find(o => o.txt === tx(id)), dif = a => Math.atan2(Math.sin(a), Math.cos(a));
  const reto = (x, z, raio = .35, vel = 5) => { if (D(x, z) < raio) { J.tecla('fwd', false); return true; } const d = dif(Math.atan2(-(x - me.pos.x), -(z - me.pos.z)) - me.yaw), k = vel * dt; me.yaw += Math.max(-k, Math.min(k, d)); me.pitch *= .8; J.tecla('fwd', Math.abs(d) < .2); return false; };
  const aponta = (o, seg) => { J.para(); J.mira(o.p.x, o.p.y, o.p.z, dt, .1); if (seg) J.tecla('use', !!M.uso || J.keep > J.t); else if (M.uso) J.toque('use', .6); };
  const usa = (id, de) => { const o = acha(id); if (!o) return false; if (!de || D(...de) < .5) { if (de || D(o.p.x, o.p.z) < 1.7) aponta(o, !!o.u.segura); else J.usa(o.p, dt, !!o.u.segura); } else J.anda(de[0], de[1], dt, { raio: .4 }); return true; };
  const rota = (nome, P) => { /* pontos em linha reta, um depois do outro: [x, z, altura mínima para pular] */ const k = J.rt5 ||= {}; if (k.n !== nome) { k.n = nome; k.i = 0; k.t = J.t; } const p = P[k.i]; if (!p) return true; if (reto(p[0], p[1], p[3] || .4) && me.onGround && (p[2] == null || alto > p[2] - .4)) { k.i++; k.t = J.t; } else if (p[2] != null && alto < p[2] - .4 && me.onGround && Math.hypot(me.vel.x, me.vel.z) < 1.6 && J.t - k.t > .5) J.toque('jump', .5); if (J.t - k.t > 9) { k.n = ''; } return false; };
  const ESC = [[5.2, -12.2], [5.2, -19]], naEsc = me.pos.x > 4.4 && me.pos.x < 6.1 && me.pos.z < -12.6, naLaje = () => alto > 3.2 && me.pos.x < 4.5;
  const sobeLaje = () => { /* a escadaria leste da casa vermelha e o passo para a laje */ if (naLaje()) return true; if (alto < .3 && !naEsc) { J.anda(5.2, -12.2, dt, { raio: .5 }); return false; } if (alto < 3.2) reto(5.2, -18.6, .2); else reto(3, -18.2, .3); return false; };
  const sobeAzul = () => { if (alto > 5.6) return true; if (!sobeLaje()) return false; const P = [[-1.6, -20.3], [-3.4, -20.3, 4.4], [-5.3, -20.3, 5.2], [-8, -20.2, 5.9]]; rota('azul' + (J.az | 0), P); if (alto < 3 && me.pos.x < -4) J.az = (J.az | 0) + 1; return false; };
`;
const com = f => ({ toString: () => `(J, M, dt) => {${AJUDA} return (${f})(); }` });

export default {
  subida: { max: 500, travou: 90, passo: com(() => { // sem arma: só anda, corre, pula e usa
    J.solta(); J.tecla('sprint', O === 'p5.o.salto' || O === 'p5.o.foge');
    if (O === 'p5.o.foge') { if (alto > 3) reto(-1.8, 19.6, .3); else if (D(-5.2, 12.8) < .7 || (me.pos.z > 12.8 && Math.abs(me.pos.x + 5.2) < .9)) { reto(-5.2, 18.6, .2); } else J.anda(-5.2, 12.8, dt, { raio: .6 }); return true; }
    if (O === 'p5.o.tabua') { J.tb = J.tb || J.t; if (me.pos.x > -4.2 && J.t - J.tb < 4) { reto(-3, 21, .3); return true; } if (me.pos.x > -10.5) reto(-11.4, 21, .3); else reto(-12.8, 20, .3); return true; }
    if (O === 'p5.o.corda') { if (reto(-14, 16.6, .4)) { const o = acha('p5.u.corda'); if (o) aponta(o); } return true; }
    if (O === 'p5.o.escada') { if (/ESCADA/.test(document.getElementById('hs').textContent.match(/A ESCADA VEM VINDO/)?.[0] || '')) { reto(-18.5, 5.2, .3); return true; } if (me.pos.z > 4.6) reto(-18.5, 4.4, .3); else reto(-18.5, -5, .3); return true; }
    if (O === 'p5.o.salto') { if (alto < 4.4) { reto(-22, -18, .5); return true; } if (!J.emb) { if (reto(-22, -4.2, .4)) J.emb = 1; return true; } reto(-22, -18, .5, 9); if (me.pos.z < -8.5) J.toque('jump', .6); if (me.pos.z > -4 && J.t % 9 < dt) J.emb = 0; return true; }
    if (O === 'p5.o.sobe') { if (reto(-18.2, -19, .4)) { const o = acha('p5.u.escada'); if (o) aponta(o); } return true; }
    J.tecla('sprint', false); if (alto > 5.6 || me.pos.x < -4) { reto(-1.6, -20.3, .4); if (me.pos.x > -6.9 && me.pos.x < -6.3) J.toque('jump', 1); } else reto(-1.6, -18.6, .3); return true;
  }) },
  dia: { max: 2600, travou: 260, escolhe: M => { const t = document.getElementById('hsEsc').textContent; if (t.includes(M.tx('p5.fa.o2'))) return 1; if (t.includes('não dá para voltar')) return M.parte.casos.every(c => M.hist.resolvidos.includes(c)) ? 1 : 0; return 0; },
    passo: com(() => {
      if (!J.ouve5) { J.ouve5 = 1; const f = M.hud.som; M.hud.som = function (a) { if (a === M.tx('p5.s.assobio')) J.assobio = J.t; return f.apply(this, arguments); }; } // a legenda (e o som) avisam a rajada
      J.solta();
      if (O === 'p5.o.ensaio') { const a = M.atores.L.find(a => /^hs:en|^en/.test(a.id) && a.vivo); J.tecla('sprint', true); if (a) J.anda(a.pos.x, a.pos.z, dt, { raio: 1 }); else J.para(); return true; } J.tecla('sprint', false);
      if (v.d1 == null) { const o = J.usaveis().find(o => Math.hypot(o.p.x - 3.4, o.p.z - 2.4) < 1); if (o) { J.usa(o.p, dt); return true; } }
      if (v.d2 == null && usa('p5.u.montar', [4, -9.2])) return true;
      if (v.d3 == null) { const o = J.usaveis().find(o => Math.hypot(o.p.x - 26.6, o.p.z + 11.4) < 1); if (o) { J.usa(o.p, dt); return true; } }
      const pipa = (x, z) => J.usaveis().find(o => o.txt === tx('p5.u.recado') && Math.hypot(o.p.x - x, o.p.z - z) < 1);
      if (!v.pd) { const o = pipa(-7.8, .8); if (o) { J.usa(o.p, dt); return true; } if (acha('p5.u.tranca')) { usa('p5.u.tranca', [-14, 2.2]); return true; } if (acha('p5.u.som')) { usa('p5.u.som', [-19.6, 1.8]); return true; } J.anda(-14, 1, dt, { raio: .5 }); return true; }
      if (!v.pc) { const o = pipa(-25.3, -10.4); if (o) { J.usa(o.p, dt); return true; } if (acha('p5.u.calco')) { J.usa(acha('p5.u.calco').p, dt); return true; } const q = acha('p5.u.roda'); if (q) { if (D(q.p.x + 1, q.p.z) > .5) J.anda(q.p.x + 1, q.p.z, dt, { raio: .4 }); else aponta(q); } else J.para(); return true; }
      if (!v.pb) { const o = pipa(8.4, 15.9); if (o) { J.usa(o.p, dt); return true; } const L = J.usaveis().filter(o => o.txt === tx('p5.u.registro')).sort((a, b) => a.p.z - b.p.z); if (!L.length) { J.anda(9.4, 19.8, dt, { raio: .5 }); return true; } J.reg = J.reg || 0; const q = L[J.reg % L.length]; if (D(q.p.x + 1, q.p.z) > .5) J.anda(q.p.x + 1, q.p.z, dt, { raio: .4 }); else { aponta(q); if (M.uso) { J.rg = (J.rg || 0) + dt; if (J.rg > 1.4) { J.rg = 0; J.reg++; } } } return true; }
      if (!v.pa) { const o = pipa(8.6, -13.9); if (o) { J.usa(o.p, dt); return true; } if (alto < .4) { J.cx = 0; if (D(8.6, -13.9) > .5) { J.rt5 = {}; J.anda(8.6, -13.9, dt, { raio: .45 }); } else J.cx = 1; }
        if (J.cx || alto >= .4) { rota('bento', [[8.6, -15.6, .95], [8.6, -17.3, 1.9], [8.6, -19, 2.85], [8.6, -20.8, 3.8], [10.4, -20.8, 4.7], [13.4, -20.8, 4.7, .2], [13.4, -16.4, 4.7, .2], [15.8, -16.4, 4.7, .3]]); const q = acha('p5.u.descer'); if (q && D(q.p.x, q.p.z) < 2.2 && alto > 4.4) aponta(q); } return true; }
      if (!R('p5.antena')) { const o = J.usaveis().find(o => Math.hypot(o.p.x - 7.2, o.p.z + 12.2) < 1); if (o) { J.usa(o.p, dt); return true; }
        if ((v.fio | 0) < 3) { const f = [[3.3, -17.4, 2], [-3.2, -16.6, 0], [-8, -18.4, 0]][v.fio | 0], P = [f[0], f[0] === 3.3 ? f[1] - .1 : f[1] - 1.1]; if (f[0] === 3.3) P[0] = 2.2; if (!(f[0] === -8 ? sobeAzul() : sobeLaje())) return true; if (D(...P) > .4 && !J.em) { reto(...P, .35); return true; } J.em = D(...P) < 1; const ab = J.t - (J.assobio ?? -9) < 3; J.agacha = ab ? J.t + .2 : 0; J.tecla('crouch', ab); J.tecla('fwd', false); J.mira(f[0], (f[0] === -8 ? 5.9 : 3.5) + .6, f[1], dt, .1); if (J.fioN !== (v.fio | 0)) { J.fioN = v.fio | 0; J.em = 0; } if (acha('p5.u.emenda')) { J.tecla('use', false); if (M.uso) J.toque('use', .6); } else J.tecla('use', true); return true; }
        J.tecla('crouch', false); if (!sobeAzul()) return true; if (D(-10.5, -18.8) > .5 && !J.an) { reto(-10.5, -18.8, .4); return true; } J.an = 1; const q = acha('p5.u.antena'); if (q) { aponta(q); return true; }
        J.tecla('use', true); const s = document.getElementById('hs').textContent, n = (s.match(/▮/g) || []).length; J.gi = J.gi || 1; if (n < 5 && J.t - (J.gt || 0) > .6) { if (n < (J.gn ?? 0)) J.gi = -J.gi; J.gn = n; J.gt = J.t; } me.yaw += J.gi * dt * (n >= 5 ? 0 : n >= 4 ? .25 : .9); return true; }
      if (alto > 3 && !naEsc) { if (me.pos.x < -4) rota('volta', [[-6.8, -20.2], [-5.3, -20.3], [-2, -20.3]]); else if (alto > 3.2 && me.pos.x < 4.3) reto(5.2, -18.4, .3); return true; } if (alto > .3 && naEsc) { reto(5.2, -11.6, .3); return true; }
      if (!R('p5.graca')) { const o = J.usaveis().find(o => Math.hypot(o.p.x + 9, o.p.z + 14.4) < 1); if (o) { J.usa(o.p, dt); return true; } const q = acha('p5.u.gela'), dentro = me.pos.z > 14 && me.pos.x > 16; J.agacha = dentro ? J.t + .3 : 0; J.tecla('crouch', dentro); if (q && !M.itens.has('insulina')) { if (D(18.3, 20.95) > .4) J.anda(18.3, 20.95, dt, { raio: .35 }); else aponta(q, true); } else { const e = acha('p5.u.remedio'); if (e) J.usa(e.p, dt); else J.para(); } return true; }
      return usa('p5.u.comeca');
    }) },
  leva1: { max: 700, travou: 200 },
  leva2: { max: 900, travou: 240, passo: com(() => { // acha a lanterna que pisca e traz o morador
    if (O !== 'p5.o.perdido') return false; const L = M.atores.vivos().filter(a => a.faccao === 'gangue' && D(a.pos.x, a.pos.z) < 14 && J.ve(a.pos.x, a.pos.y + 1.15, a.pos.z)); if (L.length) { J.luta(dt, L); return true; } J.solta(); if (M.meta) J.anda(M.meta.p.x, M.meta.p.z, dt, { raio: 1 }); return true; }) },
  leva3: { max: 900, travou: 240, escolhe: M => document.getElementById('hsEsc').textContent.includes(M.tx('p5.v3.o2')) ? 1 : 1 },
  sinal: { max: 400, travou: 120, passo: com(() => { if (M.digita || M.painel) return false; if (!J.vaso5) { const o = acha('p5.u.vaso'); if (!o) { J.vaso5 = 1; return true; } if (D(5.2, -13.2) > 1 && alto < .3) J.anda(5.2, -12.4, dt, { raio: .5 }); else if (Math.abs(o.p.z - me.pos.z) > 1.5) reto(5.2, o.p.z + 1.2, .3); else aponta(o); return true; }
    if (!sobeLaje()) return true; const o = acha('p5.u.dial'); if (!o) { J.para(); return true; } if (reto(2, -20.4, .35)) aponta(o); return true; }) },
  terno: { max: 500, travou: 120, escolhe: M => { const t = document.getElementById('hsEsc').textContent; if (t.includes(M.tx('p5.te.go3'))) return 2; if (t.includes(M.tx('p5.te.o1'))) return 0; return null; } },
  ultima: { max: 700, travou: 240 },
  luzes: { max: 500, travou: 100, passo: com(() => { // corre para a luz nova; na laje, levanta a lanterna
    J.tecla('sprint', true); if (O === 'p5.o.luz2') { if (sobeLaje()) { J.tecla('sprint', false); const o = acha('p5.u.lanterna'); if (o) { if (reto(0, -15.6, .4)) aponta(o, true); } else J.para(); } return true; }
    if (M.meta && M.real - M.meta.t < .3) J.anda(M.meta.p.x, M.meta.p.z, dt, { raio: .8 }); else J.para(); return true; }) },
  rocha: { max: 200, passo: com(() => { const o = J.usaveis()[0]; if (!o) { J.para(); return true; } if (D(o.p.x, o.p.z) > 2) reto(o.p.x, o.p.z, 1.8); else aponta(o); return true; }) },
  casa: { max: 400 },
};
