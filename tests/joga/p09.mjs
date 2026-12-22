// Mecânicas da Parte NOVE que a regra geral do jogador simulado não resolve: fachadas, torreta do corredor, gravação de uma bala só, Marreta e a parede do letreiro,
// Vespa (fazer o contrário da rodada anterior), dose, chamada do turno, Duna com as paredes do Faísca e os casos.
// Tudo pelas teclas, e decide só pelo que uma pessoa vê ou ouve: ator só com J.ve() (ou onde foi visto por último), malha à vista, texto do objetivo, dos botões e dos cartões,
// legenda de som e de fala, e a fita que passou na tela. Não lê M.vars, `cerebro` nem as rotas da parte. Erra de vez em quando (resposta, fachada, ordem sem "por favor"), com a sorte de J.rnd.
// Cenários desta parte (HIST_CENARIO), todos da chegada ao helicóptero:
//   {"escolha":"A","resolvidos":["p8.escola","terno"],"deducao":["p8"],"forma":1}   Célia no rádio (avisa a parede cedo), foto da escola, dinheiro a mais, labirinto na Duna, casos feitos
//   {"escolha":"B","erra":1}                                                        Rocha no rádio, erra cada pergunta duas vezes e diz "ainda não" no ponto sem volta, casos feitos, ponte
//   {"escolha":"C","pula":1,"perde":1,"forma":2}                                    passa reto pelos casos, perde as três rodadas dos dois veteranos (Duna sozinho, com os dois como inimigos), praça
// "opcao":1 responde a segunda linha à Célia.
const base = (J, M) => { // ferramentas da parte (rodam na página): J.k
  const me = M.api.me, hip = Math.hypot, H = M.hist, tx = id => M.tx(id), T3 = M.api.THREE, K = J.k = { et: M.etapa.id, t0: J.t, lidas: new Set(), usos: {}, esp: 0, alvo: null, mem: {}, bl: new Map() };
  if (!J.o9) { J.o9 = 1; J.sons = {}; J.ditas = {}; J.cart = {}; J.carim = {}; const U = M.hud, s = U.som, l = U.legenda, c = U.cartao, m = U.carimbo, q = J.quadro; // o que passou na tela fica na memória, como fica na de quem joga
    U.som = (t, d) => { J.sons[t] = { t: J.t, d: d || '', yaw: me.yaw, x: me.pos.x, z: me.pos.z }; return s.call(U, t, d); }; U.legenda = (k, t, ...r) => { J.ditas[t] = J.t; return l.call(U, k, t, ...r); };
    U.cartao = (k, a, b, ...r) => { J.cart[a] = b; J.cart['=' + b] = J.t; return c.call(U, k, a, b, ...r); }; U.carimbo = (a, b) => { if (b) J.carim[b] = J.t; return m.call(U, a, b); };
    J.quadro = (dt, passo) => { // a fita: na cena de cima, guarda onde a gravação parou e para onde olhava
      const a = M.cam && M.atores.acha('grav'); if (a && a.g.visible) { const p = a.pos; let F = J.fita; if (!F || J.t - F.t > 1) F = J.fita = { n: (F?.n | 0) + 1, P: [], x: p.x, z: p.z, ini: [p.x, p.z], par: 0, foi: 0 }; const d = hip(p.x - F.x, p.z - F.z); F.t = J.t; F.x = p.x; F.z = p.z; if (d > .04) { F.par = 0; F.foi += d; } else if ((F.par += dt) > .3 && F.foi > 1) { const u = F.P.at(-1); if (u && hip(u.x - p.x, u.z - p.z) < .6) u.yaw = a.yaw; else F.P.push({ x: p.x, z: p.z, yaw: a.yaw }); } }
      return q.call(J, dt, passo); }; }
  K.dist = (x, z) => hip(x - me.pos.x, z - me.pos.z); K.hp = () => M.api.S.players.get('h')?.hp || 0; K.fechou = id => tx(id) in J.carim; K.abriu = id => ('=' + tx(id)) in J.cart; K.disse = id => J.ditas[tx(id)] ?? -99; K.naTela = id => (document.getElementById('hs')?.textContent || '').includes(tx(id));
  K.azar = (k, p) => (J.az ||= {})[k] ??= J.rnd() + .5 < p; K.vejo = a => a.g.visible && J.ve(a.pos.x, a.pos.y + 1.15, a.pos.z);
  K.viu = id => { const a = M.atores.acha(id); if (a && K.vejo(a)) K.mem[id] = { a, x: a.pos.x, z: a.pos.z, vx: a.vel.x, vz: a.vel.z, pose: a.pose, t: J.t, ve: 1 }; else if (K.mem[id]) K.mem[id].ve = 0; const m = K.mem[id]; return m && J.t - m.t < 6 ? m : null; }; // sem ver, só vale a lembrança dos últimos segundos
  K.la = f => M.atores.vivos('la').filter(a => K.vejo(a) && (!f || f(a)));
  K.corre = s => { if (s) J.tecla('crouch', false); J.tecla('sprint', !!s); }; K.gira = dt => { J.para(); me.yaw += 1.6 * dt; return true; };
  K.pts = id => J.usaveis().filter(o => o.txt === tx(id)).map(o => ({ ...o, d: K.dist(o.p.x, o.p.z), c: o.p.x.toFixed(1) + '|' + o.p.z.toFixed(1) })).sort((a, b) => a.d - b.d);
  K.usa = (o, dt) => { // chega perto, olha para o ponto e aperta (ou segura) usar; devolve 2 no quadro em que apertou
    const p = o.p; J.solta(); if (M.uso === o.u) { J.para(); K.corre(0); J.mira(p.x, p.y, p.z, dt, .1); K.esp = 0; if (o.u.segura) { J.tecla('use', true); return 1; } return J.toque('use', .6) ? 2 : 1; }
    if (K.alvo !== o.u) { K.alvo = o.u; K.esp = 0; } J.tecla('use', false); const lim = Math.max(.5, Math.min((o.u.raio || 2.4) - .6, 1.8) - Math.floor(K.esp / 1.2) * .3);
    if (K.dist(p.x, p.z) < lim) { J.para(); J.mira(p.x, p.y, p.z, dt, .1); K.esp += dt; } else J.anda(p.x, p.z, dt, { raio: .4 }); return 1; };
  K.usaId = (id, dt) => { const o = K.pts(id)[0]; return !!o && !!K.usa(o, dt); };
  K.gavetas = dt => { if (H.pula) return false; const L = K.pts('p9.u.gaveta').filter(o => !K.lidas.has(o.c)); if (!L.length) return false; const o = K.gv && L.find(x => x.c === K.gv) || L[0]; K.gv = o.c; if (K.usa(o, dt) === 2) { K.lidas.add(o.c); K.gv = null; } return true; };
  K.blocos = (a, b, letra) => { // o que a cidade levantou: malhas à vista com altura entre a e b (letra: só as que têm placa); vê-se pelo topo
    if (J.t - (K.bt ?? -9) > .4) { K.bt = J.t; K.bl = new Map([...K.bl].filter(([g]) => g.parent && g.visible)); for (const g of M.api.scene.children) if (g.isGroup && g.visible && g.children.length && g.children.length < 12) { const q = new T3.Box3().setFromObject(g), h = q.max.y - q.min.y; if (!(h > 1 && h < 4.2) || q.max.x - q.min.x > 14) continue; const x = (q.min.x + q.max.x) / 2, z = (q.min.z + q.max.z) / 2; if (!K.bl.has(g) && !J.ve(x, q.max.y + .05, z)) continue; let t = false; g.traverse(o => { if (o.isMesh && o.material.map) t = true; }); K.bl.set(g, { x, z, q, h, t }); } }
    return [...K.bl.values()].filter(k => k.h >= a && k.h <= b && (!letra || k.t)).sort((x, y) => K.dist(x.x, x.z) - K.dist(y.x, y.z)); };
  // ---------- luta ----------
  K.luta = (dt, L) => { const G = M.api.G, w = G.cur, m = G.ammo[w]; J.tecla('use', false); if (w !== 'knife' && m && m.mag <= 0 && m.res <= 0) { J.solta(); const o = w === G.inv.primary ? 'secondary' : 'primary', n = G.ammo[G.inv[o]]; if (n && n.mag + n.res > 0) J.toque(o === 'primary' ? 'slot1' : 'slot2', 1); return true; } J.luta(dt, L); return true; };
  K.dose = dt => { const o = K.pts('p9.u.dose')[0]; if (!o) return false; if (o.d > 2.4) K.corre(1); K.usa(o, dt); return true; };
  K.foge = (x, z, dt, r = 3.2) => { // sai de perto de um ponto pelo lado livre mais curto
    let m = null; for (let k = 0; k < 12; k++) { const X = x + Math.sin(k * .524) * (r + .5), Z = z + Math.cos(k * .524) * (r + .5), d = K.dist(X, Z); if (M.api.footFree(X, Z, .4) && M.api.segClear(me.pos.x, me.pos.z, X, Z, .35) && (!m || d < m[2])) m = [X, Z, d]; } if (!m) return false; J.solta(); K.corre(1); J.anda(m[0], m[1], dt, { raio: .3 }); return true; };
  K.granada = dt => { for (const g of M.api.scene.children) { const r = g.children?.[0]; if (r?.geometry?.type === 'RingGeometry' && K.dist(r.position.x, r.position.z) < 3.1 && J.ve(r.position.x, .3, r.position.z)) return K.foge(r.position.x, r.position.z, dt); } return false; };
  K.procura = dt => { // ninguém à vista: olha em volta e, depois de um tempo, troca de lugar
    J.solta(); K.pr0 ??= J.t; const s = J.t - K.pr0; if (s < 5) return K.gira(dt); if (!K.pq || s > 14) { K.pq = null; if (s > 14) K.pr0 = J.t; for (let k = 0; k < 20 && !K.pq; k++) { const X = me.pos.x + J.rnd() * 18, Z = me.pos.z + J.rnd() * 18; if (M.api.footFree(X, Z, .5) && M.api.segClear(me.pos.x, me.pos.z, X, Z, .35)) K.pq = [X, Z]; } } if (K.pq) { if (J.anda(...K.pq, dt)) K.gira(dt); } else K.gira(dt); return true; };
  // ---------- a gravação: fica do lado de uma parada que viu na fita, fora da linha de tiro dela, e gasta a única bala quando ela para ----------
  K.gravacao = dt => { const F = J.fita, a = M.atores.acha('grav'), v = a?.vivo && K.vejo(a); if (H.erra && !K.falhou) { J.para(); if (v) K.viuG = 1; else if (K.viuG && !a) K.falhou = 1; return true; } if (!F?.P.length) { J.solta(); if (v) J.atira(a.pos.x, a.pos.y + 1.15, a.pos.z, dt); else K.gira(dt); return true; }
    if (K.gn !== F.n) { K.gn = F.n; K.vg = null; for (const q of F.P) for (let k = 0; k < 24; k++) for (const d of [4, 5.5, 7]) { const an = k * .2618, X = q.x + Math.sin(an) * d, Z = q.z + Math.cos(an) * d, tiro = Math.atan2(-(X - q.x), -(Z - q.z)) - q.yaw; if (Math.abs(Math.atan2(Math.sin(tiro), Math.cos(tiro))) < 1.1 || !M.api.footFree(X, Z, .45)) continue; if (!M.api.losClear(new T3.Vector3(X, 1.62, Z), new T3.Vector3(q.x, 1.1, q.z))) continue; const c = K.dist(X, Z); if (!K.vg || c < K.vg.c) K.vg = { x: X, z: Z, q, c }; } }
    const g = K.vg; K.corre(1); if (!g || !J.anda(g.x, g.z, dt, { raio: .5 })) { J.solta(); return true; } K.corre(0); J.para(); if (v && hip(a.pos.x - g.q.x, a.pos.z - g.q.z) < .6) J.atira(a.pos.x, a.pos.y + 1.15, a.pos.z, dt); else { J.solta(); J.mira(g.q.x, 1.15, g.q.z, dt); } return true; };
  // ---------- o Marreta: a parede que segura o letreiro fica sempre entre ele e o Dan ----------
  K.marreta = dt => { if (K.dose(dt)) return true; const a = K.viu('marreta'), b = K.blocos(3.5, 4.1, true)[0]; if (!a) { if (b && K.dist(b.x, b.z) > 4) { J.solta(); J.anda(b.x, b.z, dt, { raio: 3 }); return true; } return K.procura(dt); } K.pr0 = null;
    const d = K.dist(a.x, a.z), F = K.la(c => c !== a.a && K.dist(c.pos.x, c.pos.z) < 30), corre = a.ve && hip(a.vx, a.vz) > 7; if (a.ve && d < 16 && K.naTela('p9.b.radio')) J.toque('mark', 4); let q = null;
    if (b) { const dx = b.x - a.x, dz = b.z - a.z, l = hip(dx, dz) || 1; for (const r of [1.8, 2.4, 3.2, 1.3]) { const X = b.x + dx / l * r, Z = b.z + dz / l * r; if (M.api.footFree(X, Z, .4)) { q = [X, Z]; break; } } }
    if (corre && (!q || K.dist(...q) > 1.4)) { J.solta(); const l = hip(a.vx, a.vz), ux = a.vx / l, uz = a.vz / l, s = Math.sign((me.pos.x - a.x) * -uz + (me.pos.z - a.z) * ux) || 1; for (const e of [s, -s]) { const X = me.pos.x - uz * e * 3, Z = me.pos.z + ux * e * 3; if (M.api.footFree(X, Z, .4)) { K.corre(1); J.anda(X, Z, dt, { raio: .3 }); return true; } } }
    if (q && K.dist(...q) > .5) { J.solta(); K.corre(K.dist(...q) > 3); J.anda(q[0], q[1], dt, { raio: .4 }); return true; }
    K.corre(0); if (F.length && a.pose !== 'mira') return K.luta(dt, F); J.solta(); if (!q && d < 9) return K.foge(a.x, a.z, dt, 11) || K.foge(a.x, a.z, dt, 6) || true; J.para(); J.mira(a.x, 1.2, a.z, dt); return true; };
  // ---------- a Vespa: o cartão diz o que ela copiou; ir por outra rua e no outro passo ----------
  K.vespa = dt => { if (K.dose(dt)) return true; const F = K.la(b => K.dist(b.pos.x, b.pos.z) < 30), c = J.cart[tx('p9.vs.copia')] || '', a = K.viu('vespa'), dói = K.hp() < (K.hpA ?? 100); K.hpA = K.hp(); if (K.cc !== c + J.cart['=' + c]) { K.cc = c + J.cart['=' + c]; K.passou = 0; } if (me.pos.z < -7 || dói) K.passou = 1; if (me.pos.z > 13) K.passou = 0;
    if (a?.ve && K.dist(a.x, a.z) < 16 && K.naTela('p9.b.radio')) J.toque('mark', 4); if (F.length && (K.passou || F.some(b => b !== a?.a))) { K.corre(0); K.pr0 = null; return K.luta(dt, F); } J.solta();
    if (!K.passou) { const rua = c.includes(tx('p9.vs.ro')) ? 6 : -6; K.corre(!c.includes(tx('p9.vs.corre'))); if (Math.abs(me.pos.x - rua) > 1.5 && me.pos.z > 3) J.anda(rua, 3.6, dt, { raio: .5 }); else J.anda(rua, -7.6, dt, { raio: .4 }); return true; }
    K.corre(0); if (a) { K.pr0 = null; J.anda(a.x, a.z, dt, { raio: 2 }); return true; } if (me.pos.z > -16 && !K.fundo) { if (J.anda(me.pos.x > 3 ? 6 : me.pos.x < -3 ? -6 : 0, -17.5, dt, { raio: 1.5 })) K.fundo = 1; return true; } return K.procura(dt); };
};
const passo = f => ({ toString: () => `(J, M, dt) => { if (!J.k || J.k.et !== M.etapa.id) (${base})(J, M); if (M.digita || M.painel) return false; return (${f})(J, M, dt, J.k, M.api.me); }` });
const opcao = M => { // a resposta de quem prestou atenção; às vezes se distrai na primeira vez. "erra" responde errado duas vezes antes. Decide uma vez por pergunta aberta (as primeiras teclas caem na folga da escolha)
  const J = window.__J; if (J.eo === M.esc) return J.er; J.eo = M.esc; return J.er = (() => { const H = M.hist, t = document.getElementById('hsEsc')?.textContent || '', T = [...document.querySelectorAll('#hsEsc button')].map(b => b.textContent), i = id => T.findIndex(x => x.includes(M.tx(id)));
    if (i('ui.sv.vai') >= 0) { const n = J.sv = (J.sv || 0) + 1; return H.erra && n < 2 ? 0 : 1; } if (i('p9.lo.vai') >= 0) { const c = i('p9.lo.col'), m = i('p9.lo.mp5'); return m >= 0 ? m : c >= 0 ? c : 0; } if (i('p9.sv.ao1') >= 0) return H.opcao ? 1 : 0; if (i('p9.fa.o1') >= 0) return 0; if (i('p9.du.f1') >= 0) return H.forma | 0;
    const C = { 'p9.re.p': 'p9.fr.contigo', 'p9.ar.p': 'p9.ar.o3', 'p9.fr.m1': 'p9.fr.m1a', 'p9.fr.m2': 'p9.fr.contigo', 'p9.fr.m3': 'p9.fr.oque', 'p9.fr.v1': 'p9.fr.m1c', 'p9.fr.v2': 'p9.fr.morri', 'p9.fr.v3': 'p9.fr.parado', 'p9.fr.f1': 'p9.fr.oque', 'p9.tu.q1': 'p9.tu.a2', 'p9.tu.q2': 'p9.tu.b1', 'p9.tu.q3': 'p9.tu.c3', 'p9.ot.p': 'p9.ot.n2', 'p9.sv.p': 'p9.sv.p2' };
    for (const p in C) if (t.includes(M.tx(p))) { const c = i(C[p]), n = (J.qn ||= {})[p] = (J.qn?.[p] || 0) + 1; return (H.erra ? n <= 2 : n === 1 && J.rnd() + .5 < .2) ? (c + 1) % T.length : Math.max(0, c); } return 0; })(); };
