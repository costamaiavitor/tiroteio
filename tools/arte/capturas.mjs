// Capturas de arte (antes/depois): abre o jogo de verdade num Chromium (Playwright), monta cada cena com o relógio travado (T.sim)
// e grava um conjunto FIXO de vistas, sempre com os mesmos nomes, câmeras e opções. Rodar antes e depois de uma mudança visual e
// comparar as pastas (tools/arte/compara.mjs monta a folha lado a lado).
//
// Uso:
//   node tools/arte/capturas.mjs --saida <pasta> [--grupos menu,mapas,bonecos,zumbis,armas,efeitos,campo] [--mapas arena,dust,...]
//                                [--gfx alto|medio|baixo] [--tam 1280x720] [--prototipo] [--log]
//   --saida   pasta das imagens (criada se faltar). Nomes: <grupo>_<cena>_<vista>.png (ex.: mapa_arena_visao_a.png)
//   --grupos  o que capturar (padrão: todos). Cada grupo abre um navegador próprio (um travamento não derruba os outros)
//   --mapas   só estes mapas no grupo 'mapas' (padrão: todos os 10 de partida; o Campo de Tiro é o grupo 'campo')
//   --gfx     qualidade gráfica forçada (padrão: alto, como numa placa boa). Use a mesma no antes e no depois
//   --tam     tamanho da janela (deviceScaleFactor 1)
//   --prototipo  prévia do estilo-alvo só na página (docs/overhaul/estilo-visual.md 2.3): bonecos com um voxel de u/2 sem Worker e
//             texturas do mundo com NearestFilter. Não é entrega; serve para conversar sobre o alvo
// Também grava <saida>/capturas.json: por imagem, a câmera usada, draw calls, triângulos e programas do quadro (renderer.info),
// para conferir o orçamento (no máximo +10% de draw calls) entre o antes e o depois.
//
// Determinismo: Math.random da página é trocado por um gerador com semente fixa antes de o jogo carregar (mesmos bots, mesmos
// avatares sorteados, mesma vegetação), o relógio fica travado (só T.sim anda) e as câmeras saem de posições fixas por mapa.
// Sem WebGL por hardware o Chromium usa SwiftShader: lento (a Vila leva minutos), mas a imagem é a mesma.
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { iniciarServidor } from '../../tests/servidor.mjs';

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 && process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : d; };
const SAIDA = path.resolve(arg('saida', 'capturas'));
const GRUPOS = arg('grupos', 'menu,mapas,bonecos,zumbis,armas,efeitos,campo').split(',');
const TODOS_MAPAS = ['arena', 'dust', 'armazem', 'favela', 'neve', 'duna', 'miragem', 'vilarejo', 'sanatorio', 'vila'];
const MAPAS = arg('mapas', TODOS_MAPAS.join(',')).split(',');
const GFX = arg('gfx', 'alto');
const [LARG, ALT] = arg('tam', '1280x720').split('x').map(Number);
const LOG = process.argv.includes('--log');
const PROTO = process.argv.includes('--prototipo'); // prévia do estilo-alvo: grade de voxel nova nos bonecos e texel nítido no mundo, só na página
fs.mkdirSync(SAIDA, { recursive: true });
const META = fs.existsSync(path.join(SAIDA, 'capturas.json')) ? JSON.parse(fs.readFileSync(path.join(SAIDA, 'capturas.json'), 'utf8')) : {};
const salvaMeta = () => fs.writeFileSync(path.join(SAIDA, 'capturas.json'), JSON.stringify(META, null, 1));
const modoDe = m => ['sanatorio', 'vila'].includes(m) ? 'zombies' : ['duna', 'miragem', 'vilarejo'].includes(m) ? 'rounds' : 'dm';
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);

