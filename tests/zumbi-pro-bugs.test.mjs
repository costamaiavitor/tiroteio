// zumbi-pro, Fase 1: um teste por bug corrigido (cada um falhava antes da correção). Rodar: node --test tests/zumbi-pro-bugs.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { abrirJogo, criarSala, noJogo } from './_jogo.mjs';

let J;
before(async () => { J = await abrirJogo(); await criarSala(J.page, { mode: 'zombies', map: 'sanatorio', zdiff: 1 }); }, { timeout: 240000 });
after(async () => { await J?.fechar(); });

const limpa = T => { for (const z of [...T.Z.zs.values()]) T.zKill(z, null, 'body', 'nuke', false, true); T.Z.toSpawn = 0; T.Z.reQ = []; T.Z.bossQ = 0; T.Z.mixN = 0; T.Z.dogRound = false; T.Z.mistaCaes = 0; };

test('F1-01: Carniceiro e cão sem lugar no anel nascem numa janela depois de algumas tentativas (a rodada não para)', { timeout: 120000 }, async () => {
  const r = await noJogo(J.page, (T, f) => {
    eval('var limpa = ' + f);
    const p = T.S.players.get('h'), pos0 = p.pos.slice(); limpa(T);
    T.Z.phase = 'round'; T.Z.round = 12; p.pos = [900, 0, 900]; // longe de qualquer chão: o anel de 9–16 m não tem célula válida
    const o = {};
    for (const caso of ['boss', 'cao']) {
      limpa(T); T.Z.toSpawn = 3; if (caso === 'boss') { T.Z.bossQ = 1; T.Z.bossAt = 3; } else T.Z.dogRound = true;
      T.Z.spFalha = 0; const tent = []; for (let k = 0; k < 10; k++) { const a = T.Z.nextId, ok = T.zSpawnOne(); tent.push(ok); if (ok) { const z = T.Z.zs.get(a); o[caso + 'Sala'] = T.zRoomAt(z.body.pos.x, z.body.pos.z); o[caso + 'Tipo'] = caso === 'boss' ? z.kind : z.dog; break; } }
      o[caso] = tent;
    }
    limpa(T); p.pos = pos0; return o;
  }, limpa.toString());
  const falhas = n => Array(n).fill(false).concat(true);
  assert.deepEqual(r.boss, falhas(5), 'Carniceiro: 5 tentativas sem lugar e a 6ª nasce ' + JSON.stringify(r));
  assert.equal(r.bossTipo, 6); assert.ok(r.bossSala, 'nasceu dentro de uma área do mapa');
  assert.deepEqual(r.cao, falhas(5), 'cão: idem'); assert.equal(r.caoTipo, true);
  assert.deepEqual(J.erros, []);
});
