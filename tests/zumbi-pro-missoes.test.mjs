// zumbi-pro: objetivos do mapa (bugs da Fase 1 e missões novas da Fase 3), com os objetivos novos ligados.
// Rodar: node --test --test-concurrency=1 tests/zumbi-pro-missoes.test.mjs
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
process.env.ZV2_OBJ ||= '1'; process.env.ZV2_NOVO ||= '1';
const { abrirJogo, criarSala, noJogo } = await import('./_jogo.mjs');

let J, mapa = null;
after(async () => { await J?.fechar(); });
const abre = async map => { if (mapa === map) return; await J?.fechar(); J = await abrirJogo(); await criarSala(J.page, { mode: 'zombies', map, zdiff: 1 }); mapa = map; };

// leva a partida até o começo da etapa `alvo` cumprindo as anteriores com campForca (como objetivos-rodadas)
export const ate = (T, alvo) => {
  const p = T.S.players.get('h'); p.dwEnd = 1e12;
  const rodada = () => { if (T.Z.phase !== 'round') { T.Z.phaseEnd = window.__simNow; T.sim(.05); } };
  const acaba = () => { T.Z.toSpawn = 0; T.Z.zs.clear(); T.sim(.1); };
  if (T.CAMP_ATOS[T.CAMP.et]?.id !== alvo) { T.S.st = { ...T.S.st, zmode: 'campanha', zdiff: 1 }; T.broadcast({ t: 'match', st: T.S.st }); T.srvStartMatch(); T.sim(.1); rodada(); }
  for (let k = 0; k < 40; k++) {
    const A = T.CAMP_ATOS[T.CAMP.et]; if (A?.id === alvo) return true;
    if (A && !A.pausa) for (const id of A.objs) if (T.CAMP.obj[id] && T.CAMP.obj[id].st !== 'feito') T.campForca(id);
    acaba(); rodada();
  }
  return false;
};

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
  const r = await noJogo(J.page, T => ['VA.2', 'VB.2', 'VC.2'].map(k => { const z = T.CAMP_OBJ[k].zona; return [k, T.zRoomAt(z.x, z.z), z.sala]; }));
  for (const [k, sala, esperado] of r) assert.equal(sala, esperado, k);
});
