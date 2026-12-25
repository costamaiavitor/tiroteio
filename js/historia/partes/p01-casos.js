// Os oito casos do bairro da Parte UM. Cada um tem provas espalhadas, gente que mente ou engana sem querer e um fim que muda o que o bairro diz depois.
// O último ("o guarda-chuva") parece o mais bobo de todos: ninguém no jogo diz que ele importa.
import { vila } from './p01-gente.js';
import { VARAIS } from './p01-vila.js';
void VARAIS;
export const TODOS = ['bicicleta', 'muro', 'pao', 'gatos', 'luz', 'varal', 'radio', 'terno'];
const N = (h, L) => L[h.dif];
const caixa = (h, x, y, z, w, a, d, cor) => h.adereco(g => { const m = h.malha(w, a, d, cor); m.position.set(x, y, z); g.add(m); });
const roda = (h, g, T, x, y, z) => { const r = new T.Mesh(new T.TorusGeometry(.32, .05, 6, 14), new T.MeshLambertMaterial({ color: 0x1c1e22 })); r.rotation.y = Math.PI / 2; r.position.set(x, y, z); g.add(r); };
const bike = (h, x, z) => { let b; const g = h.adereco((g, T) => { b = new T.Group(); for (const q of [-.5, .5]) roda(h, b, T, 0, .36, q); for (const [y, q, w, a, d, c] of [[.62, 0, .07, .07, 1, 0x3a8ac0], [.8, -.42, .07, .4, .07, 0x3a8ac0], [.98, -.44, .5, .06, .06, 0x23252b], [.82, .3, .2, .07, .3, 0x5a2f22], [.2, .5, .1, .12, .3, 0x5a7f96]]) { const m = h.malha(w, a, d, c); m.position.set(0, y, q); b.add(m); } b.position.set(x, 0, z); g.add(b); }); return { b, tira: () => g.userData.tira() }; };

