// Mecânicas da Parte TRÊS que a regra geral do jogador simulado não resolve: guiar o Ferrugem pela câmera e às cegas, o baralho no espelho, o rádio que anda, o destilador, os canos e as costas dos Gêmeos.
// Só age pelas teclas e só decide pelo que está na tela: objetivo, barras, legenda, cartas do espelho, poeira e quem está à vista (da câmera, quando a mesa está ligada). Erra e tenta de novo.
// Os pontos do rádio são coordenadas de quem anda pelo lugar: só vai até eles depois que a barra do sinal aparece.
// Cenários que mudam a jogabilidade: escolha A (sirene chamada), B (vigias com vista curta), C (bilhete e nota do cano); casos feitos e, com semCasos: 1 no HIST_CENARIO (campo só deste teste), nenhum caso feito e a porta da cozinha arrombada.
const AJUDA = `
  const api = M.api, me = api.me, tx = id => M.tx(id), D = (x, z) => Math.hypot(x - me.pos.x, z - me.pos.z), K = api.keys, pula = !!M.hist.semCasos, TX = s => document.querySelector(s)?.textContent || '', visto = e => !!e && e.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  const legenda = () => { const e = document.getElementById('hsLeg'); return visto(e) ? e.textContent : ''; }, barras = () => [...document.querySelectorAll('.hsb')].filter(visto).map(b => b.textContent).join(' ');
  const acha = id => J.usaveis().filter(o => o.txt === tx(id)).sort((a, b) => D(a.p.x, a.p.z) - D(b.p.x, b.p.z))[0], usa = id => { const o = acha(id); if (!o) return false; J.usa(o.p, dt, !!o.u.segura); return true; };
  const seco = () => { const L = ['primary', 'secondary', 'third'].map(k => api.G.inv?.[k]).filter(id => api.G.ammo[id]); return L.length && !L.some(id => api.G.ammo[id].mag + api.G.ammo[id].res > 0); };
  const maus = f => M.atores.vivos().filter(a => (a.faccao === 'gangue' || a.faccao === 'zumbi') && J.ve(a.pos.x, a.pos.y + 1.15, a.pos.z) && (!f || f(a))), dA = a => D(a.pos.x, a.pos.z), meta = () => M.meta && M.real - M.meta.t < .3 ? M.meta.p : null;
  const luta = r => { if (seco() && usa('p3.u.caixa')) { J.solta(); return true; } const L = maus(a => dA(a) < r); if (!L.length) { J.solta(); return false; } J.tecla('use', false); J.luta(dt, L); return true; };
  const tec = n => { for (const k of [1, 2, 3, 4]) K['Digit' + k] = k === n; };
  if (!J.mesa) { J.mesa = J.quadro; J.quadro = (d, p) => { if (M.cam && M.objetivo === 'p3.fe.ordens' && !M.dlg && !M.esc && !M.morto) { J.t += d; J.guia(); } else if (M.objetivo === 'p3.fe.ordens' && !M.dlg && !M.esc && !M.morto && TX('#hsObj').includes(tx('p3.fe.cam4'))) { J.t += d; J.guia(); } else { if (J.guiou) { J.guiou = 0; tec(0); } J.mesa(d, p); } }; // na mesa das câmeras o corpo não anda: só as teclas 1 a 3
    J.guia = () => { J.guiou = 1; if (TX('#hsObj').includes(tx('p3.fe.cam4'))) { const l = legenda(), i = [['p3.fe.ouP', 2], ['p3.fe.ouB', 3], ['p3.fe.ouN', 1]].find(([t]) => l.includes(tx(t))); if (i) tec(i[1]); return; }
      const V = api.THREE.Vector3, C = M.cam; if (!C) return; const cp = new V(...C.p), ca = new V(...C.a).sub(cp).normalize(), naTela = a => { const p = new V(a.pos.x, 1.2, a.pos.z); return p.clone().sub(cp).normalize().dot(ca) > .5 && api.losClear(cp, p); };
      const L = M.atores.L.filter(naTela), f = L.find(a => a.nome === 'Ferrugem'), z = L.find(a => a.tipo === 'zumbi'), g = L.find(a => a.tipo === 'capanga'); if (!f) { tec(1); return; } const P = f.pos, d = a => a ? Math.hypot(a.pos.x - P.x, a.pos.z - P.z) : 99, fr = g ? Math.cos(g.yaw - Math.atan2(-(P.x - g.pos.x), -(P.z - g.pos.z))) : -1;
      tec(g && d(g) < 8.4 && (fr > .4 || d(g) < 2) && api.losClear(new V(g.pos.x, 1.2, g.pos.z), new V(P.x, 1.2, P.z)) ? 3 : d(z) < 4.8 ? 2 : 1); }; }
  const radio = P => { // a barra do sinal chama; a voz que anda se acha pela barra que sobe ou desce
    if (J.rdE !== M.etapa.id) { J.rdE = M.etapa.id; J.rdT = 0; } if (pula || J.rdT > 120 || maus(a => dA(a) < 16).length || !(barras().includes(tx('p3.b.sinal')) || legenda().includes('Dentinho'))) return false; J.rdT += dt; J.solta(); J.tecla('use', false);
    const p = P.slice().sort((a, b) => D(...a) - D(...b))[0], fala = legenda().includes('Dentinho'); if (!fala) { J.rumo = null; J.anda(p[0], p[1], dt, { raio: .8 }); return true; }
    const b = [...document.querySelectorAll('.hsb')].find(b => visto(b) && b.textContent.includes(tx('p3.b.sinal'))); if (!b || b.textContent.includes(tx('p3.b.clara'))) { J.para(); J.rumo = J.rumo && { ...J.rumo, n: null }; return true; }
    const n = b.querySelector('u')?.getBoundingClientRect().width || 0; J.rumo ||= { k: 0, n, t: J.t + .6 }; if (J.rumo.n == null) { J.rumo.n = n; J.rumo.t = J.t + .6; } if (J.t > J.rumo.t) { if (n < J.rumo.n) J.rumo.k = (J.rumo.k + (J.rumo.v ? 1 : 2)) % 4, J.rumo.v = !J.rumo.v; J.rumo.n = n; J.rumo.t = J.t + .6; }
    const d = [[1, 0], [0, 1], [-1, 0], [0, -1]][J.rumo.k]; J.anda(me.pos.x + d[0] * 2, me.pos.z + d[1] * 2, dt, { raio: .3 }); return true; };
`;
const com = f => ({ toString: () => `(J, M, dt) => {${AJUDA} return (${f})(); }` });
const escolhe = M => { const t = document.getElementById('hsEsc')?.textContent || '', b = [...document.querySelectorAll('#hsEsc button')].map(x => x.textContent.trim());
  if (t.includes(M.tx('p3.de.p'))) return 1; if (t.includes(M.tx('p3.fe.p'))) return 0; if (t.includes('não dá para voltar')) return 1;
  if (t.includes(M.tx('p3.ba.p'))) { // o Lambari tem de levar três das quatro: conta com as cartas que o espelho mostra
    const mao = b.map(x => +(/o (\d+)$/.exec(x) || [])[1]).filter(Boolean), E = document.getElementById('hsMeio'), C = [...E.querySelectorAll('[aria-label^="carta"]')].map(x => +x.textContent), n = +E.querySelector('.plc').textContent, funga = E.textContent.includes(M.tx('p3.ba.funga'));
    if (funga || E.textContent.includes(M.tx('p3.ba.ri'))) { const m = Math.max(C[0], funga ? 9 : 0), g = mao.filter(x => x > m).sort((a, b) => a - b), q = mao.filter(x => x <= m).sort((a, b) => a - b); return mao.indexOf(n < 3 && g.length ? g[0] : q.length ? q[0] : g[0]); }
    const T = []; for (let i = 0; i < C.length; i += 2) T.push(Math.max(C[i], C[i + 1])); const da = (L, i, k) => i === T.length ? k === 3 : L.some((x, j) => da(L.filter((_, y) => y !== j), i + 1, k + (x > T[i]))); const j = mao.findIndex((x, j) => da(mao.filter((_, y) => y !== j), 1, n + (x > T[0]))); return j < 0 ? 0 : j; } return 0; };
