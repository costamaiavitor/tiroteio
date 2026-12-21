// Agendador dos roteiros da história. Cada etapa é uma função geradora; `yield espera` devolve o valor quando a espera termina.
// Tudo anda pelo relógio do jogo (avanca(dt)), sem Promise: pausar, simular nos testes e cancelar são exatos.
// Uma espera é: um número (segundos), uma função (dt) => undefined | { v: valor }, um gerador, uma lista (todas) ou nada (próximo quadro).
// Uma função de espera pode ter .fim(), chamada uma vez quando ela termina ou é cancelada (limpa o que ela pôs na tela).
const ehGer = x => x && typeof x.next === 'function' && typeof x.return === 'function';
export const pronto = v => () => ({ v });
export function espera(fn, fim) { fn.fim = fim; return fn; }
export function segundos(s) { let t = 0; return dt => (t += dt) >= s ? { v: undefined } : undefined; }
export function paraEspera(x) {
  if (typeof x === 'function') return x;
  if (typeof x === 'number') return segundos(x);
  if (ehGer(x)) { const t = tarefa(x); return espera(dt => t.avanca(dt), () => t.cancela()); }
  if (Array.isArray(x)) return todas(x);
  if (x == null) { let n = 0; return () => n++ ? { v: undefined } : undefined; }
  throw new Error('espera desconhecida no roteiro');
}
export function todas(L) {
  const es = L.map(paraEspera), r = es.map(() => null);
  return espera(dt => { let falta = 0; es.forEach((e, i) => { if (!r[i]) { r[i] = e(dt) || null; if (r[i]) e.fim?.(); else falta++; } }); return falta ? undefined : { v: r.map(x => x.v) }; }, () => es.forEach((e, i) => { if (!r[i]) e.fim?.(); }));
}
export function qualquer(L) { // a primeira que terminar vence: devolve [índice, valor]; as outras são canceladas
  const es = L.map(paraEspera); let ok = false;
  return espera(dt => { for (let i = 0; i < es.length; i++) { const r = es[i](dt); if (r) { ok = true; es.forEach(e => e.fim?.()); return { v: [i, r.v] }; } } }, () => { if (!ok) es.forEach(e => e.fim?.()); });
}
export function tarefa(ger) {
  let esp = null, val, fim = null;
  const T = {
    get acabou() { return !!fim; },
    avanca(dt) {
      if (fim) return fim;
      for (let n = 0; ; n++) {
        if (n > 500) throw new Error('roteiro em laço sem espera');
        if (esp) { const r = esp(dt); if (fim) return fim; if (!r) return undefined; const e = esp; esp = null; e.fim?.(); val = r.v; dt = 0; }
        const p = ger.next(val); val = undefined;
        if (fim) return fim; // o próprio roteiro mandou cancelar (troca de etapa)
        if (p.done) return fim = { v: p.value };
        esp = paraEspera(p.value);
      }
    },
    cancela() { if (fim) return; fim = { v: undefined, cancelada: true }; const e = esp; esp = null; e?.fim?.(); try { ger.return(); } catch (x) { if (!/already running/.test(x?.message || '')) throw x; } },
  };
  return T;
}
export function agenda() { // conjunto de tarefas paralelas da etapa
  const L = new Set();
  return { L, poe(ger) { const t = tarefa(ger); L.add(t); return t; }, avanca(dt) { for (const t of [...L]) if (L.has(t) && t.avanca(dt)) L.delete(t); }, limpa() { const c = [...L]; L.clear(); for (const t of c) t.cancela(); } };
}