// ---------------------------------------------------------------------------------------------------------------
async function abrir() {
  const { srv, url } = await iniciarServidor(0);
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
  const ctx = await browser.newContext({ viewport: { width: LARG, height: ALT }, deviceScaleFactor: 1 });
  await ctx.route(/peerjs/, r => r.abort()); // sala offline (só o host), como nos testes
  await ctx.addInitScript(([gfx]) => {
    window.__semSorteio = true; window.__semObjetivos = true;
    let s = 0x2f6e2b1; Math.random = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    try { localStorage.setItem('tiroteio.gfx', JSON.stringify(gfx)); localStorage.setItem('tiroteio.name', JSON.stringify('Captura')); } catch { }
  }, [GFX]);
  const page = await ctx.newPage();
  const erros = [];
  page.on('pageerror', e => erros.push(String(e)));
  if (LOG) page.on('console', m => console.log('[pág]', m.text()));
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__T && !document.querySelector('#btnHost').disabled, null, { timeout: 120000 });
  if (PROTO) await page.evaluate(async () => { // bonecos no fio principal (o Worker tem o módulo dele) com um tamanho de voxel por nível e pouco ruído
    const T = window.__T, m = await T.avtMod(), u = 1 / 64; T.AVT.w = false; window.requestIdleCallback = cb => setTimeout(cb, 0); // sem Worker o assado vai pelo requestIdleCallback, que não chega com o laço de quadros sempre ocupado
    Object.assign(m.NIVEIS.f, { res: u / 2, cab: u / 2, mao: u / 2, rosto: 0, jit: .012, jitCab: .008 });
    Object.assign(m.NIVEIS.m, { res: u / 2, cab: u / 2, mao: u / 2, rosto: 0, jit: .012, jitCab: .008 }); // sem Worker só o médio roda: ele faz o papel do L0
    Object.assign(m.NIVEIS.l, { res: u, cab: u, mao: u, jit: .012, jitCab: .008 });
    for (const e of T.AVT.ent.values()) e.geos && Object.values(e.geos).forEach(g => g.dispose()); T.AVT.ent.clear(); T.AVT.fila.length = 0;
    setInterval(() => { T.scene?.traverse(o => { const ms = o.material ? [o.material].flat() : []; for (const mt of ms) for (const k of ['map', 'bumpMap']) { const t = mt[k]; if (t && t.magFilter !== T.THREE.NearestFilter && !o.isSprite) { t.magFilter = T.THREE.NearestFilter; t.needsUpdate = true; } } }); }, 500);
  });
  return { page, erros, fechar: async () => { await browser.close(); srv.close(); } };
}
const noJogo = (page, fn, a) => page.evaluate(([src, x]) => (new Function('T', 'arg', `return (${src})(T, arg)`))(window.__T, x), [fn.toString(), a]);
const quadros = (page, n = 3) => page.evaluate(n => new Promise(r => { let k = 0; const f = () => (++k >= n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);

// Ajudas instaladas na página (uma vez por navegador): câmera livre com o relógio travado, HUD e arma escondidos, fila de voxels drenada.
function instalar() {
  const T = window.__T, A = window.__ARTE = {};
  A.hud = on => { for (const s of ['#hud', '#xhair', '#mm', '#minimap', '#killfeed', '#centerMsg', '#warmMsg', '#zHud', '#campHud']) document.querySelectorAll(s).forEach(e => { e.style.visibility = on ? '' : 'hidden'; }); };
  A.vm = on => { if (T.vmScene) T.vmScene.visible = on; }; // a cena da arma inteira (o jogo mexe no vmRoot.visible a cada quadro)
  A.drena = () => { try { T.vxDrena?.(); } catch (e) { } };
  A.cam = (x, y, z, yaw, pitch = 0, fov) => { const c = T.camera; c.position.set(x, y, z); c.rotation.set(pitch, yaw, 0); if (fov && c.fov !== fov) { c.fov = fov; c.updateProjectionMatrix(); } c.updateMatrixWorld(); };
  A.olha = (x, y, z, tx, ty, tz, fov) => { const dx = tx - x, dy = ty - y, dz = tz - z; A.cam(x, y, z, Math.atan2(-dx, -dz), Math.atan2(dy, Math.hypot(dx, dz)), fov); };
  A.info = () => { const i = T.renderer.info; return { calls: i.render.calls, tri: i.render.triangles, prog: i.programs?.length ?? null, geo: i.memory.geometries, tex: i.memory.textures, cam: T.camera.position.toArray().map(v => +v.toFixed(2)).concat([+T.camera.rotation.y.toFixed(3), +T.camera.rotation.x.toFixed(3)]) }; };
  // contagem do quadro: o three zera renderer.info a cada render(); no Alto o composer chama vários. Sem o zerar automático, a
  // conta de um quadro inteiro (cena, passes e arma) = zerar antes dele e ler depois
  T.renderer.info.autoReset = false; A.zeraInfo = () => T.renderer.info.reset();
  // clareira: o ponto livre (perto de x0, z0) com a maior vista livre para a frente e dos lados (fila de bonecos/zumbis sem parede nem cerca)
  A.clareira = (x0, z0, R = 24) => {
    const livre = (x, z, yaw, max) => { let d = 0; for (; d < max; d += .5) if (!T.segClear(x, z, x - Math.sin(yaw) * (d + .5), z - Math.cos(yaw) * (d + .5), .35)) break; return d; };
    let best = { x: x0, z: z0, yaw: T.me.yaw, v: -1 };
    for (let dx = -R; dx <= R; dx += 2) for (let dz = -R; dz <= R; dz += 2) { const x = x0 + dx, z = z0 + dz; if (!T.footFree(x, z, .5)) continue;
      for (let i = 0; i < 8; i++) { const yaw = i * Math.PI / 4, f = livre(x, z, yaw, 10); if (f < 8) continue; const cx = x - Math.sin(yaw) * 6, cz = z - Math.cos(yaw) * 6;
        const l = Math.min(livre(cx, cz, yaw + Math.PI / 2, 5), livre(cx, cz, yaw - Math.PI / 2, 5)); const v = f + l * 2 - Math.hypot(dx, dz) * .05; if (v > best.v) best = { x, z, yaw, v }; } }
    return best; };
  A.imovel = () => { const p = T.S.players.get('h'); if (p) { p.hp = 100; p.prot = T.NOW + 1e6; } T.me.hp = 100; };
  { const st = document.createElement('style'); st.textContent = '#click{display:none!important}'; document.head.appendChild(st); } // "Clique para jogar" (mouse solto) fora das fotos
  return true;
}
// fotografa: n quadros desenhados (o 1º depois de mexer na câmera pode subir textura) e a medição do último quadro
async function foto(page, nome, extra = {}) {
  await quadros(page, 2);
  await page.evaluate(() => window.__ARTE.zeraInfo());
  await quadros(page, 1);
  const info = await page.evaluate(() => window.__ARTE.info());
  await page.screenshot({ path: path.join(SAIDA, nome + '.png') });
  META[nome] = { ...info, ...extra }; salvaMeta();
  log('  ', nome, `calls ${info.calls} tri ${info.tri} prog ${info.prog}`);
}

async function criarSala(page, { mode, map, bots = 0 }) {
  await page.click('#btnHost');
  await page.waitForSelector('#lbGo', { timeout: 60000 });
  await page.click('#lbEdit');
  await page.click(`#lbForm [data-mode="${mode}"]`);
  await page.click(`#lbForm [data-map="${map}"]`);
  if (mode === 'zombies') await page.click('#lbForm [data-k="zdiff"][data-v="1"]');
  else await page.click(`#lbForm [data-k="bots"][data-v="${bots}"]`);
  await page.evaluate(() => { setTimeout(() => document.querySelector('#lbGo').click(), 0); });
  await page.waitForFunction(() => { const T = window.__T; return T.S.players.get('h')?.alive && (T.S.st.mode !== 'zombies' || T.Z.on); }, null, { timeout: 400000, polling: 500 });
  await page.waitForFunction(() => !document.getElementById('warmMsg'), null, { timeout: 400000, polling: 500 });
  await noJogo(page, T => { T.sim(.1); });
  await page.evaluate(instalar);
  await noJogo(page, T => { window.__ARTE.imovel(); if (T.Z.on) { T.Z.toSpawn = 0; T.Z.zs.clear(); if (T.Z.phase === 'break') T.Z.phaseEnd = 1e12; } });
}
// avança o jogo (bots/zumbis presos onde estão) até a fila de voxels e os avatares assentarem
async function assenta(page, seg = 2) {
  for (let i = 0; i < Math.ceil(seg / .25); i++) {
    await noJogo(page, (T, s) => { window.__ARTE.imovel(); window.__ARTE.prende?.(); T.sim(s); window.__ARTE.drena(); window.__ARTE.depois?.(); }, .25);
    await quadros(page, 1);
  }
}

// ---------------------------------------------------------------------------------------------------------------
// grupo 'menu': palco do grupo (aba Jogar) e a aba Personagem com cada preset e 3 sorteados
async function grupoMenu() {
  const J = await abrir(); const { page } = J;
  try {
    // palco do grupo: espera o meu boneco vestido (nível fino ou médio) no lugar do manequim
    await page.waitForFunction(() => window.__T.MSQ?.slots?.some(s => s?.e?.ok), null, { timeout: 240000, polling: 500 }).catch(() => log('  (palco sem avatar)'));
    await page.waitForTimeout(6000);
    await page.screenshot({ path: path.join(SAIDA, 'menu_jogar.png') }); log('  menu_jogar');
    await page.click('#menu .tabs [data-tab="char"]');
    await page.waitForFunction(() => document.querySelectorAll('#pgPre button').length > 0, null, { timeout: 120000 });
    const presets = await page.evaluate(() => [...document.querySelectorAll('#pgPre button')].map((b, i) => b.dataset.pre || String(i)));
    const espera = async () => { await page.waitForTimeout(500); await page.waitForFunction(proto => { const A = window.__T.AVE, e = proto ? A?.e : A?.ef; return (proto || /^Voxel fino/.test(document.getElementById('pgInfo')?.textContent || '')) && e?.ok && e.cod === A.cod && A.v?.g?.userData.av?.e === e; }, PROTO, { timeout: 240000, polling: 300 }).catch(() => log('  (sem o nível fino)')); await page.waitForTimeout(1500); };
    // prévia parada (sem o giro automático) em ângulos fixos: corpo inteiro de 3/4 e de lado, e o rosto de 3/4
    const vista = async (nome, yaw, foco, zoom = 1) => {
      await page.evaluate(([yaw, foco, zoom]) => { const V = window.__T.AVE.v; V.mexeu = 1e15; V.yaw = yaw; V.pit = .08; V.foco = V.f = foco; V.zoom = zoom; }, [yaw, foco, zoom]);
      await page.waitForTimeout(600); await page.screenshot({ path: path.join(SAIDA, nome + '.png') }); log('  ', nome);
    };
    for (let i = 0; i < presets.length; i++) {
      await page.evaluate(i => document.querySelectorAll('#pgPre button')[i].click(), i); await espera();
      const n = `personagem_${String(i + 1).padStart(2, '0')}_${presets[i]}`;
      await vista(n + '_corpo', .5, 0); await vista(n + '_rosto', .5, 1);
      if (i === 0) { await vista(n + '_lado', Math.PI / 2, 0); await vista(n + '_costas', Math.PI, 0); await vista(n + '_maos', .3, .35, .7); }
    }
    for (let i = 1; i <= 3; i++) { await page.click('#pgRnd'); await espera(); await vista(`personagem_aleatorio_${i}_corpo`, .5, 0); await vista(`personagem_aleatorio_${i}_rosto`, .5, 1); }
  } catch (e) { log('ERRO menu', e.message); }
  finally { if (J.erros.length) log('erros na página:', J.erros.slice(0, 5)); await J.fechar(); }
}

// ---------------------------------------------------------------------------------------------------------------
// grupo 'mapas': por mapa, visão alta de dois cantos, o nascimento em 4 direções e o HUD com a arma (como se joga)
async function grupoMapas() {
  for (const map of MAPAS) {
    log('mapa', map);
    const J = await abrir(); const { page } = J;
    try {
      const mode = modoDe(map);
      await criarSala(page, { mode, map, bots: mode === 'dm' ? 0 : 0 });
      await assenta(page, 1);
      const V = await noJogo(page, T => { const M = T.curMap ? T.curMap() : null, p = T.me.pos; return { w: M?.w || 60, d: M?.d || 60, p: [p.x, p.y, p.z], yaw: T.me.yaw, eye: T.me.eye, nome: M?.name }; });
      // 1. como se joga: HUD, arma e mira
      await noJogo(page, T => { window.__ARTE.hud(true); window.__ARTE.vm(true); T.sim(.05); });
      await foto(page, `mapa_${map}_hud`);
      await noJogo(page, T => { window.__ARTE.hud(false); window.__ARTE.vm(false); });
      // 2. nascimento, altura do olho: a direção que o jogo dá e as 2 mais abertas (a câmera não fica olhando para a parede)
      const [px, py, pz] = V.p, ey = py + (V.eye || 1.6);
      const dirs = await noJogo(page, (T, [x, z, y0]) => {
        const livre = (yaw) => { let d = 0; for (; d < 60; d += 1) if (!T.segClear(x, z, x - Math.sin(yaw) * (d + 1), z - Math.cos(yaw) * (d + 1), .15)) break; return d; };
        const L = []; for (let i = 0; i < 16; i++) { const y = y0 + i * Math.PI / 8; L.push([y, livre(y)]); }
        L.sort((a, b) => b[1] - a[1]); const out = [];
        for (const [y] of L) if (out.every(o => Math.abs(Math.atan2(Math.sin(o - y), Math.cos(o - y))) > 1.1) && Math.abs(Math.atan2(Math.sin(y0 - y), Math.cos(y0 - y))) > .5) out.push(y);
        return out.slice(0, 2);
      }, [px, pz, V.yaw]);
      const yaws = [V.yaw, ...dirs];
      for (let k = 0; k < yaws.length; k++) { await noJogo(page, (T, a) => window.__ARTE.cam(...a), [px, ey, pz, yaws[k], -.03, 75]); await foto(page, `mapa_${map}_olho_${k}`); }
      // 2b. mapas PvP: um ponto aberto de cada quadrante (nós de navegação dos bots com mais vizinhos livres), olhando para o centro
      if (!['sanatorio', 'vila'].includes(map)) {
        const pts = await noJogo(page, T => { const N = T.NAV?.nodes || []; const out = [];
          for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { let best = null, bv = -1;
            for (const n of N) { if (Math.sign(n.x) !== sx || Math.sign(n.z) !== sz) continue; const v = n.n.length * 10 + Math.hypot(n.x, n.z) * .5; if (v > bv) { bv = v; best = n; } }
            if (best) out.push([best.x, best.z]); }
          return out; });
        let q = 0;
        for (const [x, z2] of pts) { await noJogo(page, (T, a) => window.__ARTE.olha(...a), [x, py + 1.6, z2, 0, py + 1.2, 0, 75]); await foto(page, `mapa_${map}_quadrante_${++q}`); }
      }
      // 3. visão alta de dois cantos opostos (para o mapa todo: alturas, paleta, névoa) — nos mapas zumbi, raio menor em volta do nascimento
      const z = mode === 'zombies', rx = z ? 26 : V.w * .48, rz = z ? 26 : V.d * .48, h = z ? 22 : Math.max(V.w, V.d) * .42, cx = z ? px : 0, cz = z ? pz : 0;
      await noJogo(page, (T, a) => window.__ARTE.olha(...a), [cx - rx, h, cz + rz, cx, 0, cz, 60]); await foto(page, `mapa_${map}_visao_a`);
      await noJogo(page, (T, a) => window.__ARTE.olha(...a), [cx + rx, h, cz - rz, cx, 0, cz, 60]); await foto(page, `mapa_${map}_visao_b`);
      // 4. de perto: parede/chão a 3 m (densidade de textura e material)
      await noJogo(page, (T, a) => window.__ARTE.cam(...a), [px, ey, pz, V.yaw, -.45, 75]); await foto(page, `mapa_${map}_chao`);
      // 5. mapas zumbi: os interativos (bebidas, Caixa, armas de parede, Pack-a-Punch) de perto
      if (z) {
        const pts = await noJogo(page, T => { const D = T.ZD || {}, out = [], pega = (L, tipo) => { for (const o of (L || []).slice(0, 3)) { const x = o.x ?? o.pos?.[0] ?? o[0], zz = o.z ?? o.pos?.[2] ?? o[1]; if (typeof x === 'number' && typeof zz === 'number') out.push([tipo, x, o.y ?? 0, zz, o.rot ?? o.r ?? 0]); } };
          pega(D.perks, 'bebida'); pega(D.box, 'caixa'); pega(D.boxes, 'caixa'); pega(D.wall, 'parede'); pega(D.walls, 'parede'); if (D.pap) pega([D.pap].flat(), 'pap'); return out.slice(0, 8); });
        let i = 0;
        for (const [tipo, x, y, zz, r] of pts) {
          // câmera a 2,6 m do item, do lado livre (a frente do item primeiro; depois as outras 7 direções até achar chão livre e visada)
          const c = await noJogo(page, (T, [x, zz, r]) => { for (const k of [0, 1, -1, 2, -2, 3, -3, 4]) { const a = r + k * Math.PI / 4, cx = x + Math.sin(a) * 2.6, cz = zz + Math.cos(a) * 2.6;
            if (T.footFree(cx, cz, .3) && T.segClear(cx, cz, x + Math.sin(a) * .7, zz + Math.cos(a) * .7, .05)) return [cx, cz]; } return [x + Math.sin(r) * 2.6, zz + Math.cos(r) * 2.6]; }, [x, zz, r]);
          await noJogo(page, (T, a) => window.__ARTE.olha(...a), [c[0], y + 1.6, c[1], x, y + 1, zz, 70]); await foto(page, `mapa_${map}_item_${++i}_${tipo}`);
        }
      }
    } catch (e) { log('ERRO', map, e.message); }
    finally { if (J.erros.length) log('erros na página:', J.erros.slice(0, 5)); await J.fechar(); }
  }
}

// ---------------------------------------------------------------------------------------------------------------
// grupo 'bonecos': jogadores/bots em 3ª pessoa. Rodadas na Duna (dois times) e Mata-mata na Arena. Os bots ficam em fila na frente
// da câmera (presos no lugar a cada passo), de frente, de lado, de costas e um close (avatar no nível fino); depois mirando/correndo
async function grupoBonecos() {
  for (const [map, mode, bots] of [['duna', 'rounds', 5], ['arena', 'dm', 5]]) {
    log('bonecos', map);
    const J = await abrir(); const { page } = J;
    try {
      await criarSala(page, { mode, map, bots });
      // base da fila: o nó de navegação mais aberto perto do centro e a direção mais livre a partir dele (a fila não entra em parede)
      const base = await noJogo(page, T => {
        const livre = (x, z, yaw) => { let d = 0; for (; d < 30; d += 1) if (!T.segClear(x, z, x - Math.sin(yaw) * (d + 1), z - Math.cos(yaw) * (d + 1), .6)) break; return d; };
        let best = null, bv = -1;
        for (const n of T.NAV?.nodes || []) { if (n.n.length < 8) continue; for (let i = 0; i < 8; i++) { const y = i * Math.PI / 4, v = Math.min(livre(n.x, n.z, y), 14) * 10 - Math.hypot(n.x, n.z); if (v > bv) { bv = v; best = [n.x, n.z, y]; } } }
        const p = T.me.pos; if (!best) return [p.x, p.y, p.z, T.me.yaw];
        T.me.pos.set(best[0], p.y, best[1]); T.me.yaw = best[2]; T.me.vel.set(0, 0, 0); return [best[0], p.y, best[1], best[2]]; });
      // fila: os bots (servidor) presos em linha a 4 m na direção do olhar, virados para a câmera
      await noJogo(page, (T, [x, y, z, yaw]) => {
        const A = window.__ARTE, fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw);
        A.fila = { x, y, z, yaw, fx, fz, rx, rz, giro: 0, d: 4 };
        A.bots = () => [...T.S.players.values()].filter(p => p.isBot).sort((a, b) => (a.team || '').localeCompare(b.team || '') || a.id.localeCompare(b.id));
        A.lugar = (i, n) => { const F = A.fila, o = (i - (n - 1) / 2) * .95; return [F.x + F.fx * F.d + F.rx * o, F.z + F.fz * F.d + F.rz * o]; };
        A.prende = () => { const F = A.fila, L = A.bots();
          L.forEach((p, i) => { const [px, pz] = A.lugar(i, L.length);
            if (!p.alive) return; p.hp = 100; p.prot = T.NOW + 1e6; if (p.bot) { p.bot.body.pos.set(px, F.y, pz); p.bot.body.vel.set(0, 0, 0); p.bot.nextFire = 1e12; p.bot.reactAt = 1e12; p.bot.yaw = F.yaw + Math.PI + F.giro; p.bot.pitch = 0; }
            p.pos[0] = px; p.pos[1] = F.y; p.pos[2] = pz; p.yaw = F.yaw + Math.PI + F.giro; }); };
        // o bot vira e anda no servidor (o passo de 0,25 s deixa ele dar alguns passos antes de voltar à fila): no boneco do cliente a pose
        // é refeita parada, de frente para a câmera mais o giro da vista, com as pernas retas e a arma na pose parada da classe dela
        A.depois = () => { if (!A.prende) return; const F = A.fila, L = A.bots(); L.forEach((p, i) => { const rp = T.R.get(p.id); if (!rp || !rp.alive) return; const ud = rp.model.userData, [px, pz] = A.lugar(i, L.length); rp.model.position.set(px, F.y, pz);
          rp.model.rotation.set(0, F.yaw + Math.PI + F.giro, 0); ud.legL.rotation.set(0, 0, 0); ud.legR.rotation.set(0, 0, 0); ud.inner.position.y = 0; ud.legL.scale.y = ud.legR.scale.y = 1;
          ud.arms.rotation.x = 0; ud.head.rotation.x = 0; if (rp.gun) rp.gun.visible = true; T.tpPose(rp.model, rp.tp, 0, { aim: 0, run: 0, sw: 0 }); }); };
        const S = T.S; if (S.phase === 'freeze' || S.phase === 'buy') S.phaseEnd = T.NOW;
      }, base);
      await assenta(page, 6);
      // o avatar fino (2 mais perto) e o médio dos outros demoram no Worker: espera todos vestidos
      await page.waitForFunction(() => [...window.__T.R.values()].filter(r => r.alive !== false).every(r => r.avE?.ok), null, { timeout: 240000, polling: 1000 }).catch(() => log('  (avatares ainda carregando)'));
      await assenta(page, 1.5);
      const [x, y, z, yaw] = base, ey = y + 1.6;
      const lado = async (nome, giro, d = 4, fov = 60, h = ey, pitch = -.05) => {
        await noJogo(page, (T, g) => { window.__ARTE.fila.giro = g; }, giro); await assenta(page, .75);
        await noJogo(page, (T, [a, hud]) => { window.__ARTE.hud(hud); window.__ARTE.vm(hud); window.__ARTE.cam(...a); }, [[x, h, z, yaw, pitch, fov], nome === 'frente']); await foto(page, `bonecos_${map}_${nome}`);
        await noJogo(page, () => { window.__ARTE.hud(false); window.__ARTE.vm(false); });
      };
      await lado('frente', 0); await lado('lado', Math.PI / 2); await lado('costas', Math.PI);
      await noJogo(page, (T, g) => { window.__ARTE.fila.giro = 0; window.__ARTE.fila.d = 2.2; }); await assenta(page, 2);
      await page.waitForFunction(() => [...window.__T.R.values()].filter(r => r.alive !== false).every(r => r.avE?.ok), null, { timeout: 120000, polling: 1000 }).catch(() => { });
      await noJogo(page, (T, a) => window.__ARTE.cam(...a), [x, y + 1.45, z, yaw, -.12, 50]); await foto(page, `bonecos_${map}_perto`);
      await noJogo(page, (T, a) => window.__ARTE.cam(...a), [x, y + 1.6, z, yaw, -.02, 22]); await foto(page, `bonecos_${map}_rosto`);
      // escala contra o mundo: de longe (12 m), contra a parede/porta mais perto
      await noJogo(page, (T, g) => { window.__ARTE.fila.d = 12; }); await assenta(page, 1.5);
      await noJogo(page, (T, a) => window.__ARTE.cam(...a), [x, y + 1.6, z, yaw, -.02, 70]); await foto(page, `bonecos_${map}_longe`);
      // em movimento: soltar a fila e deixar os bots jogarem 3 s com a câmera alta
      await noJogo(page, T => { window.__ARTE.prende = null; for (const p of T.S.players.values()) if (p.bot) { p.bot.nextFire = 0; p.bot.reactAt = 0; } });
      await assenta(page, 3);
      await noJogo(page, (T, a) => window.__ARTE.cam(...a), [x, y + 5, z, yaw, -.45, 70]); await foto(page, `bonecos_${map}_jogando`);
    } catch (e) { log('ERRO bonecos', map, e.message); }
    finally { if (J.erros.length) log('erros na página:', J.erros.slice(0, 5)); await J.fechar(); }
  }
}

// ---------------------------------------------------------------------------------------------------------------
// grupo 'zumbis': cada tipo (molde do jogo: zombieModel), o cão e o Cabo Nogueira, em fila num chão neutro da Vila, iluminados pela
// luz do mapa; depois cada um sozinho em close. Os modelos são os do cliente (a mesma malha com ossos da partida), em pose parada.
async function grupoZumbis() {
  const J = await abrir(); const { page } = J;
  try {
    await criarSala(page, { mode: 'zombies', map: 'vila' });
    await assenta(page, 1);
    const tipos = await noJogo(page, T => {
      const A = window.__ARTE; A.hud(false); A.vm(false);
      const c = A.clareira(T.me.pos.x, T.me.pos.z, 30), y0 = T.me.pos.y, fx = -Math.sin(c.yaw), fz = -Math.cos(c.yaw), rx = Math.cos(c.yaw), rz = -Math.sin(c.yaw);
      const L = []; T.ZKIND.forEach((k, i) => { if (k) L.push([i, k.n]); });
      const g = new T.THREE.Group(); T.scene.add(g); A.show = g; const out = [];
      const add = (m, nome) => { out.push(nome); g.add(m); };
      for (const [i, n] of L) { try { add(T.zombieModel(false, i, 7 + i), i + '_' + n); } catch (e) { out.push('ERRO ' + n + ': ' + e.message); } }
      try { add(T.zombieModel(true, 0, 3), 'cao'); } catch (e) { }
      try { add(T.CAMP_NPC.cabo.monta(), 'nogueira'); } catch (e) { out.push('ERRO nogueira ' + e.message); }
      try { add(T.playerModel(0x3a6ab0), 'boneco_antigo'); } catch (e) { }
      g.children.forEach(m => { m.rotation.y = c.yaw + Math.PI; }); // de frente para a câmera
      A.lin = { p: [c.x, y0, c.z], yaw: c.yaw, fx, fz, rx, rz, n: g.children.length };
      // fileira: 7 por vez, 1,2 m entre eles, 6 m à frente da câmera
      A.fileira = k => g.children.forEach((m, i) => { const j = i - k * 7; m.visible = j >= 0 && j < 7; const o = (j - 3) * 1.2; m.position.set(c.x + fx * 6 + rx * o, y0, c.z + fz * 6 + rz * o); });
      // sozinho: no meio, a 6 m
      A.so = i => g.children.forEach((m, j) => { m.visible = j === i; m.position.set(c.x + fx * 6, y0, c.z + fz * 6); });
      return out.filter(x => typeof x === 'string');
    });
    log('  tipos:', tipos.join(', '));
    const lin = await noJogo(page, () => window.__ARTE.lin);
    const [x, y, z] = lin.p;
    for (let k = 0; k * 7 < lin.n; k++) {
      await noJogo(page, (T, [k, a]) => { window.__ARTE.fileira(k); window.__ARTE.cam(...a); }, [k, [x, y + 1.7, z, lin.yaw, -.06, 70]]); await foto(page, `zumbis_fila_${k + 1}`);
    }
    for (let i = 0; i < tipos.length; i++) {
      if (tipos[i].startsWith('ERRO')) continue;
      const nome = tipos[i].normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9_]/gi, '').toLowerCase();
      await noJogo(page, (T, i) => { const A = window.__ARTE, L = A.lin; A.so(i); const m = A.show.children[i], s = Math.max(1, m.scale.y || 1), tx = m.position.x, tz = m.position.z, d = 2.6 * s;
        const ca = Math.atan2(-L.fx, -L.fz) + .5; // da modelo para a câmera, girado 0,5 rad: 3/4 de frente
        A.olha(tx + Math.sin(ca) * d, L.p[1] + 1.35 * s, tz + Math.cos(ca) * d, tx, L.p[1] + .95 * s, tz, 45); }, i);
      await foto(page, `zumbi_${String(i).padStart(2, '0')}_${nome}`);
    }
  } catch (e) { log('ERRO zumbis', e.message); }
  finally { if (J.erros.length) log('erros na página:', J.erros.slice(0, 5)); await J.fechar(); }
}

