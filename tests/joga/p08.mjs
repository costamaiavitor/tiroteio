// Mecânicas da Parte OITO que a regra geral do jogador simulado não resolve: ônibus, caixotes, gatos, montagem, ritmo da escola, chamada, lua, Kombi, dupla e a caçada do Pratinha.
// Tudo pelas teclas, e decide só pelo que uma pessoa vê ou ouve: ator só com J.ve(), texto do objetivo, dos botões e das barras, legenda de som e de fala, papel lido, malha à vista.
// Não lê M.vars, `cerebro` nem o mapa das ruas da parte. Erra de propósito às vezes (resposta, fio, contagem, hora da alavanca, hora da luz), com a sorte de J.rnd.
// Cenários desta parte (HIST_CENARIO), além do padrão (caminho B sem escolha, casos abertos, sem apito, Bia que nunca foi investigada):
//   {"escolha":"A","resolvidos":["bicicleta"],"casos":{"segredoBia":true}}   Célia no lugar da Rocha, apito do Juninho contra o Pratinha, Bia na diretoria, sem a lata
//   {"escolha":"C","casos":{"segredoBia":false}}                             Seu Tonico, pedido de desculpa no telhado, a lata de magenta na Sala B (desce do telhado para oeste) e a escada da Bia
// Ajudas comuns: entram no texto de cada `passo`, porque ele roda na página e não enxerga este arquivo.
const AJUDA = `
  const me = M.api.me, tx = id => M.tx(id), O = M.objetivo, D = (x, z) => Math.hypot(x - me.pos.x, z - me.pos.z);
  if (!J.ouve8) { J.ouve8 = 1; J.sons = {}; J.ditas = {}; J.bp = 0; const H = M.hud, s = H.som, l = H.legenda, n = H.nota, p = M.api.puff; // o que aparece na tela fica na memória, como fica na de quem joga
    H.som = (t, d) => { J.sons[t] = { t: J.t, d, yaw: me.yaw }; if (t === tx('p8.s.bipe')) J.bp++; return s.call(H, t, d); }; H.legenda = (q, t, ...r) => { J.ditas[t] = J.t; return l.call(H, q, t, ...r); }; H.nota = q => { if (q) J.papel = q.txt; return n.call(H, q); };
    M.api.puff = (q, c, ...r) => { if (c === 0xb0a48c && J.ve(q.x, q.y, q.z)) J.poeira = { x: q.x, z: q.z, t: J.t }; return p(q, c, ...r); }; }
  const ouvi = (id, s) => J.t - (J.sons[tx(id)]?.t ?? -99) < s, disse = (id, s) => J.t - (J.ditas[tx(id)] ?? -99) < s, naTela = id => document.getElementById('hs').textContent.includes(tx(id));
  const falta = () => [...document.querySelectorAll('#hs li')].filter(e => !e.classList.contains('ok')).map(e => e.textContent), azar = (k, p) => (J.az ||= {})[k] ??= J.rnd() + .5 < p;
  const acha = id => J.usaveis().find(o => o.txt === tx(id)), usa = (id, seg) => { const o = acha(id); if (!o) return false; J.usa(o.p, dt, seg ?? !!o.u.segura); return true; }, larga = () => J.tecla('use', false), fica = () => { J.para(); return true; };
  const reto = (x, z, raio = .4) => { if (D(x, z) < raio) { J.tecla('fwd', false); return true; } const a = Math.atan2(-(x - me.pos.x), -(z - me.pos.z)) - me.yaw, d = Math.atan2(Math.sin(a), Math.cos(a)), k = 6 * dt; me.yaw += Math.max(-k, Math.min(k, d)); me.pitch *= .8; J.tecla('fwd', Math.abs(d) < .25); return false; };
  const T_ = p => { const a = Math.atan2(-(p[0] - me.pos.x), -(p[1] - me.pos.z)) - me.yaw; return Math.abs(Math.atan2(Math.sin(a), Math.cos(a))); };
  const sobe = (ini, P) => { // pula de caixote em caixote: ini = de onde corre; P = [[x, z, altura do topo]]
    J.tecla('crouch', false); const i = P.findIndex(p => p[2] > me.pos.y + .3); if (me.onGround) { if (i < 0) return true; if (i !== J.deg) { J.deg = i; J.degT = J.t; } if (i === 0 && !J.sb) { if (J.anda(ini[0], ini[1], dt, { raio: .45 })) J.sb = J.degT = J.t; return false; } if (i === 0 && J.t - J.sb > 4) { J.sb = 0; return false; } }
    const p = P[Math.max(0, J.deg | 0)], perto = reto(p[0], p[1], .3); if (!perto && me.onGround && T_(p) < .25 && (Math.hypot(me.vel.x, me.vel.z) > 3 || J.t - J.degT > 1.2)) J.toque('jump', .5); return false; }; // com embalo; encostado na parede, pula parado
  const vejo = a => J.ve(a.pos.x, a.pos.y + 1.15, a.pos.z), dA = a => D(a.pos.x, a.pos.z), maus = f => M.atores.vivos().filter(a => (a.faccao === 'gangue' || a.faccao === 'zumbi') && !a.essencial && vejo(a) && (!f || f(a)));
  const malha = f => { for (const g of M.api.scene.children) if (g.visible && g.children.length && g.children.length < 60) for (const m of g.children) if (m.isMesh && m.visible && f(m)) return m.getWorldPosition(new M.api.THREE.Vector3()); return null; }; // só o que está desenhado
`;
const com = f => ({ toString: () => `(J, M, dt) => {${AJUDA} return (${f})(); }` });
// responde pelo texto dos botões; uma vez em quatro erra, e nunca duas vezes na mesma pergunta
const responde = (...certas) => ({ toString: () => `M => { const J = window.__J; if (J.esq === M.esc) return J.vai8; J.esq = M.esc; const B = [...document.querySelectorAll('#hsEsc button')].map(b => b.textContent), C = ${JSON.stringify(certas)}.map(id => M.tx(id)), i = Math.max(0, B.findIndex(t => C.some(c => t.includes(c)))), k = B.join('|'), E = J.errei ||= {}, erra = !E[k] && J.rnd() < -.25; if (erra) E[k] = 1; return J.vai8 = erra ? (i + 1) % B.length : i; }` });

