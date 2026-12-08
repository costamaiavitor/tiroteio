// Medida da primeira partida depois de abrir o jogo (tempo até jogável e picos dos primeiros segundos).
//
// Uso: node tools/bench/carga.mjs [--pagina outra.html] [--mapas arena,favela,sanatorio] [--gfx medio] [--seg 10] [--repetir 1] [--saida arquivo.json] [--gpu 1]
// Por mapa, numa aba NOVA (navegador novo: nada em cache de programas do contexto):
//  - abrirMs: do goto até o botão "Criar sala" ficar ativo;
//  - jogavelMs: do clique em "Começar partida" (lobbyStartAviso, o caminho do jogo) até o 1º quadro desenhado da partida
//    (fim do aquecimento e um renderScene de verdade);
//  - programas: renderer.info.programs.length no menu, ao ficar jogável e depois dos primeiros segundos;
//  - primeiros SEG segundos de jogo com o loop real e ações roteirizadas (tiro, mira, recarga, troca de arma, faca, granada,
//    e no Zumbi a rodada correndo, zumbis de vários tipos nascendo e morrendo): quadro mais longo, p99 e os programas NOVOS que
//    apareceram (nome e o que tinha acabado de acontecer), que são os picos de "primeira vez".
// Variáveis: DETALHE=1 (picos, pipelines e passos da carga em JSON), LISTA=pref (programas de cada mapa em pref-mapa.json),
// PERFIL=pref (perfil de CPU .cpuprofile), TRACO=pref (traço do Chromium), SEMACAO=1 (sem o roteiro), BISECT='código' (roda com T no
// "jogável"), CHECAGEM=1 (mantém a checagem de erro dos shaders).
// Sem CHECAGEM=1 desliga renderer.debug.checkShaderErrors, como no site. Sem --gpu usa SwiftShader (o mesmo dos testes; sem KHR_parallel_shader_compile). Com --gpu 1 usa a placa da máquina.
import fs from 'node:fs';
import { chromium } from 'playwright';
import { iniciarServidor } from '../../tests/servidor.mjs';

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const MAPAS = arg('mapas', 'arena,favela,sanatorio').split(','), GFX = arg('gfx', 'medio'), SEG = +arg('seg', 11.5), REP = +arg('repetir', 1), GPU = +arg('gpu', 0);
const PAGINA = arg('pagina', ''), SAIDA = arg('saida', null), ZUMBI = new Set(['vila', 'sanatorio']);
const ARGS = GPU ? ['--ignore-gpu-blocklist', '--enable-gpu-rasterization', '--disable-gpu-vsync', '--disable-frame-rate-limit'] : ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'];

