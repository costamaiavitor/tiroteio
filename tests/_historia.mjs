// Apoio dos testes da história: abre o jogo, entra numa parte (real ou de teste) com o relógio travado e o robô opcional.
import { abrirJogo, noJogo } from './_jogo.mjs';
export { noJogo };
export async function abrirHist(op = {}) {
  const j = await abrirJogo(op); await j.page.evaluate(() => { window.__simLock = true; window.__peers = 0; const P = window.Peer; window.Peer = function (...a) { window.__peers++; return P ? new P(...a) : { on() { }, destroy() { } }; }; });
  await j.page.evaluate(async () => { const T = window.__T, m = await import('./js/historia/motor.js'); T.HS.m ||= m.cria(T.histApi()); T.M = T.HS.m; T.M.carrega(); Object.assign(T.M.hist, { criado: true }); T.M.hist.conforto.avisoFoto = true; T.M.hist.conforto.texto = 'inteiro'; }); return j;
}
// parte de teste: `fonte` é o texto de uma função () => ({ parte, textos })
export const poeParte = (page, fonte) => page.evaluate(f => { const { parte, textos } = (new Function('return (' + f + ')()'))(); const M = window.__T.M, G = M.carregaParte; M.carregaParte = async n => n === parte.n ? { p: parte, t: { ...(await import('./js/historia/textos/geral.js')).default, ...textos } } : G(n); }, fonte.toString());
export async function entra(page, n, op = {}, robo = false) {
  await page.evaluate(async ([n, op, robo]) => { const T = window.__T, M = T.M; M.robo = robo ? { passos: [], erro: null } : null; await M.comeca(n, op); }, [n, op, robo]);
  await page.waitForFunction(() => { const T = window.__T; return T.S.players.get('h')?.alive && !T.histApi().WARM; }, null, { timeout: 180000 }); await noJogo(page, T => { T.sim(.2); });
}
export const estado = page => noJogo(page, T => { const M = T.M, p = T.S.players.get('h'); return { etapa: M.etapa?.id, pronto: M.pronto, parado: T.HS.parado, dlg: !!M.dlg, esc: !!M.esc, nota: !!M.nota, morto: !!M.morto, hp: p?.hp, vivo: p?.alive, pos: [T.me.pos.x, T.me.pos.y, T.me.pos.z].map(v => +v.toFixed(2)), erros: M.registro, cp: M.cp?.etapa, uso: M.uso?.txt || null, vars: M.vars, fim: !!M.fimParte, atores: M.atores?.L.length }; });
export const tecla = (page, code) => page.evaluate(c => { const o = { code: c, key: c, bubbles: true, cancelable: true }; document.dispatchEvent(new KeyboardEvent('keydown', o)); document.dispatchEvent(new KeyboardEvent('keyup', o)); }, code);
export const usa = page => page.evaluate(() => { const M = window.__T.M; if (!M.acao('use', 'KeyF')) throw new Error('nada para usar'); });
