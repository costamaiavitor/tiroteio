// Mecânicas da Parte DEZ que a regra geral do jogador simulado não resolve sozinha: seguir o Abenhata, a foto da feira, os pratos, o poço,
// as cartas, a fuga do menino (sem ser visto), o aperto de mão e os três tanques. Tudo pelas teclas: nada aqui muda o estado do jogo.
// Aperto de mão: HIST_CENARIO='{"maoAbenhata":false}' solta no meio (recusa); com '"recusaParado":1' não toca em nada até ele recolher a mão.
const base = (J, M) => { // ferramentas da parte (rodam na página): J.k
  const me = M.api.me, hip = Math.hypot, K = J.k = { t0: J.t, et: M.etapa.id, tr: [], seg: [], esp: 0 };
  K.dist = (x, z) => hip(x - me.pos.x, z - me.pos.z);
  K.acha = id => M.atores.L.find(a => a.id === 'hs:' + id);
  // anda por qualquer lugar do vilarejo: perto e dentro da casa, malha fina; longe, a malha do mapa todo
  K.vai = (x, z, dt, raio = .6) => { const e = M.etapa, r = e.regiao, p = me.pos, casa = Math.min(x, p.x) > 11 && Math.min(z, p.z) > 7 && Math.max(z, p.z) < 38, g = M.mapaId !== 'vila' ? r : casa ? [11, 35, 7, 38] : [-57, 36, -57, 58]; if (K.g !== String(g)) { K.g = String(g); J.ch = null; } e.regiao = g; const c = J.anda(x, z, dt, { raio }); e.regiao = r; return c; };
  K.pontos = re => J.usaveis().filter(o => re.test(o.txt)).map(o => ({ ...o, d: K.dist(o.p.x, o.p.z) })).sort((a, b) => a.d - b.d);
  K.usa = (o, dt) => { // chega perto, olha para o ponto e aperta (ou segura) a tecla de usar
    const p = o.p; if (M.uso === o.u) { J.para(); J.mira(p.x, p.y, p.z, dt, .1); if (o.u.segura) J.tecla('use', true); else J.toque('use', .6); K.esp = 0; return true; }
    if (K.alvo !== o.u) { K.alvo = o.u; K.esp = 0; } J.tecla('use', false); const lim = Math.max(.5, Math.min((o.u.raio || 2.4) - .7, 1.9) - Math.floor(K.esp / 1.2) * .3);
    if (K.dist(p.x, p.z) < lim && Math.abs(p.y - me.pos.y) < 3) { J.para(); J.mira(p.x, p.y, p.z, dt, .1); K.esp += dt; } else K.vai(p.x, p.z, dt, .4); return true; };
  K.usaTxt = (re, dt) => { const o = K.pontos(re)[0]; return !!o && K.usa(o, dt); };
  K.segue = (a, dt, perto = 3) => { const T = K.tr, u = T[T.length - 1]; if (!u || hip(u[0] - a.pos.x, u[1] - a.pos.z) > .8) T.push([a.pos.x, a.pos.z]); if (K.dist(a.pos.x, a.pos.z) < perto && J.ve(a.pos.x, a.pos.y + 1.2, a.pos.z)) { T.length = 0; J.para(); return true; } while (T.length > 1 && K.dist(T[0][0], T[0][1]) < 1) T.shift(); K.vai(T[0][0], T[0][1], dt, .3); return true; }; // pelo rastro dele
  // ---------- a foto da feira ----------
  const F = [[4.5, 30, 0], [-29, -2.6, -Math.PI / 2], [7, 12.2, -Math.PI / 2]];
  K.lupa = () => { const l = M.lupa, i = [...l.falta][0], dx = l.det[i][0] - l.x, dy = l.det[i][1] - l.y; J.tecla('right', dx > .008); J.tecla('left', dx < -.008); J.tecla('back', dy > .012); J.tecla('fwd', dy < -.012); if (Math.abs(dx) < .02 && Math.abs(dy) < .03) J.toque('use', .6); return true; };
  K.foto = dt => { if (M.lupa) return K.lupa(); for (const t of ['right', 'left', 'back']) J.tecla(t, false); if (M.hist.resolvidos.includes('p10.foto')) return false; if (K.usaTxt(/abrir a lata|virar a chapa|mostrar as fotos/, dt)) return true;
    if (M.regra.marca) { const c = document.querySelector('#hs canvas[role=img]'), f = F[M.vars.ft | 0]; if (!c) return true; if (+c.style.opacity > .9) J.toque('mark', .5); if (!K.vai(f[0], f[1], dt, .45)) return true; J.mira(me.pos.x - Math.sin(f[2]) * 20, me.pos.y + (me.crouch ? 1.08 : 1.62), me.pos.z - Math.cos(f[2]) * 20, dt); return true; }
    return K.usaTxt(/ver os retratos/, dt); };
  // ---------- pratos no ar ----------
  K.pratos = dt => { if (M.objetivo === 'p10.o.pratos') { const G = M.api.G, a = [...M.alvos.values()].find(a => a.vivo && a.o.cor !== 0x2a2730); if (G.cur !== 'python') { J.toque('slot2', .6); return true; } if (a) { const p = a.g.position, v = K.pp && K.pa === a ? [p.x - K.pp[0], p.y - K.pp[1], p.z - K.pp[2]] : [0, 0, 0]; K.pa = a; K.pp = [p.x, p.y, p.z]; if (K.va !== a) { K.va = a; K.vt = J.t; } if (J.t - K.vt < .28) { J.solta(); return true; } J.atira(p.x + v[0] * 1.5, p.y + v[1] * 1.5, p.z + v[2] * 1.5, dt); } else { J.solta(); if (G.ammo.python?.mag <= 2) J.toque('reload', 3); J.mira(4.5, 3, 4, dt); } return true; }
    return !M.hist.resolvidos.includes('p10.pratos') && K.usaTxt(/desafiar o Abenhata/, dt); };
  // ---------- a fuga do menino ----------
  K.med = () => M.atores.L.filter(a => /^hs:m\d/.test(a.id) && a.vivo);
  K.perigo = (x, z, m = .8) => K.med().some(a => { const dx = x - a.pos.x, dz = z - a.pos.z, d = hip(dx, dz); if (d > 8.5 + m) return false; const an = Math.atan2(-dx, -dz) - a.yaw; if (d > 1.6 && Math.abs(Math.atan2(Math.sin(an), Math.cos(an))) > .85) return false; const V = me.pos.clone(); return M.api.losClear(V.clone().set(a.pos.x, 2.1, a.pos.z), V.set(x, .9, z)); });
  K.foge = (x, z, dt) => { const S = K.seg, d = K.dist(x, z), visto = K.med().some(a => a.vendo), aqui = K.perigo(me.pos.x, me.pos.z), r = J.rota?.[0] || [x, z], l = hip(r[0] - me.pos.x, r[1] - me.pos.z) || 1, k = Math.min(1.6, l), frente = K.perigo(me.pos.x + (r[0] - me.pos.x) / l * k, me.pos.z + (r[1] - me.pos.z) / l * k);
    if (!aqui && (!S.length || K.dist(...S[S.length - 1]) > .8)) S.push([me.pos.x, me.pos.z]); if (S.length > 60) S.shift(); J.tecla('sprint', false);
    if (d < 5 || K.corre > J.t) { J.tecla('sprint', true); K.vai(x, z, dt, .4); return; } // o esconderijo está perto: corre
    if (visto || aqui) { K.esp += dt; const s = [...S].reverse().find(p => !K.perigo(p[0], p[1], 1.5) && K.dist(...p) > .5); if (s) { J.tecla('sprint', true); K.vai(s[0], s[1], dt, .4); } else { J.tecla('sprint', true); K.vai(x, z, dt, .4); } }
    else if (frente) { J.para(); K.esp += dt; } else { K.esp = Math.max(0, K.esp - dt * .5); K.vai(x, z, dt, .4); }
    if (K.esp > 22) { K.esp = 0; K.corre = J.t + 4; } };
};
const passo = f => ({ toString: () => `(J, M, dt) => { if (!J.k || J.k.et !== M.etapa.id) (${base})(J, M); if (M.digita || M.painel) return false; return (${f})(J, M, dt, J.k, M.api.me); }` });
const opcao = () => { const t = document.getElementById('hsEsc')?.textContent || ''; return /não dá para voltar|carteira dele|Entre um prato|prato seguinte/.test(t) ? 1 : /Em qual procurar|escreveu primeiro/.test(t) ? 2 : /foi a última/.test(t) ? 1 : 0; };
const sede = passo((J, M, dt, K) => J.t - K.t0 < 45 ? false : K.usaTxt(/Quadro do Caso|^partir/, dt));
const E = (f, op = {}) => ({ passo: passo(f), escolhe: opcao, max: 1500, travou: 240, ...op });
export default {
  passeio: E((J, M, dt, K) => {
    const a = K.acha('abe'), o = M.objetivo; if (!a) return false; if (a.cerebro) return K.segue(a, dt);
    const ag = K.pontos(/dizer "agora"/)[0]; if (ag) { if (K.ag !== ag.u) { K.ag = ag.u; K.agT = J.t; } if (J.t - K.agT >= 3.97) J.toque('use', 1); return true; } // conta cinco batidas de 0,8 s
    if (o === 'p10.o.pedra') return K.usaTxt(/jogar a pedra/, dt); if (o === 'p10.o.feira') return K.usaTxt(/examinar/, dt); if (o === 'p10.o.carteira') return K.usaTxt(/examinar|ler/, dt) || K.usaTxt(/responder/, dt); return true;
  }),
  rua: E((J, M, dt, K) => K.pratos(dt) || K.foto(dt) || K.usaTxt(/entrar na pensão/, dt)),
  menino: E((J, M, dt, K, me) => {
    const m = M.meta && M.real - M.meta.t < .3 ? M.meta.p : null, o = M.objetivo; if (o === 'p10.o.fica') { J.para(); J.tecla('sprint', false); J.tecla('crouch', true); return true; }
    if (o === 'p10.o.prateleira') { const u = K.pontos(/guardar/)[0]; if (u) { J.tecla('jump', false); return K.usa(u, dt); } if (!K.sobe) { J.tecla('jump', false); if (K.vai(30.7, 25, dt, .3)) K.sobe = J.t; return true; } if (me.pos.y > .4) { J.para(); return true; } if (J.t - K.sobe > 2.5) { K.sobe = 0; return true; } if (J.mira(33, 1.6, 25, dt, .06) || J.t - K.sobe > .5) { J.tecla('fwd', true); J.tecla('jump', me.pos.x > 30.9); } return true; }
    if (m) { if (o === 'p10.o.bau' && K.dist(m.x, m.z) < .8) { J.para(); J.tecla('sprint', false); J.tecla('crouch', true); return true; } J.tecla('crouch', false); if (K.med().length) K.foge(m.x, m.z, dt); else K.vai(m.x, m.z, dt, .5); return true; }
    J.tecla('sprint', false); J.tecla('crouch', false); if (K.pontos(/fechar os olhos/)[0]) { J.para(); J.toque('use', .8); return true; } return K.usaTxt(/./, dt) || (J.para(), true);
  }, { max: 1800 }),
  volta: E((J, M, dt, K, me) => { if (/p10\.o\.mostra/.test(M.objetivo)) { if (K.vai(-10.2, -1, dt, .8)) { J.para(); J.tecla('crouch', true); } return true; } J.tecla('crouch', false); const a = K.acha('abe'), L = M.atores.vivos('la').filter(b => b.pos.distanceTo(me.pos) < 45 && J.ve(b.pos.x, b.pos.y + 1.15, b.pos.z)); if (L.length) { J.luta(dt, L); return true; } J.solta(); if (K.usaTxt(/abrir a mala/, dt)) return true; if (a?.cerebro && !a.fimG) return K.segue(a, dt, 4); const V = M.atores.vivos('la'); if (V.length) { J.luta(dt, V); return true; } return false; }),
  casa: E((J, M, dt, K) => {
    if (M.objetivo === 'p10.o.pratos') return K.pratos(dt); if (K.pontos(/espelho/)[0] && !M.api.CFG.lant) { J.toque('flashlight', 1); }
    return K.usaTxt(/falar das cartas/, dt) || K.usaTxt(/abrir o quarto/, dt) || K.usaTxt(/relógio|casacos|espelho/, dt) || (() => { const o = K.pontos(/tábua/).find(o => Math.hypot(o.p.x - 30.2, o.p.z - 13.9) < .3); return !!o && K.usa(o, dt); })() || K.pratos(dt) || K.foto(dt) || K.usaTxt(/examinar/, dt) || K.usaTxt(/sentar à mesa/, dt) || true;
  }),
  aperto: E((J, M, dt, K) => { const a = K.acha('abe'); if (a?.pose !== 'maos') { J.tecla('use', false); K.ini = 0; return true; } K.ini ||= J.t; const t = J.t - K.ini, nao = M.hist.maoAbenhata === false; J.tecla('use', M.hist.recusaParado ? false : t > 1.2 && (!nao || t < 2.4)); return true; }),
  cerco: E((J, M, dt, K, me) => {
    const L = M.atores.vivos('la').filter(b => J.ve(b.pos.x, b.pos.y + 1.15, b.pos.z)).sort((a, b) => a.pos.distanceTo(me.pos) - b.pos.distanceTo(me.pos)); if (M.objetivo !== 'p10.o.tanques') { if (M.objetivo === 'p10.o.ce1') { const V = M.atores.vivos('la'), fora = [19.3, 27.7]; if (!K.solto && V.length && V.every(b => !b.vendo) && !(V.some(b => J.ve(b.pos.x, 1.15, b.pos.z) && K.dist(b.pos.x, b.pos.z) < 9) && M.escondido)) { if (K.vai(fora[0], fora[1], dt, .5)) { J.para(); J.solta(); J.tecla('crouch', true); K.es = (K.es || 0) + dt; if (K.es > 40) { K.solto = 1; } } return true; } if (!V.length) { K.solto = 0; K.es = 0; J.solta(); if (K.vai(fora[0], fora[1], dt, .5)) { J.para(); J.tecla('crouch', true); } return true; } J.luta(dt, V); return true; } J.tecla('crouch', false); const V = M.atores.vivos('la'); if (V.length) { J.luta(dt, L.length ? L : V); return true; } return false; } // o resto é luta e andar: a regra geral resolve
    if (L.length && L[0].pos.distanceTo(me.pos) < 16) { J.luta(dt, L); return true; } const T = [...M.alvos.values()].slice(-3), a = T.length === 3 && T.every(x => x.vivo || x.vida <= 0) && [1, 2, 0].map(i => T[i]).find(x => x.vivo), G = M.api.G; if (!a) { J.solta(); J.para(); return true; }
    if (G.cur === 'knife') { J.toque('slot1', 1); return true; } if (!(G.ammo[G.cur]?.mag > 0)) { J.solta(); J.toque(G.ammo[G.cur]?.res > 0 ? 'reload' : 'slot2', 1.5); return true; } const p = a.g.position;
    if (K.dist(p.x, p.z) > 13 || !J.ve(p.x + .6, p.y, p.z)) { J.solta(); K.vai(-42.5, -36.5, dt, .8); return true; } J.atira(p.x, p.y, p.z, dt); return true;
  }, { max: 2400 }),
  pensao: { passo: sede, escolhe: opcao, max: 900 }, heli: { passo: sede, escolhe: opcao, max: 900 },
};
