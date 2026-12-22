// Mecânicas da Parte OITO que a regra geral do jogador simulado não resolve: agachar no ônibus, subir caixote, gatos, ritmo da escola, trajeto da Kombi e a caçada do Pratinha.
// Tudo pelas teclas; o que o jogador "sabe" é o que está na tela (texto, som com lugar, pose, luz acesa).
// Ajudas comuns: entram no texto de cada `passo`, porque ele roda na página e não enxerga este arquivo.
const AJUDA = `
  const me = M.api.me, v = M.vars, tx = id => M.tx(id), D = (x, z) => Math.hypot(x - me.pos.x, z - me.pos.z), R = c => M.hist.resolvidos.includes(c);
  const acha = (id, seg) => J.usaveis().find(o => o.txt === tx(id) && (!seg || o.u.segura)), usa = (id, seg) => { const o = acha(id, seg); if (!o) return false; J.usa(o.p, dt, !!o.u.segura); return true; };
  const reto = (x, z, raio = .4) => { if (D(x, z) < raio) { J.tecla('fwd', false); return true; } const a = Math.atan2(-(x - me.pos.x), -(z - me.pos.z)) - me.yaw, d = Math.atan2(Math.sin(a), Math.cos(a)), k = 6 * dt; me.yaw += Math.max(-k, Math.min(k, d)); me.pitch *= .8; J.tecla('fwd', Math.abs(d) < .25); return false; };
  const sobe = (ini, P) => { // pula de caixote em caixote: ini = de onde corre; P = [[x, z, altura do topo]]
    J.tecla('crouch', false); const i = P.findIndex(p => p[2] > me.pos.y + .3); if (me.onGround) { if (i < 0) return true; if (i !== J.deg) { J.deg = i; J.degT = J.t; } if (i === 0 && !J.sb) { if (J.anda(ini[0], ini[1], dt, { raio: .45 })) J.sb = J.degT = J.t; return false; } if (i === 0 && J.t - J.sb > 4) { J.sb = 0; return false; } }
    const p = P[Math.max(0, J.deg | 0)], perto = reto(p[0], p[1], .3); if (!perto && me.onGround && T_(p) < .25 && (Math.hypot(me.vel.x, me.vel.z) > 3 || J.t - J.degT > 1.2)) J.toque('jump', .5); return false; }; // com embalo; encostado na parede, pula parado
  const T_ = p => { const a = Math.atan2(-(p[0] - me.pos.x), -(p[1] - me.pos.z)) - me.yaw; return Math.abs(Math.atan2(Math.sin(a), Math.cos(a))); };
  const maus = f => M.atores.vivos().filter(a => (a.faccao === 'gangue' || a.faccao === 'zumbi') && !a.essencial && (!f || f(a))), vejo = a => J.ve(a.pos.x, a.pos.y + 1.15, a.pos.z), dA = a => D(a.pos.x, a.pos.z);
`;
const com = f => ({ toString: () => `(J, M, dt) => {${AJUDA} return (${f})(); }` });