const E = (f, op = {}) => ({ escolhe, max: 1200, travou: 200, passo: com(f), ...op });
export default {
  chegada: E(() => luta(45) || !pula && usa('p3.u.radio')),
  fila: E(() => false),
  recepcao: E(() => luta(30) || !pula && usa('p3.u.mesa')),
  capela: E(() => luta(20) || radio([[-12, 6.3]])),
  refeitorio: E(() => luta(30) || radio([[-32, 16.6]])),
  biblioteca: E(() => luta(20) || radio([[-29.6, -20]])),
  cozinha: E(() => luta(20) || (pula ? usa('p3.u.arromba') : usa('p3.u.passa'))),
  necroterio: E(() => false),
  laboratorio: E(() => { const t = barras(); if (luta(13) || maus(a => a.faccao === 'gangue').length && luta(40)) return true; if (t.includes('QUENTE') && usa('p3.u.fria')) return true; if (t.includes('FRIO') && usa('p3.u.vapor')) return true; if (/MORNO|QUENTE|FRIO/.test(t)) { J.tecla('use', false); if (luta(30)) return true; J.para(); return true; } return false; }),
  jardim: E(() => { if (luta(14) || radio([[39.5, 18.4]])) return true; const p = meta(); if (p) { J.solta(); J.anda(p.x, p.z, dt, { raio: .5 }); return true; } return false; }), // contra o atirador: não para
  torre: E(() => luta(30) || radio([[59, -31]])),
  caldeiras: E(() => { // a poeira e a pancada saem do cano certo: só vale a que está à vista
    if (!J.pf) { J.pf = 1; const f = api.puff; api.puff = (p, c, ...r) => { if (c === 0xb8a88a && J.ve(p.x, p.y, p.z)) J.poeira = [p.x, p.z, J.t]; return f(p, c, ...r); }; }
    if (luta(8)) return true; if (M.objetivo !== 'p3.o.canos') return false; const P = J.poeira; if (!P || J.t - P[2] > 1.2) { J.tecla('use', false); if (J.t - (P ? P[2] : J.pf0 ||= J.t) > 4) J.anda(-43, 55.4, dt, { raio: .8 }); else J.para(); return true; }
    const o = J.usaveis().filter(o => o.txt === tx('p3.u.valv')).sort((a, b) => Math.hypot(a.p.x - P[0], a.p.z - P[1]) - Math.hypot(b.p.x - P[0], b.p.z - P[1]))[0]; if (o) J.usa(o.p, dt); return true; }),
  ferro: E(() => { if (luta(40) || radio([[-60, 110], [18, 109]])) return true; const p = meta(); if (!p) return false; J.anda(p.x, p.z, dt, { raio: .5 }); return true; }), // as caixas do Fixador são opcionais
  ilha: E(() => false),
  fuga: E(() => { J.solta(); const p = meta(); if (!p) return !J.usaveis().length; J.tecla('sprint', true); J.anda(p.x, p.z, dt, { raio: .5 }); return true; }),
  gemeos: E(() => { J.tecla('sprint', false); if (M.objetivo !== 'p3.o.gemeos') return false; const G = maus(a => a.nome === 'Prata'); // tonto = agachado, de costas para o corredor
    const a = G.find(a => a.pose === 'agachado'); if (a) { J.tecla('use', false); if (me.pos.x < a.pos.x + .9) { const w = [a.pos.x + 1.8, a.pos.z]; J.solta(); J.anda(w[0], w[1], dt, { raio: .4 }); } else J.atira(a.pos.x, a.pos.y + .95, a.pos.z, dt, 4); return true; } J.solta();
    if (seco() && usa('p3.u.caixa')) return true; if (api.G.ammo[api.G.cur]?.mag < 8) J.toque('reload', 3); const u = acha('p3.u.forno'); if (!u) { J.para(); return true; }
    if (D(u.p.x, u.p.z) > 1.7) { J.anda(u.p.x, u.p.z, dt, { raio: 1.4 }); return true; } J.para(); if (G.some(a => a.pos.x < -102.4 && Math.abs(a.pos.z - u.p.z + 1.2) < 3.6)) J.usa(u.p, dt); return true; }, { max: 1500, travou: 300 }),
  cemiterio: E(() => luta(30) || radio([[-30, -86], [20, -87], [-20, -30], [22, -14]]) || usa('p3.u.cova') || usa('p3.u.estaca')),
  ambulancia: E(() => false),
};
