// Mecânicas da Parte NOVE que a regra geral do jogador simulado não resolve: gavetas e fachadas, a torreta do corredor, a gravação de uma bala só,
// o Marreta (ficar atrás da parede do letreiro), a Vespa (fazer o contrário da rodada anterior), a dose, a Duna com as paredes do Faísca e os casos.
// Tudo pelas teclas; o jogador só "sabe" o que está na tela (letreiro na parede, cartão da Vespa, pose, círculo da granada, rota mostrada na gravação).
// HIST_CENARIO: '{"escolha":"A"}' caminho; "erra":1 erra cada pergunta duas vezes antes de acertar e diz "ainda não" no ponto sem volta; "pula":1 passa reto pelos casos;
// "perde":1 não luta nas rodadas (perde as três e segue); "opcao":1 responde a segunda linha à Célia.
import { ROTAS } from '../../js/historia/partes/p09.js';
const base = (J, M) => { // ferramentas da parte (rodam na página): J.k
  const me = M.api.me, hip = Math.hypot, H = M.hist, K = J.k = { et: M.etapa.id, t0: J.t, lidas: new Set(), usos: {}, esp: 0, alvo: null }, R = 'ROTAS';
  K.v = () => M.vars; K.dist = (x, z) => hip(x - me.pos.x, z - me.pos.z); K.acha = id => M.atores.acha(id); K.feito = c => H.resolvidos.includes(c) || !!M.vars['c.' + c]; K.hp = () => M.api.S.players.get('h')?.hp || 0;
  K.corre = s => { if (s) J.tecla('crouch', false); J.tecla('sprint', !!s); };
  K.pts = id => J.usaveis().filter(o => o.txt === M.tx(id)).map(o => ({ ...o, d: K.dist(o.p.x, o.p.z), c: o.p.x.toFixed(1) + '|' + o.p.z.toFixed(1) })).sort((a, b) => a.d - b.d);
  K.usa = (o, dt) => { // chega perto, olha para o ponto e aperta (ou segura) usar; devolve 2 no quadro em que apertou
    const p = o.p; J.solta(); if (M.uso === o.u) { J.para(); K.corre(0); J.mira(p.x, p.y, p.z, dt, .1); K.esp = 0; if (o.u.segura) { J.tecla('use', true); return 1; } return J.toque('use', .6) ? 2 : 1; }
    if (K.alvo !== o.u) { K.alvo = o.u; K.esp = 0; } J.tecla('use', false); const lim = Math.max(.5, Math.min((o.u.raio || 2.4) - .6, 1.8) - Math.floor(K.esp / 1.2) * .3);
    if (K.dist(p.x, p.z) < lim) { J.para(); J.mira(p.x, p.y, p.z, dt, .1); K.esp += dt; } else J.anda(p.x, p.z, dt, { raio: .4 }); return 1; };
  K.usaId = (id, dt) => { const o = K.pts(id)[0]; return !!o && !!K.usa(o, dt); };
  K.gavetas = dt => { if (H.pula || K.feito('p9.arquivos')) return false; const L = K.pts('p9.u.gaveta').filter(o => !K.lidas.has(o.c)); if (!L.length) return false; const o = K.gv && L.find(x => x.c === K.gv) || L[0]; K.gv = o.c; if (K.usa(o, dt) === 2) { K.lidas.add(o.c); K.gv = null; } return true; };
  // ---------- luta ----------
  K.la = f => M.atores.vivos('la').filter(a => !f || f(a)); K.vejo = a => J.ve(a.pos.x, a.pos.y + 1.15, a.pos.z);
  K.luta = (dt, L) => { const G = M.api.G, w = G.cur, m = G.ammo[w]; J.tecla('use', false); if (w !== 'knife' && m && m.mag <= 0 && m.res <= 0) { J.solta(); const o = w === G.inv.primary ? 'secondary' : 'primary', n = G.ammo[G.inv[o]]; if (n && n.mag + n.res > 0) J.toque(o === 'primary' ? 'slot1' : 'slot2', 1); return true; } J.luta(dt, L); return true; };
  K.dose = dt => { const o = K.pts('p9.u.dose')[0]; if (!o) return false; if (o.d > 2.4) K.corre(1); K.usa(o, dt); return true; };
  K.foge = (x, z, dt, r = 3.2) => { // sai de perto de um ponto pelo lado livre mais curto
    let m = null; for (let k = 0; k < 12; k++) { const X = x + Math.sin(k * .524) * (r + .5), Z = z + Math.cos(k * .524) * (r + .5), d = K.dist(X, Z); if (M.api.footFree(X, Z, .4) && M.api.segClear(me.pos.x, me.pos.z, X, Z, .35) && (!m || d < m[2])) m = [X, Z, d]; } if (!m) return false; J.solta(); K.corre(1); J.anda(m[0], m[1], dt, { raio: .3 }); return true; };
  K.granada = dt => { for (const g of M.api.scene.children) { const r = g.children?.[0]; if (r?.geometry?.type === 'RingGeometry' && K.dist(r.position.x, r.position.z) < 3.1) return K.foge(r.position.x, r.position.z, dt); } return false; };
  K.radio = () => { const a = K.acha('marreta') || K.acha('vespa'); if (M.regra.marca && a?.vivo && K.dist(a.pos.x, a.pos.z) < 16) J.toque('mark', 4); };
  // ---------- a gravação: fica do lado da parada mais perto, fora da linha de tiro dela, e gasta a única bala quando ela para ----------
  K.gravacao = dt => { const n = M.vars.fg | 0, eco = n === 2 && M.vars.eco && (M.vars.ecoF | 0) < 2 && M.vars.eco, r = eco ? Array.from({ length: eco.length / 3 }, (_, i) => eco[i * 3 + 2] === 9 ? [eco[i * 3], eco[i * 3 + 1]] : [eco[i * 3], eco[i * 3 + 1], 2.4, eco[i * 3 + 2]]).filter((q, i) => i || !q[2]) : R[n]; if (H.erra && !K.falhou) { J.para(); if (K.acha('grav')) K.viu = 1; else if (K.viu) K.falhou = 1; return true; } if (K.gn !== n + '|' + !!eco) { K.gn = n + '|' + !!eco; K.vg = null; }
    if (!K.vg) { let m = null; for (const q of r) if (q[2]) for (let k = 0; k < 24; k++) for (const d of [4, 5.5, 7]) { const an = k * .2618, X = q[0] + Math.sin(an) * d, Z = q[1] + Math.cos(an) * d, tiro = Math.atan2(-(X - q[0]), -(Z - q[1])) - q[3]; if (Math.abs(Math.atan2(Math.sin(tiro), Math.cos(tiro))) < 1.1 || !M.api.footFree(X, Z, .45)) continue; const o = me.pos.clone().set(X, 1.62, Z); if (!M.api.losClear(o, me.pos.clone().set(q[0], 1.1, q[1]))) continue; const c = K.dist(X, Z); if (!m || c < m.c) m = { x: X, z: Z, q, c }; } K.vg = m; }
    const g = K.vg, a = K.acha('grav'); K.corre(1); if (!g || !J.anda(g.x, g.z, dt, { raio: .5 })) { J.solta(); return true; } K.corre(0); J.para(); const na = a?.vivo && hip(a.pos.x - g.q[0], a.pos.z - g.q[1]) < .55; if (na) J.atira(a.pos.x, a.pos.y + 1.15, a.pos.z, dt); else { J.solta(); J.mira(g.q[0], 1.15, g.q[1], dt); } return true; };
  // ---------- o Marreta: a parede que segura o letreiro fica sempre entre ele e o Dan ----------
  K.letreiros = () => M.api.COL.filter(c => c.livre && c.minY === 0 && Math.abs(c.maxY - 2.6) < .01).map(c => ({ x: (c.minX + c.maxX) / 2, z: (c.minZ + c.maxZ) / 2, w: c.maxX - c.minX, d: c.maxZ - c.minZ }));
  K.marreta = dt => { const a = K.acha('marreta'); if (!a) return false; if (!a.vivo) return K.dose(dt); const p = a.pos, d = K.dist(p.x, p.z), F = K.la(b => b !== a && K.dist(b.pos.x, b.pos.z) < 30 && K.vejo(b)); K.radio();
    const b = K.letreiros().sort((x, y) => K.dist(x.x, x.z) - K.dist(y.x, y.z))[0], corre = hip(a.vel.x, a.vel.z) > 7; let q = null;
    if (b) { const dx = b.x - p.x, dz = b.z - p.z, l = hip(dx, dz) || 1; for (const r of [1.8, 2.4, 3.2, 1.3]) { const X = b.x + dx / l * r, Z = b.z + dz / l * r; if (M.api.footFree(X, Z, .4)) { q = [X, Z]; break; } } }
    if (corre && (!q || K.dist(...q) > 1.4)) { J.solta(); const l = hip(a.vel.x, a.vel.z), ux = a.vel.x / l, uz = a.vel.z / l, s = Math.sign((me.pos.x - p.x) * -uz + (me.pos.z - p.z) * ux) || 1; for (const e of [s, -s]) { const X = me.pos.x - uz * e * 3, Z = me.pos.z + ux * e * 3; if (M.api.footFree(X, Z, .4)) { K.corre(1); J.anda(X, Z, dt, { raio: .3 }); return true; } } }
    if (q && K.dist(...q) > .5) { J.solta(); K.corre(K.dist(...q) > 3); J.anda(q[0], q[1], dt, { raio: .4 }); return true; }
    K.corre(0); if (F.length && a.pose !== 'mira') return K.luta(dt, F); J.solta(); if (!q && d < 9) return K.foge(p.x, p.z, dt, 11) || K.foge(p.x, p.z, dt, 6) || true; J.para(); J.mira(p.x, 1.2, p.z, dt); return true; };
  // ---------- a Vespa: o cartão diz o que ela copiou; ir por outra rua e no outro passo ----------
  K.vespa = dt => { const a = K.acha('vespa'), v = M.vars; if (!a) return false; if (!a.vivo) return K.dose(dt); K.radio(); const F = K.la(b => K.dist(b.pos.x, b.pos.z) < 30 && K.vejo(b)); if (F.length) { K.corre(0); return K.luta(dt, F); } J.solta();
    if (a.est !== 'posto') { K.corre(0); return K.luta(dt, [a]); } const rua = v.vr === 'o' ? 6 : -6; K.corre(!v.vp); if (Math.abs(me.pos.x - rua) > 1.5 && me.pos.z > 3) J.anda(rua, 3.6, dt, { raio: .5 }); else if (me.pos.z > -7) J.anda(rua, -7.6, dt, { raio: .4 }); else J.anda(a.pos.x, a.pos.z, dt, { raio: 3 }); return true; };
};
const passo = f => ({ toString: () => `(J, M, dt) => { if (!J.k || J.k.et !== M.etapa.id) (${base.toString().replace("'ROTAS'", JSON.stringify(ROTAS))})(J, M); if (M.digita || M.painel) return false; return (${f})(J, M, dt, J.k, M.api.me); }` });
const opcao = M => { // a resposta certa de cada pergunta; "erra" responde errado duas vezes antes. Decide uma vez por pergunta aberta (as primeiras teclas caem na folga da escolha)
  const J = window.__J; if (J.eo === M.esc) return J.er; J.eo = M.esc; return J.er = (() => { const H = M.hist, t = document.getElementById('hsEsc')?.textContent || '', T = [...document.querySelectorAll('#hsEsc button')].map(b => b.textContent), i = id => T.findIndex(x => x.includes(M.tx(id)));
  if (i('ui.sv.vai') >= 0) { const n = J.sv = (J.sv || 0) + 1; return H.erra && n < 2 ? 0 : 1; } if (i('p9.lo.vai') >= 0) { const c = i('p9.lo.col'), m = i('p9.lo.mp5'); return m >= 0 ? m : c >= 0 ? c : 0; } if (i('p9.sv.ao1') >= 0) return H.opcao ? 1 : 0; if (i('p9.fa.o1') >= 0) return H.erra && !J.fa2 ? (J.fa2 = 1) : 0;
  const C = { 'p9.re.p': 'p9.fr.contigo', 'p9.ar.p': 'p9.ar.o3', 'p9.fr.m1': 'p9.fr.m1a', 'p9.fr.m2': 'p9.fr.contigo', 'p9.fr.m3': 'p9.fr.oque', 'p9.fr.v1': 'p9.fr.m1c', 'p9.fr.v2': 'p9.fr.morri', 'p9.fr.v3': 'p9.fr.parado', 'p9.fr.f1': 'p9.fr.oque', 'p9.tu.q1': 'p9.tu.a2', 'p9.tu.q2': 'p9.tu.b1', 'p9.tu.q3': 'p9.tu.c3', 'p9.ot.p': 'p9.ot.n2', 'p9.sv.p': 'p9.sv.p2' }; if (i('p9.du.f1') >= 0) return H.forma | 0;
  for (const p in C) if (t.includes(M.tx(p))) { const c = i(C[p]), n = (J.qn ||= {})[p] = (J.qn?.[p] || 0) + 1; return H.erra && n <= 2 ? (c + 1) % T.length : Math.max(0, c); } return 0; })(); };
