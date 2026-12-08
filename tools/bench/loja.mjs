// Mede a 1ª abertura da loja (Rodadas, Duna): quanto a aba trava enquanto as miniaturas das armas são desenhadas.
// Rodar: node tools/bench/loja.mjs   (SwiftShader, como nos testes). Variáveis: MENU=s no menu antes da sala, BASE=s de jogo sem
// miniaturas (referência), ESPERA=s de jogo antes de abrir a loja, MAXS=prazo para todas ficarem prontas.
// Imprime: tempo do openBuy, maior tarefa longa e soma das tarefas longas nos 40 s depois de abrir a loja, quantas miniaturas
// estavam prontas na abertura e quanto levou para todas ficarem prontas.
import { abrirJogo, criarSala } from '../../tests/_jogo.mjs';

const J = await abrirJogo();
await J.page.evaluate(() => { window.__lt = []; new PerformanceObserver(l => { for (const e of l.getEntries()) window.__lt.push([e.startTime, e.duration]); }).observe({ type: 'longtask', buffered: true }); });
const menu = Number(process.env.MENU || 0); // s parado no menu antes de criar a sala (o ócio do menu já faz as miniaturas)
if (menu) { await new Promise(r => setTimeout(r, menu * 1000)); console.log('menu', menu, 's: prontas', await J.page.evaluate(() => Object.keys(window.__T.THC).length)); }
const t0 = Date.now();
await criarSala(J.page, { mode: 'rounds', map: 'duna', bots: 1 });
await J.page.waitForFunction(() => !document.getElementById('warmMsg'), null, { timeout: 600000, polling: 500 });
console.log('sala pronta em', ((Date.now() - t0) / 1000).toFixed(1), 's');
const base = Number(process.env.BASE || 0); // s de jogo sem miniatura nenhuma (fila segura): a referência do que já trava sem elas
if (base) {
  await J.page.evaluate(() => { window.__T.THP.pausa = true; window.__lt.length = 0; });
  await new Promise(r => setTimeout(r, base * 1000));
  console.log('referência sem miniaturas', base, 's:', JSON.stringify(await J.page.evaluate(() => { const L = window.__lt; return { n: L.length, maiorMs: Math.round(Math.max(0, ...L.map(e => e[1]))), somaMs: Math.round(L.reduce((a, e) => a + e[1], 0)) }; })));
  await J.page.evaluate(() => { window.__T.THP.pausa = false; });
}
const espera = Number(process.env.ESPERA || 0); // s parado na partida antes de abrir a loja (tempo ocioso para o pré-desenho)
if (espera) await new Promise(r => setTimeout(r, espera * 1000));
const r0 = await J.page.evaluate(() => {
  const T = window.__T; window.__lt.length = 0; const a = performance.now();
  T.openBuy(); const dt = performance.now() - a;
  const imgs = [...document.querySelectorAll('#buy img')], prontas = imgs.filter(i => !i.dataset.th).length;
  window.__abriu = performance.now(); return { openBuy: dt, imgs: imgs.length, prontas };
});
const t1 = Date.now();
await J.page.waitForFunction(() => !document.querySelector('#buy img[data-th]'), null, { timeout: Number(process.env.MAXS || 600) * 1000, polling: 250 }).catch(() => null);
const todas = (Date.now() - t1) / 1000;
await new Promise(r => setTimeout(r, Math.max(0, 40000 - (Date.now() - t1))));
const lt = await J.page.evaluate(() => { const L = window.__lt.filter(([s]) => s >= window.__abriu - 50); return { n: L.length, max: Math.max(0, ...L.map(e => e[1])), soma: L.reduce((a, e) => a + e[1], 0), thp: window.__T.THP ? { criarMs: window.__T.THP.criar, log: window.__T.THP.log } : null }; });
console.log(JSON.stringify({ openBuyMs: Math.round(r0.openBuy), miniaturas: r0.imgs, prontasNaAbertura: r0.prontas, todasProntasS: +todas.toFixed(1), tarefasLongas: lt.n, maiorMs: Math.round(lt.max), somaMs: Math.round(lt.soma) }));
if (lt.thp) console.log('miniaturas (chave, ms no fio principal, ms até pronta):', JSON.stringify(lt.thp));
console.log('erros:', J.erros);
await J.fechar();