// ---------------------------------------------------------------------------------------------------------------
// grupo 'armas': primeira pessoa (braços em voxel do boneco) na Arena: cada classe parada, mirando, e a inspeção
async function grupoArmas() {
  const J = await abrir(); const { page } = J;
  try {
    await criarSala(page, { mode: 'dm', map: 'arena', bots: 0 });
    await assenta(page, 1);
    await noJogo(page, T => { window.__ARTE.hud(true); window.__ARTE.vm(true); T.me.pitch = -.05; });
    const armas = ['ak47', 'm4', 'awp', 'nova', 'mp9', 'deagle', 'glock', 'knife', 'he'];
    for (const id of armas) {
      const ok = await noJogo(page, (T, id) => { const w = T.W[id]; if (!w) return false; if (w.slot === 'primary') T.G.inv.primary = id; else if (w.slot === 'secondary') T.G.inv.secondary = id; else if (id === 'he') T.G.inv.he = 1; T.equip(id, true); return true; }, id);
      if (!ok) { log('  sem arma', id); continue; }
      await assenta(page, 1.5);
      await page.waitForFunction(() => { const A = window.__T.AVB; return !A || [...A.ent.values()].some(e => e?.geo); }, null, { timeout: 120000, polling: 500 }).catch(() => { });
      await assenta(page, .5);
      await foto(page, `arma_${id}_parada`);
      if (['ak47', 'deagle'].includes(id)) { await noJogo(page, T => T.inputDown('Mouse2')); await assenta(page, .6); await foto(page, `arma_${id}_mira`); await noJogo(page, T => T.inputUp('Mouse2')); await assenta(page, .4); }
    }
    // sem HUD, ângulo baixo: a arma contra o céu (silhueta e material)
    await noJogo(page, T => { window.__ARTE.hud(false); T.equip('ak47', true); T.me.pitch = .35; }); await assenta(page, 1); await foto(page, 'arma_ak47_ceu');
  } catch (e) { log('ERRO armas', e.message); }
  finally { if (J.erros.length) log('erros na página:', J.erros.slice(0, 5)); await J.fechar(); }
}