export default {
  volta: { escolhe: 1, travou: 150, passo: com(() => { // o vão do ônibus só passa agachado
    if (M.objetivo !== 'p8.o.onibus') return false; const L = maus(a => dA(a) < 12 && vejo(a)); if (me.pos.z > 1.9 && L.length) return false;
    if (Math.abs(me.pos.x) > .3 && me.pos.z < -1.6) { J.tecla('crouch', false); J.anda(0, -2.8, dt, { raio: .25 }); return true; }
    J.solta(); J.tecla('crouch', true); reto(0, 3.2, .3); return true;
  }) },
  bairro: { escolhe: 1, max: 1500, travou: 240, passo: com(() => {
    if (!J.pf) { J.pf = 1; const f = M.api.puff; M.api.puff = (p, c, ...r) => { if (c === 0xb0a48c) J.poeira = [p.x, p.z, J.t]; return f(p, c, ...r); }; } // a poeira que sai do carro mostra onde o gato está
    if (M.semArma) return J.solta(), usa('p8.u.liga', 1) || (J.para(), true);
    const roda = maus(a => a.cerebro), L = maus(a => (!a.cerebro || dA(a) < 5) && dA(a) < 25 && vejo(a)); if (L.length) { J.tecla('use', false); J.luta(dt, L); return true; } J.solta();
    if (!v.bat) return usa('p8.u.bateria', 1);
    if (!v.mo) { // montar o difusor: as falas da Lia dizem o caminho do gelo; a alavanca, só com o vizinho no vão
      if (M.objetivo === 'p8.o.monta') { const N = ['bat', 'gelo', 'bomba', 'bicos', 'som'].map(k => tx('p8.m.' + k)), E = [[-10, 11.4], [-12.2, 15], [-7.8, 13.7], [-7.8, 16]], k = ['02', '12', '23'].find(x => !(v.lg || []).includes(x)), U = J.usaveis(); if (!k) return J.para(), true;
        const t0 = tx('p8.m.pega') + ' ' + N[k[0]], t1 = tx('p8.m.liga') + ' ' + N[k[1]], o = U.find(o => o.txt === t0) || U.find(o => o.txt === t1), e = o && E[k[o.txt === t0 ? 0 : 1]]; if (!o) return J.para(), true; if (D(e[0], e[1]) > .7) { J.anda(e[0], e[1], dt, { raio: .5 }); return true; } J.para(); if (J.mira(o.p.x, o.p.y, o.p.z, dt, .05) && M.uso?.txt === o.txt) J.toque('use', .6); return true; }
      if (M.objetivo === 'p8.o.testa') { const z = M.atores.acha('teste8'), o = acha('p8.u.alav'); if (!o) { J.para(); return true; } if (D(o.p.x, o.p.z) > 1.9) J.anda(o.p.x - .6, o.p.z + .3, dt, { raio: .6 }); else { J.para(); J.mira(o.p.x, o.p.y, o.p.z, dt); if (z?.vivo && z.pos.z > 8.3 && M.uso) J.toque('use', .8); } return true; } return false; }
    for (const id of ['p8.u.correio', 'ui.ler', 'ui.examinar']) if (usa(id)) return true;
    if (!v.g3) { if (usa('p8.u.chama', 1)) return true; J.tecla('use', false); if (roda.length && usa('p8.u.alarme')) return true; J.anda(-17.4, 10.6, dt, { raio: 1 }); return true; }
    if (!v.g2) { if (usa('p8.u.maq', 1)) return true; J.tecla('use', false); if (J.anda(12.3, -13.9, dt, { raio: .6 })) J.mira(12.9, .8, -15.4, dt); return true; }
    if (!v.g1) { const o = J.usaveis().filter(o => o.txt === tx('p8.u.tampa')).sort((a, b) => J.poeira ? Math.hypot(a.p.x - J.poeira[0], a.p.z - J.poeira[1]) - Math.hypot(b.p.x - J.poeira[0], b.p.z - J.poeira[1]) : 0)[0]; if (o && J.poeira && J.t - J.poeira[2] < 2.2) J.usa(o.p, dt); else if (D(-9, -2.4) > 1.5) J.anda(-9, -2.4, dt, { raio: 1 }); else J.para(); return true; }
    if (!R('p8.gatos')) { J.para(); return true; }
    if ((!R('p8.escola') || !R('p8.bia')) && usa('p8.u.escola')) return true; return usa('p8.u.sobe');
  }) },
  escola: { escolhe: 1, travou: 200, max: 1200, passo: com(() => { // o cartaz da barra diz o ritmo; a chamada se responde contando os apitos
    if (!J.sh) { J.sh = 1; const f = M.hud.som; M.hud.som = (t, d) => { if (t === tx('p8.s.bipe')) J.bp = (J.bp | 0) + 1; return f.call(M.hud, t, d); }; }
    const O = M.objetivo, pare = me.pos.z > -2.2 && document.getElementById('hs').textContent.includes(tx('p8.b.pare')), ritmo = (id, seg) => { if (pare) { J.tecla('use', false); J.para(); return true; } usa(id, seg); return true; };
    if (O === 'p8.o.mural') return ritmo('p8.u.porta'); if (O === 'p8.o.chamada') return usa('p8.u.senta') || (J.para(), true); if (O === 'p8.o.foto') return ritmo('p8.u.foto');
    if (O === 'p8.o.vez' || O === 'p8.o.vez2') { const o = acha('p8.u.presente'); if (!o) J.bp = 0; J.para(); if (o) { J.mira(o.p.x, o.p.y, o.p.z, dt); if (J.bp === (O === 'p8.o.vez' ? 5 : 4) && M.uso) J.toque('use', 1); } return true; }
    if (O === 'p8.o.magenta') { if (me.pos.y > 1.5) { reto(19.7, -15, .4); return true; } return ritmo('p8.u.armario', 1); }
    if (O === 'p8.o.pinta') { if (!M.api.CFG.lant) { J.para(); J.toque('flashlight', 2); return true; } if (D(16, -7) > .7) { reto(16, -7, .6); return true; } J.para(); const k = v.luaK || 0, r = 1.25, x = k < .5 ? Math.cos(1.05 + k * 8.4) * r : Math.cos(5.25 - (k - .5) * 8.4) * r * .72 + .32, y = k < .5 ? Math.sin(1.05 + k * 8.4) * r : Math.sin(5.25 - (k - .5) * 8.4) * r * .9; J.mira(16 - x, 5.6 + y, -2.7, dt); return true; }
    const b = M.atores.acha('Bia'); if (!b) return false; if (b.pos.y < 2) return usa('ui.falar'); if (O === 'p8.o.lua' && v.lt && me.pos.y < 1.5) return ritmo('p8.u.escada');
    if (me.pos.y < 3.5 && !sobe([19.9, -13.3], [[17.5, -13.3, .95], [15.5, -13.3, 1.9], [13.5, -13.3, 2.8], [13.8, -9.5, 3.7]])) return true; if (reto(b.pos.x, b.pos.z, 1.8)) { J.mira(b.pos.x, b.pos.y + 1.3, b.pos.z, dt); if (M.uso) J.toque('use', .6); } return true;
  }) },
  kombi: { max: 1500, travou: 180, // lê os nomes, o que está aceso, a corrente e a multidão
    escolhe: M => { const B = [...document.querySelectorAll('#hsEsc button')].map(b => b.textContent); if (!B.some(t => t.includes('('))) return 0; const L = [[0, 1], [1, 2], [0, 3], [2, 5], [1, 4], [3, 4], [4, 5], [3, 6], [5, 8], [6, 7], [7, 8], [6, 9], [7, 10], [9, 10], [10, 11], [8, 11], [7, 9]], N = 'abcdefghijklmopqs', ac = M.vars.ac || [], J = window.__J, da = i => { J.mul = B[i].includes(M.tx('p8.x.cheia')); return i; }; let i = B.findIndex(t => t.includes(M.tx('p8.r.s')) && !ac.includes(16)); if (i >= 0) return da(i); i = B.findIndex(t => t.includes('(apagada')); if (i >= 0) return da(i);
      const viz = n => L.map((r, e) => e === 16 && !M.vars.ton ? null : r[0] === n ? [e, r[1]] : r[1] === n ? [e, r[0]] : null).filter(Boolean), F = viz(M.vars.no).map(([e, p]) => [p, e]), V = new Set([M.vars.no]); while (F.length) { const [p, e] = F.shift(); if (V.has(p)) continue; V.add(p); if (viz(p).some(([f]) => !ac.includes(f))) { i = B.findIndex(t => t.includes(M.tx('p8.r.' + N[e]))); return da(Math.max(0, i)); } for (const [, q] of viz(p)) F.push([q, e]); } return da(0); },
    passo: com(() => { J.para(); const txt = document.getElementById('hs').textContent, som = txt.includes(tx('p8.b.som1')); if (txt.includes(tx('p8.b.abaixa'))) { J.agacha = J.t + .5; J.tecla('crouch', true); } if (som === !!J.mul) J.toque('mark', .7);
      const L = maus(a => dA(a) < (J.mul ? 3 : 16) && a.zc?.f !== 0 && vejo(a)); if (L.length) { J.luta(dt, L); return true; } const A = [...M.alvos.values()].filter(a => a.vivo).map(a => a.g.position); if (A.length) J.atira(A[0].x, A[0].y, A[0].z, dt); else { J.solta(); if (M.api.G.ammo[M.api.G.cur]?.mag < 12) J.toque('reload', 2); } return true; }) },
  dupla: { max: 1200, travou: 240 },
  escuro: { max: 1500, travou: 300, passo: com(() => { // isca dentro da casa, esperar agachado perto da caixa de luz, acender com ele dentro e atirar enquanto está cego
    const a = M.atores.acha('prat'); if (!a?.vivo) { J.tecla('crouch', false); return false; } if (M.api.CFG.lant) J.toque('flashlight', 1);
    const C = [{ r: [-13.9, -.1, -16.9, -9.1], q: [-4.7, -8.8], esp: [-6.2, -7.6], isca: [-3, -13] }, { r: [6.1, 13.9, -16.9, -10.8], q: [12.9, -10.7], esp: [14.5, -9.4], isca: [10, -13] }, { r: [-13.9, -6.1, 10.8, 16.9], q: [-7.1, 10.7], esp: [-5.2, 9.5], isca: [-10, 13] }], den = (p, c) => p.x > c.r[0] && p.x < c.r[1] && p.z > c.r[2] && p.z < c.r[3];
    const pr = v.pr || []; if (J.npr !== pr.length || J.casa == null) { J.npr = pr.length; J.casa = [1, 2, 0].find(i => !pr.includes(i)); J.isca = 0; } const c = C[J.casa]; if (a.pose === 'maos') { J.tecla('crouch', false); J.tecla('use', false); J.isca = 0; J.luta(dt, [a]); return true; } J.solta();
    const caixa = J.usaveis().find(o => o.txt === tx('p8.u.disj') && Math.hypot(o.p.x - c.q[0], o.p.z - c.q[1]) < .5); if (den(a.pos, c) && caixa && D(c.q[0], c.q[1]) < 3.4) { J.usa(caixa.p, dt); return true; }
    if (!J.isca || J.t - J.isca > 40) { J.tecla('crouch', false); if (!J.anda(c.isca[0], c.isca[1], dt, { raio: .8 })) return true; J.isca = J.t; if (M.hist.resolvidos.includes('bicicleta')) J.toque('mark', 1); else J.tecla('fire', true); return true; }
    if (D(c.esp[0], c.esp[1]) > .7) { J.anda(c.esp[0], c.esp[1], dt, { raio: .5 }); return true; } J.para(); J.agacha = J.t + 1; J.tecla('crouch', true); J.mira(c.q[0], 1.4, c.q[1], dt); return true;
  }) },
  telhado: { escolhe: 1, travou: 150, passo: com(() => {
    if (M.objetivo === 'p8.o.luz') { J.para(); J.toque('flashlight', 2); return true; }
    if (M.objetivo === 'p8.o.sobe' || M.objetivo === 'p8.o.gato') { if (!sobe([2, -7.6], [[2, -10, .95], [2, -12, 1.9], [2, -14, 2.8], [-1.2, -13.6, 3.7]])) return true; const o = acha('p8.u.gato'); if (!o) { reto(-1.2, -13.6, .4); return true; } if (reto(o.p.x, o.p.z, 1.5)) { J.mira(o.p.x, o.p.y, o.p.z, dt); if (M.uso) J.toque('use', .6); } return true; }
    if (me.pos.y > 1.5) { reto(-1, -6.6, .4); return true; } return false; // desce pela beirada da frente
  }) },
  barraco: { travou: 200 },
};
