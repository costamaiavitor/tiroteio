// Mecânicas da Parte SETE que a regra geral do jogador simulado não resolve: a fila do serviço, escutar sem olhar, placas, pratos, lotes, taças, a placa da voz,
// a plateia, os atiradores de telhado, a busca no gelo, a luta de faca, a Madame Vidro e os agentes da LA. Tudo pelas teclas.
// Decide só pelo que uma pessoa vê ou ouve: ator só com J.ve() (e desenhado), texto do objetivo, da lista, das barras, dos botões, legenda de som e de fala, malha à vista.
// Não lê M.vars, campo de IA nem fórmula da parte. Erra de propósito às vezes (resposta, placa, prato, taça, contagem, hora da esquiva), com a sorte de J.rnd.
// Cenários que mudam o jogo (HIST_CENARIO); `jogador` é só deste arquivo: { casos: false } ignora os casos, { grito: 0|1|2 } fixa o comprador do terraço e acerta a frase (sem ele, sorteia), { grito: 9 } não grita com ninguém:
//   {"escolha":"C","casos":{"dentinhoHesita":true},"resolvidos":["p6.cao"],"jogador":{"grito":0}}   os três casos, granadas do Dentinho, colete e granada do Coronel, Célia na gaiola, escolta até a Rocha, o cão no barraco
//   {"escolha":"B","jogador":{"casos":false,"grito":2}}   sem casos: capanga nos bastidores no lugar do Nilo, sem colete, luz do Barão no telhado, gaiola vazia, os três agentes e o helicóptero
//   {"escolha":"A","deducao":["p6"],"jogador":{"grito":1}}   os três casos, suspeita mais lenta, o beco fechado da Dona Iolanda, a Célia no fone e o carro
// Ajudas comuns: entram no texto de cada `passo`, porque ele roda na página e não enxerga este arquivo.
const AJUDA = `
  const me = M.api.me, tx = id => M.tx(id), O = M.objetivo, D = (x, z) => Math.hypot(x - me.pos.x, z - me.pos.z), cfg = M.hist.jogador || {};
  if (!J.viu) { J.viu = {}; const H = M.hud, anota = t => { (J.viu[t] ||= []).push(J.t); }; // o que apareceu na tela fica na memória, como fica na de quem joga
    for (const [n, i] of [['som', 0], ['legenda', 1]]) { const f = H[n]; H[n] = (...a) => { anota(a[i]); return f.apply(H, a); }; } for (const n of ['dialogo', 'nota']) { const f = H[n]; H[n] = d => { if (d) anota(d.txt); return f.call(H, d); }; }
    const q = J.quadro; J.quadro = (dt, p) => { J.mt = M.morto ? (J.mt || 0) + dt : 0; if (J.mt > 1.5) { J.mt = 0; J.k = null; J.log.push('morreu em ' + M.etapa.id + ' ' + M.objetivo); window.__T.inputUp(J.cod('fire')); M.acao('fire'); return; } q(dt, p); }; } // na tela de morte, aperta para voltar
  if (!J.k || J.k.et !== M.etapa.id) { for (const t of ['back', 'left', 'right', 'sprint', 'crouch', 'use']) J.tecla(t, false); J.k = { et: M.etapa.id, t0: J.t }; } const K = J.k;
  const ult = id => J.viu[tx(id)]?.at(-1) ?? -99, ouvi = (id, s = 1e9) => J.t - ult(id) < s && ult(id) > -99, desde = (id, t) => ult(id) >= t, azar = (k, p) => (J.az ||= {})[k] ??= J.rnd() + .5 < p;
  const falta = () => [...document.querySelectorAll('#hsObj li')].filter(e => !e.classList.contains('ok')).map(e => e.textContent), barra = id => [...document.querySelectorAll('#hs .hsb')].map(b => b.textContent).find(t => t.includes(tx(id)));
  const pts = (id, f) => J.usaveis().filter(o => o.txt === tx(id)).map(o => ({ ...o, d: D(o.p.x, o.p.z) })).filter(o => !f || f(o)).sort((a, b) => a.d - b.d), perto = (x, z, r) => o => Math.hypot(o.p.x - x, o.p.z - z) < r;
  const usa = o => { if (!o) return false; const p = o.p; if (M.uso === o.u) { J.para(); J.mira(p.x, p.y, p.z, dt, .1); if (o.u.segura) J.tecla('use', true); else J.toque('use', .6); K.esp = 0; return true; } if (K.alvo !== o.u) { K.alvo = o.u; K.esp = 0; } J.tecla('use', false);
    const lim = Math.max(.7, Math.min((o.u.raio || 2.4) - .7, 1.9) - Math.floor((K.esp || 0) / 1.2) * .3); if (o.d < lim) { J.para(); J.mira(p.x, p.y, p.z, dt, .1); K.esp += dt; } else J.anda(p.x, p.z, dt, { raio: .4 }); return true; };
  const vai = (x, z, raio = .5) => { J.tecla('use', false); return J.anda(x, z, dt, { raio }); }, fica = () => { J.tecla('use', false); J.para(); return true; };
  const vejo = a => !!a && a.g?.visible !== false && J.ve(a.pos.x, a.pos.y + 1.2, a.pos.z), dA = a => D(a.pos.x, a.pos.z), gente = n => M.atores.L.filter(a => a.vivo && a.nome === n && vejo(a)).sort((a, b) => dA(a) - dA(b))[0], maus = f => M.atores.vivos().filter(a => a.faccao !== 'neutro' && a.faccao !== 'amigo' && !a.essencial && vejo(a) && (!f || f(a))).sort((a, b) => dA(a) - dA(b));
  const falaCom = (n, x, z) => { const a = gente(n), o = a && pts('ui.falar', perto(a.pos.x, a.pos.z, .8))[0]; if (o) return usa(o); vai(x, z, 1); return true; }; // vai até onde a pessoa costuma estar e procura com os olhos
  const facada = a => { const t = ult('p7.s.golpe'), dt0 = J.t - t, atrasa = azar('esq' + t.toFixed(1), .15) ? .35 : 0; J.mira(a.pos.x, a.pos.y + 1.2, a.pos.z, dt); // ouve o golpe armado, sai do lado, espera passar e ataca
    if (dt0 > .22 + atrasa && dt0 < .75) { J.tecla('fwd', false); J.tecla('back', true); J.tecla('left', true); return true; } J.tecla('back', false); J.tecla('left', false); const aberto = dt0 >= .75 && dt0 < 1.6; J.tecla('fwd', dA(a) > 1.5 && (aberto || dA(a) > 2.4 || !!a.arma && a.arma !== 'knife')); if (dA(a) < 2.2 && (aberto || dt0 > 3)) J.toque('fire', .25); return true; };
`;
const com = f => ({ toString: () => `(J, M, dt) => {${AJUDA} if (M.digita || M.painel) return false; return (${f})(); }` });
// responde pelo texto dos botões. Para cada pergunta: a resposta certa, o que precisa ter ouvido para saber (senão chuta) e a chance de errar na primeira vez
const SABE = {
  'p7.fi.p1': ['p7.fi.o2', ['p7.fi.r1', 'p7.fi.r3'], .1], 'p7.fi.p2': ['p7.fi.f3', ['p7.fi.r2'], .1],
  'p7.pl.p0': ['p7.pl.bv', ['p7.c1.1', 'p7.c1.4'], .2], 'p7.pl.p1': ['p7.pl.ip', ['p7.c1.2'], .2], 'p7.pl.p2': ['p7.pl.rt', ['p7.c2.1'], .2], 'p7.pl.p3': ['p7.pl.oe', ['p7.c2.2'], .2], 'p7.pl.p4': ['p7.pl.la', ['p7.c1.3'], .1],
  'p7.la.p1': ['p7.la.p1b', [], .2], 'p7.la.p2': ['p7.la.p2a', [], .2], 'p7.la.p3': ['p7.la.p3c', [], .2], 'p7.la.p4': ['p7.la.p4b', [], .2],
  'p7.vd.p1': ['p7.vd.p1c', [], .2], 'p7.vd.p2': ['p7.vd.p2a', [], .2], 'p7.vd.p3': ['p7.vd.p3b', [], .2], 'p7.vd.p4': ['p7.vd.p4c', [], .3],
};
const responde = { toString: () => `M => { const J = window.__J, tx = id => M.tx(id), S = ${JSON.stringify(SABE)}; if (J.esq === M.esc) return J.vai7; J.esq = M.esc; const P = document.querySelector('#hsEsc p')?.textContent || '', B = [...document.querySelectorAll('#hsEsc button')].map(b => b.textContent), acha = id => B.findIndex(t => t.includes(tx(id))), viu = id => !!J.viu?.[tx(id)], N = J.nEsc ||= {}, n = N[P] = (N[P] ?? -1) + 1, sorte = () => Math.floor((J.rnd() + .5) * B.length) % B.length;
  const pensa = () => { const q = Object.keys(S).find(q => P === tx(q)); if (q) { const [c, ouvidos, erra] = S[q], i = acha(c); if (ouvidos.length && !ouvidos.some(viu)) return sorte(); if (!n && J.rnd() + .5 < erra) return sorte(); return i < 0 ? Math.max(0, acha('p7.pl.nao')) : i; }
    if (acha('ui.sv.vai') >= 0) return acha('ui.sv.vai'); if (P === tx('p7.pr.p')) { const i = Math.max(0, acha(J.k.prato || 'p7.pr.d0')); return !n && J.rnd() + .5 < .3 ? sorte() : i; }
    if (P === tx('p7.lo.rp')) { const i = (J.k.badala || 3) - 3 - (!n && J.rnd() + .5 < .4 ? 1 : 0); return Math.max(0, Math.min(3, i)); } if (P === tx('p7.lo.fp')) return n % 3; if (P === tx('p7.pg.q')) return Math.max(0, acha(J.k.frase || 'p7.pg.f1')); return n % B.length; };
  return J.vai7 = Math.max(0, pensa()); }` };