const CASOS = {
  bicicleta: { nome: 'p1.c.bici', pistas: ['p1.pi.bici', 'p1.pi.bici2'], obj: V => { const c = V.c('bicicleta'); return c.conf ? 'p1.o.quadra' : c.certo ? 'p1.o.bici3' : c.casa ? [0, 1, 2, 3].filter(i => c['s' + i]).length >= 2 ? 'p1.o.bici2' : 'p1.o.bici4' : 'p1.o.pneu'; }, pensar: () => 'p1.d.bici' },
  muro: { nome: 'p1.c.muro', pistas: ['p1.pi.muro', 'p1.pi.muro2'], obj: V => { const c = V.c('muro'); return c.bia && c.ton && c.leo ? c.sola && c.gota ? 'p1.o.muro3' : 'p1.o.muro2' : 'p1.o.muro'; }, pensar: () => 'p1.d.muro' },
  pao: { nome: 'p1.c.pao', pistas: ['p1.pi.pao', 'p1.pi.moeda'], obj: V => { const c = V.c('pao'); return c.vagao ? c.per && !c.tabua ? 'p1.o.pao3' : 'p1.o.pao2' : 'p1.o.pao'; }, pensar: () => 'p1.d.pao' },
  gatos: { nome: 'p1.c.gatos', pistas: ['p1.pi.gatos'], obj: V => V.gatosOk() ? 'p1.o.gatos2' : 'p1.o.gatos', pensar: () => 'p1.d.gatos' },
  luz: { nome: 'p1.c.luz', pistas: ['p1.pi.luz'], obj: V => { const c = V.c('luz'); return c.certo ? 'p1.o.luz5' : c.caixa && c.fio && c.mesa ? c.to && c.an ? 'p1.o.luz4' : 'p1.o.luz3' : 'p1.o.luz2'; }, pensar: () => 'p1.d.luz' },
  varal: { nome: 'p1.c.varal', pistas: ['p1.pi.varal', 'p1.pi.varal3', 'p1.pi.varal2'], obj: V => { const c = V.c('varal'); return c.carta ? 'p1.o.varal3' : c.linha ? 'p1.o.varal2' : 'p1.o.varal'; }, pensar: () => 'p1.d.varal' },
  radio: { nome: 'p1.c.radio', pistas: ['p1.pi.radio'], obj: () => 'p1.o.radio', pensar: () => 'p1.d.radio' },
  terno: { nome: 'p1.c.terno', pistas: ['p1.pi.terno'], obj: V => V.c('terno').fim ? 'p1.o.terno2' : V.c('terno').viu ? 'p1.o.terno3' : 'p1.o.terno', pensar: () => 'p1.d.terno' },
};
const R = k => V => V.resolvido(k), A = k => V => V.aberto(k);
// a ordem importa: a primeira linha que vale e ainda não foi dita é a que o morador diz
const FALAS = {
  'Dona Zuleide': [[() => true, 'p1.zu.6'], [V => V.feitos >= 1, 'p1.zu.7'], [V => V.resolvido('muro') && V.h.decidiu('segredoBia') !== undefined && V.h.hist.casos.segredoBia === false, 'p1.v.zu1'], [V => V.resolvido('muro') && V.h.hist.casos.segredoBia === true, 'p1.v.zu2'], [R('gatos'), 'p1.v.zu3'], [V => V.feitos >= 3, 'p1.v.zu4'], [R('radio'), 'p1.v.zu5']],
  'Seu Galdino': [[V => V.feitos === 1, 'p1.v.gd1'], [V => V.c('bicicleta').errou, 'p1.v.gd2'], [R('pao'), 'p1.v.gd3'], [V => V.feitos >= 5, 'p1.v.gd4']],
  Juninho: [[R('bicicleta'), 'p1.v.ju1'], [R('gatos'), 'p1.v.ju2']], Caíque: [[R('bicicleta'), 'p1.v.ca1'], [R('bicicleta'), 'p1.v.ca3'], [V => !V.resolvido('bicicleta'), 'p1.v.ca2']],
  Bia: [[V => V.resolvido('muro') && V.h.hist.casos.segredoBia === true, 'p1.v.bi1'], [V => V.resolvido('muro') && V.h.hist.casos.segredoBia === false, 'p1.v.bi2'], [() => true, 'p1.v.bi3']],
  'Seu Tonhão': [[V => V.c('muro').errou, 'p1.v.to1'], [R('muro'), 'p1.v.to2'], [V => V.c('luz').errou === 1, 'p1.v.to5'], [R('luz'), 'p1.v.to3']], Léo: [[R('bicicleta'), 'p1.v.le1'], [() => true, 'p1.v.le2']],
  'Seu Anselmo': [[R('luz'), 'p1.v.an1'], [() => true, 'p1.v.an2']], 'Seu Valter': [[R('luz'), 'p1.v.va1'], [() => true, 'p1.v.va2']], 'Seu Olavo': [[R('pao'), 'p1.v.ol1'], [V => V.resolvido('pao') && V.c('pao').chinelo, 'p1.v.ol4'], [V => V.feitos >= 4, 'p1.v.ol2']],
  'Dona Lourdes': [[V => V.c('terno').fim, 'p1.v.lo3'], [() => true, 'p1.v.lo1'], [R('varal'), 'p1.v.lo2']], Neco: [[() => true, 'p1.v.ne1'], [R('muro'), 'p1.v.ne2'], [R('radio'), 'p1.v.ne3']], Ivone: [[V => V.c('terno').fim, 'p1.v.iv2'], [R('varal'), 'p1.v.iv1']],
  Marlene: [[R('varal'), 'p1.v.ma1'], [() => true, 'p1.v.ma2']], Tião: [[R('varal'), 'p1.v.ti1'], [V => V.c('bicicleta').errou === 4, 'p1.v.ti2'], [() => true, 'p1.v.ti3']], 'Dona Odete': [[V => V.c('terno').fim, 'p1.v.od2'], [() => true, 'p1.v.od1']],
  Duda: [[R('pao'), 'p1.v.du1'], [R('gatos'), 'p1.v.du2']], Zito: [[V => V.c('bicicleta').errou === 1, 'p1.v.zi1'], [R('radio'), 'p1.v.zi2'], [() => true, 'p1.v.zi3']],
};
const PADRAO = { 'Dona Zuleide': ['p1.zu.8'], 'Seu Galdino': ['p1.v.gd5', 'p1.v.gd6'], Juninho: ['p1.v.ju3'], Caíque: ['p1.v.ca4'], Bia: ['p1.v.bi4'], 'Seu Tonhão': ['p1.v.to4'], Léo: ['p1.v.le3'], 'Seu Anselmo': ['p1.v.an3'], 'Seu Valter': ['p1.v.va3'], 'Seu Olavo': ['p1.v.ol3'], 'Dona Lourdes': ['p1.v.lo4'], Neco: ['p1.v.ne4', 'p1.v.ne5'], Ivone: ['p1.v.iv3'], Marlene: ['p1.v.ma3'], Tião: ['p1.v.ti4'], 'Dona Odete': ['p1.v.od3'], Duda: ['p1.v.du3'], Zito: ['p1.v.zi4'],
  Carteiro: ['p1.v.pa1', 'p1.v.pa2'], Freguesa: ['p1.v.pa3', 'p1.v.pa4'], Freguês: ['p1.v.pa5'], Aposentada: ['p1.v.pa6', 'p1.v.pa7'], Aposentado: ['p1.v.pa8'], Estudante: ['p1.v.pa9', 'p1.v.pa10'], Vizinha: ['p1.v.pa11', 'p1.v.pa12'], Corredor: ['p1.v.pa13'], Cliente: ['p1.v.pa14'] };
