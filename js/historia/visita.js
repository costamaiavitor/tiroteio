// História com amigos (Fase 13B), lado de quem foi convidado. Aqui não há roteiro nem progresso: monta o mesmo mapa, desenha o que o
// anfitrião manda e devolve os tiros. Nada é gravado. `visita(base)` ocupa o lugar do motor em HS.m enquanto durar a sala.
import { HIST } from '../../historia_config.js';
import { ponte } from './corpo.js';
import { derivaMapa, juntaBrilho, semCompras } from './mapa.js';
import { criaAtores } from './atores.js';
import { criaHud, comSons } from './hud.js';
import { luz } from './contexto.js';
import { histNovo } from './estado.js';
import { EXTENSO } from './texto.js';
import { chamada, plateia, pecas, okCopias, junta, LIM } from './espelho.js';
const nn = n => 'p' + String(n).padStart(2, '0'), PASSA = new Set(['welcome', 'room', 'pong', 'fim', 'deny', 'chat', 'info']), nada = () => { }, nao = () => false;
const num = (v, a, b) => typeof v === 'number' && Number.isFinite(v) && v >= a && v <= b;
export const okMapa = m => !!m && Number.isInteger(m.n) && m.n >= 1 && m.n <= HIST.partes && typeof m.mapa === 'string' && /^[\w-]{1,30}$/.test(m.mapa) && !!m.st && typeof m.st === 'object';
export const okCaixa = c => Array.isArray(c) && c.length === 6 && c.every(v => num(v, -5000, 5000)) && c[0] <= c[1] && c[2] <= c[3] && c[4] <= c[5];
export function visita(base, carrega = n => import(`./partes/${nn(n)}.js`).then(m => m.default)) {
  const api = ponte(base), { HS, me, G, C, W, NET } = base; let alvo = null, feito = null, parte = null, parteN = 0, indo = null, col0 = [], pos = [], fora = [], cena = null, tMun = 0, volta = 0, camT = 0, munAnt = {}; const armas = new Set(), inteiro = junta(), inteiroF = junta(), inteiroM = junta(), fixos = new Map();
  const V = { api, HIST, hist: histNovo(), etapa: null, mapaDef: null, regime: 'explora', registro: [], alvos: new Map(), menu: { aberto: false }, liga: {}, pronto: false, sala: null, hud: null, atores: null, escuro: false, escondido: true, visita: true,
    lanternaK: 1, tremor: 1, get semFlash() { return !!V.hist.conforto.semFlash; },
    mapa: (id, M0) => derivaMapa(api, V.mapaDef, M0), cands: () => V.atores ? V.atores.cands() : [], danoJog: nada, vistoPor: nada, caiu: nada, trocouConta: nada, pausa: nada, dicas: nada, ouve: nada, pelota: nada, explosao: nada, cega: nada, fogo: nada, zNasce: nada, quadroParado: nada, tick: nada, fim: nada, abate: nada,
    cam: null, semTiro: () => !!V.cam, trava: () => !!V.cam, gelo: nao, perto: nao, loja: nao, lojaPaga: nao, temUso: nao, semOlhar: () => !!V.cam, mouseSolto: nao, tecla: nao, acao: nao, elenco: () => true, depois: () => true, semPlacar: () => true, caiuDoMapa: () => true, cone: () => 0, imune: nao, morreu: nao, dano: (v, d) => d, botBuy: nao,
    carga: () => ({ sub: 'O CASO 413', tit: 'COM AMIGOS', lugar: '', dica: 'A campanha é de quem convidou: o seu progresso não muda.' }), avisoSair: () => 'O grupo continua sem você. Pelo mesmo convite você volta para perto do anfitrião.',
    esperando: () => V.regime === 'rodadas' ? 'O Teste é só de quem convidou: assista até ele acabar' : base.now < volta ? `De volta em ${Math.ceil(volta - base.now)} s` : 'Você entra assim que a cena ou a conversa acabar',
    // ---------- mensagens ----------
    // devolve true quando a mensagem não é para o jogo comum: é da história, ou chegou antes de o mapa ficar pronto
    filtra(m) { if (!m || typeof m !== 'object') return false; if (m.t === 'hs') { V.recebe(m); return true; } if (!V.pronto) return !PASSA.has(m.t); return m.t === 'match' || m.t === 'start'; },
    chega(m) { if (!okMapa(m)) return base.leaveGame('Não consegui abrir a história do grupo.'); alvo = { n: m.n, mapa: m.mapa, st: m.st }; munAnt = {}; if (V.pronto && feito && feito.n === m.n && feito.mapa === m.mapa) { responde(); return; } V.pronto = false; return indo ||= monta().finally(() => { indo = null; }); }, // voltou de uma queda com o mapa ainda montado: só avisa
    recebe(m) {
      if (m.k === 'mapa') { if (feito) feito.mapa = null; /* o mesmo mapa pode ser montado de novo */ V.chega(m); return; } if (!V.pronto) return;
      if (m.k === 'hud') { const c = chamada(m); if (c) V.hud[c[0]](...c[1]); if (c?.[0] === 'dialogo') { const av = document.querySelector('#hsDlg .av'); if (av) av.textContent = ''; } /* quem passa a fala é o anfitrião */ return; }
      if (m.k === 'at') { V.povo.recebe(m); if (Array.isArray(m.s)) for (const x of m.s.slice(0, 20)) tiroDe(x); return; }
      if (m.k === 'cena') { const c = inteiro(m); if (c) cenario(c); return; }
      if (m.k === 'mexe') { const c = inteiroM(m); if (c) mexe(c); return; }
      if (m.k === 'fixo') { const L = pecas(inteiroF(m), LIM.fixo); if (L.length && Number.isInteger(m.q) && (fixos.has(m.q) || fixos.size < 300)) { if (fixos.has(m.q)) someF(fixos.get(m.q)); const g = new base.THREE.Group(); for (const x of L) g.add(peca(x)); juntaBrilho(api, g); api.mergeParts(g); g.matrixAutoUpdate = g.visible = false; base.scene.add(g); fixos.set(m.q, g); } return; }
      if (m.k === 'cam') { if (!Array.isArray(m.c)) return soltaCam(); if (m.c.length !== 6 || !m.c.every(v => num(v, -5000, 5000))) return; camT = base.now; V.cam = { v: V.cam?.i === m.i ? V.cam.v : [...m.c], q: m.c, f: num(m.f, 10, 120) ? m.f : 0, i: m.i }; return; } // plano novo: corte na hora
      if (m.k === 'mun') { let nova = null; for (const w of ['primary', 'secondary'].map(s => G.inv?.[s])) { const x = w && m.m && Object.hasOwn(m.m, w) && m.m[w]; if (x && W[w] && num(x.mag, 0, 999) && num(x.res, 0, 9999)) { if (!armas.has(w)) { armas.add(w); nova ||= w; } G.ammo[w] = { mag: x.mag, res: x.res }; G.reload = null; G.reloadEnd = 0; } } munAnt = {}; if (nova && (!G.cur || G.cur === 'knife')) base.equip(nova, true); /* ganhou arma com a faca na mão: já fica com ela, como quem convidou */ return; }
      if (m.k === 'acertou') { base.showHitmarker(m.z === 'head'); base.play(m.z === 'head' ? 'hs' : 'hit'); return; }
      if (m.k === 'caiu') { volta = base.now + (num(m.s, 1, 60) ? m.s : 10); base.centerMsg('Você caiu', `De volta em ${num(m.s, 1, 60) ? Math.round(m.s) : 10} s, ao lado de quem convidou`, 4); return; }
      if (m.k === 'venceu') { if (num(m.n, 1, HIST.partes) && EXTENSO[m.n]) base.centerMsg(`Parte ${EXTENSO[m.n]} concluída`, `Abates do grupo: ${num(m.ab, 0, 1e6) ? Math.round(m.ab) : 0}. Espere quem convidou seguir.`, 10); return; }
      if (m.k === 'fim') { V.pronto = false; base.leaveGame('A história em grupo terminou.'); }
    },
    // ---------- tiro e faca: a conta é do anfitrião ----------
    tiro(dmgBy, w) { const v = []; for (const [id, h] of [...dmgBy]) if (typeof id === 'string' && id.startsWith('hs:')) { dmgBy.delete(id); v.push([id, Math.round(h.dmg * 10) / 10, h.zone]); } if (v.length) base.sendToHost({ t: 'hsx', k: 'tiro', w: G.cur, v: v.slice(0, 12) }); },
    faca(res, forte) { if (typeof res.id !== 'string' || !res.id.startsWith('hs:')) return false; base.sendToHost({ t: 'hsx', k: 'tiro', w: G.cur, v: [[res.id, HIST.jogador.faca[forte ? 1 : 0], res.zone === 'head' ? 'head' : 'body']] }); return true; },
    // ---------- quadro ----------
    camera(dt) { if (!V.pronto) return; V.povo.anda(dt); for (const a of V.povo.V.values()) { if (a.vivo !== a.viu) { const vivo = a.vivo; a.vivo = a.viu; a.viu = vivo; vivo ? V.atores.acorda(a) : V.atores.derruba(a); } V.atores.desenha(a, dt); } const c = V.cam; if (!c) return; if (base.now - camT > 3) return soltaCam(); /* o anfitrião parou de mandar */ const k = Math.min(1, dt * 12), cam = base.camera; c.v = c.v.map((v, i) => v + (c.q[i] - v) * k); cam.position.set(c.v[0], c.v[1], c.v[2]); cam.lookAt(c.v[3], c.v[4], c.v[5]); const f = c.f || base.CFG.fov; if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); } base.vmScene.visible = false; const h = base.R.get('h'); if (h?.model) h.model.visible = false; /* quem convidou não aparece na própria cena */ },
    passo: p => { const q = p || me.pos; return V.mapaDef?.piso?.(q.x, q.y, q.z); },
    hudQuadro(dt) { V.mapaDef?.vida?.quadro(api, dt); if (!V.hud) return; V.atores?.quadro(dt); V.hud.tick(dt); if ((tMun += dt) < .5 || !me.alive || !V.pronto) return; tMun = 0; for (const s of ['primary', 'secondary']) { const w = G.inv?.[s], a = w && G.ammo[w]; if (!a) continue; const k = a.mag + '/' + a.res; if (munAnt[w] === k) continue; munAnt[w] = k; base.sendToHost({ t: 'hsx', k: 'mun', w, mag: a.mag, res: a.res }); } },
    nFixos: () => [...fixos.values()].filter(g => g.visible).length, // para o teste
    sair() { V.pronto = false; limpa(); V.hud?.tira?.(); V.hud = null; },
  };
  V.povo = plateia({ cria: d => { const a = V.atores.novo(d.tipo, { id: d.id.replace(/^hs:/, ''), nome: d.nome, faccao: d.faccao, pos: d.pos, arma: d.arma && W[d.arma] ? d.arma : null, av: d.av || undefined, cor: d.cor || undefined, kind: d.kind, escala: d.esc, placa: d.placa, voo: true /* o anfitrião já conferiu o lugar */, fica: true }); a.yaw = d.yaw; a.viu = true; return a; }, tira: a => V.atores.tira(a) });
  const responde = () => { base.sendToHost({ t: 'carregou' }); base.sendToHost({ t: 'hsx', k: 'pronto', n: feito.n, mapa: feito.mapa }); };
  function tiroDe(x) { const a = Array.isArray(x) && x.length === 4 && x.slice(1).every(v => num(v, -5000, 5000)) && V.povo.V.get(x[0]); if (!a?.rp) return; const boca = api.bocaArma(a.rp, new base.THREE.Vector3(a.pos.x, a.pos.y + 1.4, a.pos.z)); a.rp.shotT = base.now; base.tracer(boca, new base.THREE.Vector3(x[1], x[2], x[3])); base.muzzleFlash(boca, true, .3); base.play('pistol', a.pos); }
  const some = g => { base.scene.remove(g); g.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); o.isInstancedMesh && o.dispose(); }); };
  const someF = g => { base.scene.remove(g); g.traverse(o => o.geometry?.dispose()); }; // o material das peças fundidas é o do jogo todo
  function solta() { if (cena) { some(cena); cena = null; } }
  function soltaCam() { if (!V.cam) return; V.cam = null; base.vmScene.visible = true; const h = base.R.get('h'); if (h?.model) h.model.visible = true; if (base.camera.fov !== base.CFG.fov) { base.camera.fov = base.CFG.fov; base.camera.updateProjectionMatrix(); } }
  const lado = (f, op) => op < 1 || /^(Plane|Circle|Ring)/.test(f) ? base.THREE.DoubleSide : base.THREE.FrontSide;
  function peca([f, a, mt, cor, em, ei, op]) { const T = base.THREE, o = new T.Mesh(new T[f](...a), new T.MeshLambertMaterial({ color: cor, emissive: em, emissiveIntensity: ei, transparent: op < 1, opacity: op, depthWrite: op >= 1, side: lado(f, op) })); o.matrix.fromArray(mt).decompose(o.position, o.quaternion, o.scale); return o; }
  function lugares(x) { for (const g of fixos.values()) g.visible = false; for (const y of (Array.isArray(x) ? x : []).slice(0, 300)) { const g = Array.isArray(y) && fixos.get(y[0]); if (g && Array.isArray(y[1]) && y[1].length === 16 && y[1].every(v => num(v, -5000, 5000))) { g.matrix.fromArray(y[1]); g.matrixWorldNeedsUpdate = true; g.visible = true; } } }
  function poeCopias(o, M) { const A = o.instanceMatrix.array; for (let i = 0; i < M.length / 12; i++) { for (let q = 0; q < 4; q++) for (let r = 0; r < 3; r++) A[i * 16 + q * 4 + r] = M[i * 12 + q * 3 + r]; A[i * 16 + 15] = 1; } o.instanceMatrix.needsUpdate = true; }
  function mexe(m) { lugares(m.x); for (const y of (Array.isArray(m.q) ? m.q : []).slice(0, LIM.pecas + 40)) { const o = Array.isArray(y) && Number.isInteger(y[0]) && cena?.children[y[0]], M = y?.[1]; if (!o || !Array.isArray(M) || M.length !== (o.isInstancedMesh ? o.count * 12 : 16) || !M.every(v => num(v, -5000, 5000))) continue; if (o.isInstancedMesh) poeCopias(o, M); else o.matrix.fromArray(M).decompose(o.position, o.quaternion, o.scale); } }
  function limpa() { soltaCam(); for (const g of fixos.values()) someF(g); fixos.clear(); solta(); pos = []; fora = []; if (V.atores) { V.povo.limpa(); V.atores.limpa(); } if (V.luz0) luz(V, 1); }
  function cenario(m) { const T = base.THREE, L = pecas(m.p), K = okCopias(m.g), velha = cena; cena = null; if (velha) { velha.visible = false; setTimeout(some, 500, velha); } /* solta depois de a nova ser desenhada: o material não é montado do zero a cada mudança */ lugares(m.x);
    if (L.length || K.length) { cena = new T.Group();
      for (const [f, a, cor, em, ei, op, b, M, C] of K) { const o = { color: cor, transparent: op < 1, opacity: op, depthWrite: op >= 1, side: lado(f, op), fog: !(b & 2) }, n = M.length / 12, x = new T.InstancedMesh(new T[f](...a), b & 1 ? new T.MeshBasicMaterial(o) : new T.MeshLambertMaterial({ ...o, emissive: em, emissiveIntensity: ei }), n), c = C && new T.Color(); poeCopias(x, M); if (c) for (let i = 0; i < n; i++) x.setColorAt(i, c.setHex(C[i])); x.frustumCulled = false; cena.add(x); }
      for (const x of L) cena.add(peca(x)); base.scene.add(cena); }
    const X = base.COL, tira = c => { const i = X.indexOf(c); if (i >= 0) X.splice(i, 1); }; for (const c of pos) tira(c); for (const c of fora) if (!X.includes(c)) X.push(c); pos = (Array.isArray(m.c) ? m.c : []).slice(0, 200).filter(okCaixa).map(c => ({ livre: 1, minX: c[0], maxX: c[1], minY: c[2], maxY: c[3], minZ: c[4], maxZ: c[5] })); X.push(...pos);
    fora = m.b === col0.length && Array.isArray(m.f) ? m.f.slice(0, 200).map(i => col0[i]).filter(Boolean) : []; for (const c of fora) tira(c); if (num(m.l, 0, 2)) luz(V, m.l); V.escuro = m.e === true; }
  async function monta() {
    try { while (feito?.n !== alvo.n || feito.mapa !== alvo.mapa || !V.pronto) { const a = alvo; if (parteN !== a.n) { const p = await carrega(a.n); parte = p; parteN = a.n; } if (V.fora) return; if (alvo !== a) continue; const def = Object.hasOwn(parte.mapas, a.mapa) && parte.mapas[a.mapa]; if (!def) throw new Error('mapa não existe: ' + a.mapa);
      limpa(); armas.clear(); HS.m = V; HS.on = true; V.mapaDef = def; V.regime = def.regime === 'rodadas' ? 'rodadas' : 'explora'; me.alive = false; C.st = base.saneSt({ ...a.st, map: def.base }); NET.lastHost = performance.now() + 60000; for (const rp of base.R.values()) api.soltaBoneco(rp); base.R.clear();
      base.buildMap(def.base); semCompras(base, def.base); V.atores ||= criaAtores(api, V); if (!base.inGame) base.enterGame(); V.hud ||= criaHud({ kN: base.kN, toca: n => base.play(n), conf: () => V.hist.conforto, sons: () => comSons(V.hist) }); V.hud.limpa?.(); V.hud.conforto(); V.hud.visivel(true); { const H = document.getElementById('hud'); H.classList.add('hist'); H.classList.toggle('histR', V.regime === 'rodadas'); }
      base.DS.introDone = true; col0 = [...base.COL]; NET.lastHost = performance.now() + 60000; feito = { n: a.n, mapa: a.mapa }; V.pronto = true; responde(); }
    } catch (e) { console.warn('história com amigos', e); V.pronto = false; base.leaveGame('Não consegui abrir a história do grupo. Recarregue a página e entre de novo.'); } }
  return V; }
