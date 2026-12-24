// Provas curtas, sem navegador, do que a banca de revisão achou nas Partes DOIS e TRÊS: caso que se perdia,
// destilador que terminava sozinho e corrida que travava para quem corta caminho.
import test from 'node:test'; import assert from 'node:assert/strict'; import { jogo } from './_ilhas.mjs'; import { checkpoint as limpaCp } from '../js/historia/estado.js';
const T = await jogo(), M = T.HS.m, me = T.me; console.warn = () => { };
const respira = () => new Promise(r => setImmediate(r)), anda = s => { for (let i = 0; i < s * 30; i++) T.sim(1 / 30, 1 / 30); };
async function entra(parte, etapa, vars = {}, hist = {}) {
  Object.assign(M.hist, { vencidas: parte - 1, dificuldade: 1, resolvidos: [], pistas: [], casos: {}, checkpoint: null, cpAto: null, mortesCp: 0, escolha: 'B', ...hist }); M.hist.conforto.semPressa = !!hist.calma;
  await M.comeca(parte, { etapa }); for (let i = 0; i < 4000 && !(M.etapa?.id === etapa && M.pronto !== false && M.principal); i++) { await respira(); if (i > 20) T.sim(1 / 30, 1 / 30); } assert.equal(M.etapa.id, etapa);
  Object.assign(M.vars, vars); M.hist.checkpoint = null; }
const pula = () => { if (M.dlg) M.dlg.avanca(); if (M.nota) M.nota.fecha(); };
const vai = (x, z) => { me.pos.x = x; me.pos.z = z; const p = T.S.players.get('h'); if (p.pos) { p.pos.x = x; p.pos.z = z; } };

test('Dentinho: quem sai entre a quarta conversa e a pergunta ainda recebe a pergunta', async () => {
  await entra(3, 'ferro', { den: 4, radio: 1, denP: [] }); let t = 0; while (!M.esc && t < 30) { anda(.2); pula(); t += .2; } assert.ok(M.esc, 'a pergunta não apareceu em 30 s'); });

for (const calma of [false, true]) test('Destilador: ninguém nos registros, ele não termina' + (calma ? ' (sem pressa)' : ''), async () => {
  await entra(3, 'laboratorio', { pr: 1 }, { calma }); for (let t = 0; t < 300; t += .2) { for (const a of [...M.atores.vivos()]) if (a.faccao !== 'amigo' && a.id !== 'hs:Lia') { a.cerebro = () => { }; a.vivo && (a.modo = 'parado'); } anda(.2); pula(); T.S.players.get('h').hp = me.hp = 100; } assert.equal(M.etapa.id, 'laboratorio'); assert.ok(!M.vars.dest, 'terminou sozinho'); });

test('Corrida da nuvem: cortar caminho não prende o avanço', async () => {
  await entra(2, 'corridaA'); for (let t = 0; t < 10; t += .2) { anda(.2); pula(); } const k = M.vars.k; for (let t = 0; t < 2; t += .2) { vai(-4, 22); anda(.2); } assert.ok(M.vars.k > 9, `do ponto ${k} foi para o ${M.vars.k}; está em ${me.pos.x.toFixed()},${me.pos.z.toFixed()} ${M.etapa.id}`); });

test('Seis casas: a caixa da serraria e o cofrinho voltam para quem já fechou o caso', async () => {
  await entra(2, 'vila', {}, { resolvidos: ['p2.casas'] }); anda(1); assert.ok(M.itens.has('python') && M.itens.has('cofrinho')); });

test('Cartão da Fábrica: continua lá depois do ponto salvo', async () => {
  await entra(2, 'fabrica', { fa1: 1 }, { cartoes: [] }); M.vars.fa1 = 1; anda(1); assert.ok([...M.usaveis].some(u => u.txt === M.tx('ui.pegar'))); });

