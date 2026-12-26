// Mecânicas da Parte QUATRO que a regra geral do jogador simulado não resolve: subir em caixote, passar pelos guardas, bolso, cães, casa, guindaste, carona, Dose e empilhadeira.
// Tudo pelas teclas, com os guardas enxergando como no jogo, e decide só pelo que uma pessoa vê ou ouve: ator só com J.ve(), objetivo, lista, botões, falas, legenda de som, malha à vista.
// Não lê M.vars nem campo de IA. Erra: resposta trocada (1 em 4), carga errada no guindaste, lanterna que o pega de pé, alavanca cedo ou tarde (acerta o tempo pelo que a Lia grita).
// O lugar dos caixotes, da mesa e dos contêineres é o cenário fixo, que ele conhece como quem já deu uma volta. Senha do cadeado e Quadro ficam na regra geral.
// Cenários que mudam a jogabilidade (HIST_CENARIO):
//   {"escolha":"A","casos":{"ferrugem":"trai"}}                              Célia presa ao lado, Ferrugem apita (esconder no contêiner verde), Dentinho não hesita
//   {"escolha":"B"}                                                          guarda a mais na doca, vigia na porta da Lia (parafuso para tirar ele dali)
//   {"escolha":"C","casos":{"ferrugem":"ajuda","dentinhoHesita":true}}       Ferrugem amigo na Lia e na Dose, Dentinho larga a empilhadeira e a última carga cai nela vazia
//   HIST_SEMCASO=1 com qualquer um deles: não faz livro, cães nem casa; sobe com os casos abertos (Dose sem os cães, Quadro com duas pistas falsas a mais)
const SEM = !!process.env.HIST_SEMCASO;
const AJUDA = `
  const T = window.__T, me = M.api.me, tx = id => M.tx(id), O = M.objetivo, D = (x, z) => Math.hypot(x - me.pos.x, z - me.pos.z), sem = ${SEM}, dif = a => Math.atan2(Math.sin(a), Math.cos(a));
  if (!J.p4) { J.p4 = 1; J.ditas = {}; J.sons = {}; const H = M.hud, s = H.som, l = H.legenda, d = H.dialogo, q0 = J.quadro; // o que aparece na tela fica na memória
    H.som = (t, ...r) => { J.sons[t] = J.t; return s.call(H, t, ...r); }; H.legenda = (q, t, ...r) => { J.ditas[t] = J.t; return l.call(H, q, t, ...r); }; H.dialogo = q => { if (q) J.ditas[q.txt] = J.t; return d.call(H, q); };
    J.quadro = (dt, passo) => { if (M.cam && M.objetivo === 'p4.o.grua' && !M.dlg && !M.esc && !M.nota) { J.t += dt; passo(J, M, dt); } else q0(dt, passo); }; } // o guindaste usa a câmera de cena: nele as teclas de andar continuam valendo
  if (J.mAnt !== J.mortes) { J.mAnt = J.mortes; J.vk = ''; J.alto = J.dentro = J.ep = J.fg = 0; J.et = ''; }
  const disse = (id, s = 1e9) => J.t - (J.ditas[tx(id)] ?? -1e10) < s, ouvi = (id, s) => J.t - (J.sons[tx(id)] ?? -1e10) < s, azar = (k, p) => (J.az ||= {})[k] ??= J.rnd() + .5 < p, nota = k => { if (J.et !== k) { J.et = k; J.log.push([Math.round(J.t), k, J.mortes]); } };
  const acha = (cor, w, perto) => { let g = null, m = 1e9; T.scene.traverseVisible(o => { if (!o.isMesh || o.material.color?.getHex() !== cor || o.geometry.parameters?.width !== w) return; const p = o.getWorldPosition(new M.api.THREE.Vector3()), d = perto ? Math.hypot(p.x - perto[0], p.z - perto[1]) : 0; if (d < m) { m = d; g = p; } }); return g; };
  const vejo = a => J.ve(a.pos.x, a.pos.y + 1.15, a.pos.z), gente = n => M.atores.vivos().find(a => a.nome === n && vejo(a)), maus = r => M.atores.vivos('gangue').filter(a => a.pos.distanceTo(me.pos) < r && vejo(a));
  const U = J.usaveis(), pt = (id, x, z) => { const t = tx(id); return U.filter(o => o.txt === t && (x == null || Math.hypot(o.p.x - x, o.p.z - z) < .6)).sort((a, b) => D(a.p.x, a.p.z) - D(b.p.x, b.p.z))[0]; }, usa = o => { if (o) J.usa(o.p, dt, !!o.u.segura); else { J.tecla('use', false); J.para(); } return true; }, baixo = () => { J.agacha = J.t + .4; J.tecla('crouch', true); };
  /* trilha por cima de caixotes: [x, z, distância em que pula] */ const trilha = (k, L) => { if (J.vk !== k) { J.vk = k; J.vi = 0; J.vt = J.t; J.vj = false; } const p = L[J.vi]; if (!p) { J.para(); return true; } const d = D(p[0], p[1]);
    if (J.t - J.vt > 30) { J.log.push(['preso', k, J.vi, +me.pos.x.toFixed(1), +me.pos.y.toFixed(1), +me.pos.z.toFixed(1)]); J.vi = 0; J.vt = J.t; J.vj = false; return false; }
    if (me.pos.y > .8) J.vs = 1; else if (J.vs && me.onGround && me.pos.y < .3) { J.vs = 0; if (J.vi < L.length - 1) { J.vi = 0; J.vt = J.t; J.vj = false; } } /* caiu no meio: recomeça de baixo */ if (d < .35) { J.vi++; J.vt = J.t; J.vj = false; J.tecla('fwd', false); return J.vi >= L.length; } if (J.vi === 0 && me.pos.y < .3 && d > 1.2) { J.anda(p[0], p[1], dt, { raio: .3 }); return false; }
    J.agacha = 0; J.tecla('crouch', false); const q = dif(Math.atan2(-(p[0] - me.pos.x), -(p[1] - me.pos.z)) - me.yaw), g = 5 * dt; me.yaw += Math.max(-g, Math.min(g, q)); me.pitch *= .8; J.tecla('fwd', Math.abs(q) < .15); if (J.vj && me.onGround && J.t - J.vp > 1) J.vj = false; if (p[2] && !J.vj && d <= p[2] && me.onGround && Math.abs(q) < .15) { J.toque('jump', .1); J.vj = true; J.vp = J.t; } return false; };
  /* guarda à vista, virado para cá: agacha e sai da frente; se demora demais, arrisca */ const cuida = () => { if (J.fgFim > J.t) return false; const L = maus(9).filter(a => me.pos.y - a.pos.y < 2 && Math.abs(dif(Math.atan2(-(me.pos.x - a.pos.x), -(me.pos.z - a.pos.z)) - a.yaw)) < 1); if (!L.length) { J.fg = 0; return false; }
    J.fg ||= J.t; if (J.t - J.fg > 9) { J.fgFim = J.t + 6; J.fg = 0; return false; } J.tecla('use', false); baixo(); const a = L.sort((a, b) => D(a.pos.x, a.pos.z) - D(b.pos.x, b.pos.z))[0], d = D(a.pos.x, a.pos.z) || 1; if (d < 5) J.anda(me.pos.x + (me.pos.x - a.pos.x) / d * 2.5, me.pos.z + (me.pos.z - a.pos.z) / d * 2.5, dt, { raio: .3 }); else J.para(); return true; };
`;
const com = f => ({ toString: () => `(J, M, dt) => {${AJUDA} return (${f})(); }` });
// responde pelo texto dos botões; uma vez em quatro erra, e nunca duas vezes na mesma pergunta. `certas`: ids, ou função que devolve os ids pelo que ele ouviu
const responde = certas => ({ toString: () => `M => { const J = window.__J; if (J.esq === M.esc) return J.vai4; J.esq = M.esc; const Q = document.getElementById('hsEsc'), B = [...Q.querySelectorAll('button')].map(b => b.textContent), ids = (${certas})(J, M, Q.textContent), C = ids.map(id => M.tx(id)), i = Math.max(0, B.findIndex(t => C.some(c => t.includes(c)))), k = Q.textContent, E = J.errei ||= {}, erra = !ids.includes('ui.sv.vai') && !E[k] && J.rnd() < -.25; if (erra) { E[k] = 1; J.log.push(['errou de propósito', B[(i + 1) % B.length]]); } return J.vai4 = erra ? (i + 1) % B.length : i; }` });

