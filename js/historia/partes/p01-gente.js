// Moradores do bairro: rotina, conversa, memória do que o jogador fez e conversa entre eles. E o arquivo de casos: um ativo por vez, cada prova no seu caso.
// O morador é virtual: só vira boneco perto de algum jogador (o motor aceita 12 personagens). Falar com ele é um ponto só; com mais de um assunto, um menu pergunta qual.
import { HIST } from '../../../historia_config.js';
const PERTO = 38, SOME = 47, MAX = 9;
// [x, z, olha x, olha z, segundos, pose]
export const ROTINA = {
  'Seu Galdino': [[17.5, -17.4, 17.5, -10, 0, 'cruza']], 'Dona Zuleide': [[-3, 38.4, 4, 32, 40, 'conversa'], [7, 7.8, -3, 4, 40, 'varre'], [36.6, 28.6, 41, 30, 25, 'costas']], Juninho: [[-19, 14, -17, 15.8, 70, 'queixo'], [-17.4, 21.4, -20, 14, 20, 'acena']], Caíque: [[20.5, 15, 14, 12, 50, 'bolso'], [25.4, 22, 30, 22, 25, 'cruza']],
  Bia: [[12.4, 57.4, 14, 60, 60, 'sentado'], [-20.4, -15.6, -23, -13, 25, 'costas']], 'Seu Tonhão': [[-10.4, 9.2, -10, 12, 80, 'conserta'], [-14.6, 7.4, -20, 5, 20, 'cruza']], Léo: [[-52, 46, -64, 52, 50, 'bolso'], [-47, 41.4, -40, 41, 25, 'cruza']],
  'Seu Anselmo': [[-19.3, 52, -10, 52, 0, 'domino']], 'Seu Valter': [[-16.7, 52, -30, 52, 90, 'domino'], [-12, 66.4, -12, 50, 30, 'costas']], 'Seu Olavo': [[43, 32.4, 30, 32.4, 0, 'amassa']], 'Dona Lourdes': [[42.6, 42.6, 30, 42.6, 90, 'anota'], [36.2, 41.4, 30, 44, 20, 'varre']], Neco: [[43.6, 50.5, 44, 51.4, 60, 'corta'], [36.4, 51.4, 30, 50, 40, 'cruza']], Ivone: [[44, 60.9, 44, 59.4, 70, 'costura'], [36.4, 59.6, 36, 52, 30, 'conversa']],
  Marlene: [[-60, 36.6, -56, 45, 60, 'anota'], [-42, 36, -30, 34, 25, 'costas']], Tião: [[48, -10.6, 48, 0, 0, 'amassa']], 'Dona Odete': [[-57.4, -8.4, -57.4, -12, 0, 'planta']], Duda: [[31, 72.6, 26, 75, 50, 'agachado'], [16, 66, 14, 60, 30, 'acena'], [-46, 5, -54, 0, 30, 'queixo']], Zito: [[-8.6, 46.6, -4, 44, 45, 'conversa'], [28, 34, 32, 30, 30, 'costas'], [-37, 7, -44, 0, 30, 'cruza']],
  // gente de passagem: anda o dia todo pelo mesmo caminho e tem uma coisa para dizer
  Carteiro: [[34, 27, 41, 30, 6, 'anota'], [36, 37, 41, 40, 6, 'anota'], [36, 57, 41, 60, 6, 'anota'], [26, 60, 14, 60, 4, 'bolso'], [27.4, 34.6, 20, 30, 4, 'bolso']], Freguesa: [[47.4, -4.6, 48, -8, 14, 'queixo'], [43, -10.4, 43, -13, 12, 'conversa'], [53, -10.4, 53, -13, 12, 'queixo'], [35.6, 2, 30, 6, 6, 'costas']],
  Freguês: [[40, 33, 43, 32.4, 22, 'bolso'], [35.6, 33.6, 30, 34, 14, 'cruza'], [21, 41, 16, 40, 20, 'costas']], Aposentada: [[5.9, 43.1, -14, 42, 60, 'costas'], [-9, 39.6, -14, 42, 40, 'conversa'], [-11.4, 45.6, -18, 52, 30, 'queixo']], Aposentado: [[-7, 41, -14, 42, 50, 'cruza'], [3, 58, 0, 50, 40, 'costas']],
  Estudante: [[-68, 45, -64, 52, 20, 'conversa'], [-54, 38.6, -60, 36, 25, 'cruza'], [-40, 27, -30, 27, 10, 'bolso']], Vizinha: [[-46, -8, -46, -13, 40, 'varre'], [-62, 6, -65, 0, 30, 'queixo'], [-72, -7, -74, -12, 30, 'varre']], Corredor: [[-22, 33.6, 0, 33.6, 1, ''], [22, 33.6, 22, 60, 1, ''], [21.6, 66, 0, 66, 1, ''], [-21.6, 66, -22, 40, 1, '']],
  Cliente: [[44, 51.4, 47, 50, 0, 'sentado']],
};
const NOVATO = n => ['Carteiro', 'Freguesa', 'Freguês', 'Aposentada', 'Aposentado', 'Estudante', 'Vizinha', 'Corredor', 'Cliente'].includes(n); // quem tem nome aparece antes
export const NOVOS = ['Seu Anselmo', 'Seu Valter', 'Seu Olavo', 'Dona Lourdes', 'Neco', 'Ivone', 'Marlene', 'Tião', 'Dona Odete', 'Duda', 'Zito'];
const ESC = { Estudante: .9, Juninho: .74, Caíque: .94, Bia: .92, Léo: .9, Duda: .62 };