test('Salvamento estragado não derruba a vila', async () => {
  await entra(2, 'vila'); for (const [k, v] of Object.entries({ ab: 5, casas: {}, guia: 'x', doc: 7, morse: null, salvo: {} })) M.vars[k] = v; const { default: p } = await import('../js/historia/partes/p02.js'); p.valida({ vars: M.vars }); assert.ok(Array.isArray(M.vars.ab) && Array.isArray(M.vars.casas) && M.vars.doc.length === 4 && M.vars.salvo.length === 12); });

async function continua(parte, etapa, vars, hist = {}) { // volta de um ponto salvo, como quem fechou o jogo
  Object.assign(M.hist, { vencidas: parte - 1, dificuldade: 1, resolvidos: [], pistas: [], casos: {}, cpAto: null, mortesCp: 0, escolha: 'B', ...hist }); M.hist.conforto.semPressa = false; M.hist.checkpoint = limpaCp({ parte, etapa, vars, hp: 100, armas: [], granadas: {} });
  M.etapa = null; await M.comeca(parte, { cp: true }); for (let i = 0; i < 4000 && !(M.etapa?.id === etapa && M.pronto !== false && M.principal); i++) { await respira(); if (i > 20) T.sim(1 / 30, 1 / 30); } assert.equal(M.etapa?.id, etapa); }

test('Cofre do espelho: quem abriu, saiu e voltou só precisa entrar', async () => {
  await continua(6, 'espelho', { es1: 1, esp: 1, pc: [0, 1, 2], cofre: 1, f: 5 }); assert.equal(M.vars.cofre, 1); anda(1); for (let t = 0; t < 20 && M.etapa.id === 'espelho'; t += .2) { vai(-18, -16); T.S.players.get('h').hp = me.hp = 100; anda(.2); pula(); await respira(); } assert.notEqual(M.etapa.id, 'espelho', 'ficou preso no cofre já aberto'); });

test('Madame Vidro: a faca só fere depois do lance', async () => {
  await continua(7, 'vidro', { vd: 1, vi: 1 }); anda(1); const a = M.atores.vivos().find(x => x.id === 'hs:vidro' || x.nome === 'Madame Vidro'); assert.ok(a); const v = a.vida; M.faca({ id: 'hs:vidro', zone: 'body' }, true); assert.equal(a.vida, v); });

const vida = () => { T.S.players.get('h').hp = me.hp = 100; };
test('Fita do Faísca: sair da raia encerra o desafio', async () => {
  await entra(6, 'patio'); M.vars.viuE = 1; anda(1); pula(); const fita = () => [...M.usaveis].find(u => u.txt === M.tx('p6.u.fita') && (!u.se || u.se())); assert.ok(fita(), 'sem a fita'); fita().fn(); for (let t = 0; t < 8; t += .2) { vida(); anda(.2); pula(); }
  assert.ok(!fita(), 'o desafio não começou'); vai(6, 8); for (let t = 0; t < 8 && !fita(); t += .2) { vida(); vai(6, 8); anda(.2); pula(); } assert.ok(fita(), 'o desafio continuou longe da raia'); });

test('Lago: correr no gelo fino mata, e a parte volta ao ponto salvo', async () => {
  await continua(6, 'travessia', { m: 4 }); let morreu = false; for (let q = 0; q < 1500 && !morreu; q++) { if (M.dlg) pula(); vida(); vai(-30, 15 + Math.sin(q / 20) * 2); me.vel.x = 6.5; T.sim(1 / 30, 1 / 30); morreu = !!M.morto; } assert.ok(morreu, 'não quebrou'); });

test('Gaveta: puxar a alça errada e se afastar deixa seguir', async () => {
  await entra(6, 'gaveta'); let puxou = 0; for (let t = 0; t < 60 && !M.vars.gv1; t += .2) { vida(); pula(); if (M.esc) { M.esc.tecla({ code: 'Digit1' }); } const u = [...M.usaveis].find(u => u.txt === M.tx('p6.u.alca')); if (u && !puxou) { u.fn(); puxou = 1; } if (puxou) vai(-12, -16); anda(.2); } assert.ok(puxou, 'sem alça'); assert.equal(M.vars.gv1, 1); });