export default {
  dentinho: { escolhe: responde((J, M) => { // a última mentira que ele ouviu diz qual prova mostrar
    const q = i => (J.ditas || {})[M.tx('p4.de.m' + i)] ?? -1; return ['p4.pi.' + ['pao', 'prato', 'etiq'][[1, 2, 3].sort((a, b) => q(b) - q(a))[0] - 1]]; }), passo: com(() => false) },
  sobe: { max: 1200, travou: 240, passo: com(() => {
    if (O === 'p4.o.celia') return false; if (me.pos.y < .3 && cuida()) return true; const u = pt('ui.pegar'); if (u && O !== 'p4.o.parafuso') return usa(u); if (u && me.pos.y > 2.4 && D(u.p.x, u.p.z) < 1.9) { J.tecla('fwd', false); J.mira(u.p.x, u.p.y, u.p.z, dt, .1); if (M.uso) J.toque('use', .6); return true; } J.tecla('use', false); /* no telhado estreito: anda pela trilha, sem o caminho do chão */
    if (O !== 'p4.o.joga') { trilha('s1', [[-23.5, -10.5], [-20.6, -10.3], [-20.4, -8.9, 1.2], [-20.4, -7.5, 1.2], [-18.6, -8, 1.5], [-19.2, -7.5], [-22, -6.6, 2.6], [-22, -2.6]]); return true; }
    trilha('s2', [[-22, -.3], [-19.4, 2.8, 3.6], [-19, 5.4]]); return true; }) },
  lia: { max: 1500, travou: 300, passo: com(() => {
    if (M.esc || M.digita) return false; const f = pt('ui.falar'), c = pt('p4.u.cadeado');
    if (O === 'p4.o.esconde') { if (me.pos.y > 2.4) { J.para(); return true; } trilha('l1', [[-16, 15.3], [-17.3, 15.3, 1.2], [-18.6, 15.3, 1.2], [-20.4, 15, 1.7]]); return true; }
    if (O === 'p4.o.ferrugem') return usa(f); if (!c) return usa(null);
    const v = maus(12).find(a => a.pos.y < 1 && Math.hypot(a.pos.x + 21.5, a.pos.z - 12) < 6.5); // alguém perto da porta: um parafuso longe dali tira ele
    if (v && me.pos.y > 1.5) { nota('parafuso'); if (J.mira(-11.5, .1, 13.5, dt, .05) && J.toque('mark', 5)) J.jogou = J.t; J.para(); return true; }
    if (me.pos.y > 1.5 && J.t - (J.jogou ?? -99) < 1.5) { J.para(); return true; }
    if (me.pos.y < .3 && D(-21.5, 12.7) > 2.2 && cuida()) return true; nota('cadeado'); return usa(c); }) },
  carona: { max: 900, passo: com(() => { // agacha quando vê o facho ou lê o aviso; às vezes esquece da primeira lanterna
    if (O !== 'p4.o.carona2') { if (cuida()) return true; J.ido = 0; const c = pt('p4.u.carona'); return c ? usa(c) : false; } J.tecla('fwd', false); J.tecla('use', false); if (me.pos.y < 2.9 && J.ido > 5) { J.tecla('crouch', false); J.para(); return true; } J.ido = (J.ido || 0) + dt;
    const luz = !!acha(0xfff0c0, .16) || ouvi('p4.s.facho', 2); if (!luz) J.luz = 0; else J.luz ||= J.t + .3 + (J.rnd() + .5) * .4; J.tecla('crouch', !!J.luz && J.t > J.luz && !(azar('luz', .4) && !disse('p4.cr.visto'))); return true; }) },
  galpao: { max: 2400, travou: 300,
    escolhe: responde((J, M, t) => t.includes(M.tx('p4.cs.mp')) ? ['p4.cs.k' + ((J.quer | 0) + 1)] : ['ui.sv.vai', 'p4.cs.o3', 'p4.bl.b3', 'p4.bl.a2', 'p4.bl.sim'].filter(id => t.includes(M.tx(id)))),
    passo: com(() => {
      if (M.cam) { // guindaste: leu a ordem de carga; na primeira vez pode achar que o vidro vai embaixo
        const n = ['p4.gu.ok1', 'p4.gu.ok2', 'p4.gu.ok3'].filter(i => disse(i)).length, C = [[22.3, -6.3], [17, -3.3], [17, -9.3]], V = [12.7, 10.9, 9.1], K = J.gt ||= { f: 0, w: 1, n }, g = acha(0xffb020, .7), solta = () => { for (const k of ['left', 'right', 'fwd', 'back', 'use', 'crouch']) J.tecla(k, false); }; solta(); nota('guindaste ' + n);
        if ((K.w -= dt) > 0 || n > 2 || !g) return true; if (K.n !== n || disse('p4.gu.e1', 4) || disse('p4.gu.e2', 4) || ouvi('p4.s.vazio', 3)) { K.n = n; K.f = 0; } const i = n === 0 && azar('carga', .5) && !disse('p4.gu.e1') ? 2 : n, a = K.f ? [V[n], -14.1] : C[i], dx = a[0] - g.x, dz = a[1] - g.z, folga = .5;
        if (Math.abs(dx) < folga && Math.abs(dz) < folga) { J.tecla('use', true); K.w = 4.2; K.f = 1 - K.f; } else { J.tecla('right', dx > folga * .8); J.tecla('left', dx < -folga * .8); J.tecla('back', dz > folga * .8); J.tecla('fwd', dz < -folga * .8); } return true; }
      if (J.gt) { for (const k of ['left', 'right', 'fwd', 'back', 'use']) J.tecla(k, false); J.gt = null; }
      const chao = me.pos.y < .3;
      if (!sem && !disse('p4.li.1')) { nota('bolso'); const z = gente('Zóio'), o = pt('p4.u.bolso'); if (!z) { J.tecla('use', false); if (chao && cuida()) return true; J.volta = J.t % 40 < 20 ? 3 : -4; J.anda(-12.6, J.volta, dt, { raio: .8 }); return true; }
        const costas = [z.pos.x + Math.sin(z.yaw) * 2.15, z.pos.z + Math.cos(z.yaw) * 2.15], d = D(z.pos.x, z.pos.z), deFrente = Math.abs(dif(Math.atan2(-(me.pos.x - z.pos.x), -(me.pos.z - z.pos.z)) - z.yaw)) < 1.2; if (deFrente && d < 8 && cuida()) return true;
        if (d < 5.5) baixo(); if (o && d < 2.45) { J.tecla('fwd', d > 2.2); J.mira(z.pos.x, z.pos.y + 1, z.pos.z, dt, .2); J.tecla('use', true); return true; } J.tecla('use', false); J.anda(costas[0], costas[1], dt, { raio: .15 }); return true; }
      if (!sem && !disse('p4.li.linha')) { nota('linha'); J.tecla('use', false); if (chao && J.vk !== 'g1' && cuida()) return true; if (!trilha('g1', [[-20.6, -10.3], [-20.4, -8.9, 1.2], [-20.4, -7.5, 1.2], [-18.6, -8, 1.5], [-18.6, -8.6], [-17.9, -9.15, .9], [-16.9, -9.15, .9], [-15.7, -8.7, 1.6]])) return true; return usa(pt('ui.pegar', -14.9, -8.4)); }
      if (chao && J.vk !== 'g2' && J.vk !== 'g3' && cuida()) return true;
      if (!sem && !disse('p4.li.3')) { nota('cesta'); return usa(pt('p4.u.cesta')); }
      if (!sem && !disse('p4.ca.4')) { nota('caes'); if (disse('p4.ca.5')) { J.tecla('use', false); if (ouvi('p4.s.late', 2)) { J.para(); return true; } J.anda(24.3, -2.6, dt, { raio: 1 }); return true; } // rosnado: para, com atraso de gente
        if (ouvi('p4.s.rosna', .2)) J.ros = J.t + .25 + (J.rnd() + .5) * .15; if (J.ros && J.t > J.ros && !ouvi('p4.s.calmo', J.t - J.ros) && J.t - J.ros < 2.4) { J.tecla('fwd', false); J.tecla('use', false); return true; } const o = pt('p4.u.trinco'); if (D(22, -13.6) > .8 && !J.cn) { J.anda(22, -13.6, dt, { raio: .6 }); return true; } J.cn = 1; J.para(); J.mira(22, 1, -14.6, dt); J.tecla('use', !!(o && M.uso)); return true; }
      if (!sem && !disse('p4.cs.6')) { nota('casa'); J.tecla('use', false); const L = U.filter(o => o.txt === tx('p4.u.lugar')); if (L.length) { // a foto: colher no canto da janela (oeste), óculos ao lado, cachimbo do outro lado da mesa
          const Q = [[20.4, 15.1, 2], [21.4, 15.1, 0], [20.9, 15.75, 1]], cores = [0x15171b, 0x5a2f1c, 0xd8dce0], larg = [.2, .07, .04], q = Q.find(([x, z, k]) => { const p = acha(cores[k], larg[k], [x + .2, z]); return !p || Math.hypot(p.x - x - .2, p.z - z) > .2; }); if (!q) return usa(null); J.quer = q[2]; return usa(L.sort((a, b) => Math.hypot(a.p.x - q[0], a.p.z - q[1]) - Math.hypot(b.p.x - q[0], b.p.z - q[1]))[0]); }
        const abre = pt('ui.abrir'); if (abre) return usa(abre); const X = U.filter(o => o.txt === tx('ui.examinar') && o.p.x > 20 && o.p.z > 13).sort((a, b) => a.p.x - b.p.x)[0]; if (X) return usa(X); J.anda(16.4, 15.2, dt); return true; }
      if (O !== 'p4.o.escada' || (!sem && !disse('p4.bl.3'))) { nota(O === 'p4.o.escada' ? 'telefone' : 'cabine'); if (me.pos.y < 3) J.alto = 0; if (!J.alto) { if (trilha('g2', [[14.1, 11.5], [14.1, 13.3, 1.2], [12.8, 13.3, 1.2], [11.3, 13.3, 1.3], [8.5, 13.4, 2.4]])) J.alto = 1; return true; }
        if (cuida()) return true; if (O !== 'p4.o.escada') { const p = pt('p4.u.painel'); baixo(); return p ? usa(p) : (J.para(), true); } if (!trilha('g4', [[8.2, 14.2]])) return true; baixo(); return usa(pt('p4.u.fone')); }
      if (!sem && !disse('p4.li.2')) { nota('folhas'); return usa(pt('ui.pegar', 21.2, 11.9)); }
      nota('pilha'); J.tecla('use', false); trilha('g3', [[17, -13.6], [14.6, -14.1, 1.4], [12.6, -14.1, 1.6], [10.7, -14.1, 1.5], [8.6, -14, 2.1], [7, -13.3]]); return true; }) },
  escritorio: { escolhe: responde(() => ['ui.sv.vai']), passo: com(() => { // a lista na parede, depois mesa e armário
    if (!J.dentro) { if (trilha('e1', [[1, -13.1], [1, -15.4], [-1.5, -16.4], [-3, -16.5]])) J.dentro = 1; return true; } const lista = pt('p4.u.lista'); if (lista) return usa(lista);
    for (const [k, id, x, z, L] of [['e2', 'ui.examinar', -4.3, -15.5, [[-4.3, -16.6]]], ['e3', 'ui.pegar', -5.7, -15.4, [[-5.7, -16.6]]], ['e4', 'p4.u.armario', -8.9, -16.8, [[-7.8, -16.4]]]]) { const o = pt(id, x, z); if (o) { if (trilha(k, L)) usa(o); return true; } }
    trilha('e5', [[-7.4, -16.8], [-1.5, -16.8], [1, -15.4], [1, -13.2]]); return true; }) },
  dose: { max: 1200, travou: 300, passo: com(() => { // o brilho do frasco aparece por cima de tudo; quem atira só conta quando está à vista
    nota(O); const L = maus(25), f = acha(0x9ff0e0, .16); if (O === 'p4.o.dose3') { J.solta(); J.anda(-6, 2, dt, { raio: 1 }); return true; }
    if (O === 'p4.o.dose2') { const g = acha(0xffb020, .7) || { x: -6, z: 2 }; if (D(g.x, g.z) > 5) { J.solta(); J.anda(g.x, g.z, dt, { raio: 1 }); } else if (L.length) J.luta(dt, L); else { J.solta(); J.para(); } return true; }
    if (f && f.y < 1 && M.api.me.pos.y > 3 && D(f.x, f.z) < 4) { J.solta(); J.anda(f.x, -9, dt, { raio: .5 }); return true; } /* o frasco caiu embaixo da passarela: desce primeiro */ if (f && f.y < 1) { J.solta(); J.anda(f.x, f.z, dt, { raio: .5 }); return true; } if (L.length) { J.luta(dt, L); return true; } J.solta(); if (f) J.anda(f.x, f.z, dt, { raio: 3 }); else J.para(); return true; }) },
  empilha: { max: 1500, travou: 300, passo: com(() => { // começa puxando no chute e acerta o tempo pelo "cedo" e "tarde" da Lia
    nota(O); const L = maus(26), C = [[-12, 1, -8.8, -.6], [0, 11, 1.8, 8.2], [12, 1, 8.8, -1]], d = gente('Dentinho'), vaz = O === 'p4.o.empi4'; if (L.length) { J.luta(dt, L); return true; } J.solta(); if (d && !vaz) J.emp = { x: d.pos.x, z: d.pos.z, t: J.t }; const P = J.emp;
    const i = vaz && P ? C.map((c, k) => [Math.hypot(c[0] - P.x, c[1] - P.z), k]).sort((a, b) => a[0] - b[0])[0][1] : 0, c = C[i], lado = c[0] ? [c[2] + Math.sign(c[0]) * 1.3, c[3]] : [c[2], c[3] - 1.3];
    if (D(lado[0], lado[1]) > .7) { J.anda(lado[0], lado[1], dt, { raio: .5 }); J.ep = null; return true; } J.para();
    if ((O === 'p4.o.empi3' || O === 'p4.o.empi5') && (disse('p4.em.sombra1') || disse('p4.d.empi3'))) { const l = [...M.alvos.values()].filter(a => a.vivo && a.g.visible).map(a => a.g.position).find(p => p.y > 4 && Math.hypot(p.x - c[0], p.z - c[1]) < 3 && J.ve(p.x, p.y - .3, p.z)); if (l) { J.atira(l.x, l.y, l.z, dt); return true; } J.solta(); }
    J.lead ??= .35 + J.rnd() * .2; if (disse('p4.em.erro1', .1) && J.t - (J.aj || 0) > 1) { J.lead = Math.max(.2, J.lead - .12); J.aj = J.t; } if (disse('p4.em.erro2', .1) && J.t - (J.aj || 0) > 1) { J.lead += .14; J.aj = J.t; }
    J.mira(c[2], 1.1, c[3], dt, .1); const q = acha(0xb58450, 2.2, [c[0], c[1]]); if (!M.uso || !q || q.y < 6.5) return true; if (vaz) { J.toque('use', 2); return true; } if (!d) { J.ep = null; return true; }
    const a = J.ep; if (!a || J.t - a.t > .25) { J.ep = { x: d.pos.x, z: d.pos.z, t: J.t, vx: a ? (d.pos.x - a.x) / (J.t - a.t) : 0, vz: a ? (d.pos.z - a.z) / (J.t - a.t) : 0, ok: !!a }; } const e = J.ep; if (e.ok && Math.hypot(e.vx, e.vz) > 1 && Math.hypot(d.pos.x + e.vx * J.lead - q.x, d.pos.z + e.vz * J.lead - q.z) < 1.1) J.toque('use', 2); return true; }) },
};
