// zumbi-pro: objetivos do mapa (bugs da Fase 1 e missões novas da Fase 3), com os objetivos novos ligados.
// Rodar: node --test --test-concurrency=1 tests/zumbi-pro-missoes.test.mjs
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
process.env.ZV2_OBJ ||= '1'; process.env.ZV2_NOVO ||= '1';
const { abrirJogo, criarSala, noJogo } = await import('./_jogo.mjs');

let J, mapa = null;
after(async () => { await J?.fechar(); });
const abre = async map => { if (mapa === map) return; await J?.fechar(); J = await abrirJogo(); await criarSala(J.page, { mode: 'zombies', map, zdiff: 1 }); mapa = map; };

import { ate } from './_missoes.mjs';

test('F1-09: Vila, a etapa II que acaba no intervalo (alçapão) já libera a seguinte', { timeout: 300000 }, async () => {
  await abre('vila');
  const r = await noJogo(J.page, (T, src) => {
    const ate = eval(src); if (!ate(T, 'II')) return { erro: 'não chegou na II' };
    for (const id of T.CAMP_ATOS[T.CAMP.et].objs) if (id !== 'II.4' && T.CAMP.obj[id]?.st !== 'feito') T.campForca(id);
    T.Z.toSpawn = 0; T.Z.zs.clear(); T.sim(.1); // fim da rodada: intervalo
    const fase = T.Z.phase; T.campForca('II.4'); T.sim(.5);
    return { fase, et: T.CAMP_ATOS[T.CAMP.et]?.id, ainda: T.Z.phase };
  }, ate.toString());
  assert.equal(r.fase, 'break', JSON.stringify(r)); assert.equal(r.ainda, 'break');
  assert.notEqual(r.et, 'II', 'no intervalo já passou para a etapa (ou pausa) seguinte: ' + JSON.stringify(r));
  assert.deepEqual(J.erros, []);
});

test('F1-08: Vila, o "segurar" do VA/VB/VC é a sala do título (o centro do círculo fica nela)', { timeout: 120000 }, async () => {
  await abre('vila');
  // (zumbi-pro F3: as zonas da Vila viraram outras missões; a regra da zona com sala continua valendo para quem usar)
  const r = await noJogo(J.page, T => { const Zn = { x: 0, z: -30, r: 2, sala: 'B' }, q = (x, z) => T.campNaZona({ pos: [x, 0, z] }, Zn);
    return [q(24, -36), q(0, -5), T.zRoomAt(24, -36), T.zRoomAt(0, -5)]; });
  assert.deepEqual(r, [true, false, 'B', 'A'], 'a sala inteira conta (longe do centro) e o círculo não vaza: ' + JSON.stringify(r));
});

test('F1-10: o Pregador entre os últimos da rodada para de fugir e vem (antes a rodada podia não acabar)', { timeout: 300000 }, async () => {
  await abre('sanatorio');
  const r = await noJogo(J.page, (T, src) => {
    const ate = eval(src); if (!ate(T, 'III')) return { erro: 'não chegou na III' };
    const p = T.S.players.get('h'), o = {}; p.dwEnd = 1e12; T.Z.phase = 'round';
    const caso = extra => {
      for (const z of [...T.Z.zs.values()]) T.Z.zs.delete(z.id); T.Z.toSpawn = 0;
      p.pos = [0, 0, 0]; T.me.pos.set(0, 0, 0);
      const pr = T.campZNasce(13, { x: 5, z: 0 }); if (!pr) return 'sem Pregador'; pr.st = 'in'; pr.body.pos.set(5, 0, 0);
      for (let k = 0; k < extra; k++) { const c = T.campZNasce(0, { x: -6, z: 4 }); if (c) { c.st = 'in'; c.body.pos.set(-6, 0, 4); c.speed = 0; } }
      const d0 = Math.hypot(pr.body.pos.x, pr.body.pos.z); T.sim(2.5);
      const d1 = T.Z.zs.has(pr.id) ? Math.hypot(pr.body.pos.x - p.pos[0], pr.body.pos.z - p.pos[2]) : -1; return [+d0.toFixed(1), +d1.toFixed(1), T.Z.zs.size];
    };
    o.comOutros = caso(4); o.sozinho = caso(0);
    for (const z of [...T.Z.zs.values()]) T.Z.zs.delete(z.id); return o;
  }, ate.toString());
  assert.ok(Array.isArray(r.comOutros) && r.comOutros[1] > r.comOutros[0], 'com outros vivos ele foge: ' + JSON.stringify(r));
  assert.ok(Array.isArray(r.sozinho) && r.sozinho[1] >= 0 && r.sozinho[1] < r.sozinho[0], 'sozinho ele vem: ' + JSON.stringify(r));
  assert.deepEqual(J.erros, []);
});