const PARES = [
  { quem: ['Seu Anselmo', 'Seu Valter'], ids: ['p1.w.a1', 'p1.w.a2', 'p1.w.a3'], se: V => !V.resolvido('luz') }, { quem: ['Seu Anselmo', 'Seu Valter'], ids: ['p1.w.b1', 'p1.w.b2'], se: R('luz') },
  { quem: ['Seu Olavo', 'Dona Zuleide'], ids: ['p1.w.c1', 'p1.w.c2', 'p1.w.c3'] }, { quem: ['Dona Lourdes', 'Neco'], ids: ['p1.w.d1', 'p1.w.d2', 'p1.w.d3'] }, { quem: ['Neco', 'Ivone'], ids: ['p1.w.e1', 'p1.w.e2'], se: R('varal') },
  { quem: ['Marlene', 'Léo'], ids: ['p1.w.f1', 'p1.w.f2', 'p1.w.f3'] }, { quem: ['Juninho', 'Seu Tonhão'], ids: ['p1.w.g1', 'p1.w.g2'] }, { quem: ['Bia', 'Duda'], ids: ['p1.w.h1', 'p1.w.h2', 'p1.w.h3'] }, { quem: ['Zito', 'Seu Valter'], ids: ['p1.w.i1', 'p1.w.i2'] }, { quem: ['Juninho', 'Seu Tonhão'], ids: ['p1.w.j1', 'p1.w.j2'], se: R('bicicleta') },
];