export async function medirMapa(url, mapa, { gfx = GFX, seg = SEG, log = true } = {}) {
  const br = await chromium.launch({ args: [...ARGS, '--autoplay-policy=no-user-gesture-required', '--enable-precise-memory-info'] });
  try {
    const ctx = await br.newContext({ viewport: { width: 1280, height: 720 } });
    await ctx.route(u => !/^http:\/\/(localhost|127\.0\.0\.1)/.test(String(u)) || /peerjs/.test(String(u)), r => r.abort()); // offline: sem Firebase, fontes e PeerJS
    await ctx.addInitScript(g => { try { localStorage.setItem('gfx', JSON.stringify(g)); } catch { } }, gfx);
    const pg = await ctx.newPage(), erros = []; pg.on('pageerror', e => erros.push(String(e).slice(0, 300)));
    const t0 = Date.now(); await pg.goto(url, { waitUntil: 'load', timeout: 240000 });
    await pg.waitForFunction(() => window.__T && !document.querySelector('#btnHost').disabled, null, { timeout: 240000 });
    const abrirMs = Date.now() - t0;
    await pg.waitForTimeout(1500); // o menu assenta (palco 3D, voxels)
    await pg.click('#btnHost'); await pg.waitForSelector('#lbGo', { timeout: 60000 });
    await pg.click('#lbEdit');
    const modo = ZUMBI.has(mapa) ? 'zombies' : 'dm';
    await pg.click(`#lbForm [data-mode="${modo}"]`); await pg.click(`#lbForm [data-map="${mapa}"]`);
    if (modo === 'dm') await pg.click('#lbForm [data-k="bots"][data-v="3"]');
    if (process.env.BISECT) await pg.evaluate(`window.__bisect = T => { ${process.env.BISECT} }`);
    if (process.env.TRACO) await br.startTracing(pg, { path: process.env.TRACO + '-' + mapa + '.json', categories: ['gpu', 'toplevel', 'viz', 'cc', 'blink', 'v8.execute', 'disabled-by-default-gpu.service', 'disabled-by-default-gpu.device', 'angle'] });
    let cdp = null; if (process.env.PERFIL) { cdp = await ctx.newCDPSession(pg); await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 1000 }); await cdp.send('Profiler.start'); }
    const r = await pg.evaluate(async ({ seg, semAcao, checagem }) => {
      const T = window.__T, R = T.renderer; if (!checagem) R.debug.checkShaderErrors = false; // como no site (em localhost o jogo liga a checagem, que espera o log de cada programa)
      const progMenu = R.info.programs.length;
      // 1º desenho de verdade (com vértices) de cada combinação programa + geometria + estado: no SwiftShader/ANGLE é onde o pipeline nasce
      const DZ = window.__dz = { vistos: new Set(), quadro: [], on: true }; const rbd = R.renderBufferDirect;
      R.renderBufferDirect = function (cam, sc, g, m, o, grp) {
        const r = rbd.apply(this, arguments);
        try { const pg = R.properties.get(m).currentProgram, n = g.index ? g.index.count : g.attributes.position?.count, dr = g.drawRange.count;
          if (pg && n && dr) { const rt = R.getRenderTarget(), fmt = a => a ? (a.__vxb ? a.__tipo || 'vxb' : a.array?.constructor.name || a.data?.array?.constructor.name) + a.itemSize + (a.normalized ? 'n' : '') + (a.isInterleavedBufferAttribute ? 'i' : '') : '-';
            const k = pg.id + '|' + Object.entries(g.attributes).map(([n, a]) => n + fmt(a)).join() + '|' + fmt(g.index) + '|' + [m.blending, m.transparent, m.side, m.depthTest, m.depthWrite, m.depthFunc, m.colorWrite, m.polygonOffset, m.alphaToCoverage, m.stencilWrite, m.wireframe, o.isMesh && o.matrixWorld.determinant() < 0].join() + '|' + (rt ? rt.texture.type + '/' + rt.texture.format + '/' + rt.samples + '/' + !!rt.depthTexture + rt.width + 'x' + rt.height : 'tela') + (o.isInstancedMesh ? 'I' : '') + (o.isPoints ? 'P' : o.isLine ? (o.isLineSegments ? 'LS' : 'L') : o.isSprite ? 'S' : '');
            if (!DZ.vistos.has(k)) { DZ.vistos.add(k); (DZ.todos ||= []).push(k); if (DZ.on) DZ.quadro.push((m.name || m.type) + '#' + pg.id + ' ' + (o.name || o.type) + (R.getRenderTarget() ? '@rt' : '') + (window.__dzChave ? ' {' + k + '}' : '')); } } } catch (e) { }
        return r;
      };
      const t0 = performance.now();
      setTimeout(() => document.querySelector('#lbGo').click(), 0);
      // jogável: inGame, sem aquecimento e um quadro desenhado depois disso
      await new Promise(ok => { const f = () => { if (!T.WARM && T.S.players.get('h')?.alive && (T.S.st.mode !== 'zombies' || T.Z.on) && !document.getElementById('warmMsg')) requestAnimationFrame(() => ok()); else setTimeout(f, 5); }; f(); });
      if (window.__bisect) window.__bisect(T);
      DZ.quadro = []; DZ.pos = (DZ.todos || []).length; const jogavelMs = performance.now() - t0, progJogavel = R.info.programs.length, lista = R.info.programs.map(p => [p.name, p.usedTimes, p.cacheKey]), carga = (window.__CARGA || []).filter(p => p[0] !== 'quem');
      const vistos = new Set(R.info.programs), novos = [];
      // jogador imortal; ações roteirizadas pelo tempo (pelas teclas do jogo: inputDown/inputUp)
      const p = T.S.players.get('h'); p.hp = 1e9; p.dwEnd = 1e12; p.money = 1e7;
      const D = (c) => T.inputDown(c), U = (c) => T.inputUp(c); let acao = 'início';
      // custo de cada troca de arma (TP5): a placa esvazia antes (finish), a troca em si (JS) e os 2 quadros seguintes com o finish
      // (render da cena + da arma até a placa terminar). Também 3 quadros comuns antes, para comparar (base)
      const gl = R.getContext(), r0 = R.render, TR = { cur: null, res: {}, base: [], acc: 0, q: 0, baseOn: false };
      R.render = function (sc) { // cada quadro termina no desenho da cena da arma
        const med = TR.cur || (TR.baseOn && TR.base.length < 4); if (!med) return r0.apply(this, arguments);
        const t = performance.now(), r = r0.apply(this, arguments); gl.finish(); TR.acc += performance.now() - t;
        if (sc === T.vmScene) { if (TR.cur) { if (++TR.cur.q >= 2) { TR.cur.ms = Math.round(TR.acc); TR.cur = null; TR.acc = 0; } } else { TR.base.push(TR.acc); TR.acc = 0; } }
        return r; };
      const troca = (nome, fn) => () => { gl.finish(); TR.acc = 0; const t = performance.now(); fn(); TR.cur = TR.res[nome] = { js: Math.round(performance.now() - t), ms: 0, q: 0 }; };
      const fimQuadro = () => { };
      const roteiro = [
        [.3, 'mira no alvo', () => { }],
        [.5, '1º tiro', () => D('Mouse0')], [1.2, 'solta tiro', () => U('Mouse0')],
        [1.6, 'mira (ADS)', () => D('Mouse2')], [2.2, 'tiro mirando', () => D('Mouse0')], [2.6, 'solta', () => { U('Mouse0'); U('Mouse2'); }],
        [3.0, 'recarga', () => D('KeyR')],
        [3.9, 'base', () => { TR.baseOn = true; }], [4.2, 'troca p/ pistola', troca('troca p/ pistola', () => D('Digit2'))], [4.8, 'tiro pistola', () => D('Mouse0')], [5.0, 'solta', () => U('Mouse0')],
        [5.4, 'faca', troca('faca', () => D('Digit3'))], [6.0, 'golpe de faca', () => { if (T.ZC.on) D('KeyV'); else { D('Mouse0'); } }], [6.3, 'solta', () => U('Mouse0')],
        [6.8, 'granada', troca('granada', () => { T.G.inv.he = Math.max(1, T.G.inv.he || 0); T.equip('he'); })], [7.3, 'joga granada', () => D('Mouse0')], [7.5, 'solta', () => U('Mouse0')],
        [8.6, 'volta à primária', troca('volta à primária', () => D('Digit1'))], [9.0, 'tiro primária', () => D('Mouse0')], [9.6, 'solta', () => U('Mouse0')],
        [9.8, 'faca de novo', troca('faca de novo', () => D('Digit3'))], [10.6, 'primária de novo', troca('primária de novo', () => D('Digit1'))],
      ];
      const dts = [], cam = T.camera; let k = 0, last = performance.now(); const tj = last;
      await new Promise(ok => {
        const f = () => {
          fimQuadro(); const t = performance.now(), s = (t - tj) / 1000; dts.push([t - last, s, acao, [...(DZ.prev || []), '>>', ...DZ.quadro]]); last = t; DZ.prev = DZ.quadro; DZ.quadro = [];
          while (!semAcao && k < roteiro.length && s >= roteiro[k][0]) { acao = roteiro[k][1]; try { roteiro[k][2](); } catch (e) { console.warn(e); } k++; }
          const a = T.G.ammo[T.G.cur]; if (a) a.res = Math.max(a.res, 90);
          // mira no inimigo mais perto (bot ou zumbi)
          let best = null, bd = 1e9; const alvos = T.ZC.on ? [...T.ZC.zs.values()].filter(z => !z.dead).map(z => z.pos) : [...T.R.values()].filter(q => q.alive).map(q => q.pos);
          for (const q of alvos) { const d = (q.x - cam.position.x) ** 2 + (q.z - cam.position.z) ** 2; if (d < bd) { bd = d; best = q; } }
          if (best && acao !== 'joga granada') { T.me.yaw = Math.atan2(-(best.x - cam.position.x), -(best.z - cam.position.z)); T.me.pitch = Math.atan2(best.y + 1.2 - cam.position.y, Math.sqrt(bd)); }
          for (const pg of R.info.programs) if (!vistos.has(pg)) { vistos.add(pg); novos.push([+s.toFixed(2), acao, pg.name]); }
          if (s < seg) requestAnimationFrame(f); else ok();
        };
        requestAnimationFrame(f);
      });
      dts.shift(); const so = dts.map(d => d[0]).sort((a, b) => a - b), pior = dts.reduce((a, b) => b[0] > a[0] ? b : a);
      const picos = dts.filter(d => d[0] > 100).map(d => [Math.round(d[0]), +d[1].toFixed(2), d[2], d[3].length, d[3].slice(0, 40).join('; ')]);
      // 1ª troca de arma (TP5): ms da troca (JS) + 2 quadros com a placa terminando; base: mediana de quadros comuns medidos igual
      R.render = r0; const trocas = { base: Math.round(TR.base.sort((a, b) => a - b)[TR.base.length >> 1] || 0) }; for (const [k, v] of Object.entries(TR.res)) trocas[k] = v.js + '+' + Math.round(v.ms);
      const prim = dts.filter(d => d[1] < 1.5 || d[0] > 100).map(d => [Math.round(d[0]), +d[1].toFixed(2), d[3].join('; ').slice(0, 3000)]);
      const ex = window.__extra, pipes = (DZ.todos || []).slice(DZ.pos);
      return { tp5: T.TP5 ? { armas: T.TP5.ult, subidas: T.TP5.n } : null, trocas, pipes: pipes.length, pipesL: pipes.map(k => k.slice(0, 160)), extra: ex instanceof Map ? [...ex].map(([k, v]) => [k, JSON.stringify(v)]) : ex, prim, progMenu, jogavelMs: Math.round(jogavelMs), progJogavel, progFim: R.info.programs.length, quadros: dts.length, maxMs: Math.round(pior[0]), maxEm: [+pior[1].toFixed(2), pior[2]],
        p99: Math.round(so[Math.floor(so.length * .99)]), mediana: Math.round(so[so.length >> 1]), picos, novos, carga, lista, zumbis: T.ZC.on ? T.ZC.zs.size : undefined };
    }, { seg, semAcao: !!process.env.SEMACAO, checagem: !!process.env.CHECAGEM });
    const out = { mapa, gfx, abrirMs, ...r, erros };
    if (process.env.TRACO) await br.stopTracing();
    if (cdp) { const { profile } = await cdp.send('Profiler.stop'); fs.writeFileSync(process.env.PERFIL + '-' + mapa + '.cpuprofile', JSON.stringify(profile)); }
    if (log) console.log(`${mapa}: abrir ${abrirMs} ms | jogável ${r.jogavelMs} ms | programas menu ${r.progMenu} -> jogável ${r.progJogavel} -> +${seg}s ${r.progFim} | quadro máx ${r.maxMs} ms (${r.maxEm}) p99 ${r.p99} mediana ${r.mediana} | programas novos ${r.novos.length}, pipelines novos ${r.pipes} | trocas ${JSON.stringify(r.trocas)} tp5 ${JSON.stringify(r.tp5)}`);
    return out;
  } finally { await br.close(); }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { srv, url } = await iniciarServidor(0);
  const todos = [];
  try {
    for (let i = 0; i < REP; i++) for (const m of MAPAS) {
      const o = await medirMapa(url + PAGINA, m); todos.push(o);
      if (process.env.DETALHE) console.log(JSON.stringify({ pipesL: o.pipesL, extra: o.extra, prim: o.prim, picos: o.picos, novos: o.novos, carga: o.carga, erros: o.erros }, null, 1)); if (process.env.LISTA) fs.writeFileSync(process.env.LISTA + '-' + m + '.json', JSON.stringify(o.lista, null, 1));
    }
  } finally { srv.close(); }
  if (SAIDA) fs.writeFileSync(SAIDA, JSON.stringify(todos, null, 1));
}