for (const ajuda of [true, false]) test('Suspeita cheia: ' + (ajuda ? 'derrubar a bebida acalma o comprador' : 'sem fazer nada, o detetive é visto'), async () => {
  await entra(7, 'garcom'); const u = () => [...M.usaveis].find(u => u.txt === M.tx('p7.u.derruba') && (!u.se || u.se())); let viu = 0, calmo = 0;
  for (let t = 0; t < 90 && !M.morto && !calmo; t += .1) { vida(); pula(); if (M.esc) M.esc.tecla({ code: 'Digit1' }); const a = M.atores.vivos().find(a => a.id === 'hs:com0'); assert.ok(a, 'sem comprador'); if (u()) { viu++; if (ajuda) { u().fn(); anda(.2); calmo = !u(); continue; } }
    const y = a.yaw, x = a.pos.x - Math.sin(y) * 1.9, z = a.pos.z - Math.cos(y) * 1.9; vai(x, z); me.yaw = Math.atan2(-(a.pos.x - x), -(a.pos.z - z)); me.pitch = Math.atan2(a.pos.y + (a.pose === 'sentado' ? 1.2 : 1.62) - me.pos.y - 1.62, 1.9); anda(.1); }
  assert.ok(viu, 'ninguém desconfiou'); if (ajuda) { assert.ok(calmo); assert.equal(M.vars.copos, 2); } else assert.ok(M.morto, 'ninguém viu o detetive'); });

test('Fonte: a maré não puxa quem está na capela, do outro lado do mapa', async () => {
  await continua(11, 'fonte', { f: 0, fon: 1, ft: 3 }); anda(1); pula(); vida(); let fora = 0; for (let t = 0; t < 4; t += .2) { vida(); vai(-12, -13.8); anda(.2); pula(); if (me.pos.x > -5) fora++; } assert.equal(fora, 0, 'foi puxado da capela para a fonte'); });

test('Recrutas negativos no perfil não derrubam a Torre', async () => {
  await entra(12, 'patamar', {}, { casos: { recrutasExtra: -5 } }); const n = M.erros | 0; for (let t = 0; t < 4; t += .2) { vida(); anda(.2); pula(); } assert.equal(M.erros | 0, n); assert.equal(M.etapa.id, 'patamar'); });

test('Defesa da escadaria: na volta do ponto salvo o corredor leste continua fechado', async () => {
  await continua(12, 'defesa', { ens: 1, l: 1 }); anda(1); assert.ok(T.histApi().COL.some(c => c.minX === 8 && c.maxX === 14 && c.minZ === 13.6)); });

test('Antena: quem sai durante a chuva não repete a carga inteira', async () => {
  await continua(12, 'antena', { an: 1, ca: [1, 1, 1], carga: 1, cheia: 1 }); for (let t = 0; t < 6; t += .2) { vida(); anda(.2); pula(); } assert.equal(M.semArma, true, 'a chuva já devia ter começado'); assert.equal(M.atores.vivos('zumbi').length, 0); });

test('Convento: se a fila acorda, o objetivo deixa de mandar entrar nela', async () => {
  await entra(11, 'convento'); let L = []; for (let t = 0; t < 12 && L.length < 3; t += .2) { vida(); anda(.2); pula(); L = M.atores.vivos('zumbi'); } assert.equal(L.length, 3); assert.equal(M.objetivo, 'p11.o.fila'); L[0].vida -= 1; anda(.6); assert.equal(M.objetivo, 'p11.o.acordou'); });

test('Pregador: a fita da mina já está guardada quando o jogo salva', async () => {
  await entra(11, 'pregador'); let p; for (let t = 0; t < 20 && !(p = M.atores.vivos('zumbi').find(a => a.nome === 'Pregador')); t += .2) { vida(); vai(12, -9); anda(.2); pula(); } assert.ok(p, 'o Pregador não apareceu'); M.atores.fere(p, 1e6, 'body'); for (let t = 0; t < 3 && !M.vars.pg; t += .1) { vida(); anda(.1); } assert.equal(M.vars.pg, 1); assert.ok(JSON.stringify(M.hist).includes('mina'), 'saiu durante a fala e perdeu a fita'); });

