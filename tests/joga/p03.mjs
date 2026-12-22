// Mecânicas da Parte TRÊS que a regra geral do jogador simulado não resolve: guiar o Ferrugem pela câmera e às cegas, o baralho no espelho, o rádio que anda, o destilador, os canos e as costas dos Gêmeos.
// Tudo pelas teclas; o que o jogador "sabe" é o que está na tela (legenda, barra, poeira, pose).
const AJUDA = `
  const api = M.api, me = api.me, v = M.vars, tx = id => M.tx(id), D = (x, z) => Math.hypot(x - me.pos.x, z - me.pos.z), R = c => M.hist.resolvidos.includes(c), K = api.keys;
  const acha = id => J.usaveis().filter(o => o.txt === tx(id)).sort((a, b) => D(a.p.x, a.p.z) - D(b.p.x, b.p.z))[0], usa = id => { const o = acha(id); if (!o) { J.tecla('use', false); return false; } J.usa(o.p, dt, !!o.u.segura); return true; };
  const maus = f => M.atores.vivos().filter(a => (a.faccao === 'gangue' || a.faccao === 'zumbi') && !a.essencial && (!f || f(a))), vejo = a => J.ve(a.pos.x, a.pos.y + 1.15, a.pos.z), dA = a => D(a.pos.x, a.pos.z);
  const luta = r => { const L = maus(a => dA(a) < r && vejo(a)); if (!L.length) { J.solta(); return false; } J.tecla('use', false); J.luta(dt, L); return true; };
  const tec = n => { for (const k of [1, 2, 3, 4]) K['Digit' + k] = k === n; };
  if (!J.mesa) { J.mesa = J.quadro; J.quadro = (d, p) => { if (M.cam && M.objetivo === 'p3.fe.ordens' && !M.dlg && !M.esc && !M.morto) { J.t += d; J.guia(); } else { if (J.guiou) { J.guiou = 0; tec(0); } J.mesa(d, p); } }; // na mesa das câmeras o corpo não anda: só as teclas 1 a 3
    J.guia = () => { J.guiou = 1; const f = M.atores.acha('Ferrugem'), L = M.atores.L, z = L.find(a => a.tipo === 'zumbi' && a.faccao === 'neutro'), g = L.find(a => a.tipo === 'capanga' && a.faccao === 'neutro'); if (!f) return;
      if (M.vars.feC) { const l = document.getElementById('hsLeg').textContent, i = [['Pé arrastando. Pertinho', 2], ['Bota e chaveiro', 3], ['Só o meu coração', 1]].map(([t, n]) => [l.lastIndexOf(t), n]).sort((a, b) => b[0] - a[0])[0]; tec(i[0] < 0 ? 2 : i[1]); return; }
      if (!z || !g) return; const P = f.pos, dz = Math.hypot(z.pos.x - P.x, z.pos.z - P.z), dg = Math.hypot(g.pos.x - P.x, g.pos.z - P.z), fr = Math.cos(g.yaw - Math.atan2(-(P.x - g.pos.x), -(P.z - g.pos.z))); tec(P.x < 9.4 && dg < 8.4 && (fr > .4 || dg < 2) ? 3 : dz < 4.8 ? 2 : 1); }; }
  const radio = P => { // o caso do Dentinho: fica no ponto até a conversa acabar; na terceira, anda junto com a voz
    if (!v.radio || R('p3.dentinho') || maus(a => dA(a) < 16 && vejo(a)).length) return false; const p = P.find(p => !(v.denP || []).includes(p.join())); if (!p) return false; J.solta(); J.tecla('use', false);
    if (v.den === 2) { const livre = (x, z) => api.footFree(x, z, .5), d = [[1, 0], [0, 1], [-1, 0], [0, -1]].find(([x, z]) => [1, 2, 3, 4, 5, 6].every(k => livre(p[0] + x * k, p[1] + z * k))) || [0, 0], fala = document.getElementById('hsLeg').textContent.includes('Dentinho'); if (!fala) { J.den = 0; J.anda(p[0], p[1], dt, { raio: .8 }); return true; } J.den = (J.den || 0) + dt; const k = Math.min(6, J.den * .75); J.anda(p[0] + d[0] * k, p[1] + d[1] * k, dt, { raio: 1 }); return true; }
    J.anda(p[0], p[1], dt, { raio: .8 }); return true; };
`;
const com = f => ({ toString: () => `(J, M, dt) => {${AJUDA} return (${f})(); }` });
const escolhe = M => { const t = document.getElementById('hsEsc')?.textContent || '', b = [...document.querySelectorAll('#hsEsc button')].map(x => x.textContent.trim());
  if (t.includes(M.tx('p3.de.p'))) return 1; if (t.includes(M.tx('p3.fe.p'))) return 0; if (t.includes('não dá para voltar')) return 1;
  if (t.includes(M.tx('p3.ba.p'))) { const m = [[6, 10, 4, 8], [3, 9, 5, 8], [6, 9, 10, 4]][M.vars.mao | 0]; return b.findIndex(x => new RegExp('o ' + m[5 - b.length] + '$').test(x)); } return 0; };
