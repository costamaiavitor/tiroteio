// Tiro dos outros jogadores/bots (QA onda 2): o ponto final na parede agora deixa a marca de bala (antes só poeira e faíscas:
// o 'shot' não traz a normal; o cliente refaz o raio do olho de quem atirou até o ponto e pega a normal da parede).
// Rodar: node --test tests/tiro-remoto-marca.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { abrirJogo, criarSala, noJogo } from './_jogo.mjs';

let J;
before(async () => { J = await abrirJogo(); await criarSala(J.page, { mode: 'dm', map: 'arena', bots: 0 }); }, { timeout: 400000 });
after(async () => { await J?.fechar(); });

test('remNormal: ponto na parede dá a normal; ponto no ar (ou atrás de outra parede) não', { timeout: 60000 }, async () => {
  const r = await noJogo(J.page, T => {
    const V = T.THREE.Vector3, o = new V(T.me.pos.x, T.me.pos.y + 1.6, T.me.pos.z);
    for (let k = 0; k < 16; k++) { // uma direção com parede entre 3 e 40 m
      const a = k * Math.PI / 8, d = new V(Math.sin(a), 0, Math.cos(a)), tr = T.trace(o, d, 40, null);
      if (!tr.n || tr.t < 3 || tr.t > 39) continue;
      const p = o.clone().addScaledVector(d, tr.t), meio = o.clone().addScaledVector(d, tr.t / 2), alem = o.clone().addScaledVector(d, tr.t + 2);
      return { n: T.remNormal(o, p), esperado: tr.n, ar: T.remNormal(o, meio), alem: T.remNormal(o, alem) };
    }
    return null;
  });
  assert.ok(r, 'achou parede');
  assert.deepEqual(r.n, r.esperado); assert.equal(r.ar, null); assert.equal(r.alem, null);
});