// ---------- A bicicleta: some à noite e volta suja antes do sol ----------
const SUSP = [['Zito', 'p1.bi.q1', 'p1.bi.e1', 'p1.bi.s1'], ['Duda', 'p1.bi.q2', 'p1.bi.e2', 'p1.bi.s2'], ['Caíque', 'p1.bi.q3', '', 'p1.bi.s3'], ['Tião', 'p1.bi.q4', 'p1.bi.e4', 'p1.bi.s4']];
function bicicleta(V, h) {
  const k = 'bicicleta', c = V.c(k), J = 'Juninho', L = h.dif === 2 ? [0, 1, 2, 3] : [0, 1, 2], b = bike(h, -17.2, 15.8);
  V.assunto(J, k, function* () { yield h.fala(['p1.bi.a', 'p1.bi.b', 'p1.bi.c']); V.abre(k); }, () => !V.aberto(k) && !V.resolvido(k));
  V.prova(k, 'barro', [-17.2, 15.6], 'p1.bi.1', { pista: 'p1.pi.bici' });
  caixa(h, -82.4, .03, 12, .5, .03, 2.6, 0x3f5260); caixa(h, -82, .04, 13.6, 1.3, .04, .8, 0x3f5260); V.prova(k, 'tombo', [-82.2, 12.8], 'p1.bi.2', { alt: .1 });
  h.adereco((g) => { const q = (x, y, z, w, a, d, cor) => { const m = h.malha(w, a, d, cor); m.position.set(x, y, z); g.add(m); }; q(-75.8, .4, 42.8, 1, .8, .7, 0x7a5232); q(-75.8, .83, 42.7, .36, .05, .28, 0x2f5a8a); q(-75.5, .84, 43, .22, .08, .16, 0xf0ead8); q(-75.5, .89, 43, .1, .02, .1, 0xc0392b); }); V.prova(k, 'casa', [-75.8, 42.8], '', { alt: .85, pista: 'p1.pi.bici2', *gen() { yield h.fala('p1.bi.3'); yield h.nota('p1.bi.nota'); yield h.fala('p1.bi.4'); } });
  for (const i of L) V.assunto(SUSP[i][0], k, function* () { yield h.fala(SUSP[i][3]); c['s' + i] = 1; }, () => V.aberto(k) && !c['s' + i] && !c.certo);
  V.assunto(J, k, function* () { const i = L[yield h.escolher('p1.bi.quem', L.map(i => SUSP[i][1]), { robo: 2 })]; if (i !== 2) { c.errou = i + 1; h.errou(); yield h.fala(SUSP[i][2]); return; } c.certo = 1; yield h.fala(['p1.bi.ok', 'p1.bi.ok2']); }, () => V.aberto(k) && c.casa && !c.certo && L.filter(i => c['s' + i]).length >= 2);
  V.assunto('Caíque', k, function* () { yield h.fala(['p1.bi.d', 'p1.bi.e', 'p1.bi.f']); const e = yield h.escolher('p1.bi.p', ['p1.bi.o1', 'p1.bi.o2']); yield h.fala(e ? 'p1.bi.r2' : 'p1.bi.r1'); c.conf = 1; }, () => V.aberto(k) && c.certo && !c.conf);
  h.paralelo((function* () {
    yield h.ate(() => c.conf); const g = V.quem('Caíque'), j = V.quem(J); V.prende('Caíque', [-64, 47.4, -64, 52]); V.prende(J, [-58, 45.2, -64, 52]); b.b.position.set(-65.2, 0, 47.4);
    yield h.usar([-65.2, 47.4], { txt: 'p1.u.banco', alt: .8, raio: 3 }); yield h.fala('p1.bi.g0'); yield* banco(V, h, g, b.b); yield h.fala(['p1.bi.g', 'p1.bi.h']); h.pega('apito', 'p1.bi.apito'); yield* V.fecha(k); g.mudo = 0; g.guia = 0; V.prende('Caíque'); V.prende(J); void j; })());
}
// correr do lado do Caíque: perto, ele se equilibra; longe, balança
function* banco(V, h, g, b) {
  if (h.robo) return; const T = N(h, [18, 22, 26]), v = N(h, [2.7, 3.3, 3.9]), raio = N(h, [3.2, 2.7, 2.3]); let t = 0, e = 1, an = -Math.PI / 2, dito = 0; g.mudo = 1; yield h.ate(() => g.a?.vivo && Math.hypot(g.a.pos.x + 64, g.a.pos.z - 47.4) < 4); g.guia = 1; h.objetivo('p1.o.banco', 'p1.l.quadra');
  while (t < T) { yield; const a = g.a, dt = h.dt, k = Math.min(1, .45 + t / 14); an += v * k * dt / 8.6; const x = -64 + Math.cos(an) * 11.2, z = 52 + Math.sin(an) * 6; const giro = Math.atan2(Math.sin(an) * 11.2, -Math.cos(an) * 6); b.position.set(x, 0, z); b.rotation.set(0, giro, Math.sin(t * 5) * .3 * (1.15 - e)); if (a?.vivo) { a.modo = 'parado'; a.pos.set(x, .28, z); a.yaw = a.yaw0 = giro; }
    const d = Math.hypot(h.pos.x - x, h.pos.z - z); e = Math.max(0, Math.min(1, e + (d < raio ? .55 : -.4) * dt)); if (e > 0) t += dt; h.barra('eq', 'p1.b.equil', e); if (t > T * .55 && !dito) { dito = 1; h.diz('p1.bi.solta'); }
    if (!e) { h.toca('hsCai', [x, z]); b.rotation.z = 1.2; yield h.fala('p1.bi.cai'); t = Math.max(0, t - 6); e = 1; } }
  h.barra('eq', '', null); b.rotation.z = .2; if (g.a?.vivo) g.a.pos.y = 0;
}
// ---------- O muro pichado ----------
function muro(V, h) {
  const k = 'muro', c = V.c(k);
  V.prova(k, 'letra', [-22.7, -13], 'p1.mu.a', { alt: 1.5, raio: 3.6, abre: 1 });
  caixa(h, -22.1, .02, -10.2, .24, .02, .1, 0xc0268b); caixa(h, -21.7, .02, -10.5, .24, .02, .1, 0xc0268b); V.prova(k, 'sola', [-21.9, -10.3], 'p1.mu.b', { alt: .1, pista: 'p1.pi.muro' });
  for (const [z, a] of [[-15.1, .5], [-15.3, .3]]) caixa(h, -23.1, 1.1 - a / 2, z, .03, a, .06, 0xc0268b); V.prova(k, 'gota', [-22.8, -15.6], 'p1.mu.got', { alt: 1, raio: 2.4 }); V.prova(k, 'cine', [56.4, 32], 'p1.mu.cine', { alt: 1.7, raio: 3.4, pista: 'p1.pi.muro2' });
  for (const [q, id, t] of [['Bia', 'bia', 'p1.mu.bia'], ['Seu Tonhão', 'ton', 'p1.mu.ton'], ['Léo', 'leo', 'p1.mu.leo']]) V.assunto(q, k, function* () { yield h.fala(t); c[id] = 1; }, () => V.aberto(k) && !c[id]);
  V.assunto('Bia', k, function* () {
    if (!c.m1) { const n = yield h.contradiz({ fala: 'p1.mu.m1', pistas: h.dif === 2 ? ['p1.mu.p1', 'p1.mu.p2', 'p1.mu.p3', 'p1.mu.p4'] : ['p1.mu.p1', 'p1.mu.p2', 'p1.mu.p3'], certa: 1, erro: 'p1.mu.e1', dica: 'p1.mu.d1', acerto: 'p1.mu.ok1' }); void n; c.m1 = 1; }
    yield h.contradiz({ fala: 'p1.mu.m2', pistas: ['p1.mu.p3', 'p1.mu.p4', 'p1.mu.p1'], certa: 2, erro: 'p1.mu.e2', dica: 'p1.mu.d2', acerto: 'p1.mu.ok2' });
    yield h.fala('p1.mu.c1'); if (c.cine) yield h.fala(['p1.mu.c3', 'p1.mu.c4']); yield h.fala('p1.mu.c2'); const s = yield h.escolher('p1.mu.p', ['p1.mu.o1', 'p1.mu.o2'], { grave: true }); h.caso('segredoBia', s === 0); yield h.fala(s ? ['p1.mu.r2', 'p1.mu.r2b'] : 'p1.mu.r1'); yield* V.fecha(k);
  }, () => V.aberto(k) && c.bia && c.ton && c.leo && c.sola && c.gota);
}
// ---------- O pão que some e a moeda que aparece ----------
function pao(V, h) {
  const k = 'pao', c = V.c(k), Q = 'Seu Olavo';
  V.assunto(Q, k, function* () { yield h.fala(['p1.pa.a', 'p1.pa.b', 'p1.pa.c']); V.abre(k); }, () => !V.aberto(k) && !V.resolvido(k));
  const farinha = (x, z) => { for (const [a, b] of [[0, 0], [.12, .16], [-.12, .16], [0, .24]]) caixa(h, x + a, .025, z + b, .09, .015, .09, 0xf4efe2); }; for (const [x, z] of [[49.4, 32.6], [49.8, 34.2], [35.6, 40.4], [35.2, 52], [33.8, 62], [27.6, 73.4], [25.4, 75]]) farinha(x, z);
  V.prova(k, 'pata', [49.5, 33], 'p1.pa.1', { alt: .1, pista: 'p1.pi.pao' }); V.prova(k, 'miolo', [34.6, 57], 'p1.pa.2', { alt: .1 }); caixa(h, 34.6, .06, 57, .16, .1, .12, 0xc98a44);
  V.prova(k, 'moeda', [41.4, 34.4], 'p1.pa.m', { alt: 1.05, se: () => V.aberto(k), pista: 'p1.pi.moeda' }); caixa(h, 41.3, 1.07, 34.5, .1, .02, .1, 0xd8b04a);
  // a entrada: um buraco baixo na parede dos fundos, com a tábua torta do lado
  caixa(h, 48.08, .24, 30.9, .06, .44, .56, 0x120d0a); h.adereco(g => { const m = h.malha(.05, .5, .34, 0x8a6236); m.position.set(48.14, .27, 31.36); m.rotation.x = .28; g.add(m); }); caixa(h, 48.13, .4, 30.66, .03, .05, .05, 0xe8d8b8); farinha(48.8, 31.1);
  V.prova(k, 'tabua', [48.3, 30.9], 'p1.pa.t', { alt: .35, raio: 2.6 });
  // o caminho errado: o chinelo do próprio Seu Olavo, da porta da frente até a praça (o Fácil não tem)
  if (h.dif > 0) {
    h.adereco(g => { const R = [[36.8, 31.4], [33.6, 33.6], [29.8, 35], [23.2, 36.8], [16.8, 38.6]], q = (x, z, w, d, yaw) => { const m = h.malha(w, .015, d, 0xf4efe2); m.position.set(x, .025, z); m.rotation.y = yaw; g.add(m); }; let n = 0;
      for (let i = 0; i + 1 < R.length; i++) { const [ax, az] = R[i], [bx, bz] = R[i + 1], L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L, yaw = Math.atan2(ux, uz); for (let t = 0; t < L; t += .62) { const e = n++ % 2 ? .13 : -.13, x = ax + ux * t - uz * e, z = az + uz * t + ux * e; q(x + ux * .07, z + uz * .07, .1, .15, yaw); q(x - ux * .1, z - uz * .1, .075, .08, yaw); } } }, { junta: true }); // sola e salto, um pé de cada lado
    V.prova(k, 'chinelo', [16.8, 38.6], ['p1.pa.x', 'p1.pa.x2'], { alt: .1 });
  }
  const cao = h.adereco(g => { for (const [x, y, z, w, a, d, cor] of [[0, .42, 0, .3, .3, .7, 0xe8d8b8], [0, .66, -.42, .28, .28, .3, 0xe8d8b8], [0, .6, -.62, .14, .12, .16, 0x5a3a26], [-.11, .84, -.4, .08, .14, .1, 0xb98a52], [.11, .84, -.4, .08, .14, .1, 0xb98a52], [-.1, .14, -.24, .09, .28, .09, 0xe8d8b8], [.1, .14, -.24, .09, .28, .09, 0xe8d8b8], [-.1, .14, .24, .09, .28, .09, 0xe8d8b8], [.1, .14, .24, .09, .28, .09, 0xe8d8b8], [0, .62, .42, .07, .07, .24, 0xb98a52]]) { const m = h.malha(w, a, d, cor); m.position.set(x, y, z); g.add(m); } g.position.set(25.6, 1.25, 78.5); g.rotation.y = -.7; }); void cao;
  const F = [[20.8, 78.7], [21.2, 78.9], [21, 78.4]].map(([x, z], i) => { const g = h.gato([x, z], { id: 'fil' + i }); g.pos.y = 1.52; g.voo = true; if (g.g) g.g.scale.setScalar(.55); return g; });
  V.prova(k, 'vagao', [21.8, 1.3, 78.6], '', { alt: .3, raio: 3.4, *gen() { h.toca('hsMiado', F[0]); yield h.fala(['p1.pa.3', 'p1.pa.4', 'p1.pa.5']); } });
  V.assunto('Duda', k, function* () { yield h.fala(c.vagao ? ['p1.pa.du2', 'p1.pa.du3'] : 'p1.pa.du1'); c[c.vagao ? 'du2' : 'du1'] = 1; }, () => V.aberto(k) && !c[c.vagao ? 'du2' : 'du1']);
  V.assunto('Zito', k, function* () { yield h.fala('p1.pa.zi'); c.zi = 1; }, () => V.aberto(k) && !c.zi && h.dif > 0);
  V.assunto(Q, k, function* () { // ele quer saber por onde; errar não fecha o caso, só manda olhar de novo
    if (!c.per) { yield h.fala('p1.pa.por'); c.per = 1; } if (!c.tabua) { yield h.fala('p1.pa.por2'); return; }
    const i = yield h.escolher('p1.pa.e', ['p1.pa.e1', 'p1.pa.e2', 'p1.pa.e3'], { robo: 1 }); if (i !== 1) { h.errou(); yield h.fala(i ? 'p1.pa.n3' : 'p1.pa.n1'); return; } yield h.fala('p1.pa.s');
    const e = yield h.escolher('p1.pa.p', ['p1.pa.o1', 'p1.pa.o2']); yield h.fala(e ? ['p1.pa.r2', 'p1.pa.r3'] : ['p1.pa.r1', 'p1.pa.r3']); c.contou = e ? 0 : 1; yield* V.fecha(k); }, () => V.aberto(k) && c.vagao && (c.tabua || !c.per));
}
// ---------- Os gatos da Duda ----------
const GATOS = [[-1.6, .62, 50.6, 'p1.gt.1'], [-62.4, 3.22, -10.6, 'p1.gt.2'], [50.4, .02, -8.9, 'p1.gt.3'], [-9.4, .52, 74.2, 'p1.gt.4'], [-57.2, 4.75, -55.5, 'p1.gt.5'], [54.2, .42, -44, 'p1.gt.6']];
function gatos(V, h) {
  const k = 'gatos', c = V.c(k), alvo = N(h, [4, 5, 6]), n = () => GATOS.filter((_, i) => c['g' + i]).length; V.gatosOk = () => n() >= alvo;
  V.assunto('Duda', k, function* () { yield h.fala(['p1.gt.a', 'p1.gt.b', ['p1.gt.c0', 'p1.gt.c', 'p1.gt.c2'][h.dif]]); V.abre(k); }, () => !V.aberto(k) && !V.resolvido(k));
  GATOS.forEach(([x, y, z, t], i) => { const g = h.gato([x, z], { id: 'dg' + i }); g.pos.y = y; g.voo = true; if (V.resolvido(k)) return; h.paralelo((function* () { while (!c['g' + i]) { yield h.espera(5 + Math.random() * 5); if (h.robo) return; if (V.dist(g.pos) < 26) h.som('p1.s.miado', g, 'hsMiado'); } })()); V.prova(k, 'g' + i, g, t, { txt: 'p1.u.carinho', alt: .3, raio: 3, *gen() { h.toca('hsMiado', g); yield h.fala(t); if (V.aberto(k)) h.barra('gt', 'p1.b.gatos', Math.min(1, (n() + 1) / alvo), Math.min(alvo, n() + 1) + ' de ' + alvo); h.paralelo((function* () { yield h.espera(4); h.barra('gt', '', null); })()); } }); });
  V.assunto('Duda', k, function* () { yield h.fala([n() < GATOS.length ? 'p1.gt.f2' : 'p1.gt.f', 'p1.gt.g', 'p1.gt.h']); h.pista('p1.pi.gatos'); yield* V.fecha(k); }, () => V.aberto(k) && V.gatosOk());
}
// ---------- A luz da praça ----------
function luz(V, h) {
  const k = 'luz', c = V.c(k); caixa(h, -21, 2.4, 49.4, .16, 4.8, .16, 0x4a3a2e); const L = caixa(h, -21, 4.7, 49.4, .5, .3, .5, 0xffd58a); void L; caixa(h, -20.86, 1.3, 49.4, .16, .5, .34, 0x6a7078); caixa(h, -20.2, .03, 50.3, .06, .03, 1.4, 0x2f5fc0); caixa(h, -19, .1, 51.3, .06, .2, .06, 0x2f5fc0);
  V.assunto('Seu Valter', k, function* () { yield h.fala(['p1.lu.a', 'p1.lu.b', 'p1.lu.b2']); V.abre(k); }, () => !V.aberto(k) && !V.resolvido(k));
  V.prova(k, 'caixa', [-20.8, 49.4], 'p1.lu.1', { alt: 1.3 }); V.prova(k, 'fio', [-20.2, 50.3], 'p1.lu.2', { alt: .1, pista: 'p1.pi.luz' }); V.prova(k, 'mesa', [-18.4, 52], 'p1.lu.3', { alt: .3, raio: 2.4 });
  for (const [q, id, t] of [['Bia', 'bia', 'p1.lu.bi'], ['Neco', 'ne', 'p1.lu.ne'], ['Seu Anselmo', 'an', 'p1.lu.an'], ['Seu Tonhão', 'to', 'p1.lu.to']]) V.assunto(q, k, function* () { yield h.fala(t); c[id] = 1; }, () => V.aberto(k) && !c[id]);
  // quem foi? cada erro volta com o fato que o desmente; mais suspeitos no Normal e no Difícil
  const S = [['p1.lu.q1', 'p1.lu.x1'], ['p1.lu.q2', ''], ['p1.lu.q3', 'p1.lu.x3'], ['p1.lu.q4', 'p1.lu.x4']].slice(0, N(h, [2, 3, 4]));
  V.assunto('Seu Valter', k, function* () { const i = yield h.escolher('p1.lu.q', S.map(s => s[0]), { robo: 1 }); if (i !== 1) { c.errou = i + 1; h.errou(); yield h.fala(S[i][1]); return; } c.certo = 1; yield h.fala('p1.lu.q0'); }, () => V.aberto(k) && c.caixa && c.fio && c.mesa && c.to && c.an && !c.certo);
  V.assunto('Seu Anselmo', k, function* () { yield h.contradiz({ fala: 'p1.lu.m', pistas: h.dif === 0 ? ['p1.lu.p1', 'p1.lu.p2'] : ['p1.lu.p1', 'p1.lu.p2', 'p1.lu.p3'], certa: 1, erro: 'p1.lu.e', dica: 'p1.lu.d', acerto: 'p1.lu.ok' }); yield h.fala(['p1.lu.f1', 'p1.lu.f2', 'p1.lu.f3']); yield* V.fecha(k); }, () => V.aberto(k) && c.certo);
}
// ---------- O varal que fala: vermelho, verde, magenta e amarelo, lidos a partir da casa rosa ----------
function varal(V, h) {
  const k = 'varal', c = V.c(k); h.adereco(g => { for (const [x, y, z, w, a, d, cor] of [[4.1, .2, 50.2, .6, .4, .44, 0x5a6a5a], [3.78, .24, 50.2, .05, .14, .12, 0xd8b04a]]) { const m = h.malha(w, a, d, cor); m.position.set(x, y, z); g.add(m); } });
  V.assunto('Dona Odete', k, function* () { yield h.fala(['p1.va.a', 'p1.va.b', 'p1.va.b2']); V.abre(k); }, () => !V.aberto(k) && !V.resolvido(k));
  V.prova(k, 'linha', [-64.4, 0], h.dif === 2 ? 'p1.va.1b' : 'p1.va.1', { alt: 2.6, raio: 4.5, pista: h.dif === 2 ? 'p1.pi.varal3' : 'p1.pi.varal' });
  V.prova(k, 'tabela', [41.4, 62.7], 'p1.va.2', { alt: 1.1, raio: 2.8, pista: 'p1.pi.varal2' });
  V.assunto('Ivone', k, function* () { yield h.fala(h.dif ? 'p1.va.iv' : 'p1.va.iv0'); c.iv = 1; }, () => V.aberto(k) && !c.iv);
  V.assunto('Marlene', k, function* () { yield h.fala('p1.va.ma'); c.ma = 1; }, () => V.aberto(k) && !c.ma && !c.carta);
  V.prova(k, 'carta', [3.9, 50.2], '', { alt: .4, *gen() { yield h.fala('p1.va.3'); while (!(yield h.digitar('p1.va.senha', '6453'))) { yield h.fala('p1.va.4'); yield h.usar([3.9, 50.2], { txt: 'ui.examinar', alt: .4 }); } h.toca('hsTranca'); yield h.nota('p1.va.nota'); yield h.fala('p1.va.5'); } });
  const fim = op => function* () { yield h.fala(op); c.leu = op[0] === 'p1.va.t1' ? 1 : 0; yield* V.fecha(k); };
  V.assunto('Tião', k, fim(['p1.va.t1', 'p1.va.t2', 'p1.va.t3']), () => V.aberto(k) && c.carta); V.assunto('Marlene', k, fim(['p1.va.n1', 'p1.va.n2', 'p1.va.n3']), () => V.aberto(k) && c.carta);
}
// ---------- O rádio da casa vazia (fica em aberto de propósito) ----------
function radio(V, h) {
  const k = 'radio', c = V.c(k), P = [68.6, 16.6]; if (!V.resolvido(k)) h.paralelo((function* () { for (;;) { yield h.espera(3.6); if (h.robo || V.resolvido(k)) return; if (V.dist({ x: P[0], z: P[1] }) < 30) h.som('p1.s.radio', P, 'hsMusica'); } })());
  for (let i = 0; i < 5; i++) caixa(h, 65 + i * .4, 1.5, 10.79, .05, .4, .03, 0x3a2f2a);
  V.assunto('Zito', k, function* () { yield h.fala(['p1.ra.a', 'p1.ra.b']); V.abre(k); }, () => !V.aberto(k) && !V.resolvido(k));
  V.prova(k, 'radio', P, ['p1.ra.1', 'p1.ra.1b'], { alt: 1, raio: 2.4 }); V.prova(k, 'pe', [61.5, 14.6], ['p1.ra.2', 'p1.ra.2b'], { alt: .1 }); V.prova(k, 'risco', [65.9, 11.2], ['p1.ra.3', 'p1.ra.3b'], { alt: 1.5 });
  h.paralelo((function* () { yield h.ate(() => c.radio && c.pe && c.risco && V.livre || V.resolvido(k)); if (V.resolvido(k)) return; if (!V.aberto(k)) V.abre(k); yield h.fala(['p1.ra.f1', 'p1.ra.f2']); const e = yield h.escolher('p1.ra.p', ['p1.ra.o1', 'p1.ra.o2', 'p1.ra.o3']); c.teoria = e; yield h.fala(['p1.ra.r1', 'p1.ra.r2', 'p1.ra.r3'][e]); h.pista('p1.pi.radio'); yield* V.fecha(k); })());
}
// ---------- O guarda-chuva ----------
const PASSOS = [[[37, 37], [40, 37], 'p1.te.1'], [[36.2, 61], [43, 61], 'p1.te.2'], [[-11, 66.2], [-14, 70], 'p1.te.3'], [[-51, 4.8], [-51, 0], 'p1.te.4'], [[-56, -5.4], [-57, -9], 'p1.te.5']], FIM = [-43.5, -23.2];
function terno(V, h, cartaoCai) {
  const k = 'terno', c = V.c(k), cartao = q => h.paralelo((function* () { const ct = cartaoCai(h, q); yield h.usar(q, { txt: 'ui.pegar', alt: .1, raio: 3 }); ct.tira(); yield h.nota('p1.te.nota'); c.cartao = 1; h.pista('p1.pi.terno'); yield h.fala('p1.te.d'); h.guarda(); })());
  if (c.fim && !c.cartao) cartao(FIM);
  h.paralelo((function* () {
    if (c.fim) return; let i = c.i | 0; const nasce = () => h.npc('Homem de terno', i ? PASSOS[i - 1][0] : [33, 30.6], { id: 'terno', modo: 'parado', olha: i ? PASSOS[i - 1][1] : [40, 30] }); let a = nasce(); /* já está na rua antes de o caso abrir: só mais um que passa */ yield h.ate(() => V.aberto(k)); const perto = N(h, [2.6, 4, 5.5]), d = () => V.dist(a.pos);
    const some = function* () { yield h.fala(c.viu ? 'p1.te.viu2' : 'p1.te.viu'); if (!c.viu) yield h.diz('p1.te.viu3'); c.viu = (c.viu | 0) + 1; V.mostra(); yield h.preto(1, .35); h.tira(a); yield h.preto(0, .4); yield h.espera(3); yield h.ate(() => { const p = i ? PASSOS[i - 1][0] : [33, 30.6]; return Math.hypot(h.pos.x - p[0], h.pos.z - p[1]) > 11; }); a = nasce(); };
    while (i <= PASSOS.length) { if (!h.robo) yield h.ate(() => d() < 27); const P = i < PASSOS.length ? PASSOS[i][0] : FIM, r = yield h.qualquer([h.vai(a, P), h.ate(() => !h.robo && (d() < perto || d() > 40))]);
      if (r[0]) { if (d() < perto) yield* some(); else h.para(a); continue; }
      if (i === PASSOS.length) break; a.yaw = a.yaw0 = Math.atan2(-(PASSOS[i][1][0] - a.pos.x), -(PASSOS[i][1][1] - a.pos.z)); a.modo = 'parado'; yield h.espera(1.4); h.toca('hsPagina', a); if (!i) h.diz('p1.te.a'); const q = yield h.qualquer([h.espera(3.2), h.ate(() => !h.robo && d() < perto)]); if (q[0]) { yield* some(); continue; }
      V.prova(k, 'p' + i, PASSOS[i][1], PASSOS[i][2], { alt: 1, raio: 5, se: () => V.dist(a.pos) > 7 }); c.i = ++i; h.guarda(); }
    if (d() < 20) yield h.diz('p1.te.b'); h.tira(a); c.fim = 1; cartao(FIM); yield h.espera(.8); yield h.diz('p1.te.c'); V.toca(k); h.guarda(); })());
  V.assunto('Seu Galdino', k, function* () { yield h.fala(c.cartao ? ['p1.te.g1', 'p1.te.g2'] : ['p1.te.g1', 'p1.te.g3']); yield* V.fecha(k); }, () => V.aberto(k) && c.fim && (c.cartao || !h.robo));
}
// monta o bairro vivo. op: { depois: a etapa bairro2, onde tudo está aberto; cartaoCai }
export function bairroVivo(h, op) {
  const v = h.vars, casos = CASOS, livre = V => { const falta = TODOS.filter(k => !V.resolvido(k)).length; h.objetivo(op.depois ? falta ? 'p1.o.livre3' : 'p1.o.livre6' : V.feitos < 2 ? 'p1.o.livre' : !v.d15 ? 'p1.o.livre4' : V.feitos >= 3 && !V.resolvido('terno') ? 'p1.o.livre7' : V.feitos >= 4 || V.resolvido('terno') ? 'p1.o.livre5' : 'p1.o.livre2', 'p1.l.bairro'); h.pensar('p1.d.livre'); };
  const V = vila(h, { falas: FALAS, padrao: PADRAO, pares: PARES, casos, livre });
  let mais = false; const abreMais = () => { if (mais) return; mais = true; luz(V, h); varal(V, h); radio(V, h); terno(V, h, op.cartaoCai); }; bicicleta(V, h); muro(V, h); pao(V, h); gatos(V, h); if (v.d15 || op.depois || h.robo) abreMais(); V.abreMais = abreMais;
  if (op.depois && !V.resolvido('terno')) V.assunto('Seu Galdino', 'terno', function* () { yield h.fala(['p1.ga.gc1', 'p1.ga.gc2']); h.pega('guardachuva', 'p1.i.guarda'); V.abre('terno'); }, () => !V.aberto('terno') && !V.resolvido('terno'));
  V.mostra(); return V;
}
