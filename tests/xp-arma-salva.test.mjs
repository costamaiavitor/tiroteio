// Onda 2 (QA): o XP da arma (Armeiro) do abate de zumbi vai para o localStorage no mesmo abate. Antes o wxpAdd vinha depois do
// stat/grantXP (que gravam o perfil) e o XP do último abate só era gravado no abate seguinte: sair da partida logo depois perdia.
// Rodar: node --test tests/xp-arma-salva.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { abrirJogo, criarSala, noJogo } from './_jogo.mjs';

let J;
before(async () => { J = await abrirJogo(); await criarSala(J.page, { mode: 'zombies', map: 'sanatorio', zdiff: 1 }); }, { timeout: 300000 });
after(async () => { await J?.fechar(); });

test('abate de zumbi: XP da arma já gravado no localStorage', { timeout: 120000 }, async () => {
  const r = await noJogo(J.page, T => {
    const w = T.G.inv.secondary || T.G.cur, chave = Object.keys(localStorage).find(k => k.startsWith('tiroteio.prof.'));
    const lido = () => { try { return JSON.parse(localStorage.getItem(chave) || 'null')?.wxp?.[w] || 0; } catch (e) { return -1; } };
    const mem0 = T.PROF.data?.wxp?.[w] || 0, disco0 = lido();
    T.onMsg({ t: 'zdie', id: 987654, by: T.C.myId, w, hs: 1, k: 0 });
    return { w, chave, mem: (T.PROF.data?.wxp?.[w] || 0) - mem0, disco: lido() - disco0 };
  });
  assert.ok(r.chave, 'perfil no localStorage');
  assert.ok(r.mem > 0, 'a arma ganhou XP ' + JSON.stringify(r));
  assert.equal(r.disco, r.mem, 'o mesmo XP já está gravado ' + JSON.stringify(r));
  assert.deepEqual(J.erros, []);
});