export function vila(h, dados) { // dados: { falas: { nome: [[se(V), id]…] }, padrao: { nome: [ids] }, pares: [{ quem, ids, se }], casos: { id: { nome, obj(V), onde } } }
  const v = h.vars, M = h.M, V3 = M.api.THREE.Vector3, G = new Map(), me = M.api.me, casos = dados.casos; let ocupado = false, tPar = 6;
  const jog = () => { const L = [me.pos]; for (const p of M.api.S.players.values()) if (p.id !== 'h' && p.alive && Array.isArray(p.pos)) L.push({ x: p.pos[0], z: p.pos[2] }); return L; }, dist = p => Math.min(...jog().map(q => Math.hypot(p.x - q.x, p.z - q.z)));
  for (const [nome, R] of Object.entries(ROTINA)) if (!dados.sem?.includes(nome)) G.set(nome, { nome, tipo: 'gente', R, i: 0, t: R[0][4] * (.3 + Math.random() * .7), p0: new V3(R[0][0], 0, R[0][1]), a: null, L: [], fixo: null, get pos() { return this.a?.vivo ? this.a.pos : this.p0; } });
  const V = {
    G, h, dist, get livre() { return !ocupado; }, quem: n => G.get(n), c: k => v['c_' + k] ||= {}, resolvido: k => h.resolvidos.includes(k), aberto: k => !!v['ab_' + k] && !h.resolvidos.includes(k), get feitos() { return Object.keys(casos).filter(V.resolvido).length; }, facil: h.dif === 0, dificil: h.dif === 2,
    // assunto de um caso com um morador: gen() roda a conversa; se() diz quando existe. Devolve quem apaga
    assunto(nome, caso, gen, se) { const o = { caso, gen, se }; G.get(nome).L.push(o); return () => { const L = G.get(nome).L, i = L.indexOf(o); if (i >= 0) L.splice(i, 1); }; },
    prende(nome, p) { const g = G.get(nome); g.fixo = p || null; g.t = 0; if (p && g.a && dist(g.a.pos) > 14) { M.atores.tira(g.a); g.a = null; } /* longe dos olhos, já aparece no lugar novo */ if (p && !g.a?.vivo) g.p0.set(p[0], 0, p[1]); },
    // prova de um caso: id marca em c_caso; antes de o caso abrir também vale (o Dan guarda a observação)
    prova(caso, id, pos, falas, op = {}) { const c = V.c(caso); if (c[id] && !op.repete || V.resolvido(caso)) return; h.paralelo((function* () { do { yield h.usar(pos, { txt: op.txt || 'ui.examinar', rot: () => V.aberto(caso) && !op.txt ? h.t('ui.examinar') + ' · ' + h.t(casos[caso].nome) : '', raio: op.raio || 2.8, alt: op.alt ?? .5, cone: op.cone ?? .7, se: () => !V.resolvido(caso) && (!op.se || op.se()) }); if (op.gen) yield* op.gen(); else yield h.fala(falas); if (!V.aberto(caso) && !c[id] && !op.abre) yield h.diz('p1.v.guarda'); c[id] = 1; if (op.pista) h.pista(op.pista); if (op.abre && !v['ab_' + caso]) V.abre(caso); else V.toca(caso); h.guarda(); } while (op.repete && !h.robo); })()); },
    abre(caso) { if (v['ab_' + caso] || V.resolvido(caso)) return; h.aberto(caso, casos[caso].nome); if (!V.aberto(v.ativo)) v.ativo = caso; V.mostra(); h.guarda(); },
    toca(caso) { if (V.aberto(caso)) v.ativo = caso; V.mostra(); }, // mexeu num caso: ele passa a ser o ativo
    segue(caso) { v.ativo = caso; V.mostra(); },
    *fecha(caso) { yield h.resolvido(caso, casos[caso].nome); if (v.ativo === caso) v.ativo = Object.keys(casos).find(V.aberto) || ''; V.mostra(); h.guarda(); },
    mostra() { const ab = Object.keys(casos).filter(V.aberto), at = V.aberto(v.ativo) ? v.ativo : ''; if (at) { h.objetivo(casos[at].obj(V), casos[at].nome, ab.length > 1 ? [[h.t(ab.length > 2 ? 'p1.o.outros' : 'p1.o.outro').replace('#', ab.length - 1), false]] : []); h.pensar(casos[at].pensar?.(V)); } else dados.livre(V); M.focos = {}; },
  };
  if (!dados.mudo) M.casos = { V, lista: () => Object.keys(casos).filter(k => v['ab_' + k] || V.resolvido(k)).map(k => ({ id: k, nome: h.t(casos[k].nome), feito: V.resolvido(k), ativo: v.ativo === k, obj: V.resolvido(k) ? '' : h.t(casos[k].obj(V)), pistas: casos[k].pistas.filter(p => h.hist.pistas.includes(p)).map(h.t) })), segue: V.segue };
  // ---------- conversa ----------
  const comum = g => { const L = (dados.falas[g.nome] || []).find(([se, id]) => !h.hist.falas.includes([].concat(id)[0]) && se(V)); if (L) return [].concat(L[1]); const P = dados.padrao[g.nome]; if (!P) return null; g.n = (g.n ?? -1) + 1; return [P[g.n % P.length]]; };
  const temas = g => g.L.filter(o => !o.se || o.se());
  if (!dados.mudo) for (const g of G.values()) h.paralelo((function* () {
    for (;;) {
      if (h.robo) yield h.ate(() => temas(g).length && !ocupado);
      yield h.usar(g, { txt: 'ui.falar', raio: 3.1, alt: g.nome === 'Duda' ? .9 : 1.3, se: () => !ocupado && !g.mudo });
      ocupado = true; if (tPar > 0) M.hud.legLimpa(); /* quem fala com o Dan cala a conversa dos outros */ const a = g.a, antes = a && [a.modo, a.dest]; if (a?.vivo && a.pose !== 'domino' && a.pose !== 'sentado') { a.modo = 'olha'; a.pose = 'conversa'; } const T = temas(g); let o = T[0];
      if (T.length > 1 && !h.robo) { const op = [...new Set(T.map(t => t.caso))].slice(0, 5), i = yield h.escolher('p1.v.sobre', [...op.map(c => c ? casos[c].nome : 'p1.v.novidade'), 'p1.v.papo']); o = i < op.length ? T.find(t => t.caso === op[i]) : null; }
      if (o) { yield* o.gen(); if (o.caso) V.toca(o.caso); h.guarda(); } else { const f = comum(g); if (f) yield h.fala(f); }
      ocupado = false; if (a?.vivo && g.a === a) { if (antes[0] === 'vai') a.modo = 'vai'; else a.modo = 'olha'; g.volta = 5; } yield h.espera(.25);
    } })());
  // ---------- rotina: anda quem está à vista, os outros mudam de lugar sozinhos ----------
  h.paralelo((function* () { let t = 0; for (;;) { yield; if (h.robo) { for (const g of G.values()) if (g.fixo) g.p0.set(g.fixo[0], 0, g.fixo[1]); } if ((t -= h.dt) > 0) continue; t = .3;
    const P = [...G.values()].map(g => ({ g, d: dist(g.pos) + (NOVATO(g.nome) ? 7 : 0) })).sort((a, b) => a.d - b.d); let n = 0; const cabe = HIST.maxAtores - 3, lim = Math.min(MAX, cabe);
    for (const { g, d } of P) { const a = g.a, quer = d < (a ? SOME : PERTO) && n < lim; if (quer) n++; if (a && (!quer || !a.vivo)) { if (d > 16 || !a.vivo) { if (g.fixo) g.p0.set(g.fixo[0], 0, g.fixo[1]); else { g.p0.copy(a.pos); g.p0.y = 0; } M.atores.tira(a); g.a = null; } } }
    for (const { g, d } of P) { if (g.a || d > PERTO || [...G.values()].filter(x => x.a).length >= lim) continue; const s = g.fixo || g.R[g.i]; g.a = h.npc(g.nome, [g.p0.x, g.p0.z], { escala: ESC[g.nome], olha: g.fixo ? g.fixo.slice(2, 4) : [s[2], s[3]] }); g.a.yaw0 = g.a.yaw; g.rumo = ''; break; } // um boneco por vez: sem engasgo
    for (const g of G.values()) { const a = g.a, s = g.fixo || g.R[g.i]; if (g.guia) continue; if (!a) { if (!g.fixo && s[4] && (g.t -= .3) <= 0) { g.i = (g.i + 1) % g.R.length; g.t = g.R[g.i][4]; g.p0.set(g.R[g.i][0], 0, g.R[g.i][1]); } continue; } if (ocupado && a.modo === 'olha') continue; if (g.volta > 0) { g.volta -= .3; continue; }
      const long = Math.hypot(a.pos.x - s[0], a.pos.z - s[1]) > 1.1; if (long) { if (a.pose) a.pose = ''; if (a.modo !== 'vai' || g.rumo !== s[0] + ',' + s[1]) { g.rumo = s[0] + ',' + s[1]; M.atores.vai(a, [s[0], s[1]], g.nome === 'Corredor'); } continue; }
      const pose = s[5] || '', fixa = pose === 'domino' || pose === 'sentado' || pose === 'corta'; if (a.pose !== pose) a.pose = pose; if (fixa) { a.pos.x = s[0]; a.pos.z = s[1]; } /* senta no banco, não ao lado */ if (dist(a.pos) < 4.2 && !fixa) { a.modo = 'olha'; if (pose !== 'cruza' && pose !== 'costas' && pose !== 'bolso' && dist(a.pos) < 2.6) a.pose = 'conversa'; } else { a.modo = 'parado'; a.yaw = a.yaw0 = Math.atan2(-(s[2] - a.pos.x), -(s[3] - a.pos.z)); } if (!g.fixo && s[4] && (g.t -= .3) <= 0) { g.i = (g.i + 1) % g.R.length; g.t = g.R[g.i][4]; } } } })());
  // ---------- eles conversam entre si: passa quem quiser ouvir ----------
  h.paralelo((function* () { for (;;) { yield h.espera(1); if (h.robo || dados.mudo) return; if (ocupado || (tPar -= 1) > 0 || M.dlg || M.esc || M.nota) continue; const L = dados.pares.filter(p => { const [a, b] = p.quem.map(n => G.get(n)); return a.a && b.a && !h.hist.falas.includes(p.ids[0]) && (!p.se || p.se(V)) && a.a.modo !== 'vai' && Math.hypot(a.pos.x - b.pos.x, a.pos.z - b.pos.z) < 10.5 && Math.min(dist(a.pos), dist(b.pos)) < 9; }); if (!L.length) continue; tPar = 9; const Q = L[0].quem.map(n => G.get(n)), r = yield h.qualquer([h.diz(L[0].ids), h.ate(() => ocupado || Math.min(...Q.map(g => dist(g.pos))) > 13)]); if (r[1] && !ocupado) M.hud.legLimpa(); /* foi embora: a conversa fica para trás */ } })());
  return V;
}
// só a vida da rua, sem conversa nem caso: para as cenas em que o jogador tem outra coisa a fazer
export const ruaViva = (h, sem) => h.robo ? null : vila(h, { mudo: true, sem, falas: {}, padrao: {}, pares: [], casos: {}, livre() {} });
