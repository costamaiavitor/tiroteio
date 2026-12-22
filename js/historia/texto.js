// Texto da história: troca as variáveis ({nome}, {querido}, {ele/ela}, {tecla:use}) e dá os números das partes por extenso.
import { HIST } from '../../historia_config.js';
export const EXTENSO = ['', 'UM', 'DOIS', 'TRÊS', 'QUATRO', 'CINCO', 'SEIS', 'SETE', 'OITO', 'NOVE', 'DEZ', 'ONZE', 'DOZE'];
export const TIPOS = ['fala', 'nota', 'escrito', 'interface'];
const maiusc = (k, v) => /^\p{Lu}/u.test(k) ? v[0].toUpperCase() + v.slice(1) : v;
export function monta(txt, h, tecla = a => '[' + a + ']') {
  const f = h?.sexo === 'f', nome = h?.nome || 'Dan', dani = /^dan/i.test(nome) ? 'Dani' : nome;
  return String(txt).replace(/\{([^{}]+)\}/g, (tudo, k) => {
    if (k === 'nome') return nome; if (k === 'Dani') return dani;
    if (k.startsWith('tecla:')) return tecla(k.slice(6));
    const b = k.toLowerCase();
    if (b === 'querido') return maiusc(k, f ? 'querida' : 'querido');
    if (b === 'o menino') return maiusc(k, f ? 'a menina' : 'o menino');
    if (b === 'criança') return maiusc(k, 'criança');
    const i = k.indexOf('/'); if (i > 0) return f ? k.slice(i + 1) : k.slice(0, i); // {cansado/cansada}
    return tudo;
  });
}
// tempo (s) que uma legenda solta fica na tela
export const tempoLegenda = t => HIST.texto.minimo + HIST.texto.porLetra * String(t).length;
// uma tabela de textos: { id: ['fala', 'Quem', 'Texto'] } ou { id: ['nota' | 'escrito' | 'interface', 'Texto'] }
export function entrada(tab, id) { const e = tab[id]; if (!e) return null; return e[0] === 'fala' ? { id, tipo: 'fala', quem: e[1], txt: e[2] } : { id, tipo: e[0], quem: '', txt: e[1] }; }

// regras do cânone (§8 do roteiro) sobre uma entrada; devolve a lista de problemas
const RES = /\b(?:casa|lote|ficha|cela|gaveta|sala|cobaia|agente|recruta|quarto|bloco|galpão|contêiner|nº|n\.º|número)\s+(?:n[º°.]*\s*)?(1|7|17)(?![\dh:]|\s*h\b)/i;
export function problemas(e, parte) {
  const out = [], t = e.txt; if (!TIPOS.includes(e.tipo)) out.push('tipo desconhecido: ' + e.tipo);
  if (typeof t !== 'string' || !t.trim()) return [...out, 'texto vazio'];
  for (const s of ['m', 'f']) { const m = monta(t, { sexo: s, nome: 'M'.repeat(16) }, () => 'ESPAÇO'); if ((e.tipo === 'fala' || e.tipo === 'nota') && m.length > HIST.texto.max) out.push(`${m.length} letras (máximo ${HIST.texto.max})`); if (/[{}]/.test(m)) out.push('variável desconhecida: ' + m); }
  if (e.tipo === 'fala' && !e.quem) out.push('fala sem nome de quem fala');
  if (e.tipo === 'fala' && parte < 12 && /lisandra/i.test(t)) out.push('"Lisandra" dito antes da Parte DOZE');
  if (e.tipo === 'fala' && (/^(?:Dan|Daniela)$/.test(e.quem) && /\b412 sou eu|(?:sou o|sou a|meu número é o?) ?412\b/i.test(t) || e.quem === 'Célia' && /\b413 sou eu|(?:sou o|sou a|meu número é o?) ?413\b/i.test(t))) out.push('412 é da Célia e 413 é do Dan');
  if (RES.test(t)) out.push('número reservado: ' + RES.exec(t)[0]);
  if (/\bparte\s+\d+/i.test(t)) out.push('parte com algarismo');
  if (/veio (?:é|era) (?:um|uma|o|a) /i.test(t)) out.push('explica o Veio');
  if (/\p{Extended_Pictographic}/u.test(t.replace(/[©®™]/g, ''))) out.push('emoji');
  if (/\baperte (?:F|E|V|L|Shift|Espaço|Ctrl)\b/i.test(t)) out.push('tecla escrita no texto: use {tecla:ação}');
  return [...new Set(out)];
}
