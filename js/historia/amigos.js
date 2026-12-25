// História com amigos (Fase 13B): as regras do anfitrião para quem cai, volta e entra. Só contas, sem rede e sem DOM: o motor diz o que
// há em volta e aplica o que sai daqui. O roteiro roda só no anfitrião; ninguém aqui faz a história esperar.
export const REGRAS = { max: 4, voltaS: 1800, guarda: 32, perto: [1.4, 2.2, 3], vidaNova: 100 }; // voltaS: por quanto tempo a queda é lembrada (s)
const num = (v, a, b) => typeof v === 'number' && Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : a, copia = o => JSON.parse(JSON.stringify(o));
const cheia = (W, id) => ({ mag: W[id].mag | 0, res: W[id].res | 0 });
export function criaGrupo(W) { // W: a tabela de armas do jogo (mag e res de cada uma)
  const fora = new Map(), saldo = new Map(); // fora: quem caiu, pela chave de reentrada; saldo: munição que cada um pode ter
  const tem = id => typeof id === 'string' && Object.hasOwn(W, id), G = {
    // ---------- munição: o aparelho do amigo conta as balas, e o anfitrião guarda o teto. Relato acima do teto não vale ----------
    da(id, arma, mag, res) { if (!tem(arma)) return; const s = saldo.get(id) || saldo.set(id, {}).get(id), a = s[arma] ||= { mag: 0, res: 0 }, c = cheia(W, arma); a.mag = Math.min(c.mag, a.mag + num(mag, 0, c.mag)); a.res = Math.min(Math.max(c.res, a.res), a.res + num(res, 0, c.res)); },
    poeAnf(arma, mag, res) { if (tem(arma)) { const c = cheia(W, arma); (saldo.get('h') || saldo.set('h', {}).get('h'))[arma] = { mag: num(mag, 0, c.mag), res: num(res, 0, c.res) }; } }, // o anfitrião conta as próprias balas
    relata(id, arma, mag, res) { // devolve o que ficou valendo; o total só desce, e recarregar passa bala da reserva para o pente
      const a = tem(arma) && saldo.get(id)?.[arma]; if (!a) return null; if (!Number.isFinite(mag) || !Number.isFinite(res)) return { ...a }; const c = cheia(W, arma), tot = a.mag + a.res, m = Math.floor(num(mag, 0, c.mag)), r = Math.floor(num(res, 0, 1e4)); if (m + r <= tot) { a.mag = m; a.res = r; } return { ...a }; },
    gasta(id, arma) { const a = tem(arma) && saldo.get(id)?.[arma]; if (!a || a.mag + a.res < 1) return false; a.mag > 0 ? a.mag-- : a.res--; return true; }, // um disparo que acertou; o relato do aparelho dele acerta o resto
    municao: (id, arma) => { const a = tem(arma) && saldo.get(id)?.[arma]; return a ? { ...a } : null; },
    // ---------- queda ----------
    caiu(p, agora) { // p: { chave, id, inv, vida, colete, vivo, abates }. Guarda uma vez e tira do grupo
      if (!p?.chave) return; fora.delete(p.chave); fora.set(p.chave, copia({ inv: p.inv || {}, mun: saldo.get(p.id) || {}, vida: num(p.vida, 0, 100), colete: num(p.colete, 0, 100), vivo: !!p.vivo, abates: num(p.abates, 0, 1e6), em: agora })); saldo.delete(p.id);
      for (const [k, v] of fora) if (agora - v.em > REGRAS.voltaS) fora.delete(k); while (fora.size > REGRAS.guarda) fora.delete(fora.keys().next().value); },
    // ---------- entrada ----------
    // cx: { agora, ocupado (cena, troca de mapa ou Teste), kit: { primary, secondary } do ponto, desarmado, grupo: [{ id, inv, vida, colete, vivo }] }
    // devolve { espera } ou { volta, inv, mun, vida, colete, abates, caido }
    entra(id, chave, cx) {
      if (cx.ocupado) return { espera: true }; const v = fora.get(chave); if (v) { fora.delete(chave); /* gasta: a mesma queda não serve duas vezes */ if (cx.agora - v.em <= REGRAS.voltaS) { const r = { volta: true, inv: v.inv, mun: v.mun, vida: v.vivo ? Math.max(1, v.vida) : 0, colete: v.colete, abates: v.abates, caido: !v.vivo }; if (cx.desarmado) r.guardado = { inv: r.inv, mun: r.mun }; saldo.set(id, copia(r.mun)); return r; } }
      const vivos = (cx.grupo || []).filter(q => q.vivo && q.id !== id), inv = { primary: null, secondary: null }, mun = {};
      if (!cx.desarmado) for (const s of ['primary', 'secondary']) { const a = cx.kit?.[s]; if (!tem(a)) continue; if (vivos.length && !vivos.some(q => q.inv?.[s])) continue; /* ninguém do grupo tem arma desse tipo: ele também não */
        inv[s] = a; const c = cheia(W, a), parte = q => { const w = q.inv?.[s], m = w && saldo.get(q.id)?.[w]; if (!m) return 1; const t = cheia(W, w); return (m.mag + m.res) / Math.max(1, t.mag + t.res); }, f = Math.min(1, ...vivos.filter(q => q.inv?.[s]).map(parte)), tot = Math.floor((c.mag + c.res) * f), mag = Math.min(c.mag, tot); mun[a] = { mag, res: tot - mag }; }
      saldo.set(id, copia(mun)); return { volta: false, inv, mun, vida: REGRAS.vidaNova, colete: Math.min(100, ...vivos.map(q => num(q.colete, 0, 100)), vivos.length ? 100 : 0), abates: 0, caido: false }; },
    // ---------- lugar ----------
    lugar(anf, livre, olha = 0) { // anf: [x, y, z]; livre(de, para): cabe uma pessoa em `para` e dá para andar até lá. Atrás do anfitrião primeiro, fora da mira dele
      for (const r of REGRAS.perto) for (const g of [180, 135, 225, 90, 270, 45, 315]) { const a = olha + g * Math.PI / 180, p = [anf[0] - Math.sin(a) * r, anf[1], anf[2] - Math.cos(a) * r]; if (livre(anf, p)) return p; } return [...anf]; },
    abates: (grupo, chaveDe) => { let n = 0; const vistos = new Set(); for (const p of grupo) { n += p.abates | 0; vistos.add(chaveDe(p)); } for (const [k, v] of fora) if (!vistos.has(k)) n += v.abates; return n; },
    zeraAbates() { for (const v of fora.values()) v.abates = 0; }, espera: () => fora.size, limpa() { fora.clear(); saldo.clear(); },
  }; return G; }