const E = (f, op = {}) => ({ passo: passo(f), escolhe: opcao, max: 1200, travou: 180, ...op });
export default {
  chegada: E((J, M, dt, K, me) => {
    K.corre(0); const meta = M.meta && M.real - M.meta.t < .3;
    if (M.objetivo === 'p9.o.sussurro' && !meta) { const s = J.sons[M.tx('p9.s.sussurro')], L = K.pts('p9.u.bate'); if (L.length && s) { // de onde veio o sussurro: a legenda diz o lado; bateu e estava oca, tenta outra
      if (!K.fx || !L.some(o => o.c === K.fx)) { const N = L.filter(o => !K.lidas.has(o.c)), lado = o => { const a = Math.atan2(-(o.p.x - s.x), -(o.p.z - s.z)) - s.yaw, c = Math.cos(a); return s.d.includes(c > .7 ? 'à frente' : c < -.7 ? 'atrás' : Math.sin(a) > 0 ? 'à esquerda' : 'à direita'); }; if (!N.length) K.lidas.clear(); K.fx = (N.find(lado) || N[0] || L[0]).c; }
      const o = L.find(o => o.c === K.fx); if (K.usa(o, dt) === 2) { K.lidas.add(o.c); K.fx = null; } return true; } }
    if (M.objetivo === 'p9.o.entra' && K.gavetas(dt)) return true; if (meta) return false; return K.usaId('p9.u.entra', dt);
  }),
  cidade: E((J, M, dt, K, me) => {
    const o = M.objetivo; if (o === 'p9.o.fantasma') return K.gravacao(dt); const meta = M.meta && M.real - M.meta.t < .3 ? M.meta.p : null;
    if (meta) { K.corre(o === 'p9.o.corredor'); if (o === 'p9.o.corredor' && me.pos.x < -11 && K.hp() < 45) K.cob = 1; if (K.hp() > 80) K.cob = 0; // ferido no corredor: para atrás da cobertura que estiver de pé
      if (K.cob) { const c = K.blocos(1.7, 2)[0]; if (c) { J.anda(c.q.max.x + .6, Math.max(c.q.min.z + .5, Math.min(c.q.max.z - .5, 9)), dt, { raio: .4 }); return true; } } J.anda(meta.x, meta.z, dt, { raio: .5 }); return true; }
    K.corre(0); if (!M.hist.pula) { for (const id of ['ui.ler', 'p9.ot.m', 'p9.ot.e', 'p9.ot.c', 'p9.ot.a', 'ui.examinar']) if (K.usaId(id, dt)) return true; if (K.abriu('p9.c.recrutas1') && !K.fechou('p9.c.recrutas')) { J.para(); return true; } if (K.usaId('p9.u.gravacao', dt)) return true; }
    return K.usaId('p9.u.painel', dt) || (J.para(), true);
  }, { max: 1800 }),
  marreta: E((J, M, dt, K) => M.hist.perde ? (J.para(), true) : K.marreta(dt), { max: 1500, travou: 300 }),
  vespa: E((J, M, dt, K) => M.hist.perde ? (J.para(), true) : K.vespa(dt), { max: 1500, travou: 300 }),
  turno: E((J, M, dt, K) => { // a chamada: faz o que o rádio mandou por último. Às vezes cai na ordem sem "por favor" e aprende com a bronca
    if (M.objetivo !== 'p9.o.ordens') { J.tecla('crouch', false); return false; } if (M.meta && M.real - M.meta.t < .3) return false; J.para(); K.corre(0); const n = ['p9.tu.o1', 'p9.tu.o2', 'p9.tu.o3', 'p9.tu.o4'].map((id, i) => [K.disse(id), i]).sort((a, b) => b[0] - a[0])[0], ag = n[0] > 0 && (n[1] === 1 || n[1] === 2 && K.azar('o3', .4) && K.disse('p9.tu.e3') < 0 && !K.bronca);
    if (n[1] === 2 && K.t3 && n[0] > K.t3) K.bronca = 1; if (n[1] === 2) K.t3 = n[0]; J.agacha = ag ? J.t + .3 : 0; J.tecla('crouch', !!ag); if (n[1] === 3) J.mira(0, 1.6, 19.8, dt, .1); return true;
  }),
  duna: E((J, M, dt, K, me) => {
    const O = M.objetivo, pede = K.naTela('p9.b.faisca'), mr = K.viu('marreta'), V = K.la(a => a !== mr?.a && K.dist(a.pos.x, a.pos.z) < 45); if (K.granada(dt)) return true; K.corre(0); if (V.length || mr?.ve) K.pr0 = null;
    if (pede && mr && O === 'p9.o.letreiro') { const d = K.dist(mr.x, mr.z), mira = mr.ve && mr.pose === 'mira'; if (mr.ve && Math.hypot(mr.vx, mr.vz) > 7 && J.t - (K.pp || -9) > 4) return K.foge(mr.x, mr.z, dt, 6) || true; if (d < 5 && !mira && (K.foge(mr.x, mr.z, dt, 9) || K.foge(mr.x, mr.z, dt, 6))) return true; /* colado ele só atira: recua para ele investir */ if (V.length && !mira) return K.luta(dt, V); J.solta(); if (mr.ve && d > 3) { J.para(); if (J.mira(mr.x, .1, mr.z, dt, .05) && mira && J.toque('mark', .7)) K.pp = J.t; } else J.anda(mr.x, mr.z, dt, { raio: d > 3 ? 2 : 6 }); return true; }
    if (V.length) { const a = V.sort((a, b) => K.dist(a.pos.x, a.pos.z) - K.dist(b.pos.x, b.pos.z))[0]; if (pede && J.t > (K.pr || 0) && K.dist(a.pos.x, a.pos.z) > 4) { J.solta(); J.para(); K.prI ||= J.t; if (J.mira(a.pos.x, .1, a.pos.z, dt, .05)) J.toque('mark', .5); if (J.t - K.prI > 1) { K.pr = J.t + 4.6; K.prI = 0; } return true; } return K.luta(dt, V); }
    J.solta(); return ['p9.o.ajuda', 'p9.o.letreiro', 'p9.o.ultima'].includes(O) ? K.procura(dt) : O === 'p9.o.planta' || O === 'p9.o.planta2' ? (M.meta && M.real - M.meta.t < .3 ? (J.anda(M.meta.p.x, M.meta.p.z, dt, { raio: .5 }), true) : K.usaId('p9.u.planta', dt) || (J.para(), true)) : false;
  }, { max: 1800, travou: 240 }),
  servidor: E((J, M, dt, K) => K.usaId('p9.u.servidor', dt) || (M.objetivo === 'p9.o.heli' ? (!M.hist.pula && K.usaId('ui.examinar', dt)) || K.gavetas(dt) || K.usaId('p9.u.heli', dt) : false) || (J.para(), true)),
  heli: E((J, M, dt, K) => { const L = J.t - K.t0 < 70 ? K.pts('ui.falar') : []; if (L.length) { const o = L.sort((a, b) => (K.usos[a.c] | 0) - (K.usos[b.c] | 0) || a.d - b.d).find(o => (K.usos[o.c] | 0) < 2 && (!K.cv || K.cv === o.c || !L.some(x => x.c === K.cv))); if (o) { K.cv = o.c; if (K.usa(o, dt) === 2) { K.usos[o.c] = (K.usos[o.c] | 0) + 1; K.cv = null; } return true; } } return K.usaId('p9.u.quadro', dt) || K.usaId('p9.u.senta', dt) || (J.para(), true); }),
};