const E = (f, op = {}) => ({ passo: passo(f), escolhe: opcao, max: 1200, travou: 180, ...op });
export default {
  chegada: E((J, M, dt, K) => {
    K.corre(0); if (M.objetivo === 'p9.o.sussurro' && !(M.meta && M.real - M.meta.t < .3)) { let L = K.pts('p9.u.bate'); if (L.length) { if (M.hist.erra && L.length > 2 && K.lidas.size < 8) { const o = L.find(o => Math.abs(o.p.x - 17.5) > 1 && !K.lidas.has('b' + o.c)); if (o) { if (K.usa(o, dt) === 2) K.lidas.add('b' + o.c); return true; } } const c = L.find(o => Math.abs(o.p.x - 17.5) < 1); if (c) return !!K.usa(c, dt); } } // o sussurro vem do meio
    if (M.objetivo === 'p9.o.entra' && !M.hist.depois && K.gavetas(dt)) return true; if (M.meta && M.real - M.meta.t < .3) return false; return K.usaId('p9.u.entra', dt);
  }),
  cidade: E((J, M, dt, K, me) => {
    const o = M.objetivo; if (o === 'p9.o.fantasma') return K.gravacao(dt); const meta = M.meta && M.real - M.meta.t < .3 ? M.meta.p : null;
    if (meta) { K.corre(o === 'p9.o.corredor'); if (o === 'p9.o.corredor' && me.pos.x < -11 && K.hp() < 45) K.cob = 1; if (K.hp() > 80) K.cob = 0; // ferido no corredor: para atrás da cobertura que estiver de pé
      if (K.cob) { const c = M.api.COL.filter(c => c.livre && Math.abs(c.maxY - 1.9) < .01).map(c => [c.maxX + .6, Math.max(c.minZ + .5, Math.min(c.maxZ - .5, 9))]).sort((a, b) => K.dist(...a) - K.dist(...b))[0]; if (c) { J.anda(c[0], c[1], dt, { raio: .4 }); return true; } } J.anda(meta.x, meta.z, dt, { raio: .5 }); return true; }
    K.corre(0); if (!M.hist.pula) { for (const id of ['ui.ler', 'p9.ot.m', 'p9.ot.e', 'p9.ot.c', 'p9.ot.a', 'ui.examinar']) if (K.usaId(id, dt)) return true; if (!K.feito('p9.recrutas')) { J.para(); return true; } if (!K.feito('p9.fantasma')) return K.usaId('p9.u.gravacao', dt) || (J.para(), true); }
    return K.usaId('p9.u.painel', dt) || (J.para(), true);
  }, { max: 1800 }),
  marreta: E((J, M, dt, K) => M.hist.perde ? (J.para(), true) : K.marreta(dt) || (J.para(), true), { max: 1500, travou: 300 }),
  vespa: E((J, M, dt, K) => M.hist.perde ? (J.para(), true) : K.vespa(dt) || (J.para(), true), { max: 1500, travou: 300 }),
  turno: E((J, M, dt, K) => { // a chamada: parar, agachar, NÃO agachar (sem "por favor"), olhar o letreiro; no resto, a regra geral
    if (M.objetivo !== 'p9.o.ordens') { J.tecla('crouch', false); return false; } if (M.meta && M.real - M.meta.t < .3) return false; const n = M.vars.tor | 0; J.para(); K.corre(0); if (n === 1) J.agacha = J.t + .3; else J.agacha = 0; J.tecla('crouch', n === 1); if (n === 3) J.mira(0, 1.6, 19.8, dt, .1); return true;
  }),
  duna: E((J, M, dt, K, me) => {
    const mr = K.acha('marreta'), L = K.la(a => a !== mr && K.dist(a.pos.x, a.pos.z) < 45), V = L.filter(K.vejo); if (K.granada(dt)) return true; K.corre(0);
    if (M.regra.marca && mr?.vivo) { const p = mr.pos, d = K.dist(p.x, p.z), mira = mr.pose === 'mira'; if (hipo(mr.vel) > 7 && J.t - (K.pp || -9) > 4) return K.foge(p.x, p.z, dt, 6) || true; if (V.length && !mira) return K.luta(dt, V); J.solta(); if (K.vejo(mr) && d > 3) { J.para(); if (J.mira(p.x, .1, p.z, dt, .05) && mira && J.toque('mark', .7)) K.pp = J.t; } else J.anda(p.x, p.z, dt, { raio: 6 }); return true; }
    if (V.length) { const a = V.sort((a, b) => K.dist(a.pos.x, a.pos.z) - K.dist(b.pos.x, b.pos.z))[0]; if (M.regra.marca && J.t > (K.pr || 0) && K.dist(a.pos.x, a.pos.z) > 4) { J.solta(); J.para(); K.prI ||= J.t; if (J.mira(a.pos.x, .1, a.pos.z, dt, .05)) J.toque('mark', .5); if (J.t - K.prI > 1) { K.pr = J.t + 4.6; K.prI = 0; } return true; } return K.luta(dt, V); }
    J.solta(); if (M.vars.du >= 2 && L.length) return K.luta(dt, L); return false;
    function hipo(v) { return Math.hypot(v.x, v.z); }
  }, { max: 1800, travou: 240 }),
  servidor: E((J, M, dt, K) => K.usaId('p9.u.servidor', dt) || (M.objetivo === 'p9.o.heli' ? (!M.hist.pula && K.usaId('ui.examinar', dt)) || K.gavetas(dt) || K.usaId('p9.u.heli', dt) : false) || (J.para(), true)),
  heli: E((J, M, dt, K) => { const L = J.t - K.t0 < 70 ? K.pts('ui.falar') : []; if (L.length) { const o = L.sort((a, b) => (K.usos[a.c] | 0) - (K.usos[b.c] | 0) || a.d - b.d).find(o => (K.usos[o.c] | 0) < 2 && (!K.cv || K.cv === o.c || !L.some(x => x.c === K.cv))); if (o) { K.cv = o.c; if (K.usa(o, dt) === 2) { K.usos[o.c] = (K.usos[o.c] | 0) + 1; K.cv = null; } return true; } } return K.usaId('p9.u.quadro', dt) || K.usaId('p9.u.senta', dt) || (J.para(), true); }),
};
