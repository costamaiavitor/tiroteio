// zumbi-pro F3: missões novas do mapa, de ponta a ponta (ativa, cumpre, paga, nunca abre porta; falha justa).
// Rodar: node --test --test-concurrency=1 tests/zumbi-pro-missoes-novas.test.mjs
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
process.env.ZV2_OBJ ||= '1'; process.env.ZV2_NOVO ||= '1';
const { abrirJogo, criarSala, noJogo } = await import('./_jogo.mjs');
import { ate } from './_missoes.mjs';

let J, mapa = null;
after(async () => { await J?.fechar(); });
const abre = async map => { if (mapa === map) return; await J?.fechar(); J = await abrirJogo(); await criarSala(J.page, { mode: 'zombies', map, zdiff: 1 }); mapa = map; };

// ferramentas no jogo (texto avaliado dentro da página, junto do `ate`)
const PREP = `(T, ate) => {
  const p = T.S.players.get('h'); p.dwEnd = 1e12;
  const poe = (x, z) => { p.pos = [x, 0, z]; T.me.pos.set(x, 0, z); T.me.vel.set(0, 0, 0); };
  const idx = id => T.ZD.zint.findIndex(o => o.id === id);
  const st = id => T.CAMP.obj[id]?.st;
  const limpa = () => { for (const z of [...T.Z.zs.values()]) if (!z.caca) T.Z.zs.delete(z.id); T.Z.spawnT = 1e12; p.hp = p.maxHp; p.dwEnd = 1e12; };
  const rodada = () => { if (T.Z.phase !== 'round') { T.Z.phaseEnd = window.__simNow; T.sim(.05); } T.Z.toSpawn = 40; limpa(); };
  const acaba = () => { T.Z.toSpawn = 0; T.Z.zs.clear(); T.sim(.1); };
  const msgs = []; if (!T.__msgs) { T.__msgs = msgs; const b = T.broadcast; }
  const portas = () => [...T.Z.doors].sort().join(',');
  return { p, poe, idx, st, limpa, rodada, acaba, portas };
}`;

test('Sanatório SA: achar os 2 carretéis (salas baratas), ouvir a fita, derrubar o Contido da gaveta; paga uma vez e não abre porta', { timeout: 400000 }, async () => {
  await abre('sanatorio');
  const r = await noJogo(J.page, (T, [srcAte, srcPrep]) => {
    const ate = eval(srcAte); if (!ate(T, 'SA')) return { erro: 'não chegou na SA' };
    const H = eval(srcPrep)(T), { p, poe, idx, st, rodada } = H, o = {};
    rodada(); const portas0 = H.portas();
    o.ini = ['SA.P1', 'SA.P2', 'SA.1', 'SA.2'].map(st);
    o.lugares = ['carretel-1', 'carretel-2'].map(ch => { const it = T.CAMP.itens[ch]; return [it.st, T.zRoomAt(it.x, it.z)]; });
    for (const ch of ['carretel-1', 'carretel-2']) { const it = T.CAMP.itens[ch]; poe(it.x, it.z); T.srvZUse(p, { k: 'zint', id: idx(ch) }); T.sim(.1); poe(-23.6, 40.25); T.sim(.2); }
    o.entregue = ['SA.P1', 'SA.P2', 'SA.1'].map(st);
    poe(-23.6, 40.25); T.srvZUse(p, { k: 'zint', id: idx('san-necroterio') }); T.sim(.2);
    o.ouvida = [st('SA.1'), st('SA.2')];
    T.sim(.2); const O = T.CAMP.obj['SA.2'], z = T.Z.zs.get(O.zid);
    o.caca = z ? [z.kind, z.maxHp > 1000 * 0 + 1, z.caca] : null;
    const m0 = p.money, d0 = T.Z.drops.length; T.Z.dropsRound = T.ZBAL.drops.porRodada; // sem o drop sorteado do abate: só o do prêmio
    if (z) T.zKill(z, p, 'body', 'm1911', false, false); T.sim(.3);
    o.fim = [st('SA.2'), p.money - m0 >= T.ZBAL.missoes.premio.SA.pts, T.Z.drops.slice(d0).map(d => d.type)];
    T.campPremio(T.CAMP_ATOS[T.CAMP.et], { x: 0, z: 0 }); o.dobro = T.Z.drops.length - d0; // não paga de novo
    o.portas = H.portas() === portas0;
    return o;
  }, [ate.toString(), PREP]);
  assert.ok(!r.erro, r.erro);
  assert.deepEqual(r.ini, ['ativo', 'ativo', 'oculto', 'oculto']);
  for (const [s, sala] of r.lugares) { assert.equal(s, 'chao'); assert.ok(['A', 'B', 'C', 'F'].includes(sala), 'carretel numa sala barata: ' + sala); }
  assert.deepEqual(r.entregue, ['feito', 'feito', 'ativo'], 'as duas entregas liberam o ouvir');
  assert.deepEqual(r.ouvida, ['feito', 'ativo']);
  assert.ok(r.caca, 'o Contido da gaveta nasceu'); assert.equal(r.caca[0], 11); assert.equal(r.caca[2], 'SA.2');
  assert.equal(r.fim[0], 'feito'); assert.ok(r.fim[1], 'pagou os pontos'); assert.deepEqual(r.fim[2], ['max']);
  assert.equal(r.dobro, 1, 'o prêmio sai uma vez só');
  assert.ok(r.portas, 'nenhuma porta abriu');
  assert.deepEqual(J.erros, []);
});