// ---------------------------------------------------------------------------------------------------------------
// grupo 'efeitos': clarão do cano, faíscas/marcas de tiro na parede, sangue no bot, explosão, fumaça e fogo (Arena, de dia) e
// sangue/explosão de zumbi à noite (Vila)
async function grupoEfeitos() {
  const J = await abrir(); const { page } = J;
  try {
    await criarSala(page, { mode: 'dm', map: 'arena', bots: 1 });
    await assenta(page, 1);
    // Arena: o ônibus no centro (10 x 2,6 m, lado sul em z = 1,3) é a parede dos tiros; o jogador fica a 6 m, olhando para -z (x > 0 e z > 9 já é a casa)
    const prendeBot = (x, z) => noJogo(page, (T, [x, z]) => { const b = [...T.S.players.values()].find(p => p.bot); window.__ARTE.prende = () => { b.hp = 100; b.prot = 0; b.bot.body.pos.set(x, 0, z); b.bot.body.vel.set(0, 0, 0); b.pos[0] = x; b.pos[1] = 0; b.pos[2] = z; b.bot.nextFire = 1e12; b.bot.reactAt = 1e12; }; }, [x, z]);
    const posa = (x, z, pitch = 0) => noJogo(page, (T, [x, z, pitch]) => { T.me.pos.set(x, 0, z); T.me.vel.set(0, 0, 0); T.me.yaw = 0; T.me.pitch = pitch; T.G.punchP = T.G.punchY = 0; }, [x, z, pitch]);
    await prendeBot(14, 14);
    await noJogo(page, T => { const A = window.__ARTE; A.hud(false); A.vm(true); T.equip('ak47', true); });
    await posa(-2, 7.3); await assenta(page, 1.2);
    for (let i = 0; i < 6; i++) await noJogo(page, T => { T.G.punchP = T.G.punchY = 0; T.me.yaw = (Math.random() - .5) * .12; T.shoot(); T.sim(.1); });
    await noJogo(page, T => { T.me.yaw = 0; T.shoot(); T.sim(.016); });
    await foto(page, 'efeito_tiro_clarao');
    await noJogo(page, T => { T.sim(.25); window.__ARTE.vm(false); }); await foto(page, 'efeito_tiro_marcas');
    // sangue: o bot a 4 m na frente (sem nada atrás), tiro no peito; e as manchas no chão depois de 3 tiros
    await prendeBot(4, 3); await posa(4, 7, -.05); await assenta(page, 2);
    await noJogo(page, T => { window.__ARTE.vm(true); T.shoot(); T.sim(.05); }); await foto(page, 'efeito_sangue');
    await noJogo(page, T => { for (let i = 0; i < 3; i++) { T.shoot(); T.sim(.15); } T.sim(.3); window.__ARTE.vm(false); T.me.pitch = -.4; }); await assenta(page, .3); await foto(page, 'efeito_sangue_chao');
    // granada HE a ~6 m, na frente do ônibus: espera o pavio e fotografa o clarão e a fumaça logo depois
    await prendeBot(14, 14); await posa(-3, 8.5, -.05); await assenta(page, .5);
    await noJogo(page, T => { window.__ARTE.vm(false); T.spawnNade('x', 'he', [-1.5, .3, 2.5], [0, 0, 0]); });
    await noJogo(page, T => { for (let i = 0; i < 200 && T.nades.some(n => n.type === 'he'); i++) T.sim(1 / 60); T.sim(.05); });
    await foto(page, 'efeito_explosao');
    await noJogo(page, T => T.sim(.4)); await foto(page, 'efeito_explosao_depois');
    // fumaça e molotov lado a lado
    await noJogo(page, T => { T.spawnNade('x', 'smoke', [-6, .3, 3], [0, 0, 0]); T.spawnNade('x', 'molotov', [0, .3, 3], [0, 0, 0]); });
    await assenta(page, 4); await noJogo(page, T => window.__ARTE.cam(-3, 1.6, 9, 0, -.05, 75)); await foto(page, 'efeito_fumaca_fogo');
  } catch (e) { log('ERRO efeitos', e.message); }
  finally { if (J.erros.length) log('erros na página:', J.erros.slice(0, 5)); await J.fechar(); }
}