test('Lanterna: enfraquece com alguém perto e com sol, e volta inteira no escuro aberto', async () => {
  await entra(1, 'bairro'); const mede = () => { for (let i = 0; i < 40; i++) M.hudQuadro(.05); return M.lanternaK; }, L = M.atores.L[0]; assert.ok(L, 'sem ninguém no bairro'); M.api.CFG.lant = true; const c = M.api.camera; assert.ok(mede() <= .31, 'de dia o facho passa do limite'); const cam0 = M.cam; M.cam = { p: [0, 2, 0], a: [0, 2, -1] }; assert.ok(mede() < .001, 'em cena de dia a lanterna apaga'); M.cam = cam0;
  M.mapaDef = { ...M.mapaDef, ceu: { sunI: .5 } }; c.getWorldDirection = v => v.set(0, 1, 0); c.position.set(0, 2, 0); assert.ok(mede() > .9, 'no escuro aberto devia ser inteira'); const mp = M.mapaDef; M.mapaDef = { ...mp, ceu: { sunI: 1.3, hemi: 2 } }; assert.ok(mede() <= .16, 'saguão claro: a parede estourava'); M.mapaDef = mp; mede(); c.position.set(L.pos.x, L.pos.y + 1.2, L.pos.z + 1.5); c.getWorldDirection = v => v.set(0, 0, -1); assert.ok(mede() < .15, 'de perto estoura a imagem'); delete c.getWorldDirection; });

test('Mortes seguidas no mesmo ponto somam mesmo se a etapa guarda de novo mais tarde', async () => {
  await continua(12, 'defesa', { l: 1, dl: 1 }); const espera = async () => { for (let i = 0; i < 4000 && !(M.etapa?.id === 'defesa' && M.pronto !== false && M.principal && me.alive); i++) { await respira(); if (i > 20) T.sim(1 / 30, 1 / 30); } };
  for (const n of [1, 2]) { vida(); anda(1.6); vida(); M.guarda(); T.HS.parado = false; /* sem navegador o jogo conta como pausado, e pausado ninguém morre */ M.morre(); assert.equal(M.mortes, n, 'a ' + n + '.ª morte'); M.volta(); await espera(); vida(); anda(2.5); vida(); assert.ok(M.guarda()); assert.equal(M.mortes, n, 'guardar no mesmo ponto zerou a ajuda'); }
  M.vars.dt = 1; vida(); assert.ok(M.guarda()); assert.equal(M.mortes, 0, 'avançar zera'); });

test('Galeria (ONZE): no ramal errado, fora das salas, parar e ouvir aponta de volta para a sala', async () => {
  await continua(11, 'galeria', { s: 2, gal: 1, lz: 1, col: 1, cheg: 1, man: 1, isca: 1 }); for (const a of M.atores.vivos('zumbi')) a.pos.set(-20, 0, 13); // o teste é da escuta, não da luta
  M.api.CFG.lant = false; const ouvi = [], s0 = M.hud.som; M.hud.som = (t, d) => { ouvi.push([t, d]); return s0.call(M.hud, t, d); }; try { for (let i = 0; i < 60 && !ouvi.some(o => o[0] === M.tx('p11.s.ar')); i++) { vai(20.6, -5); me.vel.x = me.vel.z = 0; vida(); if (M.dlg) M.dlg.avanca(); anda(.5); } } finally { M.hud.som = s0; }
  assert.ok(ouvi.some(o => o[0] === M.tx('p11.s.ar')), 'silêncio total no ramal errado: ' + JSON.stringify([ouvi, M.api.CFG.lant, me.pos, me.alive, M.etapa.id, !!M.morto, T.HS.parado, !!M.dlg, !!M.nota, !!M.esc, M.atores.vivos('zumbi').length])); assert.equal(M.vars.s, 2); });