test('Sanatório SA: a secundária não feita fica para trás na rodada da etapa seguinte (o mapa não trava)', { timeout: 400000 }, async () => {
  await abre('sanatorio');
  const r = await noJogo(J.page, (T, [srcAte, srcPrep]) => {
    const ate = eval(srcAte); if (!ate(T, 'SA')) return { erro: 'não chegou na SA' };
    const H = eval(srcPrep)(T), L = [];
    for (let k = 0; k < 6 && T.CAMP_ATOS[T.CAMP.et]?.id === 'SA'; k++) { H.rodada(); L.push(T.Z.round); H.acaba(); }
    const i = T.ZD.zint.findIndex(o => o.id === 'carretel-1'), o = T.ZD.zint[i]; H.poe(o.x, o.z + .6); T.sim(.3);
    return { et: T.CAMP_ATOS[T.CAMP.et]?.id, r: T.Z.round, L, pago: T.CAMP.premiado.has('SA'), carretel: [T.Z.zint[i].st, T.ZC.act?.txt ?? null] };
  }, [ate.toString(), PREP]);
  assert.ok(!r.erro, r.erro);
  assert.equal(r.et, 'IV', JSON.stringify(r)); assert.ok(r.r >= 6 && r.r <= 7, JSON.stringify(r)); assert.equal(r.pago, false);
  assert.equal(r.carretel[0], 'pronto', 'o carretel da missão perdida sai do chão'); assert.doesNotMatch(r.carretel[1] || '', /Pegar/, 'sem "Pegar" que não pega');
  assert.deepEqual(J.erros, []);
});

