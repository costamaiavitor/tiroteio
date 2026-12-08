// Mede a abertura da página até o menu responder e o palco 3D do menu (o seu boneco com a arma) ficar completo, e as tarefas longas
// do fio principal nos primeiros SEG segundos no menu (ninguém mexendo).
// Rodar: node tools/bench/menu.mjs   (SwiftShader, como nos testes; a placa de verdade é bem mais rápida no desenho, o fio principal
// é parecido). Variáveis: SEG=30 (janela das tarefas longas), VEZES=1 (repetições; a 2ª em diante com o cache do navegador e o
// IndexedDB da 1ª, como quem volta).
// Imprime, em ms desde o início da navegação: load, menu (Criar sala habilitado), 1º quadro do palco, boneco (avatar fino/médio
// vestido), arma (a definitiva do boneco: o modelo baixado com a skin), e cada troca do que o boneco mostrou na mão (o que a pessoa vê);
// tarefas longas: quantas, a maior, a soma, a soma depois do menu responder e as maiores com o que estava rodando.
import { chromium } from 'playwright';
import { iniciarServidor } from '../../tests/servidor.mjs';

const SEG = Number(process.env.SEG || 30), VEZES = Number(process.env.VEZES || 1);
const { srv, url } = await iniciarServidor(0);
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
await ctx.route(/peerjs/, r => r.abort());
// HTML=arquivo: serve esse index.html no lugar do da pasta (comparar com outra versão: git show HEAD~1:index.html > /tmp/antes.html)
if (process.env.HTML) { const corpo = (await import('node:fs')).readFileSync(process.env.HTML); await ctx.route(u => new URL(u).pathname === '/' || new URL(u).pathname === '/index.html', r => r.fulfill({ body: corpo, contentType: 'text/html; charset=utf-8' })); }
await ctx.addInitScript(() => {
  const M = window.__M = { lt: [], ev: {}, arma: [] }; const t = () => Math.round(performance.now());
  try { new PerformanceObserver(l => { for (const e of l.getEntries()) M.lt.push([Math.round(e.startTime), Math.round(e.duration)]); }).observe({ type: 'longtask', buffered: true }); } catch (e) { }
  const marca = (k, v) => { if (!(k in M.ev)) M.ev[k] = v ?? t(); };
  const olha = () => {
    const T = window.__T, b = document.getElementById('btnHost');
    if (T && b && !b.disabled) marca('menu');
    const s = T?.MSQ?.slots?.[0];
    if (T?.MSQ?.ok) marca('palco', T.MSQ.ok);
    if (s?.g?.visible) marca('bonecoNaTela');
    if (s?.e) marca('boneco_' + s.e.nivel);
    const gh = s?.g?.userData?.gh, vis = gh && s.g.visible && gh.children.length > 0, gt = s?.gunT;
    const k = !vis ? 'nada' : gh.children[0].userData.msqVox ? 'pacote|' + s.gw : (gt?.userData?.dl ? 'baixada' : 'codigo') + (gt?.userData?.vx ? '-voxel' : '') + (gt?.userData?.rk ? '|' + gt.userData.rk : '');
    if (M.arma.at(-1)?.[1] !== k) M.arma.push([t(), k]);
    if (s && s.pronto) marca('palcoPronto');
  };
  setInterval(olha, 50);
});
for (let vez = 1; vez <= VEZES; vez++) {
  const page = await ctx.newPage(); const erros = []; page.on('pageerror', e => erros.push(String(e)));
  await page.goto(url, { waitUntil: 'load' });
  const load = await page.evaluate(() => Math.round(performance.getEntriesByType('navigation')[0].loadEventEnd));
  await page.waitForTimeout(SEG * 1000);
  const r = await page.evaluate(seg => {
    const M = window.__M, lim = seg * 1000, L = M.lt.filter(e => e[0] < lim), menu = M.ev.menu ?? 1e9;
    const dep = L.filter(e => e[0] >= menu);
    return { ev: M.ev, arma: M.arma, n: L.length, maior: Math.max(0, ...L.map(e => e[1])), soma: L.reduce((a, e) => a + e[1], 0),
      depoisDoMenu: { n: dep.length, maior: Math.max(0, ...dep.map(e => e[1])), soma: dep.reduce((a, e) => a + e[1], 0) },
      maiores: [...L].sort((a, b) => b[1] - a[1]).slice(0, 8), skin: window.__T?.PROF?.data?.equipped };
  }, SEG);
  console.log(`--- vez ${vez}: load ${load} ms`);
  console.log('marcos (ms):', JSON.stringify(r.ev));
  console.log('arma na mão do boneco [ms, o que aparecia]:', JSON.stringify(r.arma));
  console.log(`tarefas longas em ${SEG} s: ${r.n}, maior ${r.maior} ms, soma ${r.soma} ms; depois do menu responder: ${JSON.stringify(r.depoisDoMenu)}`);
  console.log('maiores [início, duração]:', JSON.stringify(r.maiores));
  if (erros.length) console.log('erros:', erros);
  await page.close();
}
await browser.close(); srv.close();
