// Desafios do Faísca (§9.4, item 5): um por mapa, só para quem quer. Rodam como "treino": nunca mexem no checkpoint nem no progresso.
// Os lugares saem do próprio chão do mapa (alcançável a pé do nascimento), sempre os mesmos para cada desafio.
import { HIST } from '../../historia_config.js';
import { criaRegiao } from './atores.js';
const D = HIST.desafios;
export const desafio = id => D.lista.find(d => d.id === id);
export const abertos = h => D.lista.filter(d => Math.max(h.vencidas | 0, h.recorde | 0) >= d.parte);
export const medalha = (d, v) => { const L = D.medalhas[d.tipo]; return v <= L[0] ? 3 : v <= L[1] ? 2 : v <= L[2] ? 1 : 0; }; // v: quanto menor, melhor
// n lugares espalhados: cada um é o mais longe possível dos já escolhidos, entre os que têm caminho
export function lugares(api, ini, zumbi, C, n, semente) {
  const w = (C.w || 60) / 2 - 1.5, d = (C.d || 60) / 2 - 1.5, a = D.alcance, R = criaRegiao(api, zumbi ? [ini.x - a, ini.x + a, ini.z - a, ini.z + a] : [Math.max(-w, ini.x - a), Math.min(w, ini.x + a), Math.max(-d, ini.z - a), Math.min(d, ini.z + a)], 1);
  let s = semente; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, x0 = zumbi ? ini.x - a : Math.max(-w, ini.x - a), z0 = zumbi ? ini.z - a : Math.max(-d, ini.z - a), cand = [];
  for (let k = 0; k < 900 && cand.length < 60; k++) { const i = Math.floor(rnd() * R.nx), j = Math.floor(rnd() * R.nz), p = { x: x0 + i, z: z0 + j }; if (R.ok[i * R.nz + j] && Math.hypot(p.x - ini.x, p.z - ini.z) > 5 && R.caminho(ini, p)) cand.push(p); }
  const L = []; while (L.length < n && cand.length) { const nota = p => Math.min(Math.hypot(p.x - ini.x, p.z - ini.z), ...L.map(q => Math.hypot(p.x - q.x, p.z - q.z))); let b = 0; for (let k = 1; k < cand.length; k++) if (nota(cand[k]) > nota(cand[b])) b = k; L.push(cand.splice(b, 1)[0]); }
  let at = ini, m = 0; const F = [...L], ordem = []; while (F.length) { F.sort((p, q) => Math.hypot(p.x - at.x, p.z - at.z) - Math.hypot(q.x - at.x, q.z - at.z)); const p = F.shift(), c = R.caminho(at, p) || [[p.x, p.z]]; let u = [at.x, at.z]; for (const q of c) { m += Math.hypot(q[0] - u[0], q[1] - u[1]); u = q; } ordem.push(p); at = p; }
  return { L: ordem, metros: m };
}
const JOGO = {
  *tempo(h, L, metros) { // derrubar todos os alvos: a nota é tempo ÷ tempo de referência daquele caminho
    h.arma('usp', { equipa: false }); h.arma('mp5'); h.objetivo('df.o.tempo'); const A = poe(h, L), ref = metros / D.passo + L.length * D.porAlvo; let t = 0; h.radar(() => A.filter(a => a.vivo).map(a => [a.o.x, a.o.z, '#ffb020']), D.radar); h.paralelo((function* () { for (;;) { yield; t += h.dt; h.M.hud.relogio(t, h.t('df.b.tempo'), true); } })());
    yield h.alvos(A, A.length, { rot: 'df.b.alvos' }); h.M.hud.relogio(null); return { v: t / ref, txt: `${t.toFixed(1)} s` }; },
  *precisao(h, L) { // cada tiro que não derruba alvo é um erro
    h.arma('deagle'); h.objetivo('df.o.precisao'); let n = 0, faca = 0; const A = poe(h, L, z => { if (z === 'faca') faca++; }), erra = () => Math.max(0, n - (caiu() - Math.min(faca, caiu()))) + faca; /* alvo na faca vale um erro: o desafio é de tiro */ h.regra({ tiro: () => { n++; } }); h.radar(() => A.filter(a => a.vivo).map(a => [a.o.x, a.o.z, '#ffb020']), D.radar); const caiu = () => A.filter(a => !a.vivo).length, max = L.length + D.medalhas.precisao[2] + 1;
    yield () => { if (h.robo) for (const a of A) a.fere(9, 'body'); const e = erra(); h.barra('df', 'df.b.erros', 1 - e / (D.medalhas.precisao[2] + 1), String(e)); return caiu() >= A.length || n >= max && e > D.medalhas.precisao[2] ? { v: 1 } : undefined; }; h.barra('df', '', null); const e = erra() + (A.length - caiu()) * 9; return { v: e, txt: `${erra()} ${h.t(erra() === 1 ? 'df.r.erro' : 'df.r.erros')}` }; },
  *furtivo(h, L) { // pegar as fitas sem ser visto; cada vez visto conta uma
    h.objetivo('df.o.furtivo'); const F = L.slice(0, 3), P = L.slice(3); let visto = 0; h.M.regra.furtivo = true;
    const G = P.slice(0, 4).map((p, i) => { const q = P[(i + 1) % P.length]; return h.capanga([p.x, p.z], { nome: 'Vigia', id: 'dfv' + i, modo: 'ronda', arma: null, ronda: [[p.x, p.z, 1.5], [q.x, q.z, 1.5]], cor: '#3d4a63' }); });
    h.paralelo((function* () { for (;;) { yield; if (G.some(a => a.vivo && a.ve >= 1)) { visto++; h.toca('hsErro'); h.M.hud.barra('df', h.t('df.b.visto'), 1, String(visto), '#ff5a4d'); for (const a of G) a.ve = 0; h.invencivel(true); let t = 0; while (t < 3) { yield; t += h.dt; for (const a of G) a.ve = 0; } } } })());
    for (let i = 0; i < F.length; i++) { const p = F[i], g = h.adereco((g, T) => { const m = new T.Mesh(new T.BoxGeometry(.5, .32, .12), new T.MeshLambertMaterial({ color: 0xffb020, emissive: 0xffb020, emissiveIntensity: .6 })); m.position.set(p.x, 1, p.z); g.add(m); const b = h.malha(.35, .8, .35, 0x3a3f48); b.position.set(p.x, .4, p.z); g.add(b); }), r = h.radar(() => [[p.x, p.z, '#ffb020'], ...G.map(a => [a.pos.x, a.pos.z, '#ff5a4d'])], D.radar); h.som('df.s.fita', [p.x, p.z]); const x = yield h.qualquer([h.usar([p.x, p.z], { txt: 'df.u.fita', alt: 1 }), h.ate(() => visto > D.medalhas.furtivo[2])]); r?.(); g.userData.tira(); if (x[0]) break; h.toca('hsPista'); }
    return { v: visto, txt: `${visto} ${h.t(visto === 1 ? 'df.r.vez' : 'df.r.vezes')}` }; },
};
const poe = (h, L, aoFerir) => L.map((p, i) => h.alvo({ x: p.x, y: 1.35, z: p.z, w: .8, h: 1.4, d: .8, cara: 1, move: i % 3 === 2 ? t => [0, Math.sin(t * 1.6) * .25, 0] : undefined, aoAcertar: z => { h.toca('hsToc'); aoFerir?.(z); } }));
export function parteDesafio(id) {
  const d = desafio(id); if (!d) throw new Error('desafio não existe: ' + id);
  return { n: 'df:' + id, nome: d.nome, elenco: { 'Faísca': { cor: '#c2571f' } }, mapas: { lugar: { base: d.mapa, regime: 'explora', regiao: null } }, etapas: [{ id: 'jogo', ato: 1, mapa: 'lugar', objetivo: 'df.o.' + d.tipo, lugar: 'df.l.' + id, *roda(h) {
    const M = h.M, api = M.api, ini = { x: h.pos.x, z: h.pos.z }, zumbi = !!api.curMap.zombie, { L, metros } = lugares(api, ini, zumbi, api.curMap, D.quantos[d.tipo], d.semente); M.df = { L, metros }; if (d.tipo === 'furtivo') M.atores.regiao([ini.x - D.alcance, ini.x + D.alcance, ini.z - D.alcance, ini.z + D.alcance]);
    yield h.fala(d.parte >= 9 ? ['df.fa.vivo', 'df.fa.' + d.tipo] : ['df.fa.fita', 'df.fa.' + d.tipo]); h.toca('hsBatida'); const r = yield* JOGO[d.tipo](h, L, metros), m = medalha(d, r.v), antes = M.hist.medalhas[id] | 0; let xp = 0;
    if (M.recibos()) for (let k = 1; k <= m; k++) if (!M.hist.pago[`df.${id}.${k}`]) { M.hist.pago[`df.${id}.${k}`] = 1; xp += D.xp[k - 1]; } if (m > antes) M.hist.medalhas[id] = m; M.grava(); if (xp) M.pagaXP(xp);
    if (m) { h.toca('hsCarimbo'); M.hud.carimbo(h.t('df.m.' + m), r.txt); yield h.apos(1.6); M.hud.meio(); } yield h.fala('df.f.' + m); M.menu.desafioFim({ d, m, txt: r.txt, xp, melhor: Math.max(m, antes) }); M.para('fim'); M.fimParte = true; for (;;) yield; } }] };
}
