// Tela de carga (QA onda 2): os nomes dos lugares na planta do mapa não se encostam nem cobrem as letras dos bombs.
// Na Duna "Túnel de baixo" caía em cima de "Túnel de cima" e "Portas do B" em cima de "Meio da Defesa".
// Rodar: node --test tests/planta-rotulos.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { abrirJogo } from './_jogo.mjs';

let J;
before(async () => { J = await abrirJogo(); }, { timeout: 180000 });
after(async () => { await J?.fechar(); });

test('planta de cada mapa: nomes sem sobreposição, dentro do quadro e todos desenhados', { timeout: 120000 }, async () => {
  const r = await J.page.evaluate(() => {
    const T = window.__T, out = {};
    for (const [id, M] of Object.entries(T.MAPS)) {
      if (M.zonly) continue;
      const c = document.createElement('canvas'); T.drawPlanta(c, id); const R = c._rotulos || [];
      const sob = []; for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) { const a = R[i], b = R[j]; if (a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0) sob.push(a.t + ' / ' + b.t); }
      const fora = R.filter(b => b.x0 < 0 || b.y0 < 0 || b.x1 > c.width || b.y1 > c.height).map(b => b.t);
      const nomes = [...new Set((M.areas || []).map(a => a[0]).filter(n => !/^Bomb /.test(n)))];
      out[id] = { sob, fora, falta: nomes.filter(n => !R.some(b => b.t === n)), n: R.length };
    }
    return out;
  });
  assert.ok(r.duna && r.duna.n > 10, 'a Duna tem nomes na planta');
  for (const [id, x] of Object.entries(r)) {
    assert.deepEqual(x.sob, [], `${id}: nomes sobrepostos`);
    assert.deepEqual(x.fora, [], `${id}: nome fora do quadro`);
    assert.deepEqual(x.falta, [], `${id}: nome que não coube`);
  }
});
