// Atores da história no jogo de verdade, sem navegador (ver tests/_ilhas.mjs): amigo com posto, amigo que não vence sozinho, zumbi embaixo de laje.
// Rodar: node --test tests/historia-atores.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { jogo } from './_ilhas.mjs';
let T, M, A, api; const caixa = (x, z, w, d, h) => ({ minX: x - w / 2, maxX: x + w / 2, minY: 0, maxY: h, minZ: z - d / 2, maxZ: z + d / 2 });
before(async () => { const l = console.warn; console.warn = () => { }; T = await jogo(); console.warn = l; M = T.HS.m; api = M.api; });
after(() => setImmediate(() => process.exit()));
async function campo(...caixas) { // chão vazio, só com as caixas pedidas; o jogador longe
  if (!A) { M.robo = null; M.hist = Object.assign(M.hist, { vencidas: 0, dificuldade: 1 }); await M.comeca(1, {}); T.sim(.2, 1 / 30); await new Promise(r => setImmediate(r)); T.sim(.2, 1 / 30); A = M.atores; }
  A.limpa(); api.COL.length = 0; api.COL.push({ minX: -60, maxX: 60, minY: -1, maxY: 0, minZ: -60, maxZ: 60 }, ...caixas); api.me.pos.set(30, 0, 30); api.me.vel.set(0, 0, 0); M.regra.dano = 0;
}
const roda = (s, faz) => { for (let t = 0; t < s; t += 1 / 30) { T.sim(1 / 60, 1 / 30); faz?.(t); } }; // um quadro de jogo por volta
test('amigo com posto na laje não cai dela atrás de quem sumiu', async () => {
  await campo(caixa(0, 0, 3, 3, 3)); const a = A.novo('pessoa', { nome: 'Rafa', faccao: 'amigo', arma: 'ak47', modo: 'luta', pos: [0, 3, 0], posto: [0, 0], vida: 1000, essencial: true }); a.sabe = { x: 9, z: 0 };
  let min = 9; roda(12, () => { min = Math.min(min, a.pos.y); }); assert.ok(min > 2.9, 'desceu até ' + min.toFixed(2)); assert.equal(a.sabe, null, 'esquece o lugar e volta ao posto');
});
test('inimigo com posto no chão continua indo ver onde a pessoa sumiu', async () => {
  await campo(); const a = A.novo('capanga', { nome: 'Capanga', arma: 'mp5', modo: 'luta', pos: [0, 0, 0], posto: [0, 0] }); a.sabe = { x: 8, z: 0 }; let max = 0; roda(6, () => { max = Math.max(max, a.pos.x); }); assert.ok(max > 5, 'andou só ' + max.toFixed(1));
});
test('zumbi embaixo de uma laje desiste de quem está em cima e vai atrás de outro', async () => {
  await campo(caixa(0, 0, 3, 3, 3)); const am = { faccao: 'amigo', modo: 'parado', essencial: true }, x = A.novo('pessoa', { ...am, id: 'cima', nome: 'Cima', pos: [0, 3, 0] }); A.novo('pessoa', { ...am, id: 'chao', nome: 'Chão', pos: [12, 0, 0] });
  const z = A.novo('zumbi', { modo: 'luta', pos: [-3, 0, 0] }); roda(1); assert.equal(z.alvo, x, 'o mais perto primeiro'); let foi = 99; roda(14, () => { foi = Math.min(foi, Math.hypot(z.pos.x - 12, z.pos.z)); }); assert.ok(foi < 3, 'ficou a ' + foi.toFixed(1) + ' m de quem alcança');
});
test('com todos os outros em cima de lajes, o zumbi acaba indo no jogador', async () => {
  await campo(caixa(0, 0, 3, 3, 3), caixa(6, 0, 3, 3, 3)); const am = { faccao: 'amigo', modo: 'parado', essencial: true }; A.novo('pessoa', { ...am, id: 'a', nome: 'A', pos: [0, 3, 0] }); A.novo('pessoa', { ...am, id: 'b', nome: 'B', pos: [6, 3, 0] }); api.me.pos.set(14, 0, 0); api.me.hp = 100;
  const z = A.novo('zumbi', { modo: 'luta', pos: [-3, 0, 0] }); let viu = false; roda(16, () => { viu ||= z.alvo === 'eu'; }); assert.ok(viu);
});
test('amigo que pode cair cai na mão do inimigo, nunca na do jogador; o essencial não cai', async () => {
  await campo(); const o = { faccao: 'amigo', modo: 'parado', vida: 50 }, a = A.novo('pessoa', { ...o, id: 'a', nome: 'A', essencial: false, pos: [0, 0, 0] }), b = A.novo('pessoa', { ...o, id: 'b', nome: 'B', essencial: true, pos: [4, 0, 0] }), z = A.novo('zumbi', { modo: 'parado', pos: [9, 0, 0] });
  A.fere(a, 999, 'body'); assert.equal(a.vivo, true); A.fere(b, 999, 'body', z); assert.equal(b.vivo, true); A.fere(a, 999, 'body', z); assert.equal(a.vivo, false);
});
test('com o jogador armado e parado, o dano do amigo cai; quando ele acerta alguém, volta', async () => {
  const mede = async acerta => { await campo(); const v = A.novo('capanga', { nome: 'Alvo', modo: 'parado', pos: [8, 0, 0], arma: null }); v.vida = v.vidaMax = 1e6; A.novo('pessoa', { nome: 'Amigo', faccao: 'amigo', arma: 'ak47', modo: 'luta', pos: [0, 0, 0], posto: [0, 0], essencial: true, erro: .001 }); M.regime = 'missao'; roda(11); const v0 = v.vida; roda(20, t => { if (acerta && Math.round(t * 30) % 60 === 0) { const x = v.vida; A.fere(v, 1, 'body'); v.vida = x; } }); return v0 - v.vida; };
  const parado = await mede(false), luta = await mede(true); assert.ok(luta > 0 && parado > 0, `${parado} ${luta}`); assert.ok(parado < luta * .5, `parado ${parado.toFixed(0)}, lutando ${luta.toFixed(0)}`);
});
