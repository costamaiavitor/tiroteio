// Mecânicas da Parte DOZE que a regra geral do jogador simulado não resolve: marcar agentes, o impostor, o laboratório que vira, o painel, o Galdino, o quarto, o acervo, a defesa, o julgamento, o chefe e a antena.
// Tudo pelas teclas, e decide só pelo que uma pessoa vê ou ouve: ator só com J.ve() (ou onde foi visto por último), texto do objetivo, da lista, dos botões e das barras, última fala, papel lido, malha à vista.
// Não lê M.vars, `cerebro` nem o grafo do laboratório. Erra de propósito às vezes (impostor, símbolo, casinha, lugar no quarto, nota, prova), com a sorte de J.rnd.
// Cenários desta parte (HIST_CENARIO), além do padrão (caminho B sem escolha, casos abertos, quase ninguém ajudado):
//   A {"escolha":"A","maoAbenhata":true,"casos":{"trofeu":"cracha"}}   Rocha marca no lugar da Coruja, grade pelo alvo, a corrida da Célia, despedida na janelinha, Marreta e Vespa acordam na chuva
//   B {"escolha":"B","corujaViva":true,"marretaLivre":true,"vespaLivre":true,"cartoes":"ABCDEFGH","casos":{"recrutasExtra":1,"trofeu":"balde","ferrugem":"ajuda"}}   armários, pula a primeira fase do chefe, a letra trocada
//   C {"escolha":"C","aldeoes":6,"corujaViva":true,"resolvidos":["p10.pratos","p7.lotes","p9.arquivos"],"deducao":["p11"],"casos":{"recrutasExtra":4,"trofeu":"cavalinho","cartasMae":"lida"}}   sino comprido, revólver, provas extras, granadas
//   C sem aldeões {"escolha":"C","aldeoes":3}   sino curto e nenhuma peça do acervo (começar em HIST_ETAPA=sala)
//   cheio {"escolha":"C","aldeoes":6,"maoAbenhata":true,"corujaViva":true,"marretaLivre":true,"vespaLivre":true,"casos":{"recrutasExtra":4,"ferrugem":"ajuda"},"resolvidos":["p12.andar","p12.galdino","p12.trofeus"]}   casos já feitos e todos os aliados: o máximo de gente no patamar e na defesa (HIST_ETAPA=patamar)
// casos.trofeu do cenário também diz qual peça este jogador quer levar.
const ajudas = (J, M) => {
  const api = M.api, me = api.me, G = api.G, hip = Math.hypot, tx = id => M.tx(id), A = {
    tx, d: p => hip(p.x - me.pos.x, p.z - me.pos.z), ve: (a, alt = 1.15) => J.ve(a.pos.x, a.pos.y + alt, a.pos.z), acha: re => J.usaveis().filter(o => re.test(o.txt)).sort((a, b) => A.d(a.p) - A.d(b.p))[0],
    maus: (...f) => { const L = M.atores.vivos().filter(a => f.includes(a.faccao) && !a.essencial && A.ve(a)); if (L.length) A.ult = { x: L[0].pos.x, z: L[0].pos.z, t: J.t }; return L; }, // só quem está à vista; guarda onde viu
    procura(dt, P) { // ninguém à vista: vai aonde viu o último; depois percorre a sala
      J.solta(); J.tecla('use', false); if (A.ult && J.t - A.ult.t < 6) { if (J.anda(A.ult.x, A.ult.z, dt, { raio: 1.5 })) A.ult = null; return true; } A.pi ||= 0; const p = P[A.pi % P.length]; if (A.pp !== p) { A.pp = p; A.pt = J.t; } if (J.anda(p[0], p[1], dt, { raio: 1.2 }) || J.t - A.pt > 14) A.pi++; return true; },
    vai(dt) { if (!(M.meta && M.real - M.meta.t < .3)) return false; J.solta(); J.tecla('use', false); J.anda(M.meta.p.x, M.meta.p.z, dt, { raio: .5 }); return true; }, // o lugar que a história está pedindo
    usa(o, dt) { // só aperta quando a mira está no ponto certo; J.ultT = o texto do último usado, J.ultU = onde
      if (!o) return false; const p = o.p, d = A.d(p); J.solta(); if (M.uso === o.u) { J.para(); J.mira(p.x, p.y, p.z, dt, .1); if (o.u.segura) { J.tecla('use', true); J.ultU = p; J.ultT = o.txt; } else if (J.toque('use', .6)) { J.ultU = p; J.ultT = o.txt; } return true; }
      J.tecla('use', false); if (d < 1.3 || (d < (o.u.raio || 2.4) * .85 && J.ve(p.x, p.y, p.z) && J.t % 4 < 2)) { J.para(); J.mira(p.x, p.y, p.z, dt, .1); } else J.anda(p.x, p.z, dt, { raio: 1.2 }); return true; },
    resta: w => G.ammo[w] ? (G.ammo[w].mag | 0) + (G.ammo[w].res | 0) : 0, fica() { J.solta(); J.tecla('use', false); J.para(); return true; },
    faca(dt, a, alt = 1.15) { J.solta(); if (G.cur !== 'knife') J.toque('slot3', 1); if (A.d(a.pos) > (a.esc > 1 ? 1.9 : 1.4)) J.anda(a.pos.x, a.pos.z, dt, { raio: 1 }); else { J.para(); if (J.mira(a.pos.x, a.pos.y + alt, a.pos.z, dt, .25)) J.toque('fire', .46); } },
    luta(dt, L, alt) { // a luta geral, com munição: caixa, pistola e, sem nada, a faca
      J.tecla('use', false); const cx = A.acha(/pegar munição/), m = A.resta('m4'), S2 = G.inv?.secondary || 'usp', u = A.resta(S2); if (m < 12 && cx) return A.usa(cx, dt); if (!m && !u) return A.faca(dt, [...L].sort((a, b) => A.d(a.pos) - A.d(b.pos))[0], alt); if (G.cur === 'm4' && !m) J.toque('slot2', 1); else if (G.cur === S2 && m) J.toque('slot1', 1); return J.luta(dt, L, alt); },
    danca(dt, a, alt = 1.2) { // de lado, olhando para o alvo: sai da frente do que vem em linha reta
      J.solta(); J.para(); J.mira(a.pos.x, a.pos.y + alt, a.pos.z, dt); const lado = s => [me.pos.x + Math.cos(me.yaw) * s, me.pos.z - Math.sin(me.yaw) * s], bom = s => { const [x, z] = lado(s * 1.2); return Math.abs(x) < 19 && z < 16.5 && z > -11 && api.footFree(x, z, .4); }; J.ds ||= 1; if (!bom(J.ds)) J.ds = -J.ds; J.tecla(J.ds > 0 ? 'right' : 'left', true); },
    parado(a) { const v = hip(a.vel.x, a.vel.z); if (v > .3) J.mv12 = J.t; return J.t - (J.mv12 ?? -9) > .15; },
  };
  if (!J.ouve12) { // o que aparece na tela fica na memória, como fica na de quem joga: a última fala e o papel lido
    J.ouve12 = 1; J.papeis = []; const H = M.hud, d = H.dialogo, n = H.nota; H.dialogo = q => { if (q) J.falou = q.txt; return d.call(H, q); }; H.nota = q => { if (q) J.papeis.push(q.txt); return n.call(H, q); }; }
  return A;
};
const com = fn => ({ toString: () => `(J, M, dt) => { const A = J.A12 ||= (${ajudas})(J, M); if (M.digita || M.painel) return false; /* senha e quadro são da regra geral */ for (const k of ['left', 'right', 'back', 'respirar']) J.tecla(k, false); return (${fn})(J, M, dt, A); }` });
// responde pelo texto dos botões; `fn(M, J, B, tem)` devolve o número certo. Uma vez em quatro troca pela vizinha, nunca duas vezes na mesma pergunta
const responde = (fn, livre = false) => ({ toString: () => `M => { const J = window.__J; if (J.esq12 === M.esc) return J.vai12; J.esq12 = M.esc; const B = [...document.querySelectorAll('#hsEsc button')].map(b => b.textContent), tem = id => B.findIndex(t => t.includes(M.tx(id))), tela = document.getElementById('hsEsc').textContent, i = Math.max(0, (${fn})(M, J, B, tem, tela)), k = J.e0 + '|' + tela, E = J.errei12 ||= {}, erra = ${!livre} && !J.semErro && !E[k] && J.rnd() < -.25; if (erra) E[k] = 1; J.errou12 = erra; return J.vai12 = erra ? (i + 1) % B.length : i; }` });
export default {
  rua: { travou: 240, passo: com((J, M, dt, A) => { const L = A.maus('zumbi'); if (L.length) { A.luta(dt, L); return true; } if (A.vai(dt)) return true; return A.procura(dt, [[-6, 12], [0, 14], [7, 13], [15, 11]]); }) },
  escuro: { travou: 240, passo: com((J, M, dt, A) => {
    const O = M.objetivo, L = A.maus('la'), G = M.api.G, me = M.api.me; J.tecla('use', false);
    if (O === 'p12.o.sorriso') { // o gesto diferente entrega quem finge; de vez em quando ele acusa o vizinho
      const X = M.atores.vivos().filter(a => a.nome === 'Funcionário' && A.ve(a)); if (G.cur === 'knife') J.toque('slot1', 1); if (X.length < 4) { J.solta(); if (J.anda(0, -3, dt, { raio: 1 })) J.mira(0, 1.2, -10, dt); J.vi4 = null; return true; }
      if (J.vi4?.[0] !== X[0]) { J.vi4 = X; J.vi4t = J.t + .8 + J.rnd() * .6; J.vi4e = J.rnd() < -.3; } J.para(); if (J.t < J.vi4t) { J.solta(); J.mira(0, 1.2, -10, dt); return true; } // leva um instante olhando
      const i = X.findIndex(a => X.filter(b => b.pose === a.pose).length === 1); if (i < 0) return A.fica(); const a = X[J.vi4e ? (i + 1) % 4 : i]; J.atira(a.pos.x, a.pos.y + 1.15, a.pos.z, dt); return true; }
    if (O === 'p12.o.aponta' && L.length) { // blindados: a bala volta; mira no peito e marca, com a mão tremendo
      J.solta(); const a = L.sort((a, b) => A.d(a.pos) - A.d(b.pos))[0]; J.para(); if (J.mira(a.pos.x, a.pos.y + 1.15, a.pos.z, dt) && J.toque('mark', .5)) { J.ex = J.rnd() * .06; J.ey = J.rnd() * .06; } return true; }
    if (L.length) { A.luta(dt, L); return true; } if (A.vai(dt)) return true; if (O === 'p12.o.marca') return A.procura(dt, [[-20, -8], [-12, -9], [-11, 0], [-12, 8], [-20, 6], [-20, 12], [-11, 13]]); if (O === 'p12.o.aponta') return A.procura(dt, [[12, -4], [17, 2], [21, 5], [16, 10], [11, 9], [20, 14]]);
    return A.usa(A.acha(/elevador/), dt);
  }) },
  lab: { travou: 240, passo: com((J, M, dt, A) => { // anda até onde der na direção do que falta (oeste, meio, leste, saída) e espera a virada: "onde o chão para, o teto continua"
    const me = M.api.me, Z = A.maus('zumbi'); if (Z.length) { A.luta(dt, Z); return true; } J.solta(); const U = J.usaveis().filter(o => /válvula|subir/.test(o.txt)).sort((a, b) => a.p.x - b.p.x)[0]; if (!U) return A.fica(); const lado = z => z < 0 ? -1 : 1;
    if (J.lbM !== M.etapa) { J.lbM = M.etapa; J.lb = null; J.anda(me.pos.x + 1, me.pos.z, dt); return true; } const da = (x, z) => M.api.footFree(x, z, .45) && !!J.R.caminho(me.pos, { x, z }), kk = U.p.x + '|' + U.p.z + lado(me.pos.z);
    if (J.lb?.k !== kk || J.t > J.lb.t) { let v = null; if (lado(U.p.z) === lado(me.pos.z) && [[0, 1.2], [0, -1.2], [1.2, 0], [-1.2, 0]].some(q => da(U.p.x + q[0], U.p.z + q[1]))) v = 'usa'; else { const s = Math.sign(me.pos.x - U.p.x) || 1; busca: for (let x = U.p.x; (me.pos.x - x) * s >= 0; x += s * .7) for (const z of [10, 6, 14]) if (da(x, z * lado(me.pos.z))) { v = [x, z * lado(me.pos.z)]; break busca; } } J.lb = { k: kk, t: J.t + 2, v }; }
    const v = J.lb.v; if (v === 'usa') return A.usa(U, dt); J.tecla('use', false); if (v) J.anda(v[0], v[1], dt, { raio: .5 }); else J.para(); return true;
  }) },
  patamar: { travou: 300, // na primeira vez conversa com todos; com algum caso riscado na lista, vai direto ao que falta
    passo: com((J, M, dt, A) => { if (![...document.querySelectorAll('#hs li')].some(e => e.classList.contains('ok'))) return false; return A.vai(dt) || A.usa(A.acha(/pela carga|botão sem número|no acervo/) || A.acha(/está na hora/), dt); }),
    escolhe: responde((M, J, B, tem, tela) => { if (!tela.includes(M.tx('p12.pa.p1'))) return 0; if (J.errou12 || J.t - (J.siT ?? -99) > 20) J.si = 0; J.siT = J.t; const i = tem(['p12.pa.lua', 'p12.pa.flor', 'p12.pa.folha', 'p12.pa.pomba'][J.si % 4]); J.si++; return i; }) }, // o hino, na ordem da placa dos escritórios; quem erra começa de novo
  galdino: { travou: 240, passo: com((J, M, dt, A) => { // em silêncio: liga o café (longe do caminho), volta e manda o porteiro andar; se vierem, luta
    const g = M.atores.L.find(a => a.nome === 'Seu Galdino'), Z = A.maus('zumbi'), perto = Z.filter(a => A.d(a.pos) < 5); if (g && A.ve(g, .8)) J.ga12 = { x: g.pos.x, z: g.pos.z }; if (perto.length || J.t < (J.br12 || 0)) { if (perto.length) J.br12 = J.t + 4; if (Z.length) { A.luta(dt, Z); return true; } } J.solta();
    const fala = A.acha(/falar/), anda = A.acha(/mandar andar/), cafe = A.acha(/café/); if (fala) return A.usa(fala, dt); if (A.vai(dt)) return true;
    const radio = A.acha(/desligar o rádio/); if (radio) return A.usa(cafe || radio, dt); // primeiro outro barulho, depois o botão
    if (!anda) return A.fica(); const q = J.ga12 || anda.p, risco = Z.some(z => Math.hypot(z.pos.x - q.x, z.pos.z - q.z) < 11); if (risco && cafe) return A.usa(cafe, dt); if (A.d(q) > 2.2) { J.tecla('use', false); J.anda(q.x, q.z, dt, { raio: 2 }); return true; } return risco ? A.fica() : A.usa(anda, dt);
  }) },
  secreto: { travou: 240, passo: com((J, M, dt, A) => { if (M.objetivo === 'p12.o.musica') { const q = document.querySelector('#hsMeio h1')?.textContent || ''; if (q && q !== J.muU) { if (J.muN) { J.muL = []; J.muN = 0; } (J.muL ||= []).push(q); } J.muU = q; return A.fica(); } // lê os desenhos na tampa e repete
    const foto = A.tx('p12.se.foto'), gav = A.acha(/abrir a gaveta/); if (gav) return A.usa(gav, dt); if (!J.papeis.includes(foto)) return A.usa(A.acha(/a foto/), dt); const pega = A.acha(new RegExp('^' + A.tx('ui.pegar') + '$')); if (pega) return A.usa(pega, dt);
    const Q = [['p12.se.l1', 'p12.se.n1'], ['p12.se.l3', 'p12.se.n2'], ['p12.se.l2', 'p12.se.n3']], P = J.pus12 ||= {}, falta = Q.find(([l, n]) => P[n] !== l); if (!falta) { J.fe12 ??= J.t; if (J.t - J.fe12 > 8) { J.pus12 = {}; J.fe12 = null; } return A.fica(); } J.fe12 = null; return A.usa(J.usaveis().find(o => o.txt === A.tx(falta[0])), dt); }), // o que ele lembra de ter posto em cada lugar
    escolhe: { toString: () => `M => { const J = window.__J; if (J.esq12 === M.esc) return J.vai12; J.esq12 = M.esc; const B = [...document.querySelectorAll('#hsEsc button')].map(b => b.textContent);
      if (M.objetivo === 'p12.o.musica') { J.muN = (J.muN | 0) + 1; const i = Math.max(0, B.findIndex(t => t.includes((J.muL || [])[J.muN - 1]))), erra = !J.muErr && J.muN === 3 && J.rnd() < 0; if (erra) J.muErr = 1; return J.vai12 = erra ? (i + 1) % 4 : i; }
      const L = { 'p12.se.l1': 'p12.se.n1', 'p12.se.l3': 'p12.se.n2', 'p12.se.l2': 'p12.se.n3' }, l = Object.keys(L).find(k => M.tx(k) === J.ultT), N = Object.values(L), i = Math.max(0, B.findIndex(t => t.includes(M.tx(L[l])))), troca = !J.trocou && J.rnd() < 0, e = troca ? (i + 1) % 3 : i; J.trocou = 1; const P = J.pus12 ||= {}, n = N.find(n => B[e]?.includes(M.tx(n))); if (n) { for (const k in P) if (P[k] === l) delete P[k]; P[n] = l; } return J.vai12 = e; }` } },
  trofeus: { travou: 240, passo: com((J, M, dt, A) => {
    if (M.objetivo === 'p12.o.foge') { // três fachos no chão: espera antes de cada linha e atravessa quando o facho se afasta
      const me = M.api.me, F = M.api.scene.children.filter(g => g.visible && g.isGroup && g.children.length === 2 && g.children.every(c => c.geometry?.type === 'CylinderGeometry')).sort((a, b) => a.position.z - b.position.z), X = J.fx12 || {}; J.fx12 = Object.fromEntries(F.map(g => [g.position.z, g.position.x]));
      const f = F.find(g => g.position.z + 1.9 > me.pos.z), k = f?.position.z, d = f ? Math.abs(f.position.x - me.pos.x) : 99, sai = f && d > Math.abs((X[k] ?? f.position.x) - me.pos.x), antes = f && me.pos.z < k - 1.8; if (antes && !(Math.abs(me.pos.x - 2) < .5 && me.pos.z > k - 2.6 && d > 3.5 && sai)) { if (J.anda(2, k - 2.1, dt, { raio: .3 })) J.para(); return true; }
      J.anda(1, 8.4, dt, { raio: .4 }); return true; }
    if (M.objetivo === 'p12.o.leva') { const x = [-8, 0, 8][Math.max(0, ['cracha', 'balde', 'cavalinho'].indexOf(M.hist.casos.trofeu))]; return A.usa(J.usaveis().find(o => o.txt === A.tx('p12.u.leva') && Math.abs(o.p.x - x) < .5), dt); }
    const V = J.vis12 ||= {}, kc = o => Math.round(o.p.x) + '|' + Math.round(o.p.z), C = J.usaveis().filter(o => o.txt === A.tx('p12.u.mini')).sort((a, b) => (V[kc(a)] | 0) - (V[kc(b)] | 0) || A.d(a.p) - A.d(b.p)); if (J.casa12 && C.some(o => kc(o) === J.casa12)) return A.usa(C.find(o => kc(o) === J.casa12), dt); if (!C.length) return A.fica(); J.casa12 = kc(C[0]); return A.usa(C[0], dt); }), // olha uma casinha por vez, começando pelas que ainda não viu
    escolhe: responde((M, J, B, tem, tela) => { if (!tela.includes(M.tx('p12.tr.p'))) return 0; (J.vis12 ||= {})[J.casa12] = (J.vis12[J.casa12] | 0) + 1; J.casa12 = null; const c = ['p12.tr.c1', 'p12.tr.c2', 'p12.tr.c3'].findIndex(id => J.falou === M.tx(id)); return tem(['p12.tr.n1', 'p12.tr.n2', 'p12.tr.n3'][c] || 'p12.tr.nada'); }) }, // a descrição da casinha diz de quem é
  defesa: { travou: 300, passo: com((J, M, dt, A) => { const L = A.maus('zumbi', 'la'), t = [...M.alvos.values()].find(a => a.vivo && J.ve(a.g.position.x, a.g.position.y, a.g.position.z - .1))?.g.position; if (t && !L.some(a => A.d(a.pos) < 7)) { J.atira(t.x, t.y, t.z, dt); return true; } if (L.length) { A.luta(dt, L); return true; } const s = A.acha(/subir à/); if (s) return A.usa(s, dt); if (J.t - (A.ult?.t ?? J.df12 ?? (J.df12 = J.t)) < 9) { J.solta(); if (A.d({ x: 0, z: 1 }) > 1) J.anda(0, 1, dt, { raio: .8 }); else { J.para(); J.mira(J.t % 4 < 2 ? -9 : 9, 1.3, 14, dt, .3); } return true; } /* defende: volta ao meio e espera virem, em vez de entrar na porta deles; só vai procurar depois de 9 s sem ver ninguém */ return A.vai(dt) || A.procura(dt, [[0, 1], [-9, 6], [0, 7], [9, 6], [-11, 12]]); }) },
  sala: { passo: com(() => false) }, // só para já estar ouvindo quando o julgamento começar
  julgamento: { escolhe: responde((M, J, B, tem, tela) => { const f = ['p12.ju.m1', 'p12.ju.m2', 'p12.ju.m3', 'p12.ju.m4'].findIndex(id => J.falou === M.tx(id)); if (f >= 0) J.men12 = f; const j = J.men12 | 0; return tela.includes(M.tx('p12.ju.oque')) ? tem(['p12.ju.v1', 'p12.ju.v2', 'p12.ju.v3', 'p12.ju.v4'][j]) : tem(['p12.ju.pe', 'p12.ju.pm', 'p12.ju.pf', 'p12.ju.pr'][j]); }), passo: com(() => false) }, // a mentira que acabou de ouvir diz a prova, e a prova diz o que prova
  chefe: { max: 1500, travou: 300, passo: com((J, M, dt, A) => {
    const c = M.atores.acha('chefe'), o = M.objetivo, Z = A.maus('zumbi').filter(a => A.d(a.pos) < 6), u = o === 'p12.o.f4b' || o === 'p12.o.f4c' ? A.acha(/no armário|abrir o canal/) : null; if (!c) return A.vai(dt) || A.fica(); if (o === 'p12.o.f1') J.tecla('respirar', true);
    if (!A.ve(c, 3) && !A.ve(c, 1.6)) { if (Z.length) { A.luta(dt, Z); return true; } if (u) return A.usa(u, dt); J.solta(); const p = J.ch12 || [0, 0]; if (J.anda(p[0], p[1], dt, { raio: 2 })) J.ch12 = [[-8, 1], [8, 1], [0, 10], [0, -8]][J.t / 4 & 3]; return true; } J.ch12 = [c.pos.x, c.pos.z]; const V = Math.hypot(c.vel.x, c.vel.z); // atrás de coluna: vai aonde ela estava
    if (o === 'p12.o.f1') { if (Z.length) A.luta(dt, Z); else if (A.parado(c)) A.luta(dt, [c], 2.4); else A.danca(dt, c, 2.4); return true; }
    if (Z.length && o !== 'p12.o.f3') { A.luta(dt, Z); return true; }
    if (o === 'p12.o.f2') { if (A.parado(c)) A.luta(dt, [c], 3.44); else A.danca(dt, c, 3.44); return true; }
    if (o === 'p12.o.f3') { // fica longe, sai de lado quando ela corre e corta quando ela cai
      if (c.pose === 'agachado') A.faca(dt, c, 1.6); else if (V > 8) A.danca(dt, c, 1.6); else { J.solta(); const z = c.pos.z < 3 ? 12 : -7, x = Math.max(-12, Math.min(12, c.pos.x)); if (J.anda(x, z, dt, { raio: 1.5 })) J.mira(c.pos.x, 1.6, c.pos.z, dt); } return true; }
    if (o === 'p12.o.f4a') { if (A.parado(c)) A.luta(dt, [c], 2.4); else A.danca(dt, c, 2.4); return true; }
    if (u) return A.usa(u, dt); J.tecla('use', false); A.luta(dt, [c], 2.4); return true;
  }) },
  queda: { passo: com(() => false) },
  antena: { max: 1500, travou: 300, passo: com((J, M, dt, A) => {
    const Z = A.maus('zumbi'), o = M.objetivo; if (o === 'p12.o.chuva') return A.fica(); const u = A.acha(/ligar o cabo|Dose|dar a mão|no vidro/), fim = o === 'p12.o.carga', mais = Z.filter(a => A.d(a.pos) < (fim ? 25 : u && M.uso === u.u && M.uso.k > .3 ? 2.2 : 7));
    if (mais.length) { A.luta(dt, mais); return true; } J.solta(); if (u) return A.usa(u, dt); if (Math.hypot(M.api.me.pos.x, M.api.me.pos.z + 7) > 10) J.anda(0, -3, dt, { raio: 1.5 }); else J.para(); return true;
  }) },
};
