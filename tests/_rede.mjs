// Apoio dos testes de rede: várias abas (cada uma no seu contexto, com o próprio localStorage) falando por PeerJS de verdade
// (WebRTC entre as abas), com o servidor de pareamento local de tests/peer-stub.mjs no lugar do 0.peerjs.com.
// A simulação NÃO é travada aqui (diferente do _jogo.mjs): o relógio anda de verdade, como numa partida entre amigos.
import { chromium } from 'playwright';
import { iniciarServidor } from './servidor.mjs';
import { ligarPeerStub } from './peer-stub.mjs';

export const espera = ms => new Promise(r => setTimeout(r, ms));

export async function abrirRede({ log = false } = {}) {
  const { srv, url, porta } = await iniciarServidor(0);
  const stub = ligarPeerStub(srv);
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
  const abas = [];
  async function aba(nome) {
    const ctx = await browser.newContext({ viewport: { width: 960, height: 540 } });
    await ctx.addInitScript(([porta, nome]) => {
      window.__peerSrv = { host: '127.0.0.1', port: porta, path: '/', secure: false, config: { iceServers: [] } };
      window.__semSorteio = true; window.__semObjetivos = true; window.__semFundo3d = true; // sem o palco 3D do menu: três abas na mesma máquina
      try { localStorage.setItem('tiroteio.name', JSON.stringify(nome)); if (!localStorage.getItem('tiroteio.gfx')) localStorage.setItem('tiroteio.gfx', '"baixo"'); } catch (e) { } // gráfico baixo: três abas com SwiftShader na mesma máquina
    }, [porta, nome]);
    const page = await ctx.newPage();
    const erros = []; page.on('pageerror', e => erros.push(String(e)));
    if (log) page.on('console', m => console.log(`[${nome}]`, m.text()));
    await page.goto(url, { waitUntil: 'load', timeout: 240000 });
    await page.waitForFunction(() => window.__T && !document.querySelector('#btnHost').disabled, null, { timeout: 240000 });
    const a = { page, ctx, nome, erros }; abas.push(a); return a;
  }
  const fechar = async () => { await browser.close(); stub.derrubar(); srv.close(); };
  return { aba, abas, stub, url, porta, browser, fechar };
}

// host abre o lobby (sem bots) e devolve o código quando a sala está no servidor de pareamento
export async function abrirLobby(page, { mode = 'dm', map = 'arena' } = {}) {
  await page.click('#btnHost');
  await page.waitForSelector('#lbGo', { timeout: 60000 });
  await page.click('#lbEdit');
  await page.click(`#lbForm [data-mode="${mode}"]`);
  await page.click(`#lbForm [data-map="${map}"]`);
  if (mode !== 'zombies') await page.click(`#lbForm [data-k="bots"][data-v="0"]`);
  await page.waitForFunction(() => window.__T.NET_().online && window.__T.NET_().code, null, { timeout: 30000 });
  return page.evaluate(() => window.__T.NET_().code);
}

export async function entrar(page, code) {
  await page.fill('#inCode', code);
  await page.click('#btnJoin');
}

export const comecar = page => page.evaluate(() => { setTimeout(() => document.querySelector('#lbGo').click(), 0); });
export const noJogo = (page, fn, arg) => page.evaluate(([src, a]) => (new Function('T', 'arg', `return (${src})(T, arg)`))(window.__T, a), [fn.toString(), arg]);