test('Vila VC: o 17 nasce, morto solta o capacete; quem leva chama os zumbis; entregue paga; no chão por 30 s apaga e o 17 volta na rodada seguinte', { timeout: 400000 }, async () => {
  await abre('vila');
  const r = await noJogo(J.page, (T, [srcAte, srcPrep]) => {
    const ate = eval(srcAte); if (!ate(T, 'VC')) return { erro: 'não chegou na VC' };
    const H = eval(srcPrep)(T), { p, poe, idx, st, rodada } = H, o = {};
    rodada(); const portas0 = H.portas(); T.campForca('VC.1'); T.sim(.1);
    T.Z.toSpawn = 1; T.CAMP_ZK2S.n0 = 1000; T.sim(.2); // 99,9% da rodada: o 17 entra (com 1 ainda por nascer, a rodada não acaba)
    let O = T.CAMP.obj['VC.2'], z = T.Z.zs.get(O.zid); o.nasceu = z ? [z.kind, z.caca] : null;
    // morre e cai: o capacete fica no chão; 31 s sem ninguém pegar: apaga, e o 17 só volta na próxima rodada
    if (z) { z.body.pos.set(30, 0, -195); T.zKill(z, p, 'body', 'm1911', false, false); } T.sim(.1);
    o.caiu = [st('VC.2'), st('VC.3'), T.CAMP.itens['capacete-17']?.st];
    poe(0, -60); for (let t = 0; t < 31; t += .5) { T.Z.toSpawn = 1; H.limpa(); T.sim(.5); }
    o.apagou = [st('VC.2'), st('VC.3'), T.CAMP.itens['capacete-17']?.st, !!T.Z.zs.get(T.CAMP.obj['VC.2'].zid)];
    H.acaba(); rodada(); T.sim(.1); o.esperou = !T.Z.zs.get(T.CAMP.obj['VC.2'].zid); T.Z.toSpawn = 1; T.CAMP_ZK2S.n0 = 1000; T.sim(.3);
    O = T.CAMP.obj['VC.2']; z = T.Z.zs.get(O.zid); o.voltou = !!z;
    if (z) { z.body.pos.set(30, 0, -195); T.zKill(z, p, 'body', 'm1911', false, false); } T.sim(.1);
    const it = T.CAMP.itens['capacete-17']; if (!it) return { ...o, erro: JSON.stringify(o) + ' r' + T.Z.round + ' ' + T.Z.phase + ' sem capacete: ' + T.CAMP_ATOS[T.CAMP.et]?.id + ' ' + Object.entries(T.CAMP.obj).map(([k, v]) => k + ':' + v.st).join(' ') }; poe(it.x, it.z); T.srvZUse(p, { k: 'zint', id: idx('capacete-17') }); T.sim(.2);
    o.leva = [it.st, it.quem, T.CAMP.chama?.p === p];
    const m0 = p.money, d0 = T.Z.dropId; poe(30.25, -202.3); T.sim(.3); /* quem entrega está em cima: o drop pode ser pego no mesmo instante */
    o.fim = [st('VC.3'), p.money - m0 >= T.ZBAL.missoes.premio.VC.pts, T.Z.dropId - d0];
    o.portas = H.portas() === portas0;
    return o;
  }, [ate.toString(), PREP]);
  assert.ok(!r.erro, r.erro);
  assert.deepEqual(r.nasceu, [17, 'VC.2']);
  assert.deepEqual(r.caiu, ['feito', 'ativo', 'chao']);
  assert.deepEqual(r.apagou, ['ativo', 'oculto', 'oculto', false], 'apagou e o 17 espera a próxima rodada');
  assert.ok(r.voltou, 'na rodada seguinte o 17 volta');
  assert.deepEqual(r.leva, ['levada', 'h', true], 'quem leva o capacete chama os zumbis');
  assert.equal(r.fim[0], 'feito'); assert.ok(r.fim[1]); assert.equal(r.fim[2], 1, 'um drop (o Pack-a-Punch em oferta)');
  assert.ok(r.portas, 'nenhuma porta abriu');
  assert.deepEqual(J.erros, []);
});

