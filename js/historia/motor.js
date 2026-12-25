// Motor da história: HS.m. Entra, troca de mapa, roda a etapa atual, congela o mundo, cuida da morte e do checkpoint, e responde aos ganchos do index.html.
// Fora da história nada disto é baixado. O jogo chega pela API injetada (histApi).
import { HIST } from '../../historia_config.js';
import { CAMPANHAS, juntaConta, campanhaNova, campanhaVazia, novaHistoria, junta, histNovo, histLimpa, checkpoint, cpRestaura, venceParte, recomeca, zeraParte, paga } from './estado.js';
import { monta, entrada, EXTENSO } from './texto.js';
import { tarefa, agenda } from './roteiro.js';
import { ponte } from './corpo.js';
import { derivaMapa, semCompras } from './mapa.js';
import { criaAtores } from './atores.js';
import { criaHud, comSons } from './hud.js';
import { corDe } from './retratos.js';
import GERAL from './textos/geral.js';
import { vestir, elencoDe } from './vestir.js';
import { contexto, luz } from './contexto.js';
import { criaAbertura } from './aberturas.js';
import { criaMenu } from './menu.js';
import { criaPartida } from './partida.js';
import { criaSala } from './sala.js';

const nn = n => 'p' + String(n).padStart(2, '0');
export function cria(base) {
  const api = ponte(base), { HS, me, G, S, C, W } = base, V3 = base.THREE.Vector3, conta = () => base.PROF.uid || 'guest';
  const haTempo = s => s < 60 ? 'menos de 1 min' : Math.floor(s / 60) + ' min';
  const ehObj = x => !!x && typeof x === 'object' && !Array.isArray(x);
  const lido = d => { try { return histLimpa(d); } catch (e) { console.warn('história: perfil estragado', e); base.save('hist.estragado', d); return histNovo(); } };
  const paradas = new Set(), travas = new Set(); let pend = null, tFala = 0;
  const M = {
    api, HIST, hist: histNovo(), n: 0, parte: null, tab: {}, etapa: null, mapaDef: null, mapaId: '', vars: {}, itens: new Set(), prazo: null, mortes: 0, treino: false, real: 0, dt: 0, dtReal: 0,
    escondido: false, escuro: false, invencivel: false, semArma: false, cam: null, dlg: null, esc: null, morto: null, usaveis: new Set(), alvos: new Map(), painel: null, uso: null, visto: null, robo: null, faixas: false, ultTiro: -9, registro: [], erros: 0, regra: {},
    // ---------- perfil ----------
    // o dono é fixado na leitura: se o login chegar (ou sair) com a história aberta, o progresso nunca vai para a conta errada
    // cinco campanhas por conta, cada uma na sua chave (hist.<conta>.c1 a .c5). `hist.<conta>` guarda o que é da conta e uma cópia da campanha em uso: é ela que o jogo lê para abrir os modos, e é dela que nasce a campanha 1 de quem já jogava
    chave: n => 'hist.' + M.dono + '.c' + n, daConta() { const m = base.load('hist.' + M.dono, null) || (M.dono === 'guest' ? base.PROF.data?.hist : null); return ehObj(m) ? m : null; },
    crua(n) { const s = base.load(M.chave(n), null), m = M.daConta(); return ehObj(s) ? s : m && ((m.vaga | 0) || 1) === n ? m : null; }, // a cópia da conta também salva quem teve a chave da campanha estragada
    carrega(vaga) { M.dono = conta(); const m = M.daConta(); let aba = 0; try { aba = +sessionStorage.getItem('tiroteio.vaga.' + M.dono) | 0; } catch (e) { } /* sair da partida recarrega: a aba volta à campanha dela, não à que outra aba gravou por último */ const v = vaga || (aba >= 1 && aba <= CAMPANHAS && ehObj(base.load(M.chave(aba), null)) ? aba : m?.vaga | 0); M.vaga = v >= 1 && v <= CAMPANHAS ? v : 1; const c = lido(m), s = M.crua(M.vaga); M.hist = s ? juntaConta(lido(s), c) : campanhaNova(c); if (ehObj(m?.conforto)) M.hist.conforto = c.conforto; M.hist.vaga = M.vaga; M.vistoLido = M.hist.visto; return M.hist; }, get minha() { return M.dono === conta(); },
    trocouConta() { if (M.dono === undefined || M.minha || HS.on || !M.menu.aberto) return; M.carrega(); M.menu.abre(); }, // no meio de uma parte, segue gravando no dono de antes
    grava() {
      M.dono ??= conta(); M.vaga ??= 1; const m = M.daConta(); if (m) juntaConta(M.hist, lido(m)); for (const s of new Set([base.load(M.chave(M.vaga), null), m && ((m.vaga | 0) || 1) === M.vaga ? m : null])) if (ehObj(s) && M.vistoLido != null && (+s.visto || 0) !== M.vistoLido) junta(M.hist, lido(s)); /* outra aba gravou esta campanha depois da nossa leitura: junta em vez de apagar */
      try { sessionStorage.setItem('tiroteio.vaga.' + M.dono, M.vaga); } catch (e) { } M.hist.vaga = M.vaga; M.vistoLido = M.hist.visto = Math.max(Date.now(), (M.vistoLido || 0) + 1); base.save(M.chave(M.vaga), M.hist); base.save('hist.' + M.dono, M.hist); M.naoSalvou = base.load(M.chave(M.vaga), null)?.visto !== M.hist.visto; /* `save` não reclama com o armazenamento cheio ou bloqueado: reler é o único jeito de saber */ if (base.PROF.data && M.minha) base.PROF.data.hist = M.hist; },
    campanhas() { return Array.from({ length: CAMPANHAS }, (_, i) => { const n = i + 1, s = n === M.vaga ? M.hist : M.crua(n); let bruto = null; try { bruto = localStorage.getItem('tiroteio.' + M.chave(n)); } catch (e) { } const h = s ? n === M.vaga ? s : lido(s) : null; return { n, ativa: n === M.vaga, estragada: !h && !!bruto && bruto !== 'null', vazia: !h || campanhaVazia(h), h }; }); },
    abreCampanha(n) { if (HS.on || n === M.vaga) return; if (!campanhaVazia(M.hist)) M.grava(); M.carrega(n); M.grava(); },
    apagaCampanha(n) { if (HS.on) return; base.save(M.chave(n), null); if (n === M.vaga) { const m = M.daConta(); if (m) juntaConta(M.hist, lido(m)); /* outra aba pode ter liberado modos */ M.hist = campanhaNova(M.hist); M.vistoLido = null; base.save('hist.' + M.dono, { ...M.hist, vaga: n }); } M.grava(); }, // o que é da conta fica: recorde, pagos, medalhas, fitas e trajes
    doConvidado() { if (M.dono === 'guest') return []; const d = M.dono; M.dono = 'guest'; try { const m = base.load('hist.guest', null); return Array.from({ length: CAMPANHAS }, (_, i) => { const s = base.load(M.chave(i + 1), null), x = ehObj(s) ? s : ehObj(m) && ((m.vaga | 0) || 1) === i + 1 ? m : null; return x && lido(x); }).filter(h => h && !campanhaVazia(h)); } finally { M.dono = d; } },
    trazCampanha(h, n) { if (HS.on || !M.campanhas()[n - 1].vazia) return; const c = M.hist.conforto; if (!campanhaVazia(M.hist)) M.grava(); M.vaga = n; M.hist = juntaConta(structuredClone(h), lido(M.daConta())); M.hist.conforto = c; M.vistoLido = null; M.grava(); }, // copia; a do convidado continua lá
    recibos() { const p = { ...lido(M.daConta()).pago, ...lido(M.crua(M.vaga)).pago }; Object.assign(M.hist.pago, p); return M.minha; }, // antes de pagar: outra aba pode ter pago; e só paga na conta certa
    tecla_: a => base.kN(a),
    async arquivo() { /* textos das partes já jogadas: a caderneta guarda pistas e falas de todas */ if (M.arqN === M.hist.parte) return false; const N = Math.min(HIST.partes, Math.max(M.hist.parte, M.hist.recorde | 0)), L = await Promise.all(Array.from({ length: N }, (_, i) => import(`./textos/${nn(i + 1)}.js`).then(m => m.default, () => ({})))); M.arq = Object.assign({}, ...L); M.arqN = M.hist.parte; return true; },
    txt(id) { const e = entrada(M.tab, id) || entrada(M.arq || {}, id); if (!e) throw new Error('texto não existe: ' + id); return { ...e, quem: e.quem === 'Dan' ? M.hist.nome : monta(e.quem, M.hist, base.kN), txt: monta(e.txt, M.hist, base.kN) }; },
    tx(id) { return id && (M.tab[id] || M.arq?.[id]) ? M.txt(id).txt : id ? monta(id, M.hist, base.kN) : ''; }, cor: q => corDe(q === M.hist.nome ? 'Dan' : q),
    ouviu(id) { if (!M.hist.falas.includes(id)) M.hist.falas.push(id); },
    // ---------- entrar ----------
    async carregaParte(n) { if (typeof n === 'string') { const [d, t, g] = await Promise.all([import('./desafios.js'), import('./textos/desafios.js'), import('./textos/geral.js')]); return { p: d.parteDesafio(n.slice(3)), t: { ...g.default, ...t.default } }; } const [p, t, g] = await Promise.all([import(`./partes/${nn(n)}.js`), import(`./textos/${nn(n)}.js`), import('./textos/geral.js')]); return { p: p.default, t: { ...g.default, ...t.default } }; },
    async comeca(n, op = {}) { // op: { etapa, cp, treino }
      if (M.indo) return; M.indo = true; const daCapa = M.menu.aberto && !HS.on; M.nCarga = n; base.audioInit(); base.warmMsg({ i: 0, n: 1, pre: 1, hist: M });
      try {
        const [{ p, t }] = await Promise.all([M.carregaParte(n), Promise.race([Promise.resolve(base.facaPronta?.()).catch(() => { }), new Promise(r => setTimeout(r, 2500))])]); /* a faca chega com a tela de carregar na frente: montada no meio da abertura, parava o jogo 0,8 s */ await new Promise(r => requestAnimationFrame(() => r())); if (!HS.on && (base.inGame || base.LB.on || base.NET.joining || daCapa && !M.menu.aberto)) { base.warmMsg(); return; } /* enquanto baixava, a pessoa voltou ao menu ou entrou noutra partida */
        M.mapaId = ''; /* cada entrada monta o mapa de novo */ M.n = n; M.parte = p; M.tab = t; if (!M.robo) for (const q of elencoDe(t)) base.avtEnt(vestir(q), 'm', .5); M.treino = !!op.treino; M.mortes = op.cp ? M.hist.mortesCp | 0 : 0; M.vars = {}; M.itens = new Set(); M.prazo = null; M.erros = 0; M.cp = M.cpAto = null; M.fimParte = false; if (op.cp) { M.cp = M.hist.checkpoint; M.cpAto = M.hist.cpAto; }
        const cp = op.cp ? M.hist.checkpoint : null, id = cp && p.etapas.some(e => e.id === cp.etapa) ? cp.etapa : op.etapa || p.etapas[0].id;
        M.menu.fecha(); M.hud ||= criaHud({ kN: base.kN, toca, conf: () => M.hist.conforto, sons: () => comSons(M.hist) }); M.hud.conforto(); M.vaiPara(id, cp && cp.etapa === id ? cp : null); { const l = document.querySelector('#warmMsg .linfo p'); if (l) l.textContent = M.carga().lugar; } M.troca(); if (!base.WARM) base.warmMsg(); if (cp) M.aberturaCurta(n);
      } catch (e) { console.warn('história', e); base.warmMsg(); if (!base.inGame && HS.on) { HS.on = HS.parado = false; pend = null; M.etapa = null; paradas.clear(); travas.clear(); M.hud?.tira(); M.hud = null; } /* o mapa não montou: o menu e os outros modos não podem ficar com a história ligada */ base.toast('Não consegui abrir esta parte da história', 4); throw e; } finally { M.indo = false; }
    },
    async antes(n, etapa) { // os 3 cartões de "Antes, em O Caso 413…": a parte anterior, o caminho escolhido e o que falta fazer agora
      const { p, t } = n === M.n && M.parte ? { p: M.parte, t: M.tab } : await M.carregaParte(n), tx = id => monta(entrada(t, id)?.txt || '', M.hist, base.kN), e = p.etapas.find(x => x.id === etapa), L = [tx('ui.ant.' + (n - 1))];
      if (n >= 4 && M.hist.escolha) L.push(tx('ui.ant.' + M.hist.escolha)); else if (n >= 2) L.unshift(tx('ui.ant.' + (n - 2))); if (e?.objetivo) L.push('Agora: ' + tx(e.objetivo) + '.'); return L.filter(Boolean);
    },
    monta(def, id) { // sem await daqui até o fim: buildMap e srvStartMatch na mesma tarefa
      if (!M.sala) { const N = base.NET; try { N.hostConn?.close(); } catch (e) { } N.hostConn = null; if (N.peer) { try { N.peer.destroy(); } catch (e) { } N.peer = null; N.online = false; } } // a história é sempre sozinha: nenhuma ligação antiga continua viva
      const zumbi = !!base.MAPS[def.base].zombie, rod = def.regime === 'rodadas';
      const st = { mode: rod ? 'rounds' : zumbi ? 'zombies' : 'dm', map: def.base, dmv: 4, bots: 0, frags: 50, rounds: def.rodadas || 8, ff: rod ? 1 : 0, wing: 0, diff: 1, zdiff: 1, zmode: 'classico', hist: 1 };
      HS.m = M; HS.on = true; M.mapaDef = def; M.mapaId = id; M.regime = rod ? 'rodadas' : 'explora'; M.escuro = !!def.escuro; me.alive = false;
      Object.assign(base.NET, { isHost: true }); C.myId = 'h'; C.st = S.st = st; M.sala?.antesDoMapa(); S.players.clear(); if (!M.sala) S.nextId = 1; S.colorI = 0; S.lobby = S.fromLobby = false;
      for (const rp of base.R.values()) api.soltaBoneco(rp); base.R.clear(); /* os adversários do Teste: só esquecer deixava os bonecos na cena e na placa */ base.buildMap(def.base); semCompras(base, def.base); M.colBase = HIST.amigos ? [...base.COL] : null; /* as paredes do mapa antes de o roteiro pôr as dele: a sala pode abrir no meio da etapa */ M.atores?.limpa(); const p = base.srvAddPlayer('h', M.hist.nome, false); p.skins = base.skEnvio(); if (M.hist.av) p.skins._av = M.hist.av; M.partida.elenco(def);
      if (!base.inGame) base.enterGame(); base.DS.introDone = true; base.srvStartMatch(); if (zumbi) base.Z.phase = 'hist'; if (!rod) desarma(p);
      M.atores ||= criaAtores(api, M); document.getElementById('hud').classList.add('hist'); document.getElementById('hud').classList.toggle('histR', rod); M.hud.cor(def.cor || (zumbi ? 'z' : '')); base.srvState(); M.hud.visivel(true); M.sala?.depoisDoMapa();
    },
    // ---------- etapas ----------
    vaiPara(id, cp = null) { pend = { id, cp }; }, get trocando() { return !!pend; },
    troca() { // roda fora do tick (o buildMap não pode acontecer no meio do quadro)
      const q = pend; if (!q) return; pend = null; const e = M.parte.etapas.find(x => x.id === q.id); if (!e) throw new Error('etapa não existe: ' + q.id);
      limpaEtapa(); const novo = M.mapaId !== e.mapa || !HS.on; if (novo) M.monta(M.parte.mapas[e.mapa], e.mapa); M.etapa = e; M.t0 = 0;
      const cp = q.cp, d = M.mapaDef, C0 = api.curMap, fora = p => Math.abs(p[0]) > (C0.zombie ? 260 : (C0.w || 60) / 2 + 2) || Math.abs(p[2]) > (C0.zombie ? 260 : (C0.d || 60) / 2 + 2) || p[1] < -30 || p[1] > 60; if (cp?.pos && fora(cp.pos)) cp.pos = null; /* checkpoint estragado: volta ao começo da etapa */ const pos = cp?.pos || (e.pos ? [e.pos[0], e.pos.length > 3 ? e.pos[1] : 0, e.pos[e.pos.length > 3 ? 2 : 1]] : null), yaw = cp?.pos ? cp.yaw : e.pos ? e.pos[e.pos.length - 1] : 0;
      if (cp) restaura(cp, pos || [me.pos.x, me.pos.y, me.pos.z], yaw); else if (pos || novo) { const s = pos || (d.chega ? [d.chega[0], 0, d.chega[1]] : nasce()); if (novo || M.regime === 'explora') renasce(s, yaw, novo); }
      M.atores.regiao(e.regiao || d.regiao || null); M.hud.obj(e.objetivo ? M.tx(e.objetivo) : '', e.lugar ? M.tx(e.lugar) : ''); M.objetivo = e.objetivo; M.lugar = e.lugar; M.pensar = e.pensar; M.pensou = { t: 0, erros: 0 };
      const cx = contexto(M); M.parte.valida?.(cx); /* o que o salvamento traz, conferido antes de a etapa usar */ M.principal = tarefa(e.roda(cx)); M.quer = e.cp && !cp ? 1 : 0; M.pronto = false;
    },
    guarda() { // checkpoint: só com o jogador vivo e no chão
      const p = S.players.get('h'); if (!p?.alive || !me.alive) return false; const armas = ['primary', 'secondary', 'third'].map(k => p.inv[k]).filter(Boolean).map(id => ({ id, mag: G.ammo[id]?.mag | 0, res: G.ammo[id]?.res | 0 })), gr = {}; for (const k of GRAN) if (p.inv[k]) gr[k] = p.inv[k];
      const cp = checkpoint({ parte: M.n, etapa: M.etapa.id, pos: [me.pos.x, me.pos.y, me.pos.z], yaw: me.yaw, vida: p.hp, colete: p.armor || 0, capacete: !!p.helmet, armas, cur: G.cur, granadas: gr, pontos: p.money | 0, itens: [...M.itens], prazo: M.prazo ? M.prazo.resta : null, vars: { ...M.vars }, treino: M.treino });
      const ja = M.cp, igual = ja && ja.parte === cp.parte && ja.etapa === cp.etapa && JSON.stringify([ja.vars, ja.itens]) === JSON.stringify([cp.vars, cp.itens]); M.cp = cp; if (!igual) M.mortes = 0; M.erros = 0; /* guardar de novo no mesmo ponto não é progresso: a ajuda da 2.ª e da 3.ª morte continua valendo */ const atoDe = id => M.parte.etapas.find(x => x.id === id)?.ato; if (!M.cpAto || M.cpAto.parte !== M.n || atoDe(M.cpAto.etapa) !== M.etapa.ato) M.cpAto = structuredClone(cp); if (!M.treino) { M.hist.checkpoint = cp; M.hist.cpAto = M.cpAto; M.hist.mortesCp = M.mortes; M.hist.onde = (M.lugar ? M.tx(M.lugar) : '').slice(0, 80); M.grava(); if (!M.naoSalvou) M.salvoEm = M.real; } if (!M.treino && M.naoSalvou) M.avisoEm = -1e9; /* quando voltar a caber, o aviso aparece na hora */ if (!M.treino && M.naoSalvou) M.hud.cartao('info', 'NÃO SALVOU', M.tx('ui.naosalvou'), 8); else if (M.real - (M.avisoEm ?? -1e9) > 90 || M.avisoEt !== M.etapa.id) { M.avisoEm = M.real; M.avisoEt = M.etapa.id; M.hud.cartao('salvo', 'PROGRESSO SALVO', M.tx('ui.salvo'), 2.4); } /* onde o jogo salva a cada pista, o aviso não pisca toda hora */ return true;
    },
    carga() { const L = M.parte?.etapas || [], e = pend ? L.find(x => x.id === pend.id) : M.etapa || L[0], n = M.nCarga; return { sub: 'O CASO 413', tit: EXTENSO[n] ? 'PARTE ' + EXTENSO[n] : 'DESAFIO', lugar: e?.lugar && M.tab[e.lugar] ? M.tx(e.lugar) : '', dica: monta(GERAL['ui.carga.' + Math.floor(Math.random() * 6)][1], M.hist, base.kN) }; }, // tela de carregar
    volta(ato) { M.morto = null; M.hud.meio(); const c = ato ? M.cpAto || M.cp : M.cp; if (ato && c) { M.mortes = 0; M.cp = c; if (!M.treino) { M.hist.checkpoint = c; M.hist.mortesCp = 0; M.grava(); } } if (!c) { M.vaiPara(M.etapa.id); return; } const r = cpRestaura(c, M.mortes, id => W[id] ? base.wMag(id) : 0); M.vaiPara(r.etapa, r); },
    pagaXP(q) { HS.paga = true; try { base.grantXP(q); } finally { HS.paga = false; } },
    vence() { // fim da parte
      const n = M.n, rec = M.hist.recorde | 0, nova = !M.treino && venceParte(M.hist, n), pg = !M.treino && M.recibos() && paga(M.hist, nn(n)); M.hist.mortesCp = 0; if (pg) M.pagaXP(HIST.pago.xp[n - 1]); M.grava(); M.para('fim'); M.principal = null; M.fimParte = true;
      M.menu.fim({ n, nova, abriu: nova && n > rec, xp: pg ? HIST.pago.xp[n - 1] : 0, grupo: M.sala?.Q.size ? M.sala.venceu(n) : null });
    },
    novaMais() { novaHistoria(M.hist); M.grava(); },
    recomeca(n) { recomeca(M.hist, n); M.grava(); }, zeraParte(n) { zeraParte(M.hist, n); M.grava(); },
    // ---------- mundo parado / jogador travado ----------
    para(k) { paradas.add(k); HS.parado = true; }, solta(k) { paradas.delete(k); HS.parado = paradas.size > 0; }, prende(k) { travas.add(k); }, larga(k) { travas.delete(k); },
    cai(e) { // erro do módulo: nunca deixa o mundo parado; tenta o checkpoint uma vez e depois sai para o menu
      console.warn('história: erro na etapa ' + M.etapa?.id, e); M.registro.push('ERRO ' + M.etapa?.id + ': ' + (e?.stack || e)); if (M.robo) { M.robo.erro = String(e?.stack || e); M.principal = null; paradas.clear(); HS.parado = false; return; }
      paradas.clear(); travas.clear(); HS.parado = false; M.dlg = M.esc = null; if (M.erros++) { M.saiuPorErro = true; base.leaveGame('A história encontrou um erro e voltou ao menu. Seu progresso está no último ponto salvo.'); return; } base.toast('Algo deu errado: voltando ao último ponto salvo', 4); M.mapaId = ''; M.volta();
    },
    anda(dt) { // roteiro: dt = tempo de jogo que passou (0 com o mundo parado)
      if (pend) { if (!M.trocaT) M.trocaT = setTimeout(() => { M.trocaT = 0; try { M.troca(); } catch (e) { M.cai(e); } }, 0); return; }
      if (!M.principal || M.morto || M.fimParte) return; if (!M.pronto) { if (base.WARM || !(base.locked() || window.__simLock)) return; M.pronto = true; }
      if (M.quer && me.alive && (me.onGround || M.quer++ > 60) && M.guarda()) M.quer = 0;
      const e = M.etapa; const ch = 'p' + M.n + '.' + e?.id; /* os ids se repetem entre as partes */ e && (M.hist.tempo[ch] = (M.hist.tempo[ch] || 0) + dt); M.pensou.t += dt; if (M.prazo && dt) { M.prazo.resta -= dt; M.hud.relogio(M.prazo.resta, M.prazo.rot); if (M.prazo.resta <= 0) { const f = M.prazo.fim; M.prazo = null; M.hud.relogio(null); f?.(); if (pend || M.morto) return; } }
      M.ag.avanca(dt); if (pend || !M.principal) return; const r = M.principal.avanca(dt); if (r && !pend && !M.fimParte) { if (r.cancelada) return; const L = M.parte.etapas, prox = r.v || L[L.indexOf(e) + 1]?.id; if (prox === 'fim' || !prox) M.vence(); else M.vaiPara(prox); }
    },
    // dano dos atores no jogador (já com a dificuldade)
    danoJog(d, pos) { const p = S.players.get('h'); if (pend || !p?.alive || M.imune(p) || !(d > 0)) return; if (p.armor > 0) { const c = Math.min(p.armor, d * .5); p.armor = Math.round(p.armor - c); d -= c; } fere(p, d, pos); },
    atirouEm(a) { if (a.reagiu === M.etapa.id) return; a.reagiu = M.etapa.id; (a.aoTiro || M.aoTiro)?.(a); if (!a.aoTiro && a.o.reacao_) M.legenda(a.o.reacao_); },
    caiu(a, zona, quem) { if (quem === 'jogador' && M.sala && !M.deAmigo) M.abatesHist = (M.abatesHist | 0) + 1; if (quem === 'jogador') M.regra.caiu?.(a, zona); a.aoCair?.(a, quem); }, vistoPor(a) { M.visto = a; a.aoVer?.(a); },
    legenda(id) { const e = M.txt(id); M.ouviu(id); return M.hud.legenda(e.quem || '…', e.txt, M.robo ? .05 : undefined, M.cor(e.quem)); },
    caiuDoMapa() { me.suicided = false; if (M.regime === 'rodadas') return false; M.morre(); return true; },
    morre(motivo) { if (pend || M.morto || M.imune({ id: 'h' })) return; const p = S.players.get('h'); if (p) { p.alive = false; p.hp = 0; p.downed = false; p.respawnAt = Infinity; } me.alive = false; C.deadAt = base.now; C.killer = null; M.mortes++; if (!M.treino) { M.hist.mortesCp = M.mortes; M.grava(); } M.hud.dialogo(null); M.morto = { t: 0, ato: M.mortes >= HIST.checkpoint.mortesAto, sel: 0, motivo }; telaMorte(); toca('hsRasga'); },
    // ---------- conforto ----------
    trava_: {}, liga: {}, get tremor() { const c = M.hist.conforto; return c.reduzir ? 0 : c.tremor; }, get semFlash() { return M.hist.conforto.flashes; },
    segurando(q, aperta) { if (!M.hist.conforto.alternar) return aperta; const t = M.trava_[q] ||= { on: false, ant: false }; if (aperta && !t.ant) t.on = !t.on; t.ant = aperta; return t.on; }, // "segurar vira alternar": um toque liga, outro desliga
    ouve(nome, pos, vol) { // legenda dos sons do jogo que mudam decisão: só os que vêm de longe do jogador
      if (!comSons(M.hist) || !pos || !M.hud || M.robo || !me.alive) return; const d = Math.hypot(pos.x - me.pos.x, pos.z - me.pos.z), S0 = SONS[nome] || (TIROS.has(nome) ? SONS.tiro : null); if (!S0 || d < 1.2 || d > S0[1] * (vol ?? 1)) return;
      const n = base.now; if (n - (ouvido[S0[0]] ?? -9) < S0[2]) return; ouvido[S0[0]] = n; const a = Math.atan2(-(pos.x - me.pos.x), -(pos.z - me.pos.z)) - me.yaw, c = Math.cos(a); M.hud.som(M.tx(S0[0]), (d > 22 ? 'longe, ' : '') + (c > .7 ? 'à frente' : c < -.7 ? 'atrás' : Math.sin(a) > 0 ? 'à esquerda' : 'à direita'));
    },
    // ---------- respostas aos ganchos do index.html ----------
    mapa: (id, M0) => derivaMapa(api, M.mapaDef, M0), cands: () => { const L = M.atores ? M.atores.cands() : []; for (const [id, a] of M.alvos) if (a.vivo) L.push({ id, pos: a.g.position, boxes: a.caixas() }); return L; },
    pelota(res, w) { M.ultTiro = base.now; if (w.splash) M.explosao(res.p, 'splash', 'h', w.splash.r, w.dmg); },
    tiro(dmgBy, w) { M.ultTiro = base.now; M.regra.tiro?.(w); let n = 0, hs = false; for (const [id, h] of [...dmgBy]) if (typeof id === 'string' && id.startsWith('hs:')) { dmgBy.delete(id); const v = M.alvos.get(id); if (v) { if (v.fere(h.dmg, h.zone)) { n++; hs ||= h.zone === 'head'; } continue; } const a = M.atores.porId.get(id); if (!a) continue; const r = M.atores.fere(a, h.dmg * (M.regra.dano ?? 1), h.zone); if (r) { n++; hs ||= h.zone === 'head'; } } if (n) { base.showHitmarker(hs); base.play(hs ? 'hs' : 'hit'); if (C.ms) { C.ms.h++; } } },
    faca(res, forte) { if (typeof res.id !== 'string' || !res.id.startsWith('hs:')) return false; const v = M.alvos.get(res.id); if (v) { if (v.fere(HIST.jogador.faca[forte ? 1 : 0], 'faca')) { base.showHitmarker(false); base.play('hit'); } return true; } const a = M.atores.porId.get(res.id); if (a) { const r = M.atores.fere(a, HIST.jogador.faca[forte ? 1 : 0], res.zone === 'head' ? 'head' : 'body'); if (r) { base.showHitmarker(false); base.play('hit'); } M.regra.faca?.(a, r); } return true; },
    explosao(p, w, dono, r = HIST.jogador.explosao.raio, dmg = HIST.jogador.explosao.dano) { M.regra.explosao?.(p, w); for (const v of M.alvos.values()) if (v.vivo && v.g.position.distanceTo(p) < r * .8) v.fere(dmg, 'explosao'); if (!M.atores) return; for (const a of M.atores.vivos()) { const d = Math.hypot(a.pos.x - p.x, a.pos.y + .9 - p.y, a.pos.z - p.z); if (d < r && a.tipo !== 'gato' && base.losClear(new V3(p.x, p.y + .25, p.z), new V3(a.pos.x, a.pos.y + 1, a.pos.z))) M.atores.fere(a, dmg * (1 - d / r * HIST.jogador.explosao.queda), 'body'); } },
    cega(quanto) { /* quanto(olho, frente) = s de cegueira, a mesma conta dos bots */ for (const a of M.atores?.vivos() || []) { if (a.tipo === 'gato') continue; const t = quanto(new V3(a.pos.x, a.pos.y + 1.6, a.pos.z), new V3(-Math.sin(a.yaw), 0, -Math.cos(a.yaw))); if (t > .3) { a.cegoAte = Math.max(a.cegoAte || 0, base.now + t); a.ve = 0; a.vendo = false; } } }, fogo(f, dt) { const p = f.p || f.pos; if (!p) return; for (const a of M.atores?.vivos() || []) if (Math.hypot(a.pos.x - p.x, a.pos.z - p.z) < (f.r || 2.6) && (a.queima = (a.queima || 0) - dt) <= 0) { a.queima = HIST.jogador.fogo.cada; M.atores.fere(a, HIST.jogador.fogo.dano, 'body'); } },
    cone(o, f, L, cosA) { let n = 0; for (const a of M.atores?.vivos() || []) { const d = a.pos.clone().setY(a.pos.y + 1).sub(o), l = d.length(); if (l < L && d.multiplyScalar(1 / l).dot(f) > cosA && M.atores.fere(a, 999, 'body')) n++; } return n; }, gelo(o, f) { return M.cone(o, f, HIST.jogador.gelo.alcance, HIST.jogador.gelo.cos) > 0; }, perto: (c, r) => (M.atores?.vivos() || []).some(a => base_inimigo(a) && Math.hypot(a.pos.x - c.x, a.pos.z - c.z) < r),
    trava: () => HS.parado || travas.size > 0 || !!M.morto || !!M.cam, semTiro: () => HS.parado || M.maosVazias || travas.has('tiro') || M.semArma || !!M.cam || (travas.size > 0 && !travas.has('senta')), semOlhar: () => HS.parado || !!M.cam || travas.has('olhar'),
    imune: v => !!M.sala?.Q.has(v.id) || v.id === 'h' && (HS.parado || !!M.morto || !!M.cam || M.invencivel || !M.pronto && M.regime === 'explora'),
    dano(v, d, de) { if (M.sala?.Q.has(de) && M.regime !== 'rodadas') return 0; /* sem fogo amigo */ if (v.id !== 'h' || M.regime === 'rodadas') return d; if (M.regra.tinta) return 0; /* treino com tinta: a própria granada não machuca */ d *= HIST.dific[M.hist.dificuldade].dano; return de === 'z' ? Math.min(40, d) : d; },
    morreu(v) { if (v.id !== 'h' || M.regime === 'rodadas') return false; if (!M.morto) M.morre(); return true; },
    abate: (v, a, hs) => M.partida.abate(v, a, hs), elenco: () => HS.on, botBuy: p => M.partida.botBuy(p), fim: m => M.partida.fim(m), depois: () => true, loja: () => !!M.regra.loja || (M.regime === 'rodadas' && M.partida.loja()), get lanternaK() { return facho * (['ouro', 'max'].includes(M.hist.bonusTeste) ? HIST.lanternaLilas : 1); },
    zNasce(z, c) { if (M.pontoZ) c.splice(0, c.length, M.pontoZ(z, c)); },
    temUso: () => !!M.uso, mouseSolto: () => M.menu.aberto || !!M.painel || performance.now() - (M.soltou ?? -1e4) < 400, /* a trava que a própria caderneta soltou pode avisar depois de ela fechar: não é pedido de pausa */ pegaMouse() { M.soltou = performance.now(); base.requestLock(); setTimeout(() => { if (HS.on && base.inGame && !base.locked() && !window.__simLock && !M.menu.aberto && !M.painel && document.getElementById('pause').classList.contains('hidden')) document.getElementById('click').classList.remove('hidden'); }, 450); },
    lojaPaga: () => !!M.regra.loja, semPlacar: () => M.regime === 'explora' && !M.regra.placar, avisoSair: () => M.treino ? 'Você volta ao menu. Esta partida é repetida e não fica guardada.' : M.hist.testeAberto && M.regime === 'rodadas' ? 'Sair agora conta como reprovação no Teste: os recrutas ficam mais fracos e o ouro sai do alcance.' : M.naoSalvou ? M.tx('ui.naosalvou.sair') : 'Você volta ao menu. O progresso fica no último ponto salvo.',
    acao(a, code) { // ações do jogo; true = a história ficou com ela
      if (M.morto) { if (a === 'fire' || a === 'use' || a === 'jump') teclaMorte('Enter'); return true; } if (M.esc && (a === 'fire' || a === 'next' || a === 'prev')) { M.esc.mouse(a); return true; } if (M.dlg || M.esc || M.nota || M.digita) { if (a === 'fire' || a === 'use' || a === 'jump') { if (M.dlg) M.dlg.avanca(); else if (M.nota) M.nota.fecha(); } return true; } if (HS.parado || M.cam) return true;
      if (M.hist.conforto.alternar && (a === 'crouch' || a === 'sprint' || a === 'use')) { M.liga[a] = M.liga[a] > base.now ? 0 : base.now + (a === 'use' ? 12 : 1e9); if (a !== 'use' && M.liga[a]) M.liga[a === 'crouch' ? 'sprint' : 'crouch'] = 0; }
      if (a === 'use') { if (M.uso && !M.uso.segura) { const u = M.uso; M.liga.use = 0; u.fn(); return true; } if (M.uso) return true; if (M.regime === 'rodadas') { base.sendToHost({ t: 'pick' }); return true; } return false; }
      if (a === 'caderneta') { M.menu.caderneta(); return true; } // tecla trocada para um botão do mouse
      if (a === 'melee' && M.semTiro()) return true; if (a === 'mark' && M.regra.marca) { M.regra.marca(); return true; }
      return a === 'pick' || a === 'team' || a === 'chat' || a === 'teamchat' || (a === 'drop' && M.regime !== 'rodadas');
    },
    tecla(e) { // teclado cru, antes do jogo; true = consumida
      const p = document.getElementById('pause'); if (e.code === 'Escape' || !p.classList.contains('hidden')) return false; if (M.menu.aberto) return M.menu.tecla(e); const ok = ['Enter', 'NumpadEnter', 'Space'].includes(e.code), usa = base.bindIs(e.code, 'use') || base.bindIs(e.code, 'jump');
      if (M.morto) return teclaMorte(usa ? 'Enter' : e.code); if (M.digita) return M.digita.tecla(e); if (M.esc) return M.esc.tecla(e); if (M.dlg) { if ((ok || usa) && !e.repeat) M.dlg.avanca(); return ok || usa; } if (M.nota) { if ((ok || usa) && !e.repeat) M.nota.fecha(); return ok || usa; }
      if (base.bindIs(e.code, 'caderneta') && !e.repeat) { if (!M.cam && !HS.parado) M.menu.caderneta(); return true; } if (M.cam) { base.keys[e.code] = true; return true; } return false;
    },
    pausa() { document.querySelectorAll('#pause [data-pz="match"], #pause [data-pz="room"]').forEach(b => b.classList.add('hidden')); for (const id of ['pHostBox', 'pGuestBox', 'pMusic', 'voteRow', 'btnTeam', 'pRoom']) { const x = document.getElementById(id); if (x) x.style.display = 'none'; } const s = document.getElementById('pzSub'); if (s) s.textContent = `História · ${M.parte?.nome || 'Parte ' + EXTENSO[M.n]} · ${M.sala?.Q.size ? 'o grupo continua jogando' : 'jogo parado'}${M.treino ? '' : M.naoSalvou ? ' · ' + M.tx('ui.naosalvou') : M.cp ? ` · salvo há ${haTempo(M.real - (M.salvoEm ?? M.real))}${M.hist.onde ? ' em ' + M.hist.onde : ''}` : ' · nada salvo ainda'}`; M.menu.pausa(); }, // quem sai sabe até onde está salvo
    dicas(L) { const k = base.kN; L.splice(0, L.length, [['fwd', 'left', 'back', 'right'].map(k).join(' '), 'andar'], [k('sprint'), 'correr'], [k('jump'), 'pular'], [k('crouch'), 'agachar'], [k('use'), 'usar'], [k('flashlight'), 'lanterna'], [k('caderneta'), 'caderneta'], ['Esc', 'pausa']); },
    // ---------- com amigos (Fase 13B, HIST.amigos) ----------
    abreSala() { if (!HIST.amigos || M.sala || !HS.on || typeof M.n !== 'number') return false; M.sala = criaSala(M, { S, NET: base.NET, W, get COL() { return base.COL; }, srvAddPlayer: base.srvAddPlayer, srvSpawn: base.srvSpawn, srvInvSync: base.srvInvSync, srvState: base.srvState, sendTo: base.sendTo, agora: () => base.now, parado: () => HS.parado, regen: HIST.vidaVolta, cadencia: w => base.armaIv(w, W[w]), luz: () => M.luzK ?? 1, avisa: t => base.toast(t, 4), derruba: c => base.srvDrop(c, true),
      segue: (a, b) => { const y = a[1]; return base.footFreeH(b[0], b[2], .4, y + .1, y) && base.segClearH(a[0], a[2], b[0], b[2], y + .45, y) && base.losClear(new V3(a[0], y + 1, a[2]), new V3(b[0], y + 1, b[2])) && (y < .1 || base.trace(new V3(b[0], y + .3, b[2]), new V3(0, -1, 0), 1).t < .9); }, /* cabe, dá para andar até lá (mureta conta) e tem chão */ ve: (p, a) => base.losClear(new V3(p.pos[0], p.pos[1] + (p.crouch ? 1 : 1.55), p.pos[2]), new V3(a.pos.x, a.pos.y + (a.h || 1.75) * .6, a.pos.z)), municaoAnf: i => [i.primary, i.secondary].filter(Boolean).map(w => [w, G.ammo[w]?.mag | 0, G.ammo[w]?.res | 0]) });
      M.sala.depoisDoMapa(); base.hostOpenPeer(10); return true; },
    sair() { M.sala?.fecha(); if (M.saiuPorErro) { M.grava(); return; } /* erro do jogo não reprova no Teste (§1.4), e o aviso fica à vista no menu */ if (M.hist.testeAberto && M.regime === 'rodadas') M.partida.abandona(); M.grava(); try { sessionStorage.setItem('tiroteio.hist', '1'); } catch (e) { } },
    tick(dt) { M.sala?.tick(dt); if (!M.etapa) return M.anda(0); M.dt = dt; M.real += dt; M.dtReal = dt; try { if (!M.morto) { M.atores.tick(dt); regenera(dt); repoe(); } escolheUso(dt); M.partida.tick(dt); passo(dt); } catch (e) { M.cai(e); } },
    quadroParado(dt) { M.sala?.tick(dt); M.dt = 0; M.dtReal = dt; M.real += dt; try { if (!paradas.has('cad') || pend) passo(0); M.camera(0); M.hud?.tick(dt); M.menu.tick?.(dt); base.updateListener(); } catch (e) { M.cai(e); } },
    get maosVazias() { const v = S.players.get('h')?.inv; return M.regime === 'explora' && !M.comFaca && !!v && !v.primary && !v.secondary && !v.third && !GRAN.some(k => v[k] > 0); }, // cena de paz: sem faca na mão
    camera() { const c = M.cam, some = !!c || M.maosVazias; if (base.vmScene.visible !== !some) base.vmScene.visible = !some; if (!c) return; base.camera.position.set(c.p[0], c.p[1], c.p[2]); base.camera.lookAt(c.a[0], c.a[1], c.a[2]); if (c.fov && base.camera.fov !== c.fov) { base.camera.fov = c.fov; base.camera.updateProjectionMatrix(); } },
    passo: p => { const q = p || base.me.pos; return M.mapaDef?.piso?.(q.x, q.y, q.z); },
    hudQuadro(dt) { M.mapaDef?.vida?.quadro(base, HS.parado ? 0 : dt); miraFacho(dt); document.getElementById('hud').classList.toggle('histV', M.maosVazias); M.atores?.quadro(dt); M.hud.tick(dt); const v = Math.max(0, ...(M.atores?.L || []).filter(a => a.vivo && (a.modo === 'ronda' || a.modo === 'vigia')).map(a => a.ve)); M.hud.mira(v, v >= 1, v > .35 ? '?' : ''); M.quadroHud?.(dt); marcas(); },
  };
  const GRAN = ['he', 'flash', 'smoke', 'molotov', 'inc', 'decoy', 'semtex', 'monkey', 'clay'];
  // som do jogo -> [texto, distância em que se ouve (m), s entre duas legendas iguais]
  const TIROS = new Set(Object.values(W).filter(w => w.mag).map(w => w.snd || 'pistol')), ouvido = {}, passo_ = ['ui.s.passos', 18, 2.2], SONS = { tiro: ['ui.s.tiro', 60, 1.6], step: passo_, stepT: passo_, boom: ['ui.s.boom', 70, 1], beep: ['ui.s.bomba', 60, 4], plant: ['ui.s.planta', 80, 3], groan: ['ui.s.zumbi', 16, 2.5], groan2: ['ui.s.zumbi', 16, 2.5], groan3: ['ui.s.zumbi', 16, 2.5], snarl: ['ui.s.bote', 10, 1.2], reload: ['ui.s.recarrega', 12, 2] };
  const base_inimigo = a => ['gangue', 'zumbi', 'la'].includes(a.faccao);
  M.ag = agenda(); M.partida = criaPartida(M); M.menu = criaMenu(M); M.abertura = criaAbertura(M);
  function passo(dt) { if (M.morto) { M.morto.t += M.dtReal; if (M.morto.t > HIST.morte.dura && !M.morto.ato && !(M.morto.motivo && M.hist.conforto.semPressa)) M.volta(); if (pend) M.anda(0); return; } M.anda(dt); }
  function toca(n, quem) { if (n === 'hsLetra') { if (M.real - tFala < .05) return; tFala = M.real; let h = 0; for (const c of quem || '') h = (h * 31 + c.charCodeAt(0)) >>> 0; api.tomVoz = 260 + h % 340; } base.play(n); } M.toca = toca;
  base.SND.hsRasga = o => { for (let i = 0; i < 4; i++) base.nz(o, .1, 2600, 1200, .22, 'bandpass', 1.4, i * .06); };
  function desarma(p) { p.inv = { primary: null, secondary: null, he: 0, smoke: 0 }; p.armor = 0; p.helmet = false; p.prot = 0; p.ctlW = 0; p.money = 0; G.ammo = {}; base.srvInvSync(p); base.equip('knife', true); }
  function renasce(s, yaw, novo) { const p = S.players.get('h'); base.srvSpawn(p, s, false, yaw); p.prot = 0; p.ctlW = 0; me.pitch = 0; if (novo && M.regime === 'explora') base.srvInvSync(p); base.srvState(); M.sala?.voltaPonto(); /* o grupo vai com o anfitrião */ }
  function restaura(cp, pos, yaw) {
    const p = S.players.get('h'); base.clearFx(); renasce(pos, yaw); M.vars = structuredClone(cp.vars); M.itens = new Set(cp.itens);
    if (M.regime === 'explora') { const slot = { primary: null, secondary: null }; const arma = id => Object.hasOwn(W, id), gr = {}; for (const k of GRAN) if (cp.granadas[k] > 0) gr[k] = Math.min(9, cp.granadas[k] | 0); for (const a of cp.armas) if (arma(a.id)) slot[W[a.id].slot === 'secondary' && !slot.secondary ? 'secondary' : !slot.primary ? 'primary' : 'third'] = a.id; p.inv = { ...slot, he: 0, smoke: 0, ...gr }; G.ammo = {}; for (const a of cp.armas) if (arma(a.id)) G.ammo[a.id] = { mag: Math.min(a.mag, base.wMag(a.id)), res: a.res }; p.armor = cp.colete; p.helmet = cp.capacete; p.money = cp.pontos; p.hp = cp.vida; me.hp = cp.vida; base.srvInvSync(p); const w = cp.cur && (cp.cur === 'knife' || cp.armas.some(a => a.id === cp.cur)) ? cp.cur : 'knife'; base.equip(w, true); }
    M.prazoCp = cp.prazo; M.cp = M.cp || cp; base.srvState();
  }
  // lanterna: a força segue a distância do que está na frente (pessoa ou parede), senão o rosto de quem conversa vira um borrão branco
  let facho = 1, fachoT = 0, fachoD = 99; const _fa = new base.THREE.Vector3(), _fo = new base.THREE.Vector3(), _fd = new base.THREE.Vector3();
  function miraFacho(dt) {
    const K = HIST.lanterna, c = base.camera; if (!base.CFG.lant || !M.mapaDef?.lanterna) return; const corte = _fa.distanceToSquared(c.position) > 4, cs = M.mapaDef.ceu || {}, dia = (cs.sunI || 0) >= K.sol || (cs.sunI || 0) + (cs.hemi || 0) >= K.claro; _fa.copy(c.position); if ((fachoT -= dt) <= 0 || corte) { fachoT = K.ve; _fo.copy(c.position); c.getWorldDirection(_fd); const p = base.trace(_fo, _fd, 30, []).p; fachoD = p ? _fo.distanceTo(p) : 30; for (const a of M.atores?.L || []) { const x = a.pos.x - _fo.x, y = a.pos.y + 1.2 - _fo.y, z = a.pos.z - _fo.z, l = Math.hypot(x, y, z); if (l < fachoD && (x * _fd.x + y * _fd.y + z * _fd.z) > K.cone * l) fachoD = l; } }
    const k = dia && M.cam ? 0 : Math.min(1, Math.max(dia ? K.minDia : K.min, (fachoD / K.perto) ** (dia ? 2 : 1.5))) * (dia ? K.dia : 1); facho += (k - facho) * (corte ? 1 : Math.min(1, dt * 7)); /* corte de cena: ajusta na hora */
  }
  function limpaEtapa() { M.casos = null; M.liga = {}; M.trava_ = {}; M.principal?.cancela(); M.principal = null; M.ag.limpa(); M.atores?.limpa(); M.usaveis.clear(); M.alvos.clear(); M.painel = null; if (M.luz0) luz(M, 1); M.escuro = !!M.mapaDef?.escuro; M.uso = null; M.prazo = null; M.prazoCp = null; M.cam = null; M.dlg = M.esc = M.nota = M.digita = null; M.morto = null; M.visto = null; M.escondido = M.invencivel = M.semArma = M.comFaca = false; M.regra = {}; M.pontoZ = null; M.quadroHud = null; M.aoTiro = null; paradas.clear(); travas.clear(); HS.parado = false; M.hud?.limpa(); for (const f of M.saida || []) f(); M.saida = []; base.vmScene.visible = true; }
  function fere(p, d, pos) { d = Math.max(1, Math.round(d)); p.hp = Math.max(0, p.hp - d); p.lastHurt = base.now; M.feridoT = base.now; base.broadcast({ t: 'dmg', v: 'h', a: null, hp: Math.round(p.hp), ar: p.armor, d, ap: pos ? [pos.x, pos.z] : null }); if (p.hp <= 0) M.morreu(p); }
  function nasce() { const Z = base.MAPS[M.mapaDef.base].zombie ? base.ZD.spawns[0] : null; return Z ? [Z[0], 0, Z[1]] : base.pickSpawn('a', []); }
  function regenera(dt) { const p = S.players.get('h'); if (M.regime !== 'explora' || base.ZC.on || !p?.alive || p.hp >= 100 || base.now - (M.feridoT ?? -9) < HIST.vidaVolta.espera) return; p.hp = Math.min(100, p.hp + HIST.vidaVolta.porS * dt); me.hp = Math.round(p.hp); }
  const _m = new V3(); function marcas() { // só no Fácil (§2.1): losango e distância no que dá para usar e para onde ir
    const L = []; if (M.hist.dificuldade === 0 && M.regime === 'explora' && !HS.parado && !M.cam && !M.morto && !M.robo) { const P = [...M.usaveis].filter(u => !u.se || u.se()).map(u => u.p()).filter(Boolean); if (M.meta && M.real - M.meta.t < .3) P.push(M.meta.p); for (const p of P) { const d = Math.hypot(p.x - me.pos.x, p.z - me.pos.z); if (d < 3 || d > 90) continue; _m.set(p.x, p.y + .6, p.z).project(base.camera); if (_m.z < 1 && Math.abs(_m.x) < 1 && Math.abs(_m.y) < 1) L.push([_m.x, _m.y, d]); } L.sort((a, b) => a[2] - b[2]); }
    M.hud.marcas(L.slice(0, 5));
  }
  function repoe() { // com alvos por acertar, ficar sem uma bala prenderia o jogador: volta um pente de cada arma
    if (M.regime !== 'explora' || base.ZC.on || !me.alive || ![...M.alvos.values()].some(a => a.vivo)) return; const L = ['primary', 'secondary', 'third'].map(k => S.players.get('h')?.inv[k]).filter(id => id && W[id]?.mag && G.ammo[id]);
    if (!L.length || L.some(id => G.ammo[id].mag > 0 || G.ammo[id].res > 0)) return; for (const id of L) G.ammo[id].res = base.wMag(id); base.play('uiTick');
  }
  function telaMorte() { const m = M.morto, b = [M.tx('ui.morte.volta'), ...(m.ato ? [M.tx('ui.morte.ato')] : [])]; M.hud.meio('morte', `<div class="fl"></div><div class="fl"></div><h1>${M.tx('ui.morte')}</h1>${m.motivo ? `<p>${M.tx(m.motivo)}</p>` : ''}${m.ato ? b.map((t, i) => `<p><span class="hsk">${i + 1}</span>${i === m.sel ? '<u>' + t + '</u>' : t}</p>`).join('') : ''}`, '#fff3d8'); }
  function teclaMorte(c) { const m = M.morto; if (m.t < .35) return true; if (m.ato && (c === 'ArrowDown' || c === 'ArrowUp')) { m.sel = 1 - m.sel; telaMorte(); return true; } if (/^(Digit|Numpad)2$/.test(c) && m.ato) { M.volta(true); return true; } if (/^(Digit|Numpad)1$/.test(c) || c === 'Enter' || c === 'NumpadEnter' || c === 'Space') { M.volta(m.sel === 1); return true; } return false; }
  const _d = new V3(), _p = new V3(), _o = new V3();
  function escolheUso(dt) { // o ponto de usar mais no centro da mira, dentro do alcance e à vista
    const K = HIST.usar; let m = null, mc = -1; if (me.alive && !HS.parado && !M.cam && !M.morto) { { const c = Math.cos(me.pitch); _d.set(-Math.sin(me.yaw) * c, Math.sin(me.pitch), -Math.cos(me.yaw) * c); _o.copy(me.pos); _o.y += me.crouch ? 1.05 : 1.6; } for (const u of M.usaveis) { if (u.se && !u.se()) continue; const q = u.p(); if (!q) continue; _p.set(q.x, q.y, q.z).sub(_o); const l = _p.length(), r = u.raio || K.alcance; if (l > r) continue; const c = l < .9 ? 1 : _p.dot(_d) / l; if (c < (u.cone ?? K.cone) || c < mc) continue; if (l > 1) { const t = base.trace(_o, _p.multiplyScalar(1 / l), l, null); if (t.t < l - .7) continue; } m = u; mc = c; } }
    if (m !== M.uso) { if (M.uso) M.uso.k = 0; M.uso = m; M.liga.use = 0; } if (m?.segura) { const s = base.bHeld('use'); m.k = Math.max(0, Math.min(1, (m.k || 0) + (s ? dt / m.segura : -dt * 2))); if (m.k >= 1) { m.k = 0; M.liga.use = 0; m.fn(); return M.hud.uso(); } }
    if (m && !M.dlg && !M.cam) M.hud.uso('use', m.txt, m.k || 0); else M.hud.uso();
  }
  M.abre = () => { M.carrega(); return M.menu.abre(); };
  return M;
}
