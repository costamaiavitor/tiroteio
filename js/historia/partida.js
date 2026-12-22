// Partida de verdade (Rodadas) dentro da história: times fixos, dificuldade por bot, KD próprio e a leitura do resultado.
// def.times = { amigo: [{ nome, dif, av }], rival: [...] }; dif = 0..2 (BOT_DIFF do jogo) ou '-1'/'-2' (HIST.botDiff).
import { HIST } from '../../historia_config.js';
import { kdHistoria } from './estado.js';
export function criaPartida(M) {
  const { api } = M, { S, C } = api, P = { kd: { inimigos: 0, mortes: 0, aliados: 0 }, on: false, res: null, bots: new Map(), rodada: 0,
    elenco(def) { // antes do srvStartMatch: com um jogador só o jogo ficaria em aquecimento para sempre
      P.bots.clear(); P.res = null; P.rodada = 0; P.kd = { inimigos: 0, mortes: 0, aliados: 0 }; P.regraDe = null; P.on = def.regime === 'rodadas'; if (!P.on) return; const T = def.times(M.treino && M.vars.H || M.hist), lado = def.lado || 't', eu = S.players.get('h'); api.setTeam(eu, lado);
      let n = 0; for (const [quem, tm] of [['amigo', lado], ['rival', lado === 't' ? 'ct' : 't']]) for (const b of T[quem]) { const id = 'bh' + ++n, p = api.srvAddPlayer(id, b.nome, true); api.setTeam(p, tm); p.dif = typeof b.dif === 'string' ? HIST.botDiff[b.dif] : null; if (!p.dif) p.dif = HIST.botJogo[b.dif | 0]; p.soPistola = !!b.soPistola; if (b.av) p.skins = { _av: b.av }; P.bots.set(id, { ...b, p, amigo: quem === 'amigo' }); }
    },
    abate(v, a, hs) { if (!P.on || S.phase === 'warmup') return; if (v.id === 'h') P.kd.mortes++; else if (a?.id === 'h') { if (v.team === a.team) P.kd.aliados++; else P.kd.inimigos++; } P.aoAbate?.(v, a, hs); }, get valor() { return kdHistoria(P.kd); },
    abandona() { P.aoAbandonar?.(); }, // saiu pelo menu no meio do teste (roteiro 1.4)
    get so() { return P.regraDe ? P.regraDe(S.round) : P.regra; }, // regraDe(n): a compra dos bots acontece antes do aoRodada, então a regra sai do número da rodada
    botBuy(p) { return P.so === 'pistola' || p.soPistola; }, loja: () => P.on && P.so !== 'pistola', fim(m) { P.res = { venceu: m.w === 'h' || m.w === S.players.get('h')?.team, kd: P.valor, placar: { ...S.score } }; }, get rival() { return [...P.bots.values()].filter(b => !b.amigo); }, get amigos() { return [...P.bots.values()].filter(b => b.amigo); },
    tick() { if (!P.on) return; if (S.round !== P.rodada) { P.rodada = S.round; P.aoRodada?.(S.round); } },
    joga(h, op = {}) { // op: { aoRodada(n), aoAbate(v, a, hs), vitorias } ; devolve { venceu, kd, placar }
      P.aoRodada = op.aoRodada; P.aoAbate = op.aoAbate; P.aoAbandonar = op.aoAbandonar; P.regra = ''; P.regraDe = op.regra || null; let ab = false; const ini = () => { ab = true; if (P.rodada) op.aoRodada?.(P.rodada); };
      return () => { if (!ab) ini(); if (M.robo) { M.robo.passos.push([M.etapa.id, 'partida', S.round]); return { v: { venceu: true, kd: M.robo.kd ?? 1, placar: { ...S.score } } }; } if (op.vitorias && !P.res) { const t = S.players.get('h')?.team, a = S.score[t], b = S.score[t === 't' ? 'ct' : 't']; if (Math.max(a, b) >= op.vitorias) P.res = { venceu: a > b, kd: P.valor, placar: { ...S.score } }; } return P.res ? { v: P.res } : undefined; };
    },
  };
  void C; return P;
}
