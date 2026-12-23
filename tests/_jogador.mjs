// Jogador simulado da história: anda por caminho a pé, vira com velocidade de giro, mira com erro de mão e age SÓ pelas teclas do jogo.
// Prova o que o robô pula (h.robo). Uso:
//   await poeJogador(page, { erro: .03, giro: 5 });
//   const r = await joga(page, { max: 300, passo: (J, M, dt) => { ...decide o que fazer neste 1/30 s... }, fim: (M, J) => M.etapa.id !== 'kombi' });
// `passo` e `fim` rodam na página: não enxergam variáveis do teste; o que precisar vai em op.dados (J.d). Falas, notas e pausas de leitura o jogador fecha sozinho.
import { noJogo } from './_historia.mjs';
export async function poeJogador(page, op = {}) {
  await page.evaluate(async op => {
    const T = window.__T, M = T.M, api = M.api, me = api.me, G = api.G, V3 = api.THREE.Vector3, { criaRegiao } = await import('./js/historia/atores.js');
    const cv = document.querySelector('canvas'); Object.defineProperty(document, 'pointerLockElement', { get: () => cv, configurable: true }); // o gatilho só vale com o mouse preso
    T.CFG.gfx = op.gfx || 'baixo'; T.applyQuality?.(); const R0 = T.renderer.render; window.__desenha = on => { T.renderer.render = on ? R0 : () => { }; }; window.__desenha(false); { const s = document.createElement('style'); s.textContent = '#click{display:none!important}'; document.head.append(s); } if (op.conforto) { Object.assign(M.hist.conforto, op.conforto); M.hud?.conforto(); }
    const cod = a => api.BIND?.cur?.[a]?.[0] || { fwd: 'KeyW', fire: 'Mouse0', mark: 'KeyZ', use: 'KeyF', jump: 'Space', crouch: 'KeyC' }[a], giro = op.giro ?? 5, erro = op.erro ?? .03;
    let sorte = op.semente || 7; const rnd = () => (sorte = (sorte * 16807) % 2147483647) / 2147483647 - .5, dif = a => Math.atan2(Math.sin(a), Math.cos(a));
    const J = window.__J = { t: 0, d: op.dados || {}, log: [], ex: 0, ey: 0, tiro: 0, mortes: 0, rnd, cod,
      tecla(a, on) { const c = cod(a); if (on && !T.keys[c]) { T.keys[c] = true; T.inputDown(c); } else if (!on && T.keys[c]) { T.keys[c] = false; T.inputUp(c); } },
      toque(a, cada = .4) { if ((J['q' + a] || 0) > J.t) return false; J['q' + a] = J.t + cada; const c = cod(a); T.inputDown(c); T.keys[c] = true; J.solta1 = c; return true; }, // aperta e solta no quadro seguinte
      olho: () => new V3(me.pos.x, me.pos.y + (me.crouch ? 1.08 : 1.62), me.pos.z),
      ve: (x, y, z) => api.losClear(J.olho(), new V3(x, y, z)),
      mira(x, y, z, dt, tol = .02) { const o = J.olho(), dx = x - o.x, dz = z - o.z, k = giro * dt, a = dif(Math.atan2(-dx, -dz) + J.ex - me.yaw), b = Math.atan2(y - o.y, Math.hypot(dx, dz)) + J.ey - me.pitch; me.yaw += Math.max(-k, Math.min(k, a)); me.pitch += Math.max(-k, Math.min(k, b)); return Math.abs(a) < tol && Math.abs(b) < tol; },
      para() { J.tecla('fwd', false); if (!(J.agacha > J.t)) J.tecla('crouch', false); }, solta() { J.tecla('fire', false); },
      anda(x, z, dt, op2 = {}) { // devolve true quando chegou (op2.raio)
        if (Math.hypot(x - me.pos.x, z - me.pos.z) < (op2.raio ?? .6)) { J.para(); return true; }
        const C = api.curMap, w = Math.min(170, (C.w || 60)) / 2 + 2, d = Math.min(170, (C.d || 60)) / 2 + 2, rg = M.etapa.regiao || M.mapaDef?.regiao || [-w, w, -d, d], k = M.mapaId + rg.join() + '|' + api.COL.length + '|' + api.COL.reduce((s, c, i) => (s * 31 + (c.minX * 7 + c.maxX * 13 + c.minZ * 17 + c.maxZ * 19) * 100 + i) % 1e9, 0);
        if (k !== J.ch) { J.ch = k; J.R = criaRegiao(api, rg, (rg[1] - rg[0]) * (rg[3] - rg[2]) > 5000 ? 1 : .5); J.rota = null; }
        if (!J.rota || J.t > J.rt || J.alvoR !== x + '|' + z) { J.rt = J.t + .8; J.alvoR = x + '|' + z; J.rota = J.R.caminho(me.pos, { x, z }) || [[x, z]]; }
        let p = J.rota[0]; while (J.rota.length > 1 && Math.hypot(p[0] - me.pos.x, p[1] - me.pos.z) < .35) { J.rota.shift(); p = J.rota[0]; }
        const a = dif(Math.atan2(-(p[0] - me.pos.x), -(p[1] - me.pos.z)) - me.yaw), g = giro * dt; me.yaw += Math.max(-g, Math.min(g, a)); me.pitch *= .8; J.tecla('fwd', Math.abs(a) < .5);
        if (!J.pp || J.t > J.pt) { const preso = J.pp && Math.hypot(J.pp[0] - me.pos.x, J.pp[1] - me.pos.z) < .3 && T.keys[cod('fwd')]; if (preso) { J.np = (J.np | 0) + 1; if (J.np % 2) J.toque('jump', 1); else J.agacha = J.t + 4; } else J.np = 0; J.tecla('crouch', J.agacha > J.t); J.pp = [me.pos.x, me.pos.z]; J.pt = J.t + 1; } return false;
      },
      direto(x, z, dt, pula = true, raio = .35) { // em linha reta, pulando quando bate em algo: subir caixotes e telhados, que o caminho a pé não vê
        if (Math.hypot(x - me.pos.x, z - me.pos.z) < raio) { J.tecla('fwd', false); return true; } const a = dif(Math.atan2(-(x - me.pos.x), -(z - me.pos.z)) - me.yaw), g = giro * dt; me.yaw += Math.max(-g, Math.min(g, a)); J.tecla('fwd', Math.abs(a) < .25); if (pula && Math.abs(a) < .25 && Math.hypot(me.vel.x, me.vel.z) < 1.5) J.toque('jump', .5); return false;
      },
      atira(x, y, z, dt, rajada = 1) { J.para(); if ((J.tiro -= dt) > 0) { if (J.tiro < .28) J.solta(); J.mira(x, y, z, dt); return; } if (J.mira(x, y, z, dt)) { J.tecla('fire', true); J.tiro = .28 + .09 * rajada; J.ex = rnd() * erro; J.ey = rnd() * erro; } },
      troca() { const A = M.api.G.ammo, tem = w => !A[w] || A[w].mag + A[w].res > 0, w = me.weapon || M.api.G.cur, v = M.api.G.inv || {}; if (!w || tem(w)) return; const k = v.secondary && tem(v.secondary) ? 'slot2' : v.primary && tem(v.primary) ? 'slot1' : null; if (k && J.t - (J.trocou || -9) > 1) { J.trocou = J.t; J.toque(k); } }, // arma sem bala nenhuma: pega a outra, como qualquer pessoa
      luta(dt, L = M.atores.vivos().filter(a => a.faccao === 'gangue' || a.faccao === 'zumbi'), alt = 1.15) { J.troca(); // atira em quem vê, anda até quem não vê; true = não sobrou ninguém
        if (!L.length) { J.solta(); return true; } const w = G.cur, q = L.map(a => ({ a, d: a.pos.distanceTo(me.pos), v: J.ve(a.pos.x, a.pos.y + alt, a.pos.z) })).sort((a, b) => b.v - a.v || a.d - b.d)[0];
        if (w === 'knife' || !api.G.ammo[w]) J.toque(G.inv?.primary ? 'slot1' : 'slot2', 1); else if (G.ammo[w].mag <= 0) J.toque('reload', 1.5);
        if (q.v) J.atira(q.a.pos.x, q.a.pos.y + alt, q.a.pos.z, dt, 3); else { J.solta(); J.anda(q.a.pos.x, q.a.pos.z, dt, { raio: 1 }); } return false;
      },
      usa(p, dt, seg = false) { // anda até o ponto (o mesmo {p, raio, txt} de M.usaveis ou [x, z]), olha para ele e aperta ou segura "usar"
        const v = Array.isArray(p) ? { x: p[0], y: p.length > 2 ? p[1] : 1, z: p[p.length - 1] } : p; if (M.uso && Math.hypot(v.x - me.pos.x, v.z - me.pos.z) < 3.5) { J.para(); J.mira(v.x, v.y, v.z, dt, .1); if (seg) J.tecla('use', true); else J.toque('use', .6); return true; }
        J.tecla('use', false); if (Math.hypot(v.x - me.pos.x, v.z - me.pos.z) < 1.6) { J.para(); J.mira(v.x, v.y, v.z, dt, .1); } else J.anda(v.x, v.z, dt, { raio: 1.2 }); return false;
      },
      usaveis: () => [...M.usaveis].filter(u => !u.se || u.se()).map(u => ({ u, txt: u.txt, p: u.p() })).filter(o => o.p),
      escolhe: 0, // número da opção (0 a 3) ou função (M) => número
      quadro(dt, passo) { J.t += dt; if (J.solta1) { T.keys[J.solta1] = false; T.inputUp(J.solta1); J.solta1 = null; } if (M.morto) { J.mortes++; J.solta(); J.para(); if (M.morto.ato && M.morto.t > 1) J.toque('use', .5); /* depois de 3 mortes o jogo pergunta de onde voltar */ return; }
        if (M.dlg) { M.dlg.avanca(); return; } if (M.nota) { M.nota.fecha(); return; } if (M.esc) { let n = typeof J.escolhe === 'function' ? J.escolhe(M) : J.escolhe; const E = document.getElementById('hsEsc'), k = E.textContent, q = E.querySelectorAll('button').length || 1; if (J.escDono !== M.esc) { J.escDono = M.esc; (J.vezes ||= {})[k] = (J.vezes[k] ?? -1) + 1; } if (n == null || n === 0 && typeof J.escolhe !== 'function') n = J.vezes[k] % q; /* a mesma pergunta de novo: tenta a opção seguinte */ M.esc.tecla({ code: 'Digit' + (n + 1) }); return; } if (M.cam) return; passo(J, M, dt); } };
  }, op);
}
// roda até `fim` ser verdade, `max` segundos de jogo, ou `travou` segundos sem nada mudar (marca: o que conta como avanço)
// HIST_FOTOS=<pasta>: o jogador fotografa o que vê a cada etapa, objetivo novo, nota, escolha e trecho de cena. HIST_TELA=1280x720, HIST_GFX=baixo|medio|alto, HIST_CONFORTO='{...}'
let nFoto = 0, visto = '', nCena = 0; const FOTOS = process.env.HIST_FOTOS, TELA = (process.env.HIST_TELA || '1280x720').split('x').map(Number);
async function foto(page, u) {
  const k = [u.etapa, u.obj, u.espera.replace('parado', ''), u.lugar].join('|'); if (/cena/.test(u.espera)) { if (++nCena > 14) return; } else { nCena = 0; if (k === visto) return; } visto = k; const fs = await import('node:fs'); fs.mkdirSync(FOTOS, { recursive: true });
  for (let t = 0; ; t++) { try { await page.setViewportSize({ width: TELA[0], height: TELA[1] }); break; } catch (e) { if (t > 4) throw e; await page.evaluate(() => document.fullscreenElement && document.exitFullscreen()).catch(() => {}); await page.waitForTimeout(500); } } /* em tela cheia a janela não muda de tamanho */ await page.evaluate(() => { window.__desenha(true); window.__T.sim(1 / 60); /* a abertura é um canvas do tamanho da tela: pinta de novo no tamanho da foto */ }); await page.waitForTimeout(450); await page.screenshot({ timeout: 150000, path: `${FOTOS}/${String(++nFoto).padStart(3, '0')}-${u.etapa}${u.espera ? '-' + u.espera.replace(/\+/g, '-') : ''}.png` }); await page.evaluate(() => window.__desenha(false)); await page.setViewportSize({ width: 320, height: 180 });
}
export async function joga(page, { passo, fim, marca = M => [M.etapa?.id, M.objetivo, M.atores?.vivos().length, JSON.stringify(M.vars)].join('|'), max = 300, travou = 90, dados }) {
  await page.evaluate(([p, f, m, d]) => { const F = s => (new Function('return (' + s + ')'))(); window.__J.passo = F(p); window.__J.fim = F(f); window.__J.marca = F(m); if (d) Object.assign(window.__J.d, d); }, [passo.toString(), fim.toString(), marca.toString(), dados || null]);
  let u, ant = '', parado = 0; for (let i = 0; i < max / 5; i++) {
    u = await noJogo(page, (T, ft) => { const M = T.M, J = window.__J; let ok = false; if (T.histApi().WARM) return { warm: 1 }; for (let k = 0; k < 150 && !ok; k++) { if (ft && k > 32 && (M.cam || M.nota || M.esc)) break; J.quadro(1 / 30, J.passo); T.sim(1 / 30, 1 / 30); ok = !!M.fimParte || !!J.fim(M, J); } return { ok, marca: J.marca(M), etapa: M.etapa?.id, obj: M.objetivo, t: +J.t.toFixed(1), pos: [T.me.pos.x, T.me.pos.y, T.me.pos.z].map(v => +v.toFixed(1)), yaw: +T.me.yaw.toFixed(2), arma: M.api.G.cur, uso: M.uso?.txt || null, espera: [T.HS.parado ? 'parado' : '', M.dlg ? 'fala' : '', M.esc ? 'escolha' : '', M.nota ? 'nota' : '', M.cam ? 'cena' : '', M.painel ? 'quadro' : '', M.morto ? 'morto' : ''].filter(Boolean).join('+'), usos: [...M.usaveis].filter(u => !u.se || u.se()).map(u => { const p = u.p(); return p && [u.txt, +p.x.toFixed(1), +p.z.toFixed(1)]; }), meta: M.meta && M.real - M.meta.t < .3 ? [M.meta.p.x, M.meta.p.z] : null, vivos: M.atores?.vivos().length, gente: M.atores?.vivos().map(a => [a.id.slice(3), +a.pos.x.toFixed(1), +a.pos.y.toFixed(1), +a.pos.z.toFixed(1), a.modo]), vars: M.vars, mortes: M.mortes, hp: T.S.players.get('h')?.hp, erros: M.registro, log: J.log }; }, !!FOTOS);
    if (u.warm) { await page.waitForTimeout(300); i--; continue; } if (process.env.HIST_VE) (await import('node:fs')).appendFileSync(process.env.HIST_VE, JSON.stringify(u) + '\n');
    if (FOTOS) await foto(page, u); if (u.ok) return u; if (u.marca !== ant) { ant = u.marca; parado = 0; } else if ((parado += 5) >= travou) return { ...u, travou: true };
  }
  return { ...u, tempo: true };
}
