// sk1: skins tiradas do catálogo (as que na arma em voxel viravam ruído ou pareciam a arma sem acabamento) e a migração de quem tinha:
// a substituta da mesma raridade (equipada continua equipada) ou o XP de repetida; perfil local e da nuvem, Caixas e Arsenal sem as ids.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { abrirJogo, noJogo } from './_jogo.mjs';

const FORA = ['neon', 'veneno', 'obsidiana', 'asiimov', 'carbono', 'artico', 'marmore', 'platina'];
let J;
before(async () => { J = await abrirJogo(); }, { timeout: 120000 });
after(async () => { await J?.fechar(); });

test('catálogo sem as skins tiradas; toda raridade ainda tem skin e as substitutas existem', async () => {
  const r = await noJogo(J.page, (T, fora) => ({
    ids: T.SKINS.map(s => s.id), porRar: [0, 1, 2, 3, 4].map(k => T.SKINS.filter(s => s.r === k).length),
    subst: Object.entries(T.SKIN_FORA).map(([f, [r, n]]) => [f, r, n, T.SKIN_BY[n]?.r]), fora: fora.filter(f => Object.hasOwn(T.SKIN_BY, f)),
  }), FORA);
  assert.deepEqual(r.fora, []);
  assert.deepEqual(Object.keys(Object.fromEntries(r.subst.map(x => [x[0], 1]))).sort(), [...FORA].sort());
  for (const [f, rar, n, rn] of r.subst) assert.equal(rn, rar, `${f} -> ${n}: mesma raridade`);
  assert.ok(r.porRar.every(n => n >= 3), 'cada raridade com skins: ' + r.porRar);
});

test('Caixas: o sorteio só dá skin do catálogo (todas as caixas)', async () => {
  const bad = await noJogo(J.page, T => { const L = []; for (let t = 0; t < 4; t++) for (let i = 0; i < 800; i++) { const it = T.rollItem(t), [w, f] = it.split(':'); if (!T.SKIN_BY[f] || !T.W[w]) L.push(it); } return L; });
  assert.deepEqual(bad, []);
});

test('perfil antigo: skin tirada vira a substituta, equipada continua equipada, repetida vira XP', async () => {
  const r = await noJogo(J.page, T => {
    const velho = { xp: 250, cases: 1, opened: 9, items: ['ak47:neon', 'm4:neon', 'm4:gelo', 'awp:platina', 'knife:artico', 'deagle:tigre', 'glock:asiimov', 'glock:lava'], equipped: { ak47: 'neon', m4: 'neon', awp: 'platina', glock: 'asiimov', deagle: 'tigre' } };
    const p = T.cleanProf(velho);
    return { items: p.items.sort(), eq: p.equipped, xp: p.xp, cases: p.cases, n: T.SKM.n };
  });
  assert.deepEqual(r.items, ['ak47:gelo', 'awp:ouro', 'deagle:tigre', 'glock:lava', 'knife:marinha', 'm4:gelo']);
  assert.deepEqual(r.eq, { ak47: 'gelo', m4: 'gelo', awp: 'ouro', glock: 'lava', deagle: 'tigre' });
  // m4:neon (Épica) e glock:asiimov (Épica) já tinham a substituta: 2 x 200 XP de repetida; 250 + 400 = 650 -> 2 caixas e 50 XP
  assert.equal(r.n, 5);
  assert.equal(r.cases, 3);
  assert.equal(r.xp, 50);
});

test('perfil sem skin tirada não muda; profLoadLocal grava o perfil trocado; a rede descarta id tirada', async () => {
  const r = await noJogo(J.page, T => {
    const ok = { xp: 10, cases: 0, opened: 0, items: ['ak47:tigre'], equipped: { ak47: 'tigre' } }, p = T.cleanProf(ok), n0 = T.SKM.n;
    const k = 'tiroteio.' + T.profKey(), antes = localStorage.getItem(k);
    localStorage.setItem(k, JSON.stringify({ xp: 0, cases: 0, opened: 0, items: ['ak47:marmore'], equipped: { ak47: 'marmore' } }));
    T.profLoadLocal(); const salvo = JSON.parse(localStorage.getItem(k)), mem = T.PROF.data;
    if (antes == null) localStorage.removeItem(k); else localStorage.setItem(k, antes); T.profLoadLocal();
    return { p, n0, salvo: { items: salvo.items, eq: salvo.equipped }, mem: { items: mem.items, eq: mem.equipped }, rede: T.cleanSk({ ak47: 'neon', m4: 'tigre', awp: 'platina' }) };
  });
  assert.deepEqual(r.p.items, ['ak47:tigre']); assert.deepEqual(r.p.equipped, { ak47: 'tigre' }); assert.equal(r.p.xp, 10); assert.equal(r.n0, 0);
  assert.deepEqual(r.salvo, { items: ['ak47:zebra'], eq: { ak47: 'zebra' } });
  assert.deepEqual(r.mem, r.salvo);
  assert.deepEqual(r.rede, { m4: 'tigre' });
});

test('Arsenal abre com o perfil migrado (grade e skins da arma) sem erro', async () => {
  await J.page.click('#menu .tabs [data-tab="arsenal"]');
  const r = await noJogo(J.page, T => {
    T.THP.pausa = true;
    T.PROF.data = T.cleanProf({ xp: 0, cases: 0, opened: 0, items: ['ak47:neon', 'awp:platina'], equipped: { ak47: 'neon', awp: 'platina' } });
    Object.assign(T.AR, { w: null, slot: null }); T.arsenalUI();
    const tile = w => { for (let c = 0; c < 8; c++) { T.AR.cat = c; T.arsenalUI(); const el = document.querySelector(`#arGrid [data-w="${w}"]`); if (el) return el.textContent; } return ''; };
    const grade = tile('ak47') + ' | ' + tile('awp');
    Object.assign(T.AR, { w: 'ak47', tab: 'cus', sel: null }); T.arsenalUI();
    return { grade: /Gelo Eterno.*\|.*Ouro/.test(grade) || grade, painel: document.querySelector('#arPanel').textContent, n: T.SKINS.length };
  });
  assert.equal(r.grade, true, 'a grade mostra as substitutas equipadas: ' + r.grade);
  assert.match(r.painel, new RegExp('Skins\\s*1/' + r.n));
  assert.doesNotMatch(r.painel, /Neon|Platina|Asiimov|Mármore|Obsidiana|Veneno|Carbono|Ártico/);
  assert.deepEqual(J.erros, []);
});
