// Um jogador simulado joga cada parte SEM robô, pelas teclas do jogo (HIST_PARTE=n, HIST_ETAPA=id começa no meio, HIST_ATE=id para antes dela, HIST_CENARIO='{...}').
// Regra geral: luta com quem vê, usa o que dá para usar, vai para onde a história manda. Mecânica própria fica em tests/joga/pNN.mjs: { etapa: { passo?, escolhe?, travou?, max? } };
// `passo(J, M, dt)` devolve true quando cuidou do quadro; senão vale a regra geral. Cada etapa que trava é anotada e pulada, para a lista sair inteira de uma vez.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { abrirHist, entra } from './_historia.mjs';
import { poeJogador, joga } from './_jogador.mjs';
const quais = (process.env.HIST_PARTE || '1').split(',').map(Number); let j, page;
before(async () => { j = await abrirHist(); page = j.page; await page.setViewportSize({ width: 320, height: 180 }); }); after(async () => { await j?.fechar(); });
const geral = (J, M, dt) => { // também usada por quem escreve `passo` próprio: J.geral(J, M, dt)
  const me = M.api.me, G = M.api.G, armado = !M.semArma && !M.semTiro() && Object.values(G.inv || {}).some(v => v && v !== 'knife');
  if (M.digita) { const c = M.digita.certa; J.dg = (J.dg || 0) + 1; if (J.dg % 4) return; const i = (J.dgi = (J.dgi | 0)); if (i < c.length) { M.digita.tecla({ code: /\d/.test(c[i]) ? 'Digit' + c[i] : 'Key' + c[i] }); J.dgi++; } else { M.digita.tecla({ code: 'Enter' }); J.dgi = 0; } return; }
  if (M.painel) { const q = document.getElementById('hsQ'); if (q && M.certas) { J.pn = (J.pn || 0) + dt; if (J.pn > .5) { J.pn = 0; const b = M.certas.map(c => q.querySelector(`[data-id="${c}"]`)).find(b => b.getAttribute('aria-pressed') !== 'true'); (b || q.querySelector('.ok')).click(); } } return; }
  const ini = M.atores.vivos().filter(a => (a.faccao === 'gangue' || a.faccao === 'zumbi') && !a.essencial), vistos = ini.filter(a => a.pos.distanceTo(me.pos) < 45 && J.ve(a.pos.x, a.pos.y + 1.15, a.pos.z));
  if (armado && vistos.length && !M.regra.furtivo) { J.tecla('use', false); return J.luta(dt, vistos); } J.solta();
  const AL = [...M.alvos.values()].filter(a => a.vivo).map(a => a.g.position); if (armado && AL.length) { const p = AL.sort((a, b) => J.ve(b.x, b.y, b.z) - J.ve(a.x, a.y, a.z) || a.distanceTo(me.pos) - b.distanceTo(me.pos))[0]; return J.ve(p.x, p.y, p.z) ? J.atira(p.x, p.y, p.z, dt) : J.anda(p.x, p.z, dt, { raio: 1 }); }
  J.usos ||= new Map(); const U = J.usaveis().map(o => { const k = o.txt + '|' + Math.round(o.p.x) + '|' + Math.round(o.p.z); return { ...o, k, n: J.usos.get(k) | 0, d: Math.hypot(o.p.x - me.pos.x, o.p.z - me.pos.z) }; }).sort((a, b) => a.n - b.n || a.d - b.d), meta = M.meta && M.real - M.meta.t < .3 ? M.meta.p : null;
  if (J.foco && (J.t - J.foco.t > 25 || !U.some(o => o.u === J.foco.u))) { J.usos.set(J.foco.k, (J.usos.get(J.foco.k) | 0) + 1); J.foco = null; J.tecla('use', false); }
  if (meta && !(U.length && Math.floor(J.t / 30) % 2)) { J.tecla('use', false); return J.anda(meta.x, meta.z, dt, { raio: .5 }); } // alterna entre ir ao lugar e usar o que há por perto
  if (U.length) { J.foco ||= { u: U[0].u, k: U[0].k, t: J.t }; const o = U.find(o => o.u === J.foco.u); if (o) return J.usa(o.p, dt, !!o.u.segura); }
  if (armado && ini.length) return J.luta(dt, ini); J.para();
};
for (const n of quais) test(`Parte ${n}: joga sem robô, etapa por etapa`, async () => {
  const cen = JSON.parse(process.env.HIST_CENARIO || '{}'), f = new URL(`./joga/p${String(n).padStart(2, '0')}.mjs`, import.meta.url), esp = fs.existsSync(f) ? (await import(f)).default : {}, parte = (await import(`../js/historia/partes/p${String(n).padStart(2, '0')}.js`)).default, ids = parte.etapas.map(e => e.id);
  await page.evaluate(([n, cen]) => { Object.assign(window.__T.M.hist, { vencidas: n - 1, dificuldade: 1, ...cen }); }, [n, cen]); await entra(page, n, { etapa: process.env.HIST_ETAPA || undefined }); if (process.env.HIST_VARS) { await page.evaluate(([v, pos]) => { const M = window.__T.M, c = structuredClone(M.cp || M.hist.checkpoint); Object.assign(c.vars, v); if (pos) { c.pos[0] = pos[0]; c.pos[2] = pos[1]; } M.cp = c; M.vaiPara(c.etapa, c); }, [JSON.parse(process.env.HIST_VARS), JSON.parse(process.env.HIST_POS || 'null')]); await page.waitForTimeout(1500); } /* começa no meio de uma etapa, como quem volta do ponto salvo */ await poeJogador(page, { erro: .03, giro: 5, gfx: process.env.HIST_GFX, conforto: JSON.parse(process.env.HIST_CONFORTO || 'null') });
  await page.evaluate(g => { window.__J.geral = (new Function('return (' + g + ')'))(); const J = window.__J, M = window.__T.M, q = J.quadro; let cp = M.cp, t = M.real, e = M.etapa?.id; J.vaos = []; J.quadro = function (...a) { const r = q.apply(this, a); if (M.cp !== cp || M.fimParte) { if (M.real - t > 45) J.vaos.push([Math.round(M.real - t), e, M.etapa?.id]); cp = M.cp; t = M.real; e = M.etapa?.id; } return r; }; }, geral.toString()); // vaos: os trechos mais longos sem salvar, em segundos do jogador simulado
  const lista = [], visto = {}; for (let k = 0; k < 80; k++) {
    const e = await page.evaluate(() => window.__T.M.fimParte ? null : window.__T.M.etapa.id); if (!e || e === process.env.HIST_ATE) break; visto[e] = (visto[e] | 0) + 1; const E = esp[e] || {};
    await page.evaluate(([e, p, c]) => { const J = window.__J, F = s => (new Function('return (' + s + ')'))(); J.e0 = e; J.m0 = J.mortes; J.usos = new Map(); J.foco = null; J.prop = p ? F(p) : null; J.escolhe = c ? /=>|function/.test(c) ? F(c) : +c : 0; }, [e, E.passo?.toString(), E.escolhe == null ? null : String(E.escolhe)]);
    const t0 = Date.now(), r = await joga(page, { passo: (J, M, dt) => { if (!(J.prop && J.prop(J, M, dt))) J.geral(J, M, dt); }, fim: (M, J) => M.etapa.id !== J.e0, max: E.max || 900, travou: E.travou || 120, ...(E.marca ? { marca: E.marca } : {}) });
    const ok = !!r.ok && !r.erros.length; lista.push({ e, ok, mortes: r.mortes, t: r.t, real: Math.round((Date.now() - t0) / 1000), ...(ok ? {} : { travou: !!r.travou, obj: r.obj, pos: r.pos, arma: r.arma, uso: r.uso, vivos: r.vivos, espera: r.espera, gente: r.gente, mortes: r.mortes, hp: r.hp, vars: r.vars, erros: r.erros }) }); console.log('# etapas ' + JSON.stringify(lista.at(-1)));
    if (!ok) { const prox = ids[ids.indexOf(e) + 1]; if (!prox) break; await page.evaluate(p => { const M = window.__T.M; M.registro.length = 0; M.vaiPara(p); }, prox); await page.waitForTimeout(300); } if (visto[e] > 7) { lista.push({ e: e + ' (repetiu demais)', ok: false }); break; }
  }
  console.log('# etapas vaos ' + n + ' ' + JSON.stringify(await page.evaluate(() => window.__J.vaos.sort((a, b) => b[0] - a[0]).slice(0, 8))) + ' resolvidos ' + await page.evaluate(() => window.__T.M.hist.resolvidos.join(' ')));
  assert.deepEqual(lista.filter(x => !x.ok).map(x => x.e), [], 'etapas em que o jogador ficou preso'); assert.deepEqual(j.erros, []);
});
