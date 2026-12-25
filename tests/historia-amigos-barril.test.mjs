// O tiro do convidado não explode barril do cenário na história: a explosão fere o anfitrião e passa por cima da regra "sem fogo amigo".
// Prova nos dois sentidos, na regra que o anfitrião aplica a cada mensagem 'shot' (srvHandle): o mesmo tiro explode se for do anfitrião.
import { test, before, after } from 'node:test'; import assert from 'node:assert/strict'; import { abrirHist, entra, noJogo } from './_historia.mjs';
let j; before(async () => { j = await abrirHist(); }, { timeout: 600000 }); after(async () => { await j?.fechar(); });
test('na história, tiro de convidado no barril não explode; o do anfitrião explode', { timeout: 600000 }, async () => {
  await entra(j.page, 2, { etapa: 'abre' });
  const r = await noJogo(j.page, T => { const S = T.S, h = S.players.get('h'), g = T.histApi().srvAddPlayer('g9', 'Ana', false), zi = T.ZINT_MAPA.vila, i = zi.findIndex(o => o.t === 'barril'), o = zi[i], st = () => T.Z.zint[i]?.st, vida = []; let ult = null;
    const atira = (id, p) => { for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2, x = o.x + Math.sin(a) * 2.5, z = o.z + Math.cos(a) * 2.5, y = T.groundAt?.(x, z, 50) ?? 0; p.alive = true; p.downed = false; p.hp = 100; p.pos = [x, y, z]; p.inv = { ...p.inv, secondary: 'm1911' }; p.sb = {}; const e = [o.x + Math.sin(a) * .3, y + .6, o.z + Math.cos(a) * .3]; T.srvHandle(id, { t: 'shot', w: 'm1911', o: [x, y + 1.5, z], e: [e] }); if (st() === 'boom') return true; } return false; };
    return { i, hist: T.HS.on, conv: atira('g9', g), depoisConv: st(), anf: atira('h', h) }; });
  assert.ok(r.i >= 0 && r.hist, JSON.stringify(r)); assert.equal(r.anf, true, 'o tiro do anfitrião tinha que explodir (senão o teste não prova nada): ' + JSON.stringify(r)); assert.equal(r.conv, false, 'o convidado explodiu o barril: ' + JSON.stringify(r)); });
