// Fotos da história para revisão visual. uso: node tools/historia/fotos.mjs <parte> <pasta> <roteiro.json>
// roteiro: [{ nome, etapa, pos: [x, y, z], yaw, pitch, sim, js }] ; js roda com (T, M) antes da foto
import fs from 'node:fs';
import { abrirHist, noJogo } from '../../tests/_historia.mjs';
const [n, pasta, rot] = process.argv.slice(2), R = JSON.parse(fs.readFileSync(rot, 'utf8')); fs.mkdirSync(pasta, { recursive: true });
const j = await abrirHist(), p = j.page; await p.evaluate(n => { window.__T.M.hist.vencidas = n - 1; }, +n); let et = ''; await p.evaluate(() => { const cv = document.querySelector('canvas'); Object.defineProperty(document, 'pointerLockElement', { get: () => cv, configurable: true }); document.dispatchEvent(new Event('pointerlockchange')); const s = document.createElement('style'); s.textContent = '#click{display:none!important}'; document.head.append(s); });
for (const f of R) {
  if (f.etapa && f.etapa !== et) { et = f.etapa; await p.evaluate(async ([n, e]) => { const T = window.__T; if (T.HS.on) { T.M.vaiPara(e); T.M.troca(); } else await T.M.comeca(n, { etapa: e }); }, [+n, et]); await p.waitForFunction(() => !window.__T.histApi().WARM, null, { timeout: 180000 }); await noJogo(p, T => T.sim(.3)); }
  await noJogo(p, (T, f) => { const M = T.M; if (f.limpa) { M.principal = null; M.ag.limpa(); for (const k of ['cad', 'fim']) M.solta(k); T.HS.parado = false; M.cam = null; M.dlg = M.nota = M.esc = null; M.hud.dialogo(null); M.hud.nota(null); M.hud.meio(); M.hud.preto(0); } if (f.pos) { T.me.pos.set(...f.pos); T.me.vel.set(0, 0, 0); } if (f.yaw != null) T.me.yaw = f.yaw; T.me.pitch = f.pitch || 0; T.CFG.lant = !!f.lant; if (f.js) new Function('T', 'M', f.js)(T, M); T.sim(f.sim ?? .1); }, f);
  await p.waitForTimeout(f.espera ?? 700); await p.screenshot({ path: `${pasta}/${f.nome}.png` });
}
console.log('fotos:', R.length, 'erros:', JSON.stringify(j.erros), JSON.stringify(await noJogo(p, T => T.M.registro))); await j.fechar();