// ---------------------------------------------------------------------------------------------------------------
async function grupoCampo() {
  const J = await abrir(); const { page } = J;
  try {
    await noJogo(page, T => T.abrirCampoTiro?.({ arma: 'ak47' }) ?? window.abrirCampoTiro({ arma: 'ak47' }));
    await page.waitForFunction(() => window.__T.CAMPO?.on && window.__T.me.alive, null, { timeout: 300000, polling: 500 });
    await page.waitForFunction(() => !document.getElementById('warmMsg'), null, { timeout: 300000, polling: 500 });
    await noJogo(page, T => { window.__simNow = T.NOW; T.sim(.1); });
    await page.evaluate(instalar);
    await assenta(page, 1);
    await noJogo(page, T => { window.__ARTE.hud(true); window.__ARTE.vm(true); }); await foto(page, 'campo_hud');
    const v = await noJogo(page, T => [T.me.pos.x, T.me.pos.y + 1.6, T.me.pos.z, T.me.yaw]);
    await noJogo(page, T => { window.__ARTE.hud(false); window.__ARTE.vm(false); });
    for (let k = 0; k < 4; k++) { await noJogo(page, (T, a) => window.__ARTE.cam(...a), [v[0], v[1], v[2], v[3] + k * Math.PI / 2, -.03, 75]); await foto(page, `campo_olho_${k}`); }
    await noJogo(page, (T, a) => window.__ARTE.cam(...a), [-12.8, 1.6, 57.6, 0, -.02, 60]); await foto(page, 'campo_raia');
  } catch (e) { log('ERRO campo', e.message); }
  finally { if (J.erros.length) log('erros na página:', J.erros.slice(0, 5)); await J.fechar(); }
}

const G = { menu: grupoMenu, mapas: grupoMapas, bonecos: grupoBonecos, zumbis: grupoZumbis, armas: grupoArmas, efeitos: grupoEfeitos, campo: grupoCampo };
for (const g of GRUPOS) { if (!G[g]) { log('grupo desconhecido', g); continue; } log('== grupo', g); const t = Date.now(); await G[g](); log('== fim', g, ((Date.now() - t) / 1000).toFixed(0) + ' s'); }
log('pronto:', SAIDA);