export default {
  volta: { escolhe: responde('p8.zu.o2'), travou: 150, passo: com(() => { // o vão do ônibus só passa agachado
    if (O !== 'p8.o.onibus') return false; const L = maus(a => dA(a) < 12); if (L.length) return false;
    if (Math.abs(me.pos.x) > .3 && me.pos.z < -1.6) { J.tecla('crouch', false); J.anda(0, -2.8, dt, { raio: .25 }); return true; }
    J.solta(); J.tecla('crouch', true); reto(0, 3.2, .3); return true;
  }) },
  bairro: { escolhe: responde('ui.sv.vai'), max: 1500, travou: 240, passo: com(() => {
    if (O === 'p8.o.leva') { J.solta(); return usa('p8.u.liga') || fica(); }
    const naArv = a => Math.hypot(a.pos.x + 19, a.pos.z - 12.5) < 3.4, tocando = ouvi('p8.s.alarme', 3), L = maus(a => dA(a) < 25 && (dA(a) < 4.5 || !naArv(a) && !(tocando && dA(a) > 5))); if (L.length) { larga(); J.luta(dt, L); return true; } J.solta();
    if (O === 'p8.o.bateria') return usa('p8.u.bateria') || fica();
    if (O === 'p8.o.monta') { // as falas da Lia dizem o caminho do gelo; a lista diz o que falta; a barra diz que ponta está na mão
      const E = { bat: [-10, 11.4], gelo: [-12.2, 15], bomba: [-7.8, 13.7], bicos: [-7.8, 16] }, N = k => tx('p8.m.' + k), F = falta(), certo = [['l1', 'bat', 'bomba'], ['l2', 'gelo', 'bomba'], ['l3', 'bomba', 'bicos']].find(p => F.includes(N(p[0]))); if (!certo) return fica();
      if (disse('p8.mo.chant', 9)) J.fioErr = 1; const par = azar('fio', .5) && !J.fioErr ? ['gelo', 'bicos'] : certo.slice(1), b = [...document.querySelectorAll('#hs .hsb')].find(b => b.textContent.includes(tx('p8.b.mao')))?.textContent, mao = b && Object.keys(E).find(k => b.includes(N(k)));
      const alvo = !mao ? par[0] : par.includes(mao) ? par.find(k => k !== mao) : mao, t = tx(!mao ? 'p8.m.pega' : alvo === mao ? 'p8.m.solta' : 'p8.m.liga') + ' ' + N(alvo), o = J.usaveis().find(o => o.txt === t), e = E[alvo]; if (!o) return fica();
      if (D(e[0], e[1]) > .7) { J.anda(e[0], e[1], dt, { raio: .5 }); return true; } J.para(); if (J.mira(o.p.x, o.p.y, o.p.z, dt, .05) && M.uso?.txt === t) J.toque('use', .6); return true; }
    if (O === 'p8.o.testa') { // puxa quando vê o vizinho no vão, na hora que acha boa
      if (D(-10.7, 11.9) > .5) { J.anda(-10.7, 11.9, dt, { raio: .4 }); return true; } J.para(); const o = acha('p8.u.alav'); if (!o) return true; J.mira(o.p.x, o.p.y, o.p.z, dt); J.hora ??= 8.3 + J.rnd() * 1.6; const z = M.atores.vivos().find(a => a.faccao === 'zumbi' && Math.abs(a.pos.x + 10) < 1.6 && a.pos.z < 11.4 && vejo(a)); if (z && z.pos.z > J.hora && M.uso?.txt === o.txt && J.toque('use', 1.5)) J.hora = null; return true; }
    if (O === 'p8.o.oficina') return false;
    for (const id of ['p8.u.correio', 'ui.ler', 'ui.examinar']) if (usa(id)) return true;
    if (acha('p8.u.chama')) { // três embaixo da árvore: a fala manda fazer barulho longe; tiro assusta o gato
      if (ouvi('p8.s.alarme', .5) && !(J.t - J.chute < 25)) J.chute = J.t; const longe = J.t - J.chute < 19; if (longe) J.carro = 0; else if (disse('p8.ga.a3', 4) || maus(naArv).length) J.carro = 1;
      if (disse('p8.ga.a2', 5) || ouvi('p8.s.sobe', 4)) { larga(); return fica(); } if (J.carro && usa('p8.u.alarme')) return true; return usa('p8.u.chama', true); }
    if (acha('p8.u.maqOn') || acha('p8.u.maq')) { // o botão muda quando a máquina para
      if (!J.anda(12.3, -13.9, dt, { raio: .6 })) { larga(); return true; } J.mira(12.9, .8, -15.4, dt); const t = M.uso?.txt; if (t === tx('p8.u.maq')) J.tecla('use', true); else { larga(); if (t && azar('puxa', .5) && !J.puxou && J.toque('use', 2)) J.puxou = 1; } return true; }
    const T = J.usaveis().filter(o => o.txt === tx('p8.u.tampa')); if (T.length) { // a poeira à vista, ou o lado de onde vem a unha
      if (['p8.ga.m0', 'p8.ga.m1', 'p8.ga.m2'].some(id => disse(id, .3))) J.mudou = J.t; const s = J.sons[tx('p8.s.arranha')], p = J.poeira, novo = q => q && q.t > (J.mudou || 0) + .1 && J.t - q.t < 2.2; let o = null;
      if (novo(p)) o = T.map(o => [Math.hypot(o.p.x - p.x, o.p.z - p.z), o]).sort((a, b) => a[0] - b[0])[0][1]; else if (novo(s)) o = T.find(o => { const a = Math.atan2(-(o.p.x - me.pos.x), -(o.p.z - me.pos.z)) - s.yaw, c = Math.cos(a); return s.d.includes(c > .7 ? 'à frente' : c < -.7 ? 'atrás' : Math.sin(a) > 0 ? 'à esquerda' : 'à direita'); });
      if (o && azar('tampa', .5) && !disse('p8.ga.m0', 60)) o = T[(T.indexOf(o) + 1) % 3]; if (o) J.usa(o.p, dt); else if (D(-9, -2.4) > 1.5) J.anda(-9, -2.4, dt, { raio: 1 }); else J.para(); return true; }
    const F = falta(); if (F.includes(tx('p8.c.gatos'))) return fica(); if ((F.includes(tx('p8.c.escola')) || F.includes(tx('p8.c.bia'))) && usa('p8.u.escola')) return true; return usa('p8.u.sobe') || fica();
  }) },
  escola: { escolhe: responde('p8.bi.o2'), travou: 200, max: 1200, passo: com(() => { // a barra diz o ritmo; a chamada se responde contando os apitos com a lista que leu
    const manda = me.pos.z > -2.2 && naTela('p8.b.pare'); if (!manda) J.pareT = null; else if (J.pareT == null) J.pareT = J.t + .35 + J.rnd() * .4; const pare = manda && J.t > J.pareT, ritmo = (id, seg) => { if (pare) { larga(); return fica(); } usa(id, seg); return true; };
    if (O === 'p8.o.mural') return ritmo('p8.u.porta'); if (O === 'p8.o.chamada') return usa('p8.u.senta') || fica(); if (O === 'p8.o.foto') return ritmo('p8.u.foto');
    if (O === 'p8.o.vez' || O === 'p8.o.vez2') { const N = (J.papel || '').split('\n').slice(1, 9), i = N.indexOf(tx('{Dani}')), k = O === 'p8.o.vez' ? i + 1 : N.length - i, o = acha('p8.u.presente'); J.para(); if (!o) { J.bp = 0; return true; }
      J.mira(o.p.x, o.p.y, o.p.z, dt); const C = J.contas ||= {}, conta = k + (azar(O, .4) && !C[O] ? 1 : 0); if (J.bp === conta && M.uso && J.toque('use', 1)) C[O] = 1; return true; } // na primeira vez pode se perder na conta
    if (O === 'p8.o.magenta') { if (me.pos.y > 1.5) { reto(4, -6, .4); return true; } return ritmo('p8.u.armario'); } // o armário fica a oeste: pula do telhado para esse lado
    if (O === 'p8.o.pinta') { if (!M.api.CFG.lant) { J.para(); J.toque('flashlight', 2); return true; } if (D(16, -7) > .7) { reto(16, -7, .6); return true; } J.para(); const p = malha(m => m.material.emissive?.getHex() === 0xffffff && m.geometry.parameters?.width < .3); if (p && J.ve(p.x, p.y, p.z - .2)) J.mira(p.x, p.y, p.z, dt); return true; } // segue o ponto branco
    if (O === 'p8.o.bia1') return usa('ui.falar') || fica(); if (O !== 'p8.o.bia2' && O !== 'p8.o.lua') return fica();
    if (me.pos.y < 1.5 && tx(M.lugar) === tx('p8.l.escadaBia')) return ritmo('p8.u.escada'); if (me.pos.y < 3.5 && !sobe([19.9, -13.3], [[17.5, -13.3, .95], [15.5, -13.3, 1.9], [13.5, -13.3, 2.8], [13.8, -9.5, 3.7]])) return true;
    const b = M.atores.vivos().find(a => a.nome === 'Bia' && vejo(a)); if (!b) { reto(16, -8.5, .5); return true; } if (reto(b.pos.x, b.pos.z, 1.8)) { J.mira(b.pos.x, b.pos.y + 1.3, b.pos.z, dt); if (M.uso) J.toque('use', .6); } return true;
  }) },
  kombi: { max: 1500, travou: 180, // lê nos botões o nome da rua e se está apagada, com corrente ou com gente; com tudo aceso em volta, vai pela rua por onde menos passou
    escolhe: M => { const J = window.__J, B = [...document.querySelectorAll('#hsEsc button')].map(b => b.textContent); if (!B.some(t => t.includes('('))) return 0; if (J.esq === M.esc) return J.vai8; J.esq = M.esc; const V = J.ruas ||= {}, nome = i => B[i].slice(1).split(',')[0], sorteia = L => L[Math.floor((J.rnd() + .5) * .999 * L.length)]; let L = B.map((_, i) => i).filter(i => B[i].includes('(' + M.tx('p8.x.apagada')));
      const at = L.find(i => B[i].includes(M.tx('p8.r.s'))); if (at != null) L = [at]; if (!L.length) { const n = Math.min(...B.map((_, i) => V[nome(i)] | 0)); L = B.map((_, i) => i).filter(i => (V[nome(i)] | 0) === n); } const i = sorteia(L); V[nome(i)] = (V[nome(i)] | 0) + 1; J.mul = B[i].includes(M.tx('p8.x.cheia')); return J.vai8 = i; },
    passo: com(() => { J.para(); if (naTela('p8.b.abaixa')) { J.agacha = J.t + .5; J.tecla('crouch', true); } if (naTela('p8.b.som1') === !!J.mul) J.toque('mark', .7);
      const L = maus(a => dA(a) < (J.mul ? 3 : 16) && !(J.mul && a.spd < .3 && dA(a) > 2.4)); if (L.length) { J.luta(dt, L); return true; } const A = [...M.alvos.values()].filter(a => a.vivo).map(a => a.g.position).filter(p => J.ve(p.x, p.y, p.z)); if (A.length) J.atira(A[0].x, A[0].y, A[0].z, dt); else { J.solta(); if (M.api.G.ammo[M.api.G.cur]?.mag < 12) J.toque('reload', 2); } return true; }) },
  dupla: { max: 1200, travou: 240, passo: com(() => { // atira em quem vê; sem ninguém à vista, vai aonde a Lia aponta ou ronda a rua do ônibus
    if (!M.api.CFG.lant) J.toque('flashlight', 1); const L = maus(); if (L.length) { J.luta(dt, L); return true; } J.solta(); const p = malha(m => m.renderOrder === 20); if (p) { J.anda(p.x, p.z, dt, { raio: 1 }); return true; }
    const P = [[-8, -6.4], [6, -6.4], [8, 6.4], [-6, 6.4]], q = P[(J.pz |= 0) % 4]; if (J.anda(q[0], q[1], dt, { raio: 1 })) J.pz++; return true;
  }) },
  escuro: { max: 1500, travou: 300, passo: com(() => { // isca dentro da casa, esperar agachado perto da caixa de luz e acender quando ele aparece lá dentro ou quando acha que já deu tempo
    if (O !== 'p8.o.prat') { J.tecla('crouch', false); return false; } if (M.api.CFG.lant) J.toque('flashlight', 1); if (J.mort8 !== J.mortes) { J.mort8 = J.mortes; J.isca = 0; }
    const C = [{ r: [-13.9, -.1, -16.9, -9.1], q: [-4.7, -8.8], esp: [-6.2, -7.6], isca: [-3, -13] }, { r: [6.1, 13.9, -16.9, -10.8], q: [12.9, -10.7], esp: [14.5, -9.4], isca: [10, -13] }, { r: [-13.9, -6.1, 10.8, 16.9], q: [-7.1, 10.7], esp: [-5.1, 11.9], isca: [-10, 13] }], den = (p, c) => p.x > c.r[0] && p.x < c.r[1] && p.z > c.r[2] && p.z < c.r[3];
    const U = J.usaveis().filter(o => o.txt === tx('p8.u.disj')), caixa = c => U.find(o => Math.hypot(o.p.x - c.q[0], o.p.z - c.q[1]) < .5); if (J.casa != null && caixa(C[J.casa])) J.cx = J.t; if ((J.casa == null || J.t - J.cx > 11) && !naTela('p8.b.cego')) { J.casa = [1, 2, 0].find(i => caixa(C[i])) ?? J.casa; J.cx = J.tc = J.t; J.isca = 0; } if (J.t - (J.tc ??= J.t) > 70 && !naTela('p8.b.cego')) { const o = [1, 2, 0].filter(i => i !== J.casa && caixa(C[i])); if (o.length) { J.casa = o[J.rnd() * o.length | 0]; J.isca = 0; } J.tc = J.t; } /* 70 s sem resultado: tenta a armadilha em outra casa */ /* com a luz acesa o botão some por até 9 s: segue na mesma casa; sumiu de vez, vai para outra */ const c = C[J.casa]; if (!c) return fica(); // casa que já ficou acesa não tem mais botão
    const a = M.atores.vivos().find(a => a.nome === 'Pratinha' && vejo(a)); if (naTela('p8.b.cego')) { J.tecla('crouch', false); larga(); J.isca = 0; if (a) J.luta(dt, [a]); else { J.solta(); J.anda(c.isca[0], c.isca[1], dt, { raio: .6 }); } return true; } J.solta(); if (a && den(a.pos, c)) J.viu = J.t;
    if (disse('p8.pr.vazio', .2)) { J.isca = J.t; J.pac = 12.6 + J.rnd() * 2; J.viu = -9; } if (disse('p8.pr.fus', .2)) J.pac += 2; // errou a hora: a caixa leva um tempo, e ele vem ver quem mexeu
    if (J.isca && D(c.q[0], c.q[1]) < 3.4 && !disse('p8.pr.vazio', 12.2) && (J.t - J.viu < .8 || J.t - J.isca > J.pac) && caixa(c)) { J.usa(caixa(c).p, dt); return true; }
    if (!J.isca || J.t - J.isca > 40) { J.tecla('crouch', false); if (!J.anda(c.isca[0], c.isca[1], dt, { raio: .8 })) return true; J.isca = J.t; J.pac = 11 + J.rnd() * 5; if (naTela('p8.x.usaApito')) J.toque('mark', 1); else J.tecla('fire', true); return true; }
    if (D(c.esp[0], c.esp[1]) > .7) { J.anda(c.esp[0], c.esp[1], dt, { raio: .5 }); return true; } J.para(); J.agacha = J.t + 1; J.tecla('crouch', true); J.mira(c.q[0], 1.4, c.q[1], dt); return true;
  }) },
  telhado: { escolhe: responde('ui.sv.vai'), travou: 150, passo: com(() => {
    if (O === 'p8.o.luz') { J.para(); J.toque('flashlight', 2); return true; }
    if (O === 'p8.o.sobe' || O === 'p8.o.gato') { if (!sobe([2, -7.6], [[2, -10, .95], [2, -12, 1.9], [2, -14, 2.8], [-1.2, -13.6, 3.7]])) return true; const o = acha('p8.u.gato'); if (!o) { reto(-1.2, -13.6, .4); return true; } if (reto(o.p.x, o.p.z, 1.5)) { J.mira(o.p.x, o.p.y, o.p.z, dt); if (M.uso) J.toque('use', .6); } return true; }
    if (me.pos.y > 1.5) { reto(-1, -6.6, .4); return true; } return false; // desce pela beirada da frente
  }) },
  barraco: { travou: 200 },
};
