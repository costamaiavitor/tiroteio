// Motor da história: HS.m. Entra, troca de mapa, roda a etapa atual, congela o mundo, cuida da morte e do checkpoint, e responde aos ganchos do index.html.
// Fora da história nada disto é baixado. O jogo chega pela API injetada (histApi).
import { HIST } from '../../historia_config.js';
import { histNovo, histLimpa, checkpoint, cpRestaura, venceParte, recomeca, paga } from './estado.js';
import { monta, entrada, EXTENSO } from './texto.js';
import { tarefa, agenda } from './roteiro.js';
import { ponte } from './corpo.js';
import { derivaMapa } from './mapa.js';
import { criaAtores } from './atores.js';
import { criaHud } from './hud.js';
import { corDe } from './retratos.js';
import { contexto, luz } from './contexto.js';
import { criaAbertura } from './aberturas.js';
import { criaMenu } from './menu.js';
import { criaPartida } from './partida.js';

const nn = n => 'p' + String(n).padStart(2, '0');
export function cria(base) {
  const api = ponte(base), { HS, me, G, S, C, W } = base, V3 = base.THREE.Vector3, chave = () => 'hist.' + (base.PROF.uid || 'guest');
  const paradas = new Set(), travas = new Set(); let pend = null, tFala = 0;
  const M = {
    api, HIST, hist: histNovo(), n: 0, parte: null, tab: {}, etapa: null, mapaDef: null, mapaId: '', vars: {}, itens: new Set(), prazo: null, mortes: 0, treino: false, real: 0, dt: 0, dtReal: 0,
    escondido: false, escuro: false, invencivel: false, semArma: false, cam: null, dlg: null, esc: null, morto: null, usaveis: new Set(), alvos: new Map(), painel: null, uso: null, visto: null, robo: null, faixas: false, ultTiro: -9, registro: [], erros: 0, regra: {},
    // ---------- perfil ----------
    carrega() { M.hist = histLimpa(base.load(chave(), null) || base.PROF.data?.hist); return M.hist; },
    grava() { M.hist.visto = Date.now(); base.save(chave(), M.hist); if (base.PROF.data) base.PROF.data.hist = M.hist; },
    tecla_: a => base.kN(a),
    txt(id) { const e = entrada(M.tab, id); if (!e) throw new Error('texto não existe: ' + id); return { ...e, quem: monta(e.quem, M.hist, base.kN), txt: monta(e.txt, M.hist, base.kN) }; },
    tx(id) { return id && M.tab[id] ? M.txt(id).txt : id ? monta(id, M.hist, base.kN) : ''; }, cor: q => corDe(q),
    ouviu(id) { if (!M.hist.falas.includes(id)) M.hist.falas.push(id); },
    // ---------- entrar ----------
    async carregaParte(n) { const [p, t, g] = await Promise.all([import(`./partes/${nn(n)}.js`), import(`./textos/${nn(n)}.js`), import('./textos/geral.js')]); return { p: p.default, t: { ...g.default, ...t.default } }; },
    async comeca(n, op = {}) { // op: { etapa, cp, treino }
      if (M.indo) return; M.indo = true; base.audioInit(); base.warmMsg({ i: 0, n: 1 });
      try {
        const { p, t } = await M.carregaParte(n); await new Promise(r => requestAnimationFrame(() => r()));
        M.n = n; M.parte = p; M.tab = t; M.treino = !!op.treino; M.mortes = op.cp ? M.hist.mortesCp | 0 : 0; M.vars = {}; M.itens = new Set(); M.prazo = null; M.cp = M.cpAto = null; M.fimParte = false; if (op.cp) { M.cp = M.hist.checkpoint; M.cpAto = M.hist.cpAto; }
        const cp = op.cp ? M.hist.checkpoint : null, id = cp && p.etapas.some(e => e.id === cp.etapa) ? cp.etapa : op.etapa || p.etapas[0].id;
        M.menu.fecha(); M.hud ||= criaHud({ kN: base.kN, toca, conf: () => M.hist.conforto }); M.hud.conforto(); M.vaiPara(id, cp && cp.etapa === id ? cp : null); M.troca(); if (cp) M.aberturaCurta(n);
      } catch (e) { console.warn('história', e); base.warmMsg(); base.toast('Não consegui abrir esta parte da história', 4); throw e; } finally { M.indo = false; }
    },
    async antes(n, etapa) { // os 3 cartões de "Antes, em O Caso 413…": a parte anterior, o caminho escolhido e o que falta fazer agora
      const { p, t } = n === M.n && M.parte ? { p: M.parte, t: M.tab } : await M.carregaParte(n), tx = id => monta(entrada(t, id)?.txt || '', M.hist, base.kN), e = p.etapas.find(x => x.id === etapa), L = [tx('ui.ant.' + (n - 1))];
      if (n >= 4 && M.hist.escolha) L.push(tx('ui.ant.' + M.hist.escolha)); else if (n >= 2) L.unshift(tx('ui.ant.' + (n - 2))); if (e?.objetivo) L.push('Agora: ' + tx(e.objetivo) + '.'); return L.filter(Boolean);
    },
    monta(def, id) { // sem await daqui até o fim: buildMap e srvStartMatch na mesma tarefa
      const zumbi = !!base.MAPS[def.base].zombie, rod = def.regime === 'rodadas';
      const st = { mode: rod ? 'rounds' : zumbi ? 'zombies' : 'dm', map: def.base, dmv: 4, bots: 0, frags: 50, rounds: def.rodadas || 8, ff: rod ? 1 : 0, wing: 0, diff: 1, zdiff: 1, zmode: 'classico', hist: 1 };
      HS.m = M; HS.on = true; M.mapaDef = def; M.mapaId = id; M.regime = rod ? 'rodadas' : 'explora'; M.escuro = !!def.escuro; me.alive = false;
      Object.assign(base.NET, { isHost: true }); C.myId = 'h'; C.st = S.st = st; S.players.clear(); S.nextId = 1; S.colorI = 0; S.lobby = S.fromLobby = false;
      base.R.clear(); base.buildMap(def.base); M.atores?.limpa(); const p = base.srvAddPlayer('h', M.hist.nome, false); p.skins = base.skEnvio(); if (M.hist.av) p.skins._av = M.hist.av; M.partida.elenco(def);
      if (!base.inGame) base.enterGame(); base.DS.introDone = true; base.srvStartMatch(); if (zumbi) base.Z.phase = 'hist'; if (!rod) desarma(p);
      M.atores ||= criaAtores(api, M); document.getElementById('hud').classList.add('hist'); document.getElementById('hud').classList.toggle('histR', rod); M.hud.cor(def.cor || (zumbi ? 'z' : '')); base.srvState(); M.hud.visivel(true);
    },
    // ---------- etapas ----------
    vaiPara(id, cp = null) { pend = { id, cp }; }, get trocando() { return !!pend; },
    troca() { // roda fora do tick (o buildMap não pode acontecer no meio do quadro)
      const q = pend; if (!q) return; pend = null; const e = M.parte.etapas.find(x => x.id === q.id); if (!e) throw new Error('etapa não existe: ' + q.id);
      limpaEtapa(); const novo = M.mapaId !== e.mapa || !HS.on; if (novo) M.monta(M.parte.mapas[e.mapa], e.mapa); M.etapa = e; M.t0 = 0;
      const cp = q.cp, d = M.mapaDef, pos = cp?.pos || (e.pos ? [e.pos[0], e.pos.length > 3 ? e.pos[1] : 0, e.pos[e.pos.length > 3 ? 2 : 1]] : null), yaw = cp?.pos ? cp.yaw : e.pos ? e.pos[e.pos.length - 1] : 0;
      if (cp) restaura(cp, pos || [me.pos.x, me.pos.y, me.pos.z], yaw); else if (pos || novo) { const s = pos || (d.chega ? [d.chega[0], 0, d.chega[1]] : nasce()); if (novo || M.regime === 'explora') renasce(s, yaw, novo); }
      M.atores.regiao(e.regiao || d.regiao || null); M.hud.obj(e.objetivo ? M.tx(e.objetivo) : '', e.lugar ? M.tx(e.lugar) : ''); M.objetivo = e.objetivo; M.pensar = e.pensar; M.pensou = { t: 0, erros: 0 };
      M.principal = tarefa(e.roda(contexto(M))); M.quer = e.cp && !cp ? 1 : 0; M.pronto = false;
    },
    guarda() { // checkpoint: só com o jogador vivo e no chão
      const p = S.players.get('h'); if (!p?.alive || !me.alive) return false; const armas = ['primary', 'secondary', 'third'].map(k => p.inv[k]).filter(Boolean).map(id => ({ id, mag: G.ammo[id]?.mag | 0, res: G.ammo[id]?.res | 0 })), gr = {}; for (const k of GRAN) if (p.inv[k]) gr[k] = p.inv[k];
      const cp = checkpoint({ parte: M.n, etapa: M.etapa.id, pos: [me.pos.x, me.pos.y, me.pos.z], yaw: me.yaw, vida: p.hp, colete: p.armor || 0, capacete: !!p.helmet, armas, cur: G.cur, granadas: gr, pontos: p.money | 0, itens: [...M.itens], prazo: M.prazo ? M.prazo.resta : null, vars: { ...M.vars }, treino: M.treino });
      M.cp = cp; M.mortes = 0; const atoDe = id => M.parte.etapas.find(x => x.id === id)?.ato; if (!M.cpAto || M.cpAto.parte !== M.n || atoDe(M.cpAto.etapa) !== M.etapa.ato) M.cpAto = structuredClone(cp); if (!M.treino) { M.hist.checkpoint = cp; M.hist.cpAto = M.cpAto; M.hist.mortesCp = 0; M.grava(); } M.hud.cartao('salvo', 'CHECKPOINT', M.tx('ui.salvo'), 2.4); return true;
    },
    volta(ato) { M.morto = null; M.hud.meio(); const c = ato ? M.cpAto || M.cp : M.cp; if (ato) M.mortes = 0; if (!c) { M.vaiPara(M.etapa.id); return; } const r = cpRestaura(c, M.mortes, id => W[id] ? base.wMag(id) : 0); M.vaiPara(r.etapa, r); },
    vence() { // fim da parte
      const n = M.n, nova = !M.treino && venceParte(M.hist, n), pg = !M.treino && paga(M.hist, nn(n)); M.hist.mortesCp = 0; if (pg) { HS.paga = true; try { base.grantXP(HIST.pago.xp[n - 1]); } finally { HS.paga = false; } } M.grava(); M.para('fim'); M.principal = null; M.fimParte = true;
      M.menu.fim({ n, nova, xp: pg ? HIST.pago.xp[n - 1] : 0 });
    },
    recomeca(n) { recomeca(M.hist, n); M.grava(); },
    // ---------- mundo parado / jogador travado ----------
    para(k) { paradas.add(k); HS.parado = true; }, solta(k) { paradas.delete(k); HS.parado = paradas.size > 0; }, prende(k) { travas.add(k); }, larga(k) { travas.delete(k); },
    cai(e) { // erro do módulo: nunca deixa o mundo parado; tenta o checkpoint uma vez e depois sai para o menu
      console.warn('história: erro na etapa ' + M.etapa?.id, e); M.registro.push('ERRO ' + M.etapa?.id + ': ' + (e?.stack || e)); if (M.robo) { M.robo.erro = String(e?.stack || e); M.principal = null; paradas.clear(); HS.parado = false; return; }
      paradas.clear(); travas.clear(); HS.parado = false; M.dlg = M.esc = null; if (M.erros++) { base.leaveGame('A história encontrou um erro e voltou ao menu. Seu progresso está no último checkpoint.'); return; } base.toast('Algo deu errado: voltando ao último checkpoint', 4); M.volta();
    },
    anda(dt) { // roteiro: dt = tempo de jogo que passou (0 com o mundo parado)
      if (pend) { if (!M.trocaT) M.trocaT = setTimeout(() => { M.trocaT = 0; try { M.troca(); } catch (e) { M.cai(e); } }, 0); return; }
      if (!M.principal || M.morto || M.fimParte) return; if (!M.pronto) { if (base.WARM || !(base.locked() || window.__simLock)) return; M.pronto = true; }
      if (M.quer && me.alive && (me.onGround || M.quer++ > 60) && M.guarda()) M.quer = 0;
      const e = M.etapa; e && (M.hist.tempo[e.id] = (M.hist.tempo[e.id] || 0) + dt); M.pensou.t += dt; if (M.prazo && dt) { M.prazo.resta -= dt; M.hud.relogio(M.prazo.resta, M.prazo.rot); if (M.prazo.resta <= 0) { const f = M.prazo.fim; M.prazo = null; M.hud.relogio(null); f?.(); if (pend || M.morto) return; } }
      M.ag.avanca(dt); if (pend || !M.principal) return; const r = M.principal.avanca(dt); if (r && !pend && !M.fimParte) { if (r.cancelada) return; const L = M.parte.etapas, prox = r.v || L[L.indexOf(e) + 1]?.id; if (prox === 'fim' || !prox) M.vence(); else M.vaiPara(prox); }
    },
    // dano dos atores no jogador (já com a dificuldade)
    danoJog(d, pos) { const p = S.players.get('h'); if (!p?.alive || M.imune(p) || !(d > 0)) return; if (p.armor > 0) { const c = Math.min(p.armor, d * .5); p.armor = Math.round(p.armor - c); d -= c; } fere(p, d, pos); },
    atirouEm(a) { if (a.reagiu === M.etapa.id) return; a.reagiu = M.etapa.id; (a.aoTiro || M.aoTiro)?.(a); if (!a.aoTiro && a.o.reacao_) M.legenda(a.o.reacao_); },
    caiu(a, zona, quem) { if (quem === 'jogador') M.regra.caiu?.(a, zona); a.aoCair?.(a, quem); }, vistoPor(a) { M.visto = a; a.aoVer?.(a); },
    legenda(id) { const e = M.txt(id); M.ouviu(id); return M.hud.legenda(e.quem || '…', e.txt, M.robo ? .05 : undefined, corDe(e.quem)); },
    caiuDoMapa() { me.suicided = false; if (M.regime === 'rodadas') return false; M.morre(); return true; },
    morre(motivo) { if (M.morto || M.imune({ id: 'h' })) return; const p = S.players.get('h'); if (p) { p.alive = false; p.hp = 0; p.downed = false; p.respawnAt = Infinity; } me.alive = false; C.deadAt = base.now; C.killer = null; M.mortes++; if (!M.treino) { M.hist.mortesCp = M.mortes; M.grava(); } M.hud.dialogo(null); M.morto = { t: 0, ato: M.mortes >= HIST.checkpoint.mortesAto, sel: 0, motivo }; telaMorte(); toca('hsRasga'); },
    // ---------- respostas aos ganchos do index.html ----------
    mapa: (id, M0) => derivaMapa(api, M.mapaDef, M0), cands: () => { const L = M.atores ? M.atores.cands() : []; for (const [id, a] of M.alvos) if (a.vivo) L.push({ id, pos: a.g.position, boxes: a.caixas() }); return L; },
    pelota(res, w) { M.ultTiro = base.now; if (w.splash) M.explosao(res.p, 'splash', 'h', w.splash.r, w.dmg); },
    tiro(dmgBy, w) { M.ultTiro = base.now; M.regra.tiro?.(w); let n = 0, hs = false; for (const [id, h] of [...dmgBy]) if (typeof id === 'string' && id.startsWith('hs:')) { dmgBy.delete(id); const v = M.alvos.get(id); if (v) { if (v.fere(h.dmg, h.zone)) { n++; hs ||= h.zone === 'head'; } continue; } const a = M.atores.porId.get(id); if (!a) continue; const r = M.atores.fere(a, h.dmg * (M.regra.dano ?? 1), h.zone); if (r) { n++; hs ||= h.zone === 'head'; } } if (n) { base.showHitmarker(hs); base.play(hs ? 'hs' : 'hit'); if (C.ms) { C.ms.h++; } } },
    faca(res, forte) { if (typeof res.id !== 'string' || !res.id.startsWith('hs:')) return false; const v = M.alvos.get(res.id); if (v) { if (v.fere(forte ? 95 : 55, 'faca')) { base.showHitmarker(false); base.play('hit'); } return true; } const a = M.atores.porId.get(res.id); if (a) { const r = M.atores.fere(a, forte ? 95 : 55, res.zone === 'head' ? 'head' : 'body'); if (r) { base.showHitmarker(false); base.play('hit'); } M.regra.faca?.(a, r); } return true; },
    explosao(p, w, dono, r = 6, dmg = 130) { M.regra.explosao?.(p, w); for (const v of M.alvos.values()) if (v.vivo && v.g.position.distanceTo(p) < r * .8) v.fere(dmg, 'explosao'); if (!M.atores) return; for (const a of M.atores.vivos()) { const d = Math.hypot(a.pos.x - p.x, a.pos.y + .9 - p.y, a.pos.z - p.z); if (d < r && a.tipo !== 'gato' && base.losClear(new V3(p.x, p.y + .25, p.z), new V3(a.pos.x, a.pos.y + 1, a.pos.z))) M.atores.fere(a, dmg * (1 - d / r * .75), 'body'); } },
    cega(p) { for (const a of M.atores?.vivos() || []) if (p?.distanceTo && a.pos.distanceTo(p) < 12) a.pronto = Math.max(a.pronto || 0, 2.2); }, fogo(f, dt) { const p = f.p || f.pos; if (!p) return; for (const a of M.atores?.vivos() || []) if (Math.hypot(a.pos.x - p.x, a.pos.z - p.z) < (f.r || 2.6) && (a.queima = (a.queima || 0) - dt) <= 0) { a.queima = .25; M.atores.fere(a, 10, 'body'); } },
    cone(o, f, L, cosA) { let n = 0; for (const a of M.atores?.vivos() || []) { const d = a.pos.clone().setY(a.pos.y + 1).sub(o), l = d.length(); if (l < L && d.multiplyScalar(1 / l).dot(f) > cosA && M.atores.fere(a, 999, 'body')) n++; } return n; }, gelo(o, f) { return M.cone(o, f, 9, .8) > 0; }, perto: (c, r) => (M.atores?.vivos() || []).some(a => base_inimigo(a) && Math.hypot(a.pos.x - c.x, a.pos.z - c.z) < r),
    trava: () => HS.parado || travas.size > 0 || !!M.morto || !!M.cam, semTiro: () => HS.parado || M.maosVazias || travas.has('tiro') || M.semArma || !!M.cam || (travas.size > 0 && !travas.has('senta')), semOlhar: () => HS.parado || !!M.cam || travas.has('olhar'),
    imune: v => v.id === 'h' && (HS.parado || !!M.morto || !!M.cam || M.invencivel || !M.pronto && M.regime === 'explora'),
    dano(v, d, de) { if (v.id !== 'h' || M.regime === 'rodadas') return d; d *= HIST.dific[M.hist.dificuldade].dano; return de === 'z' ? Math.min(40, d) : d; },
    morreu(v) { if (v.id !== 'h' || M.regime === 'rodadas') return false; if (!M.morto) M.morre(); return true; },
    abate: (v, a, hs) => M.partida.abate(v, a, hs), elenco: () => HS.on, botBuy: p => M.partida.botBuy(p), fim: m => M.partida.fim(m), depois: () => true, loja: () => M.regime === 'rodadas' && M.partida.loja(),
    zSumiu: () => false, zNasce(z, c) { if (M.pontoZ) c.splice(0, c.length, M.pontoZ(z, c)); },
    temUso: () => !!M.uso, mouseSolto: () => M.menu.aberto || !!M.painel,
    acao(a, code) { // ações do jogo; true = a história ficou com ela
      if (M.morto) { if (a === 'fire' || a === 'use' || a === 'jump') teclaMorte('Enter'); return true; } if (M.dlg || M.esc || M.nota || M.digita) { if (a === 'fire' || a === 'use') { if (M.dlg) M.dlg.avanca(); else if (M.nota) M.nota.fecha(); } return true; } if (HS.parado || M.cam) return true;
      if (a === 'use') { if (M.uso && !M.uso.segura) { const u = M.uso; u.fn(); return true; } if (M.uso) return true; if (M.regime === 'rodadas') { base.sendToHost({ t: 'pick' }); return true; } return false; }
      if (a === 'mark' && M.regra.marca) { M.regra.marca(); return true; }
      return a === 'pick' || a === 'team' || a === 'chat' || a === 'teamchat' || (a === 'drop' && M.regime !== 'rodadas');
    },
    tecla(e) { // teclado cru, antes do jogo; true = consumida
      const p = document.getElementById('pause'); if (e.code === 'Escape' || !p.classList.contains('hidden')) return false; if (M.menu.aberto) return M.menu.tecla(e); const ok = ['Enter', 'NumpadEnter', 'Space'].includes(e.code), usa = base.bindIs(e.code, 'use');
      if (M.morto) return teclaMorte(e.code); if (M.digita) return M.digita.tecla(e); if (M.esc) return M.esc.tecla(e); if (M.dlg) { if ((ok || usa) && !e.repeat) M.dlg.avanca(); return ok || usa; } if (M.nota) { if ((ok || usa) && !e.repeat) M.nota.fecha(); return ok || usa; }
      if (base.bindIs(e.code, 'caderneta') && !e.repeat) { if (!M.cam && !HS.parado) M.menu.caderneta(); return true; } if (M.cam) { base.keys[e.code] = true; return true; } return false;
    },
    pausa() { document.querySelectorAll('#pause [data-pz="match"], #pause [data-pz="room"]').forEach(b => b.classList.add('hidden')); for (const id of ['pHostBox', 'pGuestBox', 'pMusic', 'voteRow', 'btnTeam', 'pRoom']) { const x = document.getElementById(id); if (x) x.style.display = 'none'; } const s = document.getElementById('pzSub'); if (s) s.textContent = `História · Parte ${EXTENSO[M.n]} · jogo parado`; M.menu.pausa(); },
    dicas(L) { const k = base.kN; L.splice(0, L.length, [['fwd', 'left', 'back', 'right'].map(k).join(' '), 'andar'], [k('sprint'), 'correr'], [k('jump'), 'pular'], [k('crouch'), 'agachar'], [k('use'), 'usar'], [k('flashlight'), 'lanterna'], [k('caderneta'), 'caderneta'], ['Esc', 'pausa']); },
    sair() { if (M.hist.testeAberto && M.regime === 'rodadas') M.partida.abandona(); M.grava(); try { sessionStorage.setItem('tiroteio.hist', '1'); } catch (e) { } },
    tick(dt) { if (!M.etapa) return M.anda(0); M.dt = dt; M.real += dt; M.dtReal = dt; try { if (!M.morto) { M.atores.tick(dt); regenera(dt); } escolheUso(dt); M.partida.tick(dt); passo(dt); } catch (e) { M.cai(e); } },
    quadroParado(dt) { M.dt = 0; M.dtReal = dt; M.real += dt; try { passo(0); M.camera(0); M.hud?.tick(dt); M.menu.tick?.(dt); base.updateListener(); } catch (e) { M.cai(e); } },
    get maosVazias() { const v = S.players.get('h')?.inv; return M.regime === 'explora' && !M.comFaca && !!v && !v.primary && !v.secondary && !v.third && !GRAN.some(k => v[k] > 0); }, // cena de paz: sem faca na mão
    camera() { const c = M.cam, some = !!c || M.maosVazias; if (base.vmScene.visible !== !some) base.vmScene.visible = !some; if (!c) return; base.camera.position.set(c.p[0], c.p[1], c.p[2]); base.camera.lookAt(c.a[0], c.a[1], c.a[2]); if (c.fov && base.camera.fov !== c.fov) { base.camera.fov = c.fov; base.camera.updateProjectionMatrix(); } },
    hudQuadro(dt) { document.getElementById('hud').classList.toggle('histV', M.maosVazias); M.atores?.quadro(dt); M.hud.tick(dt); const v = Math.max(0, ...(M.atores?.L || []).filter(a => a.vivo && (a.modo === 'ronda' || a.modo === 'vigia')).map(a => a.ve)); M.hud.mira(v, v >= 1, v > .35 ? '?' : ''); M.quadroHud?.(dt); },
  };
  const GRAN = ['he', 'flash', 'smoke', 'molotov', 'inc', 'decoy', 'semtex', 'monkey', 'clay'];
  const base_inimigo = a => ['gangue', 'zumbi', 'la'].includes(a.faccao);
  M.ag = agenda(); M.partida = criaPartida(M); M.menu = criaMenu(M); M.abertura = criaAbertura(M);
  function passo(dt) { if (M.morto) { M.morto.t += M.dtReal; if (M.morto.t > HIST.morte.dura && !M.morto.ato) M.volta(); if (pend) M.anda(0); return; } M.anda(dt); }
  function toca(n, quem) { if (n === 'hsLetra') { if (M.real - tFala < .05) return; tFala = M.real; let h = 0; for (const c of quem || '') h = (h * 31 + c.charCodeAt(0)) >>> 0; api.tomVoz = 260 + h % 340; } base.play(n); } M.toca = toca;
  base.SND.hsRasga = o => { for (let i = 0; i < 4; i++) base.nz(o, .1, 2600, 1200, .22, 'bandpass', 1.4, i * .06); };
  function desarma(p) { p.inv = { primary: null, secondary: null, he: 0, smoke: 0 }; p.armor = 0; p.helmet = false; p.prot = 0; p.ctlW = 0; p.money = 0; G.ammo = {}; base.srvInvSync(p); base.equip('knife', true); }
  function renasce(s, yaw, novo) { const p = S.players.get('h'); base.srvSpawn(p, s, false, yaw); p.prot = 0; p.ctlW = 0; me.pitch = 0; if (novo && M.regime === 'explora') base.srvInvSync(p); base.srvState(); }
  function restaura(cp, pos, yaw) {
    const p = S.players.get('h'); base.clearFx(); renasce(pos, yaw); M.vars = structuredClone(cp.vars); M.itens = new Set(cp.itens);
    if (M.regime === 'explora') { const slot = { primary: null, secondary: null }; for (const a of cp.armas) if (W[a.id]) slot[W[a.id].slot === 'secondary' && !slot.secondary ? 'secondary' : !slot.primary ? 'primary' : 'third'] = a.id; p.inv = { ...slot, he: 0, smoke: 0, ...cp.granadas }; G.ammo = {}; for (const a of cp.armas) if (W[a.id]) G.ammo[a.id] = { mag: Math.min(a.mag, base.wMag(a.id)), res: a.res }; p.armor = cp.colete; p.helmet = cp.capacete; p.money = cp.pontos; p.hp = cp.vida; me.hp = cp.vida; base.srvInvSync(p); const w = cp.cur && (cp.cur === 'knife' || cp.armas.some(a => a.id === cp.cur)) ? cp.cur : 'knife'; base.equip(w, true); }
    M.prazoCp = cp.prazo; M.cp = M.cp || cp; base.srvState();
  }
  function limpaEtapa() { M.principal?.cancela(); M.principal = null; M.ag.limpa(); M.atores?.limpa(); M.usaveis.clear(); M.alvos.clear(); M.painel = null; if (M.luz0) luz(M, 1); M.escuro = !!M.mapaDef?.escuro; M.uso = null; M.prazo = null; M.prazoCp = null; M.cam = null; M.dlg = M.esc = M.nota = M.digita = null; M.morto = null; M.visto = null; M.escondido = M.invencivel = M.semArma = M.comFaca = false; M.regra = {}; M.pontoZ = null; M.quadroHud = null; M.aoTiro = null; paradas.clear(); travas.clear(); HS.parado = false; M.hud?.limpa(); for (const f of M.saida || []) f(); M.saida = []; base.vmScene.visible = true; }
  function fere(p, d, pos) { d = Math.max(1, Math.round(d)); p.hp = Math.max(0, p.hp - d); p.lastHurt = base.now; M.feridoT = base.now; base.broadcast({ t: 'dmg', v: 'h', a: null, hp: Math.round(p.hp), ar: p.armor, d, ap: pos ? [pos.x, pos.z] : null }); if (p.hp <= 0) M.morreu(p); }
  function nasce() { const Z = base.MAPS[M.mapaDef.base].zombie ? base.ZD.spawns[0] : null; return Z ? [Z[0], 0, Z[1]] : base.pickSpawn('a', []); }
  function regenera(dt) { const p = S.players.get('h'); if (M.regime !== 'explora' || base.ZC.on || !p?.alive || p.hp >= 100 || base.now - (M.feridoT ?? -9) < HIST.vidaVolta.espera) return; p.hp = Math.min(100, p.hp + HIST.vidaVolta.porS * dt); me.hp = Math.round(p.hp); }
  function telaMorte() { const m = M.morto, b = [M.tx('ui.morte.volta'), ...(m.ato ? [M.tx('ui.morte.ato')] : [])]; M.hud.meio('morte', `<div class="fl"></div><div class="fl"></div><h1>${M.tx('ui.morte')}</h1>${m.motivo ? `<p>${M.tx(m.motivo)}</p>` : ''}${m.ato ? b.map((t, i) => `<p><span class="hsk">${i + 1}</span>${i === m.sel ? '<u>' + t + '</u>' : t}</p>`).join('') : ''}`, '#fff3d8'); }
  function teclaMorte(c) { const m = M.morto; if (m.t < .35) return true; if (m.ato && (c === 'ArrowDown' || c === 'ArrowUp')) { m.sel = 1 - m.sel; telaMorte(); return true; } if (c === 'Digit2' && m.ato) { M.volta(true); return true; } if (c === 'Digit1' || c === 'Enter' || c === 'Space' || c === 'KeyF') { M.volta(m.sel === 1); return true; } return false; }
  const _d = new V3(), _p = new V3(), _o = new V3();
  function escolheUso(dt) { // o ponto de usar mais no centro da mira, dentro do alcance e à vista
    const K = HIST.usar; let m = null, mc = -1; if (me.alive && !HS.parado && !M.cam && !M.morto) { { const c = Math.cos(me.pitch); _d.set(-Math.sin(me.yaw) * c, Math.sin(me.pitch), -Math.cos(me.yaw) * c); _o.copy(me.pos); _o.y += me.crouch ? 1.05 : 1.6; } for (const u of M.usaveis) { if (u.se && !u.se()) continue; const q = u.p(); if (!q) continue; _p.set(q.x, q.y, q.z).sub(_o); const l = _p.length(), r = u.raio || K.alcance; if (l > r) continue; const c = l < .9 ? 1 : _p.dot(_d) / l; if (c < (u.cone ?? K.cone) || c < mc) continue; if (l > 1) { const t = base.trace(_o, _p.multiplyScalar(1 / l), l, null); if (t.t < l - .7) continue; } m = u; mc = c; } }
    if (m !== M.uso) { if (M.uso) M.uso.k = 0; M.uso = m; } if (m?.segura) { const s = base.bHeld('use') || (M.hist.conforto.alternar && m.liga); m.k = Math.max(0, Math.min(1, (m.k || 0) + (s ? dt / m.segura : -dt * 2))); if (m.k >= 1) { m.k = 0; m.fn(); return M.hud.uso(); } }
    if (m) M.hud.uso('use', m.txt, m.k || 0); else M.hud.uso();
  }
  M.abre = () => { M.carrega(); return M.menu.abre(); };
  return M;
}