const E = (f, op = {}) => ({ escolhe, max: 1200, travou: 200, passo: com(f), ...op });
export default {
  chegada: E(() => { if (luta(45)) return true; if (!v.radio && usa('p3.u.radio')) return true; return false; }),
  fila: E(() => false),
  recepcao: E(() => { if (luta(30)) return true; if (v.f1 && !R('p3.ferrugem') && usa('p3.u.mesa')) return true; return false; }),
  capela: E(() => luta(20) || radio([[-12, 6.3]])),
  refeitorio: E(() => luta(30) || radio([[-32, 16.6]])),
  biblioteca: E(() => luta(20) || (!v.cad && radio([[-29.6, -20]]))),
  cozinha: E(() => { if (!R('p3.baralho')) { if (luta(20)) return true; return usa('p3.u.passa'); } return false; }),
  necroterio: E(() => false),
  laboratorio: E(() => { const t = [...document.querySelectorAll('.hsb')].map(b => b.textContent).join(' '); if (luta(9)) return true; if (t.includes('QUENTE') && usa('p3.u.fria')) return true; if (t.includes('FRIO') && usa('p3.u.vapor')) return true; if (/MORNO|QUENTE|FRIO/.test(t)) { J.tecla('use', false); if (luta(30)) return true; J.para(); return true; } return false; }),
  jardim: E(() => { if (luta(14)) return true; if (v.jar && radio([[39.5, 18.4]])) return true; const p = M.meta && M.real - M.meta.t < .3 ? M.meta.p : null; if (p) { J.solta(); J.anda(p.x, p.z, dt, { raio: .5 }); return true; } return false; }),
  torre: E(() => luta(30) || (v.volta > 2 && radio([[59, -31]]))),
  caldeiras: E(() => { // a poeira e a pancada saem do cano certo
    if (!J.pf) { J.pf = 1; const f = api.puff; api.puff = (p, c, ...r) => { if (c === 0xb8a88a) J.poeira = [p.x, p.z, J.t]; return f(p, c, ...r); }; }
    if (luta(8)) return true; if (M.objetivo !== 'p3.o.canos') return false; const P = J.poeira; if (!P || J.t - P[2] > 1.2) { J.tecla('use', false); J.para(); return true; }
    const o = J.usaveis().filter(o => o.txt === tx('p3.u.valv')).sort((a, b) => Math.hypot(a.p.x - P[0], a.p.z - P[1]) - Math.hypot(b.p.x - P[0], b.p.z - P[1]))[0]; if (o) J.usa(o.p, dt); return true; }),
  ferro: E(() => false),
  ilha: E(() => false),
  fuga: E(() => { J.solta(); const p = M.meta && M.real - M.meta.t < .3 ? M.meta.p : null; if (!p) return !(J.usaveis().length); J.tecla('sprint', true); J.anda(p.x, p.z, dt, { raio: .5 }); return true; }),
  gemeos: E(() => { J.tecla('sprint', false); const G = M.atores.vivos().filter(a => a.nome === 'Prata' && a.tonto !== undefined); if (M.objetivo !== 'p3.o.gemeos' || !G.length) return false;
    const a = G.find(a => a.tonto > .3); if (a) { J.tecla('use', false); if (me.pos.x < a.pos.x + .9) { J.solta(); J.anda(a.pos.x + 1.8, a.pos.z, dt, { raio: .4 }); } else J.atira(a.pos.x, a.pos.y + .95, a.pos.z, dt, 4); return true; } J.solta();
    if (api.G.ammo[api.G.cur]?.mag < 8) J.toque('reload', 3); const u = J.usaveis().filter(o => o.txt === tx('p3.u.forno')).sort((a, b) => D(a.p.x, a.p.z) - D(b.p.x, b.p.z))[0]; if (!u) { J.para(); return true; }
    if (D(u.p.x, u.p.z) > 1.7) { J.anda(u.p.x, u.p.z, dt, { raio: 1.4 }); return true; } J.para(); if (G.some(a => Math.hypot(a.pos.x + 112, a.pos.z - u.p.z + 2.4) < 6.6)) J.usa(u.p, dt); return true; }, { max: 1500, travou: 300 }),
  cemiterio: E(() => { if (!R('p3.dentinho') && radio([[-30, -86], [20, -87], [-20, -30], [22, -14]])) return true; if (!v.cova && usa('p3.u.cova')) return true; if (acha('p3.u.estaca')) return usa('p3.u.estaca'); return false; }),
  ambulancia: E(() => false),
};
