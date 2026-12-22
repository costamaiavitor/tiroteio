// Mecânicas da Parte DOZE que a regra geral do jogador simulado não resolve sozinha. Só teclas: nada aqui muda o estado do jogo.
// Cada `passo` vai para a página como texto; `com` junta a ele as ajudas (A), guardadas uma vez em J.A12.
const ajudas = (J, M) => {
  const api = M.api, me = api.me, G = api.G, hip = Math.hypot, A = {
    d: p => hip(p.x - me.pos.x, p.z - me.pos.z), vivos: (...f) => M.atores.vivos().filter(a => f.includes(a.faccao) && !a.essencial), ve: (a, alt = 1.15) => J.ve(a.pos.x, a.pos.y + alt, a.pos.z), acha: re => J.usaveis().filter(o => re.test(o.txt)).sort((a, b) => A.d(a.p) - A.d(b.p))[0],
    usa(o, dt) { // só aperta quando a mira está no ponto certo; J.ultU = o último ponto usado
      if (!o) return false; const p = o.p, d = A.d(p); J.solta(); if (M.uso === o.u) { J.para(); J.mira(p.x, p.y, p.z, dt, .1); if (o.u.segura) { J.tecla('use', true); J.ultU = p; } else if (J.toque('use', .6)) J.ultU = p; return true; }
      J.tecla('use', false); if (d < 1.3 || (d < (o.u.raio || 2.4) * .85 && J.ve(p.x, p.y, p.z) && J.t % 4 < 2)) { J.para(); J.mira(p.x, p.y, p.z, dt, .1); } else J.anda(p.x, p.z, dt, { raio: 1.2 }); return true; },
    resta: w => G.ammo[w] ? (G.ammo[w].mag | 0) + (G.ammo[w].res | 0) : 0,
    faca(dt, a, alt = 1.15) { J.solta(); if (G.cur !== 'knife') J.toque('slot3', 1); if (A.d(a.pos) > (a.esc > 1 ? 1.9 : 1.4)) J.anda(a.pos.x, a.pos.z, dt, { raio: 1 }); else { J.para(); if (J.mira(a.pos.x, a.pos.y + alt, a.pos.z, dt, .25)) J.toque('fire', .46); } },
    luta(dt, L, alt) { // a luta geral, com munição: caixa, pistola e, sem nada, a faca
      J.tecla('use', false); const cx = A.acha(/pegar munição/), m = A.resta('m4'), S2 = G.inv?.secondary || 'usp', u = A.resta(S2); if (m < 12 && cx) return A.usa(cx, dt); if (!m && !u) return A.faca(dt, [...L].sort((a, b) => A.d(a.pos) - A.d(b.pos))[0], alt); if (G.cur === 'm4' && !m) J.toque('slot2', 1); else if (G.cur === S2 && m) J.toque('slot1', 1); return J.luta(dt, L, alt); },
    danca(dt, a, alt = 1.2) { // de lado, olhando para o alvo: sai da frente do que vem em linha reta
      J.solta(); J.para(); J.mira(a.pos.x, a.pos.y + alt, a.pos.z, dt); const lado = s => [me.pos.x + Math.cos(me.yaw) * s, me.pos.z - Math.sin(me.yaw) * s], bom = s => { const [x, z] = lado(s * 1.2); return Math.abs(x) < 19 && z < 16.5 && z > -11 && api.footFree(x, z, .4); }; J.ds ||= 1; if (!bom(J.ds)) J.ds = -J.ds; J.tecla(J.ds > 0 ? 'right' : 'left', true); },
    parado(a) { const v = hip(a.vel.x, a.vel.z); if (v > .3) J.mv12 = J.t; return J.t - (J.mv12 ?? -9) > .15; },
  }; return A;
};
const com = fn => ({ toString: () => `(J, M, dt) => { const A = J.A12 ||= (${ajudas})(J, M); for (const k of ['left', 'right', 'back', 'respirar']) J.tecla(k, false); return (${fn})(J, M, dt, A); }` });
const luta = com((J, M, dt, A) => { const L = A.vivos('gangue', 'zumbi', 'la'); if (!L.length) return false; A.luta(dt, L); return true; });
export default {
  rua: { travou: 240, passo: luta },
  escuro: { travou: 240, passo: com((J, M, dt, A) => {
    const L = A.vivos('la'), s = M.vars.s, X = M.atores.vivos().filter(a => a.nome === 'Funcionário'), G = M.api.G; J.tecla('use', false);
    if (X.length === 4) { // o gesto diferente entrega quem finge
      const a = X.find(a => X.filter(b => b.pose === a.pose).length === 1); if (G.cur === 'knife') J.toque('slot1', 1); if (a && A.ve(a)) J.atira(a.pos.x, a.pos.y + 1.15, a.pos.z, dt); else { J.solta(); J.anda(0, 5, dt); } return true; }
    if (s === 2 && L.length) { // blindados: a bala volta; mira no peito e marca
      J.solta(); const a = L.sort((a, b) => A.ve(b) - A.ve(a) || A.d(a.pos) - A.d(b.pos))[0]; if (!A.ve(a)) { J.anda(a.pos.x, a.pos.z, dt, { raio: 1 }); return true; } J.para(); if (J.mira(a.pos.x, a.pos.y + 1.15, a.pos.z, dt)) J.toque('mark', .5); return true; }
    if (L.length) { A.luta(dt, L); return true; } J.solta(); if (M.meta && M.real - M.meta.t < .3) { J.anda(M.meta.p.x, M.meta.p.z, dt, { raio: .5 }); return true; } return A.usa(A.acha(/elevador/), dt);
  }) },
  lab: { travou: 240, passo: com((J, M, dt, A) => { // cada parede corta só um lado: anda até o x em que a virada cai no trecho certo e espera
    const me = M.api.me, Z = A.vivos('zumbi').filter(a => A.ve(a)); if (Z.length) { A.luta(dt, Z); return true; } J.solta();
    const T = { c0: [-23, -10], c1: [-10, 12], c2: [12, 23], t0: [-23, 1], t1: [1, 23] }, tr = p => p.z < 0 ? (p.x > 1 ? 't1' : 't0') : p.x > 12 ? 'c2' : p.x > -10 ? 'c1' : 'c0', cruza = (a, b) => a[0] === b[0] ? null : (l => l[1] - l[0] > 1.5 ? l : null)([Math.max(T[a][0], T[b][0]), Math.min(T[a][1], T[b][1])]);
    const eu = tr(me.pos), F = { [eu]: null }, ord = [eu]; for (const a of ord) for (const b of Object.keys(T)) if (!(b in F) && cruza(a, b)) { F[b] = a; ord.push(b); }
    const U = J.usaveis().filter(o => /válvula|subir/.test(o.txt)).sort((a, b) => ord.indexOf(tr(a.p)) - ord.indexOf(tr(b.p)))[0]; if (!U) { J.para(); return true; } const q = tr(U.p); if (q === eu) return A.usa(U, dt); J.tecla('use', false);
    let n = q; while (F[n] !== eu) n = F[n]; const l = cruza(eu, n), x = Math.max(l[0] + .9, Math.min(l[1] - .9, U.p.x)), z = me.pos.z < 0 ? (U.p.z > 0 ? U.p.z - 20 : -10) : (U.p.z < 0 ? U.p.z + 20 : 10); J.anda(x, z, dt, { raio: .7 }); return true;
  }) },
  patamar: { travou: 300, // na primeira vez conversa com todos; depois vai direto ao caso que falta
    passo: com((J, M, dt, A) => { const c = A.acha(/pela carga|botão sem número|no acervo/); if (!c) return A.usa(A.acha(/está na hora/), dt); const v = M.vars; if (!(v.c_galdino || v.c_andar || v.c_trofeus)) return false; return A.usa(c, dt); }),
    escolhe: M => { const J = window.__J, t = document.getElementById('hsEsc')?.textContent || ''; if (J.eu12 !== M.esc) { J.eu12 = M.esc; J.ne12 = (J.ne12 ?? -1) + 1; } return t.includes('símbolos do painel') ? [1, 3, 0, 2][J.ne12 % 4] : (J.ne12 = -1, 0); } },
  galdino: { travou: 240, passo: com((J, M, dt, A) => { // em silêncio: liga o café (longe do caminho), volta e manda o porteiro andar; se vierem, luta
    const g = M.atores.L.find(a => a.nome === 'Seu Galdino'), Z = A.vivos('zumbi'), perto = Z.filter(a => A.d(a.pos) < 5 && A.ve(a)); if (perto.length || J.t < (J.br12 || 0)) { if (perto.length) J.br12 = J.t + 4; const V = Z.filter(a => A.ve(a)); if (V.length) { A.luta(dt, V); return true; } } J.solta();
    const fala = A.acha(/falar/), anda = A.acha(/mandar andar/), cafe = A.acha(/café/); if (fala) return A.usa(fala, dt); if (M.meta && M.real - M.meta.t < .3) { J.anda(M.meta.p.x, M.meta.p.z, dt, { raio: .5 }); return true; }
    const radio = A.acha(/desligar o rádio/); if (radio) return A.usa(cafe || radio, dt); // primeiro outro barulho, depois o botão
    if (!anda) { J.para(); return true; } const longe = Z.every(z => Math.hypot(z.pos.x - g.pos.x, z.pos.z - g.pos.z) > 11); if (!longe && cafe) return A.usa(cafe, dt); if (longe || A.d(g.pos) > 2.2) { if (!longe) { J.anda(g.pos.x, g.pos.z, dt, { raio: 2 }); return true; } return A.usa(anda, dt); } J.para(); return true;
  }) },
  secreto: { travou: 240, passo: com((J, M, dt, A) => { if (M.objetivo === 'p12.o.musica') { const q = document.querySelector('#hsMeio h1')?.textContent || ''; if (q && q !== J.muU) { if (J.muN) { J.muL = []; J.muN = 0; } (J.muL ||= []).push(q); } J.muU = q; J.para(); return true; } // lê os desenhos na tampa e repete
    // olha a foto, pega as três coisas e põe cada uma no lugar dela
    const v = M.vars, gav = A.acha(/abrir a gaveta/); if (gav) return A.usa(gav, dt); if (!v.foto) return A.usa(A.acha(/a foto/), dt); const pega = A.acha(new RegExp('^' + M.tx('ui.pegar') + '$')); if (pega) return A.usa(pega, dt);
    const L = [[-1.8, -4.4], [4.2, 2.8], [-3.6, -2.6]], alvo = [0, 2, 1], i = [0, 1, 2].find(i => v.pos[i] !== alvo[i]); if (i == null) return true; return A.usa(J.usaveis().find(o => Math.hypot(o.p.x - L[i][0], o.p.z - L[i][1]) < .2), dt); }),
    escolhe: M => { const J = window.__J; if (M.objetivo === 'p12.o.musica') { if (J.muE !== M.esc) { J.muE = M.esc; J.muN = (J.muN | 0) + 1; } return Math.max(0, [...document.querySelectorAll('#hsEsc button')].findIndex(b => b.textContent.includes(J.muL[J.muN - 1]))); }
      const p = J.ultU, L = [[-1.8, -4.4, 'p12.se.n1'], [4.2, 2.8, 'p12.se.n2'], [-3.6, -2.6, 'p12.se.n3']].sort((a, b) => Math.hypot(a[0] - p.x, a[1] - p.z) - Math.hypot(b[0] - p.x, b[1] - p.z))[0], B = [...document.querySelectorAll('#hsEsc button')]; return Math.max(0, B.findIndex(b => b.textContent.includes(M.tx(L[2])))); } },
  trofeus: { travou: 240, passo: com((J, M, dt, A) => { 
    if (M.objetivo === 'p12.o.foge') { // três fachos no chão: espera antes de cada linha e atravessa quando o facho se afasta
      const me = M.api.me, F = M.api.scene.children.filter(g => g.isGroup && g.children.length === 2 && g.children.every(c => c.geometry?.type === 'CylinderGeometry') && Math.abs(g.position.x) <= 12.1 && [-4, 0, 6.4].includes(g.position.z)).sort((a, b) => a.position.z - b.position.z), X = J.fx12 || {}; J.fx12 = Object.fromEntries(F.map(g => [g.position.z, g.position.x]));
      const f = F.find(g => g.position.z + 1.9 > me.pos.z), k = f?.position.z, d = f ? Math.abs(f.position.x - me.pos.x) : 99, sai = f && d > Math.abs((X[k] ?? f.position.x) - me.pos.x), antes = f && me.pos.z < k - 1.8; if (antes && !(Math.abs(me.pos.x - 2) < .5 && me.pos.z > k - 2.6 && d > 3.5 && sai)) { if (J.anda(2, k - 2.1, dt, { raio: .3 })) J.para(); return true; }
      J.anda(1, 8.4, dt, { raio: .4 }); return true; }
    const on = M.vars.luz, P = [[-9, 5.5], [0, 4.6], [9, 6.6]], i = on.findIndex(x => !x); if (i >= 0) return A.usa(J.usaveis().find(o => /casinha/.test(o.txt) && Math.hypot(o.p.x - P[i][0], o.p.z - P[i][1]) < .2), dt);
    const k = Math.max(0, ['cracha', 'balde', 'cavalinho'].indexOf(M.hist.casos.trofeu)); return A.usa(J.usaveis().find(o => /vitrine/.test(o.txt) && Math.abs(o.p.x - [-8, 0, 8][k]) < .5), dt); }), // a peça vem do cenário (casos.trofeu)
    escolhe: M => { const x = window.__J.ultU.x; return document.getElementById('hsEsc')?.textContent.includes('Qual peça') ? (x < -5 ? 0 : x < 3 ? 1 : 2) : 0; } },
  defesa: { travou: 300, passo: com((J, M, dt, A) => { const L = A.vivos('zumbi', 'la'), t = [...M.alvos.values()].find(a => a.vivo)?.g.position; if (t && !L.some(a => A.d(a.pos) < 7) && J.ve(t.x, t.y, t.z - .1)) { J.atira(t.x, t.y, t.z, dt); return true; } if (L.length) { A.luta(dt, L); return true; } J.solta(); return A.usa(A.acha(/subir à/), dt); }) },
  julgamento: { escolhe: M => { const j = M.vars.j | 0, c = [['p12.ju.pe', 'p12.ju.pm', 'p12.ju.pf', 'p12.ju.pr'][j], ['p12.ju.v1', 'p12.ju.v2', 'p12.ju.v3', 'p12.ju.v4'][j]].map(M.tx); return Math.max(0, [...document.querySelectorAll('#hsEsc button')].findIndex(b => c.some(x => b.textContent.includes(x)))); } }, // a prova e o que ela prova, pelo texto: a ordem é sorteada
  chefe: { max: 1500, travou: 300, passo: com((J, M, dt, A) => {
    const c = M.atores.acha('chefe'), o = M.objetivo; if (!c) return true; const V = Math.hypot(c.vel.x, c.vel.z); const Z = A.vivos('zumbi').filter(a => A.d(a.pos) < 6 && A.ve(a));
    if (o === 'p12.o.f1') { J.tecla('respirar', true); if (Z.length) A.luta(dt, Z); else if (A.parado(c)) A.luta(dt, [c], 2.4); else A.danca(dt, c, 2.4); return true; }
    if (Z.length && o !== 'p12.o.f3') { A.luta(dt, Z); return true; }
    if (o === 'p12.o.f2') { if (A.parado(c)) A.luta(dt, [c], 3.44); else A.danca(dt, c, 3.44); return true; }
    if (o === 'p12.o.f3') { // fica longe, sai de lado quando ela corre e corta quando ela cai
      if (c.pose === 'agachado') A.faca(dt, c, 1.6); else if (V > 8) A.danca(dt, c, 1.6); else { J.solta(); const z = c.pos.z < 3 ? 12 : -7, x = Math.max(-12, Math.min(12, c.pos.x)); if (J.anda(x, z, dt, { raio: 1.5 })) J.mira(c.pos.x, 1.6, c.pos.z, dt); } return true; }
    if (o === 'p12.o.f4a') { if (A.parado(c)) A.luta(dt, [c], 2.4); else A.danca(dt, c, 2.4); return true; }
    if (o === 'p12.o.f4b' || o === 'p12.o.f4c') { const u = A.acha(/no armário|abrir o canal/); if (u) return A.usa(u, dt); }
    J.tecla('use', false); A.luta(dt, [c], 2.4); return true;
  }) },
  queda: { passo: com(() => false) },
  antena: { max: 1500, travou: 300, passo: com((J, M, dt, A) => {
    const Z = A.vivos('zumbi'), o = M.objetivo; if (o === 'p12.o.chuva') { J.solta(); J.para(); return true; } const u = A.acha(/ligar o cabo|Dose|dar a mão|no vidro/), fim = o === 'p12.o.carga', mais = Z.filter(a => A.d(a.pos) < (fim ? 25 : u && M.uso === u.u && M.uso.k > .3 ? 2.2 : 7) && A.ve(a));
    if (mais.length) { A.luta(dt, mais); return true; } J.solta(); if (u) return A.usa(u, dt); if (Math.hypot(M.api.me.pos.x, M.api.me.pos.z + 7) > 10) J.anda(0, -3, dt, { raio: 1.5 }); else J.para(); return true;
  }) },
};
