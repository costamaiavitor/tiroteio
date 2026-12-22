// Mecânicas da Parte DEZ que a regra geral do jogador simulado não resolve: seguir o Abenhata, contar o anel, a foto da feira e a lupa, os pratos,
// as cartas, a fuga do menino, o aperto de mão, as sombras do cerco e os três tanques. Tudo pelas teclas do jogo.
// Decide só pelo que uma pessoa vê ou ouve: personagem só com J.ve() (ou onde foi visto por último), texto do objetivo, dos botões, das falas e das legendas de som, peça à vista.
// Não lê M.vars, o cérebro de ninguém nem as rotas da parte. Erra de propósito às vezes (resposta, contagem, esconderijo, tábua, ordem dos tanques), com a sorte de J.rnd.
// Cenários que mudam a jogabilidade (HIST_CENARIO); casos já resolvidos entram em "resolvidos":
//   {"escolha":"A","maoAbenhata":true}    Célia dá a ordem dos tanques; Abenhata, Lambari e Zóio no cerco; Esconderijo na pensão
//   {"escolha":"B","maoAbenhata":false}   o alto-falante dá a ordem; só a Rocha no cerco; Esconderijo no helicóptero (solta a tecla no meio do aperto)
//   {"escolha":"C","maoAbenhata":true}    a ordem vem num papel
//   + "recusaParado":1                    não encosta em nada até ele recolher a mão
//   + "resolvidos":["p10.foto","p10.pratos","p10.cartas"]   casos feitos: revólver no lugar da pistola, casa e rua sem os casos
//   + "deducao":["p9"]                    colete reforçado da dedução da NOVE
const base = (J, M) => { // ferramentas da parte (rodam na página): J.k
  const me = M.api.me, G = M.api.G, hip = Math.hypot, tx = id => M.tx(id), K = J.k = { t0: J.t, et: M.etapa.id, tr: [], seg: [], esp: 0, sem: 0, ocio: 0, i: 0, viu: new Map(), tab: new Set(), hp: 100, dor: -99 };
  if (!J.ouve10) { J.ouve10 = 1; J.sons = {}; J.ditas = {}; J.aneis = []; const H = M.hud, s = H.som, l = H.legenda, d = H.dialogo; // o que apareceu na tela fica na memória, como fica na de quem joga
    H.som = (t, r) => { J.sons[t] = J.t; if (t === tx('p10.s.anel')) J.aneis.push(J.t); return s.call(H, t, r); }; H.legenda = (q, t, ...r) => { J.ditas[t] = J.t; return l.call(H, q, t, ...r); }; H.dialogo = q => { if (q) J.ditas[q.txt] = J.t; return d.call(H, q); }; }
  K.ouvi = (id, s) => J.t - (J.sons[tx(id)] ?? -99) < s; K.quando = id => J.ditas[tx(id)] ?? -99; K.disse = (id, s) => J.t - K.quando(id) < s;
  K.azar = (k, p) => (J.az ||= {})[k] ??= J.rnd() + .5 < p;
  K.dist = (x, z) => hip(x - me.pos.x, z - me.pos.z);
  K.vejo = a => a.vivo && J.ve(a.pos.x, a.pos.y + 1.15, a.pos.z);
  K.maus = r => M.atores.vivos('la').filter(a => K.dist(a.pos.x, a.pos.z) < r && K.vejo(a)).sort((a, b) => K.dist(a.pos.x, a.pos.z) - K.dist(b.pos.x, b.pos.z));
  K.abe = () => { const a = M.atores.L.find(a => a.id === 'hs:abe'); return a && K.vejo(a) ? a : null; };
  // anda por qualquer lugar do vilarejo: perto e dentro da casa, malha fina; longe, a malha do mapa todo
  K.vai = (x, z, dt, raio = .6) => { const e = M.etapa, r = e.regiao, p = me.pos, casa = Math.min(x, p.x) > 11 && Math.min(z, p.z) > 7 && Math.max(z, p.z) < 38, g = M.mapaId !== 'vila' ? r : casa ? [11, 35, 7, 38] : [-57, 46, -57, 58]; if (K.g !== String(g)) { K.g = String(g); J.ch = null; } e.regiao = g; if (!casa) while (J.rota?.length > 1 && K.dist(J.rota[0][0], J.rota[0][1]) < .55) J.rota.shift(); /* sem isto ele gira em volta de um ponto do caminho que passou perto demais */ const c = J.anda(x, z, dt, { raio }); e.regiao = r; return c; };
  K.geral = () => { if (K.g) { K.g = null; J.ch = null; } return false; }; // devolve o caminho à regra geral: a malha daqui não serve para ela
  K.pontos = re => J.usaveis().filter(o => re.test(o.txt)).map(o => ({ ...o, d: K.dist(o.p.x, o.p.z) })).sort((a, b) => a.d - b.d);
  K.usa = (o, dt) => { // chega perto, olha para o ponto e aperta (ou segura) a tecla de usar
    const p = o.p; if (M.uso === o.u) { J.para(); J.mira(p.x, p.y, p.z, dt, .1); if (o.u.segura) J.tecla('use', true); else J.toque('use', .6); K.esp = 0; return true; }
    if (K.alvo !== o.u) { K.alvo = o.u; K.esp = 0; } J.tecla('use', false); const lim = Math.max(.5, Math.min((o.u.raio || 2.4) - .7, 1.9) - Math.floor(K.esp / 1.2) * .3);
    if (K.dist(p.x, p.z) < lim && Math.abs(p.y - me.pos.y) < 3) { J.para(); J.mira(p.x, p.y, p.z, dt, .1); K.esp += dt; } else K.vai(p.x, p.z, dt, .4); return true; };
  K.usaTxt = (re, dt) => { const o = K.pontos(re)[0]; return !!o && K.usa(o, dt); };
  K.segue = (dt, perto = 3) => { // vai atrás dele pelo rastro do que viu; perdeu de vista: chega onde o viu por último e olha em volta
    const T = K.tr, a = K.abe(); if (a) { const u = T[T.length - 1]; if (!u || hip(u[0] - a.pos.x, u[1] - a.pos.z) > .8) T.push([a.pos.x, a.pos.z]); K.perdi = 0; if (K.dist(a.pos.x, a.pos.z) < perto) { T.length = 0; T.push([a.pos.x, a.pos.z]); J.para(); K.ocio += dt; return true; } } K.ocio = 0;
    while (T.length > 1 && K.dist(T[0][0], T[0][1]) < 1) T.shift(); if (!T.length) return false; if (K.vai(T[0][0], T[0][1], dt, .5) && !a) { K.perdi = (K.perdi || 0) + dt; me.yaw += dt * 2; if (K.perdi > 6) return false; } return true; };
  K.ronda = (P, dt) => { const p = P[K.i % P.length]; if (K.vai(p[0], p[1], dt, 1)) K.i++; return true; }; // ninguém à vista: procura pela rua
  K.luta = (dt, L) => { const w = G.cur, m = G.ammo[w]; if (m && !(m.mag > 0) && !(m.res > 0)) { J.solta(); J.toque(G.inv?.primary === w ? 'slot2' : 'slot1', 1.2); return true; } if (K.dist(L[0].pos.x, L[0].pos.z) > 24) { J.solta(); K.vai(L[0].pos.x, L[0].pos.z, dt, 1); return true; } J.luta(dt, L); return true; }; // sem bala troca de arma; longe demais, chega perto
  // ---------- a foto da feira ----------
  const F = [[4.5, 30, 0], [-29, -2.6, -Math.PI / 2], [7, 12.2, -Math.PI / 2]], leva = (l, x, y) => { const dx = x - l.x, dy = y - l.y; J.tecla('right', dx > .008); J.tecla('left', dx < -.008); J.tecla('back', dy > .012); J.tecla('fwd', dy < -.012); return Math.abs(dx) < .02 && Math.abs(dy) < .03; };
  K.lupa = () => { const l = M.lupa; if (K.lu !== l) { K.lu = l; K.lt = J.t; K.li = 0; K.ln = l.falta.size; } if (K.ln !== l.falta.size) { K.ln = l.falta.size; K.lt = J.t; } // varre a foto; só reconhece o que já passou por dentro da lente (ou o que a dica cercou)
    const i = [...l.falta].find(i => hip(l.det[i][0] - l.x, (l.det[i][1] - l.y) * .56) < .09) ?? (J.t - K.lt > 26 ? [...l.falta][0] : -1); if (i >= 0) { const e = K.azar('lupa' + l.det.length + i, .3) && !K['le' + i] ? .07 : 0; if (leva(l, l.det[i][0] + e, l.det[i][1]) && J.toque('use', .7) && e) K['le' + i] = 1; return true; }
    const V = K.lv ||= [.5, .38, .62, .26, .74].flatMap((y, n) => n % 2 ? [[.92, y], [.08, y]] : [[.08, y], [.92, y]]), p = V[K.li % V.length]; if (leva(l, p[0], p[1])) K.li++; return true; };
  K.foto = dt => { if (M.lupa) return K.lupa(); if (K.lu) { K.lu = null; for (const t of ['right', 'left', 'back']) J.tecla(t, false); } if (K.usaTxt(/abrir a lata|virar a chapa|mostrar as fotos/, dt)) return true;
    const c = document.querySelector('#hs canvas[role=img]'); if (c) { const q = ['p10.ft.a', 'p10.ft.b', 'p10.ft.c'].map(K.quando), n = q.indexOf(Math.max(...q)), f = F[n], e = (K.fe ||= {})[n] ||= [J.rnd() * .7, J.rnd() * .7]; if (+c.style.opacity > .9) J.toque('mark', .5); if (!K.vai(f[0] + e[0], f[1] + e[1], dt, .3)) return true; J.mira(me.pos.x - Math.sin(f[2]) * 20, me.pos.y + (me.crouch ? 1.08 : 1.62), me.pos.z - Math.cos(f[2]) * 20, dt); return true; } // qual lugar: pelo que o Dan disse da foto
    return K.usaTxt(/ver os retratos/, dt); };
  // ---------- pratos no ar ----------
  K.pratos = dt => { if (M.objetivo === 'p10.o.pratos') { const a = [...M.alvos.values()].find(a => a.vivo && a.o.cor !== 0x2a2730); /* o escuro de cruz branca não se atira */ if (G.cur !== 'python') { J.toque('slot2', .6); return true; } if (a) { const p = a.g.position, v = K.pp && K.pa === a ? [p.x - K.pp[0], p.y - K.pp[1], p.z - K.pp[2]] : [0, 0, 0]; K.pa = a; K.pp = [p.x, p.y, p.z]; if (K.va !== a) { K.va = a; K.vt = J.t; } if (J.t - K.vt < .28) { J.solta(); return true; } J.atira(p.x + v[0] * 1.5, p.y + v[1] * 1.5, p.z + v[2] * 1.5, dt); } else { J.solta(); if (G.ammo.python?.mag <= 2) J.toque('reload', 3); J.mira(4.5, 3, 4, dt); } return true; }
    return K.usaTxt(/desafiar o Abenhata/, dt); };
  // ---------- a fuga do menino ----------
  K.med = () => { for (const a of M.atores.L) if (a.vivo && a.nome === 'Médico' && J.ve(a.pos.x, 1.8, a.pos.z)) K.viu.set(a, { x: a.pos.x, z: a.pos.z, yaw: a.yaw, t: J.t }); return [...K.viu.values()].filter(v => J.t - v.t < 1.5); }; // quem está à vista, ou esteve agora há pouco
  K.perigo = (x, z, m = .8) => K.med().some(a => { const dx = x - a.x, dz = z - a.z, d = hip(dx, dz); if (d > 8.5 + m) return false; const an = Math.atan2(-dx, -dz) - a.yaw; if (d > 1.6 && Math.abs(Math.atan2(Math.sin(an), Math.cos(an))) > .85) return false; const V = me.pos.clone(); return M.api.losClear(V.clone().set(a.x, 2.1, a.z), V.set(x, .9, z)); }); // o leque de luz desenhado no chão, com folga
  K.foge = (x, z, dt) => { const S = K.seg, d = K.dist(x, z), aqui = K.perigo(me.pos.x, me.pos.z), r = J.rota?.[0] || [x, z], l = hip(r[0] - me.pos.x, r[1] - me.pos.z) || 1, k = Math.min(1.6, l), frente = K.perigo(me.pos.x + (r[0] - me.pos.x) / l * k, me.pos.z + (r[1] - me.pos.z) / l * k);
    if (!aqui && (!S.length || K.dist(...S[S.length - 1]) > .8)) S.push([me.pos.x, me.pos.z]); if (S.length > 60) S.shift(); J.tecla('sprint', false);
    if (d < 5 || K.corre > J.t) { J.tecla('sprint', true); K.vai(x, z, dt, .4); return; } // o esconderijo está perto: corre
    if (aqui) { K.esp += dt; const s = [...S].reverse().find(p => !K.perigo(p[0], p[1], 1.5) && K.dist(...p) > .5); J.tecla('sprint', true); if (s) K.vai(s[0], s[1], dt, .4); else K.vai(x, z, dt, .4); }
    else if (frente) { J.para(); K.esp += dt; } else { K.esp = Math.max(0, K.esp - dt * .5); K.vai(x, z, dt, .4); }
    if (K.esp > 22) { K.esp = 0; K.corre = J.t + 4; } };
};
const passo = f => ({ toString: () => `(J, M, dt) => { if (!J.k || J.k.et !== M.etapa.id) (${base})(J, M); if (M.digita || M.painel) return false; return (${f})(J, M, dt, J.k, M.api.me); }` });
// responde pelo texto da pergunta; uma vez em quatro erra, e nunca duas vezes na mesma
const opcao = () => { const J = window.__J, E = document.getElementById('hsEsc'), t = E?.textContent || '', q = E?.querySelectorAll('button').length || 1, k = t.slice(0, 60), c = /não dá para voltar|carteira dele|Entre um prato|prato seguinte/.test(t) ? 1 : /Em qual procurar|escreveu primeiro/.test(t) ? 2 : /foi a última/.test(t) ? 1 : 0; J.er ||= {}; if (q > 1 && !(k in J.er)) { J.er[k] = J.rnd() + .5 < .25; if (J.er[k]) return (c + 1) % q; } return c; };
const sede = passo((J, M, dt, K) => J.t - K.t0 < 45 ? false : K.usaTxt(/Quadro do Caso|^partir/, dt));
const E = (f, op = {}) => ({ passo: passo(f), escolhe: opcao, max: 1500, travou: 240, ...op });
export default {
  passeio: E((J, M, dt, K) => {
    const o = M.objetivo, ag = K.pontos(/dizer "agora"/)[0]; if (ag) { if (K.ag !== ag.u) { K.ag = ag.u; K.agT = J.t; K.agE = J.rnd() * 1.1; } const A = J.aneis.filter(t => t >= K.agT - .01); if (A.length > 2 && J.t >= A[2] + (A[2] - A[0]) + K.agE) J.toque('use', 1); J.para(); return true; } // ouviu três: conta mais duas no mesmo passo, e às vezes se adianta ou atrasa
    if (o === 'p10.o.pedra') return K.usaTxt(/jogar a pedra/, dt) || (J.para(), true); if (o === 'p10.o.feira') return K.usaTxt(/examinar/, dt); if (o === 'p10.o.carteira') return K.usaTxt(/examinar|ler/, dt) || K.usaTxt(/responder/, dt); return K.segue(dt) || K.geral();
  }),
  rua: E((J, M, dt, K) => K.pratos(dt) || K.foto(dt) || K.usaTxt(/entrar na pensão/, dt)),
  menino: E((J, M, dt, K, me) => {
    const m = M.meta && M.real - M.meta.t < .3 ? M.meta.p : null, o = M.objetivo; if (o === 'p10.o.fica') { J.para(); J.tecla('sprint', false); J.tecla('crouch', true); return true; }
    if (o === 'p10.o.prateleira') { const u = K.pontos(/guardar/)[0]; if (u) { J.tecla('jump', false); return K.usa(u, dt); } if (!K.sobe) { J.tecla('jump', false); if (K.vai(30.7, 25, dt, .3)) K.sobe = J.t; return true; } if (me.pos.y > .4) { J.para(); return true; } if (J.t - K.sobe > 2.5) { K.sobe = 0; return true; } if (J.mira(33, 1.6, 25, dt, .06) || J.t - K.sobe > .5) { J.tecla('fwd', true); J.tecla('jump', me.pos.x > 30.9); } return true; }
    if (m) { if (o === 'p10.o.bau' && K.dist(m.x, m.z) < .8) { J.para(); J.tecla('sprint', false); J.tecla('crouch', true); return true; } J.tecla('crouch', false); if (o === 'p10.o.entra' || o === 'p10.o.veja') K.vai(m.x, m.z, dt, .5); else K.foge(m.x, m.z, dt); return true; }
    J.tecla('sprint', false); J.tecla('crouch', false); if (K.pontos(/fechar os olhos/)[0]) { J.para(); J.toque('use', .8); return true; } return K.usaTxt(/./, dt) || (J.para(), true);
  }, { max: 1800 }),
  volta: E((J, M, dt, K) => {
    const o = M.objetivo, L = K.maus(45); if (/mostra/.test(o)) { const p = K.azar('palha', .5) && !K.disse('p10.vo.oe1', 999) && !K.disse('p10.vo.oe2', 999) ? [-20, -2.6] : [-10.2, -1]; if (K.vai(p[0], p[1], dt, .8)) { J.para(); J.tecla('crouch', true); } else J.tecla('crouch', false); return true; } // às vezes tenta outro canto primeiro
    J.tecla('crouch', false); if (L.length) { K.sem = 0; return K.luta(dt, L); } J.solta(); K.sem += dt; if (K.usaTxt(/abrir a mala/, dt)) return true; const R = { 'p10.o.ladeira': [[-38, -20], [-41, -13], [-39, -6], [-36, -3.6]], 'p10.o.rua': [[-9, -3], [2, -2.4], [4.6, 3], [6, -5], [4.6, -12]] }[o];
    if (R && K.sem > 9 && (o === 'p10.o.rua' || K.ocio > 6 || K.sem > 20)) return K.ronda(R, dt); return K.segue(dt, o === 'p10.o.volta' ? 1.8 : 4) || K.geral();
  }),
  casa: E((J, M, dt, K) => {
    if (M.objetivo === 'p10.o.pratos' || M.lupa) return K.pratos(dt) || K.foto(dt); if (M.uso && /espelho/.test(M.uso.txt)) { K.vidro = (K.vidro || 0) + dt; if (K.vidro > 1.5 && !M.api.CFG.lant) J.toque('flashlight', 1); } // o vidro só devolve a janela: acende a lanterna
    return K.usaTxt(/falar das cartas/, dt) || K.usaTxt(/abrir o quarto/, dt) || K.usaTxt(/relógio|casacos|espelho/, dt) || (() => { const P = K.pontos(/tábua/), k = o => o.p.x.toFixed(1) + '|' + o.p.z.toFixed(1); if (!P.length) return false; if (!K.boa && K.ouvi('p10.s.range', 1)) K.boa = k(P[0]); const b = P.find(o => k(o) === K.boa); if (b) return K.usa(b, dt); if (K.azar('tabua', .3) && !K.disse('p10.ca.te', 999)) return K.usa(P[0], dt); /* às vezes levanta a primeira que vê */ let o = P.find(o => !K.tab.has(k(o))); if (!o) { K.tab.clear(); o = P[0]; } if (K.vai(o.p.x, o.p.z, dt, .3)) K.tab.add(k(o)); return true; })() // pisa em cada uma até ouvir a que range
      || K.pratos(dt) || K.foto(dt) || K.usaTxt(/examinar/, dt) || K.usaTxt(/sentar à mesa/, dt) || true;
  }),
  aperto: E((J, M, dt, K) => { const a = K.abe(); if (a?.pose !== 'maos') { J.tecla('use', false); K.ini = 0; return true; } K.ini ||= J.t; const t = J.t - K.ini, nao = M.hist.maoAbenhata === false; J.tecla('use', M.hist.recusaParado ? false : t > 1.2 && (!nao || t < 2.4)); return true; }),
  cerco: E((J, M, dt, K, me) => {
    const o = M.objetivo, G = M.api.G, L = K.maus(45), d0 = L[0] ? K.dist(L[0].pos.x, L[0].pos.z) : 99; const hp = M.api.S.players.get('h').hp; if (hp < K.hp - 1) K.dor = J.t; K.hp = hp; K.sem = L.length ? 0 : K.sem + dt; const agito = J.t - K.dor < 4 || K.disse('p10.ce.al1', 12) || K.disse('p10.ce.al2', 12);
    if (o === 'p10.o.ce1') { // no vão do forno, agachado, espera a sombra virar gente e atira de perto
      if (L.length && (d0 < 8 || agito)) { K.es = 0; return K.luta(dt, L); } J.solta(); if (agito && K.sem > 6 || K.es > 45) { J.tecla('crouch', false); K.volta1 ??= K.i; K.ronda([[23.2, 21.6], [23.2, 17], [21, 13], [24.8, 25.2], [22.2, 29.8]], dt); if (K.i - K.volta1 > 5) { K.volta1 = null; K.es = 0; } return true; }
      if (K.vai(19.3, 27.7, dt, .5)) { J.para(); J.tecla('crouch', true); K.es = (K.es || 0) + dt; } return true; }
    J.tecla('crouch', false);
    if (o !== 'p10.o.tanques') { if (L.length) return K.luta(dt, L); J.solta(); if (M.meta && M.real - M.meta.t < .3) return K.geral(); const R = { 'p10.o.ce2': [[4.6, 6], [4.6, -4], [6, -14], [0, -16], [-6, -4]], 'p10.o.ce3': [[-9, -3], [-24, -3], [-33, -4], [-39, -8], [-41, -14]] }[o]; if (R && K.sem > (o === 'p10.o.ce3' ? 1 : 8)) return K.ronda(R, dt); J.para(); return true; }
    if (d0 < 16) return K.luta(dt, L); const T = [...M.alvos.values()].filter(x => Math.hypot(x.g.position.x + 51, x.g.position.z + 38) < 4).sort((a, b) => a.o.h - b.o.h); if (T.length < 3) { J.solta(); J.para(); return true; } // pela forma: o baixo e comprido, o alto, o largo
    const ordem = K.azar('tanque', .4) && !K.disse('p10.ce.terr', 999) ? [T[1]] : [T[0], T[2], T[1]], a = ordem.find(x => x.vivo); if (!a) { J.solta(); J.para(); return true; } const m = G.ammo[G.cur]; if (G.cur === 'knife') { J.toque('slot1', 1); return true; } if (!(m?.mag > 0)) { J.solta(); J.toque(m?.res > 0 ? 'reload' : G.inv?.primary === G.cur ? 'slot2' : 'slot1', 1.5); return true; } const p = a.g.position;
    if (K.dist(p.x, p.z) > 13 || !J.ve(p.x + .6, p.y, p.z)) { J.solta(); K.vai(-42.5, -36.5, dt, .8); return true; } J.atira(p.x, p.y, p.z, dt); return true;
  }, { max: 2400 }),
  pensao: { passo: sede, escolhe: opcao, max: 900 }, heli: { passo: sede, escolhe: opcao, max: 900 },
};