test('Vila VB: o gerador do Farol só conta com alguém no rádio; queimado guarda metade do tempo e volta no intervalo', { timeout: 400000 }, async () => {
  await abre('vila');
  const r = await noJogo(J.page, (T, [srcAte, srcPrep]) => {
    const ate = eval(srcAte); if (!ate(T, 'VB')) return { erro: 'não chegou na VB' };
    const H = eval(srcPrep)(T), { p, poe, idx, st, rodada } = H, o = {};
    rodada(); const portas0 = H.portas(); T.campForca('VB.1'); T.sim(.1);
    poe(-27.5, 121); T.srvZUse(p, { k: 'zint', id: idx('gerador-farol') }); T.sim(.1);
    const O = T.CAMP.obj['VB.2']; o.ligou = [st('VB.2'), !!O.alvo, O.resta];
    poe(-35, 115); const r0 = O.resta; for (let t = 0; t < 5; t += .5) { H.limpa(); T.sim(.5); } o.semRadio = [+(r0 - O.resta).toFixed(2), O.q, T.CAMP.c.obj['VB.2']?.q];
    poe(-22.75, 127.3); const r1 = O.resta; for (let t = 0; t < 20; t += .5) { H.limpa(); T.sim(.5); } o.comRadio = [+(r1 - O.resta).toFixed(1), O.q];
    O.alvo.hp = 0; T.sim(.1); o.queimou = [st('VB.2'), +O.guardaS.toFixed(1)];
    H.acaba(); o.volta = st('VB.2'); rodada(); poe(-27.5, 121); T.srvZUse(p, { k: 'zint', id: idx('gerador-farol') }); T.sim(.1);
    o.denovo = +O.resta.toFixed(1);
    poe(-22.75, 127.3); const m0 = p.money; for (let t = 0; t < 60 && st('VB.2') !== 'feito'; t += .5) { H.limpa(); T.sim(.5); }
    o.fim = [st('VB.2'), p.money - m0 >= T.ZBAL.missoes.premio.VB.pts];
    o.portas = H.portas() === portas0;
    return o;
  }, [ate.toString(), PREP]);
  assert.ok(!r.erro, r.erro);
  assert.equal(r.ligou[0], 'ativo'); assert.ok(r.ligou[1]); assert.equal(r.ligou[2], 60);
  assert.deepEqual(r.semRadio, [0, '#posto', '#posto'], 'sem ninguém no rádio o tempo para e o painel (cliente) avisa');
  assert.ok(r.comRadio[0] >= 19 && r.comRadio[0] <= 21 && r.comRadio[1] === null, JSON.stringify(r.comRadio));
  assert.equal(r.queimou[0], 'falhou'); assert.ok(r.queimou[1] >= 9 && r.queimou[1] <= 11, 'guarda metade: ' + r.queimou[1]);
  assert.equal(r.volta, 'ativo');
  assert.ok(r.denovo >= 49 && r.denovo <= 51, 'recomeça com o que guardou: ' + r.denovo);
  assert.deepEqual(r.fim, ['feito', true]);
  assert.ok(r.portas, 'nenhuma porta abriu');
  assert.deepEqual(J.erros, []);
});

test('Vila VA: o aviso da Igreja dá a ordem das 4 velas; fora de ordem apagam e vêm zumbis; na ordem fecha e paga', { timeout: 400000 }, async () => {
  await abre('vila');
  const r = await noJogo(J.page, (T, [srcAte, srcPrep]) => {
    const ate = eval(srcAte); if (!ate(T, 'VA')) return { erro: 'não chegou na VA' };
    const H = eval(srcPrep)(T), { p, poe, idx, st, rodada } = H, o = {};
    rodada(); const portas0 = H.portas(); const ord = T.CAMP.velaOrdem.slice();
    const Lv = ord.map(id => T.ZD.zint[idx(id)]), cor = Lv.map(v => v.v);
    poe(Lv[0].x, Lv[0].z + 1.2); T.sim(.2); o.antes = T.ZC.act?.txt ?? null; // VA.1 ainda não lido: sem F nas velas
    T.campForca('VA.1'); T.sim(.2);
    const txt = T.ZINT_TERM_TXT['vila-igreja'].txt; o.ordemNoAviso = cor.every((c, k) => k === 0 || txt.indexOf(c) > txt.indexOf(cor[k - 1]));
    poe(Lv[0].x, Lv[0].z + 1.2); T.sim(.2); o.prompt = T.ZC.act?.txt ?? null;
    const acende = v => { poe(v.x, v.z + 1.2); T.srvZUse(p, { k: 'zint', id: T.ZD.zint.indexOf(v) }); T.sim(.1); };
    acende(Lv[0]); acende(Lv[1]); const z0 = T.Z.zs.size; acende(Lv[3]); // fora de ordem
    o.errou = [Lv.map(v => T.Z.zint[T.ZD.zint.indexOf(v)].st).join(','), T.Z.zs.size - z0, T.CAMP.obj['VA.2'].ok.size];
    const z1 = T.Z.zs.size; acende(Lv[2]); o.espera = T.Z.zs.size - z1; // outro erro logo depois: sem mais zumbis
    H.limpa(); const m0 = p.money; for (const v of Lv) acende(v); T.sim(.2);
    o.fim = [st('VA.2'), p.money - m0 >= T.ZBAL.missoes.premio.VA.pts, T.CAMP.premiado.has('VA')];
    o.portas = H.portas() === portas0;
    return o;
  }, [ate.toString(), PREP]);
  assert.ok(!r.erro, r.erro);
  assert.equal(r.antes, null, 'sem a etapa das velas ativa, a vela não tem F');
  assert.ok(r.ordemNoAviso, 'o aviso lista as cores na ordem sorteada');
  assert.match(r.prompt || '', /Acender a vela/);
  assert.deepEqual(r.errou, ['pronto,pronto,pronto,pronto', 3, 0], 'fora de ordem: apagam todas e nascem 3 zumbis');
  assert.equal(r.espera, 0, 'errar de novo logo em seguida não chama mais zumbis');
  assert.deepEqual(r.fim, ['feito', true, true]);
  assert.ok(r.portas, 'nenhuma porta abriu');
  assert.deepEqual(J.erros, []);
});

