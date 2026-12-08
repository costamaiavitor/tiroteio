// Perfil de CPU da abertura (SEG s no menu, ninguém mexendo): tempo próprio (self) e inclusivo por função. Rodar: node tools/bench/perfil.mjs (Q='?x=1' na URL).
import { chromium } from 'playwright';
import { iniciarServidor } from '../../tests/servidor.mjs';
const SEG = Number(process.env.SEG || 30);
const { srv, url } = await iniciarServidor(0);
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
await ctx.route(/peerjs/, r => r.abort());
const page = await ctx.newPage();
const cdp = await ctx.newCDPSession(page);
await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 1000 }); await cdp.send('Profiler.start');
await page.goto(url + (process.env.Q || ''), { waitUntil: 'load' });
await page.waitForTimeout(SEG * 1000);
const { profile } = await cdp.send('Profiler.stop');
const byId = new Map(profile.nodes.map(n => [n.id, n])); const parent = new Map();
for (const n of profile.nodes) for (const c of n.children || []) parent.set(c, n.id);
const dt = profile.timeDeltas, self = new Map(), incl = new Map();
const nm = n => `${n.callFrame.functionName || '(anon)'}:${n.callFrame.lineNumber + 1}`;
for (let i = 0; i < profile.samples.length; i++) {
  const d = (dt[i + 1] ?? 0) / 1000; let id = profile.samples[i]; const n = byId.get(id); const k = nm(n); self.set(k, (self.get(k) || 0) + d);
  const seen = new Set(); while (id) { const nn = byId.get(id), kk = nn.callFrame.functionName; if (kk && !seen.has(kk)) { seen.add(kk); incl.set(kk, (incl.get(kk) || 0) + d); } id = parent.get(id); }
}
const top = (m, n) => [...m].sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => k + ' ' + Math.round(v));
// tarefas longas: sequências de amostras sem (idle) com mais de 50 ms; as funções do jogo com mais tempo dentro de cada uma
{ const GEN = /^(\(root\)|\(program\)|\(garbage collector\)|\(anon\)|frame|WebGL|render|setProgram|onFirstUse|getUniforms|getContext|HTMLCanvas|_|projectObject|traverse|clone|run|then|fetch|load|parse)/;
  let t = 0, ini = null, cont = new Map(); const L = [];
  for (let i = 0; i < profile.samples.length; i++) { const d = (dt[i + 1] ?? 0) / 1000, n = byId.get(profile.samples[i]); t += (dt[i] ?? 0) / 1000;
    if (n.callFrame.functionName === '(idle)') { if (ini !== null && t - ini > 50) L.push([Math.round(ini), Math.round(t - ini), [...cont].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k, v]) => k + ' ' + Math.round(v)).join(', ')]); ini = null; cont = new Map(); continue; }
    if (ini === null) ini = t; const seen = new Set(); let id = profile.samples[i]; while (id) { const k = byId.get(id).callFrame.functionName; if (k && !GEN.test(k) && !seen.has(k)) { seen.add(k); cont.set(k, (cont.get(k) || 0) + d); } id = parent.get(id); } }
  console.log('TAREFAS LONGAS (início ms no perfil, duração, funções)\n' + L.map(x => x.join(' | ')).join('\n')); }
console.log('SELF\n' + top(self, 25).join('\n'));
console.log('INCL top\n' + top(incl, 70).join(' | '));
await browser.close(); srv.close();