const E = (f, op = {}) => ({ passo: com(f), escolhe: responde, max: 1500, travou: 200, ...op });
export default {
  chegada: E(() => { // olha os garçons da casa entrarem, pega o avental que combina com o que o gerente elogia, e entra
    if (O !== 'p7.o.fila') return false; const sabe = ouvi('p7.fi.g1'), tudo = sabe && ouvi('p7.fi.r2') && (ouvi('p7.fi.r1') || ouvi('p7.fi.r3'));
    const pego = [['p7.fi.a0', 0], ['p7.fi.a1', 1], ['p7.fi.a2', 2]].map(([id, i]) => [ult(id), i]).sort((a, b) => b[0] - a[0])[0], mao = pego[0] > Math.max(-90, ult('p7.fi.errav')) ? pego[1] : -1, V = pts('p7.u.avental').sort((a, b) => a.p.x - b.p.x);
    if (mao < 0 || sabe && mao !== 1) { if (!V.length) return fica(); K.tenta ??= azar('avental', .4) ? 0 : 1; if (ouvi('p7.fi.errav') || sabe && mao >= 0) K.tenta = 1; /* já ouviu o gerente: troca o que pegou errado */ if (!sabe && !azar('pressa', .3)) { if (vai(8, -21.6)) J.mira(12, 1.5, -23.4, dt, .1); return true; } return usa(V.find(o => Math.abs(o.p.x - [5.6, 7.4, 9.2][K.tenta]) < .5)) || fica(); }
    if (!tudo && !azar('pressa2', .3)) { if (vai(8, -21.6)) J.mira(12, 1.5, -23.4, dt, .1); return true; } return usa(pts('p7.u.entrar')[0]) || fica();
  }),
  garcom: E(() => {
    const casos = cfg.casos !== false;
    if (barra('p7.b.disfarca')) { J.tecla('crouch', false); return usa(pts('p7.u.derruba')[0]) || usa(pts('p7.u.copos')[0]) || fica(); }
    if (O === 'p7.o.escuta') { // chega perto da mesa que falta e olha para outro lado; na primeira, encara um pouco antes de lembrar da regra
      const F = falta(), c = [['p7.o.c1', -8, 7.4, -8, 20, -8, 3.5], ['p7.o.c2', 8, 6.6, 8, 20, 8, 3.5], ['p7.o.c3', 4.6, 8, -8, 8, 7, 9.6]].find(c => F.includes(tx(c[0]))); if (!c) return fica(); if (!vai(c[1], c[2])) return true;
      if (K.mesa !== c[0]) { K.mesa = c[0]; K.mesaT = J.t; } const encara = c[0] === 'p7.o.c1' && J.t - K.mesaT < 2.5; J.mira(encara ? c[5] : c[3], 1.5, encara ? c[6] : c[4], dt, .1); return true; }
    if (O === 'p7.o.gerente') return falaCom('Gerente', J.t % 24 < 12 ? -8 : 1, 10.4);
    if (O === 'p7.o.placas' || O === 'p7.o.sobra') return usa(pts('p7.u.placa')[0] || pts('p7.u.poltrona')[0]) || fica();
    if (O === 'p7.o.vidro0') return falaCom('Madame Vidro', 4.6, 8.4);
    if (O === 'p7.o.tacas') { // pega uma, testa no lustre e no carrinho, devolve as que não servem; a troca de lugar da Madame zera o que se sabia
      if (ult('p7.tv.err') !== K.nerr) { K.nerr = ult('p7.tv.err'); K.i = Math.floor((J.rnd() + .5) * 3); K.pega = 1e9; } const T = ['p7.u.te', 'p7.u.tm', 'p7.u.td'], dev = pts('p7.u.tdev')[0], frente = o => { if (!o) return fica(); if (M.uso !== o.u && D(o.p.x, 11.5) > .35) { vai(o.p.x, 11.5, .3); return true; } return usa(o); }; // de frente para a mesa a mira separa uma taça da outra
      if (!dev) { K.pega = J.t; K.solta = 0; return frente(pts(T[K.i % 3])[0]); } if (K.solta) return frente(dev); const larga = () => { K.solta = 1; K.i++; return true; };
      if (desde('p7.tv.a0', K.pega) || desde('p7.tv.e0', K.pega)) return larga(); if (!desde('p7.tv.a1', K.pega)) return usa(pts('p7.u.tl')[0]) || fica(); if (!desde('p7.tv.4', K.pega) && !(!ouvi('p7.tv.err') && azar('so1', .35))) return usa(pts('p7.u.tc')[0]) || fica(); return usa(pts('p7.u.tv')[0]) || fica(); }
    if (O !== 'p7.o.sino') return false;
    if (casos && !ouvi('p7.pr.f3')) { // a comanda do Nilo: hotéis, exército, cartola
      if (!ouvi('p7.pr.4')) return falaCom('Nilo', -17.4, 2.6); const p = [['p7.pr.i1', 'p7.pr.d0', 'Dona Iolanda', -6.6, 5.4], ['p7.pr.c1', 'p7.pr.d1', 'Coronel Ramiro', 6.6, 5.4], ['p7.pr.b1', 'p7.pr.d2', 'Barão Valença', -9.4, 5.4]].find(p => !ouvi(p[0])); if (!p) return falaCom('Nilo', -17.4, 2.6); K.prato = p[1];
      const s = pts('p7.u.serve'); if (!s.length) return usa(pts('p7.u.prato')[0]) || fica(); const a = gente(p[2]), o = a && s.find(perto(a.pos.x, a.pos.z, .5)); if (o) return usa(o); vai(p[3], p[4], .5); return true; }
    if (casos && !ouvi('p7.lo.fim2')) { // cinco lotes: a gaiola antes do diário, porque é nela que está o ano
      if (!ouvi('p7.lo.0')) { vai(16, 2); return true; }
      if (!ouvi('p7.lo.g2')) { if (!ouvi('p7.lo.g0')) return usa(pts('ui.examinar', perto(21.4, 5, 1))[0]) || fica(); if (!K.ag) { if (vai(21.4, 3.2, .45)) K.ag = 1; return true; } J.para(); J.tecla('crouch', true); J.mira(21.4, .7, 5, dt, .1); if (M.uso?.txt === tx('p7.u.debaixo')) J.toque('use', .6); return true; } if (K.ag) { K.ag = 0; J.tecla('crouch', false); }
      if (!ouvi('p7.lo.q2')) { if (ouvi('p7.lo.q0') && K.lant !== ult('p7.lo.q0')) { K.lant = ult('p7.lo.q0'); J.toque('flashlight', 1); return true; } return usa(pts('ui.examinar', perto(16.5, -6.6, 1))[0]) || fica(); }
      if (!ouvi('p7.lo.d1')) return usa(pts('ui.examinar', perto(21.6, -4.6, 1))[0]) || fica(); if (!ouvi('p7.lo.f2b')) return usa(pts('p7.u.frasco')[0]) || fica();
      const s = [...document.querySelectorAll('#hsSom span')].map(e => e.textContent).filter(t => t.includes(tx('p7.s.badala'))).map(t => +/: (\d)/.exec(t)?.[1]).filter(Boolean); if (s.length) K.badala = Math.max(...s); if (!ouvi('p7.lo.r2')) return usa(pts('p7.u.corda')[0]) || fica(); return fica(); }
    return usa(pts('p7.u.sino')[0]) || fica();
  }, { travou: 300 }),
  leilao: E(() => { // o leiloeiro canta o lance; a mão de quem deu o lance diz se é sério
    if (O !== 'p7.o.mao') return false; J.para(); const L = Math.max(ult('p7.mp.lb'), ult('p7.mp.li'), ult('p7.mp.lc')); if (L < 0) return true; if (L !== K.L) { K.L = L; K.fez = 0; K.cedo = J.rnd() + .5 < .15; } const nao = desde('p7.s.cartola', L) || desde('p7.s.leque', L), sim = desde('p7.s.medalha', L), t = J.t - L;
    if (!K.fez && (K.cedo && t > .9 || !nao && (sim && t > 1.8 || t > 3.2)) && J.toque('use', 1)) K.fez = 1; return true;
  }),
  corrida: E(() => {
    if (O === 'p7.o.plateia') { if (cfg.grito === 9) return fica(); const Q = [['Coronel Ramiro', 'p7.pg.f1'], ['Dona Iolanda', 'p7.pg.f2'], ['Barão Valença', 'p7.pg.f3']], i = cfg.grito ?? (K.quem ??= Math.floor((J.rnd() + .5) * 3)); K.frase = Q[cfg.grito == null && azar('grito', .25) ? (i + 1) % 3 : i][1];
      const a = gente(Q[i][0]), o = a && pts('p7.u.grita', perto(a.pos.x, a.pos.z, .8))[0]; if (!o) { vai(20, -9.6); return true; } if (D(o.p.x, -9.6) > .6 && !K.pg) { vai(o.p.x, -9.6); return true; } K.pg = 1; J.para(); J.mira(o.p.x, o.p.y, o.p.z, dt, .1); if (M.uso === o.u) J.toque('use', .6); return true; }
    for (const t of ['left', 'right']) if (O !== 'p7.o.telhado') J.tecla(t, false); if (O !== 'p7.o.telhado') return false;
    const G = M.api.G, a = maus(a => a.pos.y > 3)[0], F = [[4, 2], [-4, -4], [0, 8], [12, 0], [-6, -8], [6, 10], [-14, -8]]; // sem ninguém à vista, muda de ponto e olha de novo
    if (a) { K.duelo ??= J.t; if (J.t - K.duelo > 15) { K.duelo = null; K.foge = J.t + 5; K.p = (K.p ?? 0) + 1; } } else if (!K.foge || J.t > K.foge) K.duelo = null; /* 15 s atirando dali sem derrubar: troca de lugar */
    if (!a || J.t < K.foge) { for (const t of ['left', 'right']) J.tecla(t, false); J.solta(); K.v = 0; K.p ??= 0; const f = F[K.p % F.length]; if (vai(f[0], f[1], .6)) { K.olhaT ??= J.t; me.yaw += dt * 2; if (J.t - K.olhaT > 3.2) { K.olhaT = null; K.p++; } } return true; }
    let brilho = 0; for (const g of M.api.scene.children) if (g.visible && g.children.length === 1 && g.children[0].isMesh && g.children[0].material.color?.getHex() === 0xffffff && Math.hypot(g.position.x - a.pos.x, g.position.z - a.pos.z) < 2) brilho = Math.max(brilho, g.scale.x); // o reflexo da luneta, do tamanho que aparece
    J.para(); K.olhaT = null; if (G.ammo[G.cur]?.mag <= 0) J.toque('reload', 1.5); const ok = J.mira(a.pos.x, a.pos.y + 1.15, a.pos.z, dt, .012); if (brilho > 1.4) { J.solta(); const l = Math.floor(J.t / .9) % 2; J.tecla('left', !!l); J.tecla('right', !l); return true; } J.tecla('left', false); J.tecla('right', false);
    const luneta = ['awp', 'scout', 'aug2', 'sg553'].includes(G.cur); if (luneta && !G.scope && !G.rezoom) J.toque('aim', .5); else if (ok) J.toque('fire', luneta ? 1.6 : .35); return true;
  }, { travou: 240 }),
  fundos: E(() => {
    const g = maus()[0]; if (g) { J.tecla('use', false); if (dA(g) > 3) { vai(g.pos.x, g.pos.z, 1.2); return true; } return facada(g); } for (const t of ['back', 'left']) J.tecla(t, false); if (O !== 'p7.o.palco' && O !== 'p7.o.dose') return false;
    if (cfg.casos !== false) { const L = [['p7.la.f2', -2, -14.6], ['p7.la.f1', -16, -15.4], ['p7.la.f3', 14.4, -13.4]], S = pts('p7.u.procura');
      if (O === 'p7.o.palco' && !ouvi('p7.la.6')) return usa(pts('p7.u.som')[0]) || fica();
      if (O === 'p7.o.dose') { const s = L.find(s => !ouvi(s[0])); if (!s) return fica(); if (K.sala !== s[0]) { K.sala = s[0]; K.dentro = 0; K.chuta = J.rnd() + .5 < .3; K.foi = []; K.o = null; } if (!K.dentro) { if (vai(s[1], s[2], .7)) K.dentro = J.t; return true; }
        const aqui = S.filter(perto(s[1], s[2], 9.3)).filter(o => { const k = Math.min(1, .5 / (o.d || 1)); return o.d < 3 || J.ve(o.p.x, o.p.y + .3, o.p.z) || J.ve(o.p.x + (me.pos.x - o.p.x) * k, o.p.y + .3, o.p.z + (me.pos.z - o.p.z) * k); }) /* a frente do móvel, não o miolo dele */; let gota = null; for (const q of M.api.scene.children) if (q.visible && q.children.length && q.children.length < 5) for (const m of q.children) if (m.isMesh && m.visible && m.material.color?.getHex() === 0x9fe0ff) { const w = m.getWorldPosition(new M.api.THREE.Vector3()); if (J.ve(w.x, w.y, w.z) && D(w.x, w.z) < 9) gota = w; } // a gota brilha na frente do esconderijo
        if (K.o && !S.some(o => o.u === K.o)) { K.foi.push(K.o); K.o = null; K.chuta = false; } if (!K.o) { let novo = aqui.filter(o => !K.foi.includes(o.u)); if (!novo.length) { K.gira ??= J.t; if (J.t - K.gira > 5) { K.gira = null; if (K.volta) K.foi = []; K.volta = !K.volta; K.dentro = 0; return true; } } else K.gira = null; /* não vê mais nada daqui: volta ao meio da sala e olha de novo; na segunda vez, mexe outra vez em tudo */ const c = K.chuta ? novo[0] : gota ? novo.sort((a, b) => Math.hypot(a.p.x - gota.x, a.p.z - gota.z) - Math.hypot(b.p.x - gota.x, b.p.z - gota.z))[0] : J.t - K.dentro > 3 ? novo[0] : null; if (!c) { me.yaw += dt * 2; return fica(); } K.o = c.u; } return usa(S.find(o => o.u === K.o)) || fica(); }
      if (!ouvi('p7.ca.2')) { const c = pts('ui.examinar', perto(-18, -19.2, 1))[0]; if (c) return usa(c); } }
    return usa(pts('p7.u.palco')[0]) || fica();
  }, { travou: 240 }),
  palco: E(() => { if (O === 'p7.o.corda') { J.solta(); J.tecla('crouch', false); for (const t of ['back', 'left']) J.tecla(t, false); const o = pts('p7.u.corda2')[0]; if (!o) return fica(); if (M.uso === o.u) { J.para(); J.mira(o.p.x, o.p.y, o.p.z, dt, .1); J.tecla('use', true); } else if (J.direto(-5.6, -5.4, dt, false, .3)) J.mira(o.p.x, o.p.y, o.p.z, dt, .1); return true; }
    if (O !== 'p7.o.faca' && O !== 'p7.o.escuro') return false; const escuro = O === 'p7.o.escuro', a = maus(a => !escuro || dA(a) < 5)[0]; if (!a) { for (const t of ['back', 'left', 'fwd']) J.tecla(t, false); J.tecla('crouch', escuro); me.yaw += dt * 1.6; return true; } J.tecla('crouch', escuro && dA(a) > 2.6); return facada(a); }), // no escuro, agacha e espera a máscara aparecer
  vidro: E(() => { if (O !== 'p7.o.vidro') { for (const t of ['back', 'left', 'right', 'sprint']) J.tecla(t, false); J.solta(); if (Math.abs(me.pos.x) > 12.6) { J.anda(Math.sign(me.pos.x) * 11.5, me.pos.x > 0 ? 2 : -2, dt); return true; } /* a luta pode acabar na sala dos lotes ou na cozinha: primeiro sai pela porta */ const o = O === 'p7.o.pega' && pts('p7.u.dose')[0]; if (o) { if (M.uso === o.u) return usa(o); J.direto(o.p.x, o.p.z, dt, false, .8); if (o.d < 1.6) { J.para(); J.mira(o.p.x, o.p.y, o.p.z, dt, .1); } return true; } /* no palco é linha reta */ return false; } const a = gente('Madame Vidro'), G = M.api.G, lance = Math.max(ult('p7.vd.la'), ult('p7.vd.lr')), spray = ult('p7.s.spray');
    if (a && lance > spray && J.t - lance > .3) { for (const t of ['back', 'left', 'right', 'fwd']) J.tecla(t, false); if (G.ammo[G.cur]?.mag <= 0) J.toque('reload', 1.5); J.atira(a.pos.x, a.pos.y + 1.2, a.pos.z, dt, 4); return true; } // virou a cabeça: atira
    J.solta(); J.tecla('fwd', false); if (a) J.mira(a.pos.x, 1.4, a.pos.z, dt); else J.mira(0, 1.4, 2, dt); J.tecla('back', !!a); const l = Math.floor(J.t / 2) % 2; J.tecla('left', !!l); J.tecla('right', !l); if (barra('p7.b.lance') && barra('p7.b.lance') !== tx('p7.b.lance')) J.toque('mark', 1.2); return true; }, { travou: 200 }),
  saida: E(() => { if (O !== 'p7.o.heli') return false; const L = maus(); if (L.length) { J.luta(dt, L); return true; } J.solta(); const F = [[6, -10.6], [0, -11.4], [-4, -14], [8, -15]]; K.p ??= 0; if (vai(...F[K.p % 4], .7)) { K.olhaT ??= J.t; me.yaw += dt * 2; if (J.t - K.olhaT > 3) { K.olhaT = null; K.p++; } } return true; }),
  barraco: E(() => false),
};