test('Sanatório SB: o paciente 9 só anda com alguém perto e com a B↔J comprada; caído volta do último terço; na Enfermaria paga', { timeout: 400000 }, async () => {
  await abre('sanatorio');
  const r = await noJogo(J.page, (T, [srcAte, srcPrep]) => {
    const ate = eval(srcAte); if (!ate(T, 'SB')) return { erro: 'não chegou na SB' };
    const H = eval(srcPrep)(T), { p, poe, st, rodada } = H, o = {};
    rodada(); T.campForca('SB.1'); T.sim(.1);
    const O = T.CAMP.obj['SB.2'], a = () => O.npc?.a; o.ini = [st('SB.2'), a() && [a().pos[0], a().pos[2]]];
    const anda = (seg) => { for (let t = 0; t < seg; t += .25) { H.limpa(); const q = a(); if (q) poe(q.pos[0] + .8, q.pos[2] + .8); T.sim(.25); } };
    T.Z.doors.delete('BJ'); anda(30); o.fechada = +O.p.toFixed(2); // a rota passa pela B↔J: parado antes dela
    p.money = 1e5; poe(0, 23); T.srvZUse(p, { k: 'door', id: 'BJ' }); T.sim(.2); const portas0 = H.portas();
    anda(14); o.terco = [+O.p.toFixed(2), O.ck?.k];
    a().hp = 0; T.sim(.1); o.caiu = st('SB.2');
    H.acaba(); rodada(); o.volta = [st('SB.2'), +O.p.toFixed(2), a() && +Math.hypot(a().pos[0] - 25, a().pos[2] - 40).toFixed(1)];
    const m0 = p.money; anda(40);
    o.fim = [st('SB.2'), p.money - m0 >= T.ZBAL.missoes.premio.SB.pts];
    o.portas = H.portas() === portas0;
    return o;
  }, [ate.toString(), PREP]);
  assert.ok(!r.erro, r.erro);
  assert.equal(r.ini[0], 'ativo'); assert.deepEqual(r.ini[1], [25, 40]);
  assert.ok(r.fechada < .34, 'com a B↔J fechada não passa dela: ' + r.fechada);
  assert.ok(r.terco[0] >= .34 && r.terco[1] >= 1, JSON.stringify(r.terco));
  assert.equal(r.caiu, 'falhou');
  assert.equal(r.volta[0], 'ativo'); assert.ok(r.volta[1] >= .33, 'volta do último terço (não do começo): ' + JSON.stringify(r.volta)); assert.ok(r.volta[2] > 5);
  assert.deepEqual(r.fim, ['feito', true]);
  assert.ok(r.portas, 'nenhuma porta abriu sozinha');
  assert.deepEqual(J.erros, []);
});
