// Estado da história: o objeto `hist` do perfil, os checkpoints e as recompensas. Só dados: não toca na página nem no jogo.
import { HIST } from '../../historia_config.js';

const FLAGS = ['corujaViva', 'marretaLivre', 'vespaLivre'];
const CASOS = ['segredoBia', 'ferrugem', 'dentinhoHesita', 'caes', 'pipas', 'graca', 'recrutasExtra', 'cartasMae', 'andarSecreto', 'galdinoSalvo', 'trofeu'];
// parte em que cada escolha ou destino nasce: "Recomeçar a partir da Parte N" apaga os que nasceram da N em diante
const NASCE = { bonusTeste: 1, escolha: 2, aldeoes: 2, corujaViva: 6, marretaLivre: 9, vespaLivre: 9, maoAbenhata: 10 };
const NASCE_CASO = { segredoBia: 1, ferrugem: 3, dentinhoHesita: 3, caes: 4, pipas: 5, graca: 5, recrutasExtra: 9, cartasMae: 10, andarSecreto: 12, galdinoSalvo: 12, trofeu: 12 };

export function histNovo() {
  return { v: 1, criado: false, nome: 'Dan', sexo: 'm', av: '', cores: null, dificuldade: 1, parte: 1, vencidas: 0, recorde: 0, checkpoint: null, cpAto: null, mortesCp: 0, escolha: '', aldeoes: 0, maoAbenhata: null,
    corujaViva: false, marretaLivre: false, vespaLivre: false, casos: {}, resolvidos: [], cartoes: '', fitas: [], pistas: [], falas: [], vistas: [], medalhas: {}, pago: {}, deducao: [],
    tentativas: 0, kdTeste: 0, testeAberto: false, nivelTeste: 2, pisoTeste: false, bonusTeste: '', desempenho: .5, trajes: [], traje: '', ngPlus: 0, tempo: {}, visto: 0, livre: false, vaga: 0, modo: 'so', onde: '', conforto: confortoPadrao() };
}
export const confortoPadrao = () => ({ texto: 'letra', legenda: 1, reduzir: false, tremor: 1, flashes: false, semPressa: false, alternar: false, daltonico: false, legSons: 'auto', aberturas: 'completas', avisoFoto: false });

const num = (v, a, b, p) => { if (v && typeof v === 'object') return p; v = +v; return Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : p; };
const int = (v, a, b, p) => Math.floor(num(v, a, b, p));
const ID = /^[\w.:-]{1,48}$/;
const lista = (v, max) => Array.isArray(v) ? [...new Set(v.filter(x => typeof x === 'string' && ID.test(x)))].slice(0, max) : [];
const obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
function valores(v, max, prof = 0) { // variáveis de etapa: número, texto curto, booleano ou lista rasa deles
  const o = {}; for (const [k, x] of Object.entries(obj(v)).slice(0, max)) {
    if (!ID.test(k) || k === '__proto__') continue;
    if (typeof x === 'boolean' || (typeof x === 'number' && Number.isFinite(x))) o[k] = x;
    else if (typeof x === 'string') o[k] = x.slice(0, 80);
    else if (Array.isArray(x)) o[k] = x.filter(y => typeof y === 'number' || typeof y === 'string' || typeof y === 'boolean').slice(0, 40);
    else if (x && typeof x === 'object' && !prof) o[k] = valores(x, 40, 1);
  } return o;
}
export function nomeLimpo(s) { return String(typeof s === 'object' ? '' : s ?? '').replace(/[\u0000-\u001f<>{}\u3164\u115f\u1160\uffa0]|(?!\u200d)\p{Cf}/gu, '').replace(/\s+/g, ' ').trim().match(LETRA)?.reduce((a, c) => a.length + c.length > 16 ? a : a + c, '').replace(/^\u200d+|\u200d+$/g, '').trim() || ''; } // sem letra invisível nem emoji cortado ao meio
const LETRA = /\p{RI}\p{RI}|.[\p{M}\u{1f3fb}-\u{1f3ff}]*(?:\u200d.[\p{M}\u{1f3fb}-\u{1f3ff}]*)*/gu;

// o que vem do localStorage (ou, um dia, da nuvem) nunca entra cru no jogo
export function histLimpa(d) {
  const h = histNovo(); d = obj(d);
  h.criado = d.criado === true; h.nome = nomeLimpo(d.nome) || 'Dan'; h.sexo = d.sexo === 'f' ? 'f' : 'm';
  h.av = typeof d.av === 'string' && d.av.length <= 240 && /^[a-z0-9.+]*$/.test(d.av) ? d.av : '';
  const k = obj(d.cores); if (['pele', 'cab', 'olho', 'roupa'].every(x => /^#[0-9a-f]{6}$/.test(k[x]))) { h.cores = { pele: k.pele, cab: k.cab, olho: k.olho, roupa: k.roupa }; for (const x of ['calca', 'tenis', 'bone']) if (/^#[0-9a-f]{6}$/.test(k[x])) h.cores[x] = k[x]; }
  h.dificuldade = int(d.dificuldade, 0, 2, 1); h.vencidas = int(d.vencidas, 0, HIST.partes, 0); h.recorde = Math.max(h.vencidas, int(d.recorde, 0, HIST.partes, 0)); /* recomeçar baixa `vencidas`; o recorde nunca cai e é ele que abre os modos */ h.parte = Math.min(int(d.parte, 1, HIST.partes, 1), h.vencidas + 1);
  h.escolha = ['A', 'B', 'C'].includes(d.escolha) ? d.escolha : ''; h.aldeoes = int(d.aldeoes, 0, 12, 0); h.maoAbenhata = typeof d.maoAbenhata === 'boolean' ? d.maoAbenhata : null;
  for (const k of FLAGS) h[k] = d[k] === true;
  const c = valores(d.casos, 40); for (const k of CASOS) if (k in c) h.casos[k] = c[k];
  h.resolvidos = lista(d.resolvidos, 60); h.cartoes = [...'ABCDEFGH'].filter(x => typeof d.cartoes === 'string' && d.cartoes.includes(x)).join('');
  h.fitas = lista(d.fitas, 8); h.pistas = lista(d.pistas, 300); h.falas = lista(d.falas, 4000); h.vistas = lista(d.vistas, 200); h.trajes = lista(d.trajes, 40); h.deducao = lista(d.deducao, 12);
  for (const [k, v] of Object.entries(obj(d.medalhas)).slice(0, 40)) if (ID.test(k)) h.medalhas[k] = int(v, 0, 3, 0);
  for (const [k, v] of Object.entries(obj(d.pago)).slice(0, 80)) if (ID.test(k) && v) h.pago[k] = 1;
  for (const [k, v] of Object.entries(obj(d.tempo)).slice(0, 400)) if (ID.test(k)) h.tempo[k] = num(v, 0, 1e6, 0);
  h.kdTeste = int(d.kdTeste, -99, 99, 0); h.testeAberto = d.testeAberto === true; h.tentativas = int(d.tentativas, 0, 999, 0); h.nivelTeste = int(d.nivelTeste, -2, 2, 2); h.bonusTeste = ['ouro', 'max', 'normal'].includes(d.bonusTeste) ? d.bonusTeste : '';
  h.pisoTeste = d.pisoTeste === true; h.desempenho = num(d.desempenho, 0, 1, .5); h.ngPlus = int(d.ngPlus, 0, 9, 0); h.traje = h.trajes.includes(d.traje) ? d.traje : ''; h.visto = num(d.visto, 0, 1e14, 0); h.livre = d.livre === true; // conta com todos os modos abertos
  h.vaga = int(d.vaga, 0, CAMPANHAS, 0); h.modo = d.modo === 'amigos' ? 'amigos' : 'so'; h.onde = typeof d.onde === 'string' ? d.onde.slice(0, 80) : ''; // campanha a que pertence, como é jogada e o lugar do último ponto salvo
  const f = obj(d.conforto), p = h.conforto;
  for (const k of ['reduzir', 'flashes', 'semPressa', 'alternar', 'daltonico', 'avisoFoto']) p[k] = f[k] === true;
  p.legSons = ['auto', 'sempre', 'nunca'].includes(f.legSons) ? f.legSons : f.sons === false ? 'nunca' : 'auto'; /* antes era `sons`, ligado para todos */ p.texto = ['letra', 'rapido', 'inteiro'].includes(f.texto) ? f.texto : 'letra'; p.aberturas = ['completas', 'curtas', 'desligadas'].includes(f.aberturas) ? f.aberturas : 'completas';
  p.legenda = num(f.legenda, .8, 1.6, 1); p.tremor = num(f.tremor, 0, 1, 1);
  h.checkpoint = cpLimpa(d.checkpoint, h.vencidas + 1); h.cpAto = cpLimpa(d.cpAto, h.vencidas + 1); h.mortesCp = int(d.mortesCp, 0, 999, 0);
  return h;
}
function cpLimpa(c, parteMax) {
  if (!c || typeof c !== 'object' || !ID.test(c.etapa || '')) return null;
  const pos = Array.isArray(c.pos) && c.pos.length === 3 && c.pos.every(Number.isFinite) ? c.pos.slice() : null;
  const armas = Array.isArray(c.armas) ? c.armas.filter(a => a && ID.test(a.id || '')).slice(0, 6).map(a => ({ id: a.id, mag: int(a.mag, 0, 999, 0), res: int(a.res, 0, 9999, 0) })) : [];
  return { parte: int(c.parte, 1, parteMax, 1), etapa: c.etapa, pos, yaw: num(c.yaw, -10, 10, 0), vida: num(c.vida, 1, 100, 100), colete: num(c.colete, 0, 100, 0), capacete: c.capacete === true,
    armas, cur: ID.test(c.cur || '') ? c.cur : '', granadas: valores(c.granadas, 12), pontos: int(c.pontos, 0, 1e7, 0), itens: lista(c.itens, 200), prazo: c.prazo == null ? null : num(c.prazo, 0, 36000, null), vars: valores(c.vars, 120), treino: c.treino === true };
}
export const checkpoint = d => cpLimpa(d, HIST.partes);

// §2.5: o que vale ao voltar. mortes = mortes seguidas neste checkpoint, contando a que acabou de acontecer.
// pente(id) devolve o tamanho do pente da arma. Nunca altera o checkpoint guardado.
export function cpRestaura(cp, mortes, pente = () => 0) {
  const r = structuredClone(cp), K = HIST.checkpoint;
  if (mortes >= K.mortesPiso) {
    r.vida = Math.max(r.vida, K.vida); r.colete = Math.max(r.colete, K.colete);
    for (const a of r.armas) a.mag = Math.max(a.mag, pente(a.id) | 0);
    if (r.prazo != null) r.prazo = Math.max(r.prazo, K.prazo);
  }
  return { ...r, ofereceAto: mortes >= K.mortesAto };
}

// duas abas: `s` é o que a outra gravou (limpo). Fica a história de quem foi mais longe; o que se coleciona e o que já foi pago nunca se perde.
export function junta(h, s) {
  const a = structuredClone(h), u = k => [...new Set([...a[k], ...s[k]])];
  if (s.ngPlus > h.ngPlus || s.ngPlus === h.ngPlus && s.vencidas > h.vencidas) Object.assign(h, structuredClone(s), { conforto: a.conforto, nome: a.nome, sexo: a.sexo, av: a.av, cores: a.cores, dificuldade: a.dificuldade, traje: a.traje });
  h.recorde = Math.max(a.recorde | 0, s.recorde | 0); h.pago = { ...s.pago, ...a.pago }; h.livre = a.livre || s.livre; h.cartoes = [...'ABCDEFGH'].filter(x => (a.cartoes + s.cartoes).includes(x)).join('');
  for (const k of ['fitas', 'trajes', 'vistas']) h[k] = u(k); h.medalhas = { ...s.medalhas }; for (const [k, v] of Object.entries(a.medalhas)) h.medalhas[k] = Math.max(v, s.medalhas[k] | 0); return h;
}

// cinco campanhas por conta. O que é da conta (não da campanha) vale em todas: recorde e modos abertos, o que já foi pago, medalhas, fitas, trajes e conforto.
export const CAMPANHAS = 5;
export function juntaConta(h, s) { // soma em `h` o que a conta já tem em `s`; nunca tira nada
  h.recorde = Math.max(h.recorde | 0, s.recorde | 0); h.livre ||= s.livre; h.pago = { ...s.pago, ...h.pago }; for (const k of ['fitas', 'trajes']) h[k] = [...new Set([...h[k], ...s[k]])];
  for (const [k, v] of Object.entries(s.medalhas)) h.medalhas[k] = Math.max(v, h.medalhas[k] | 0); return h;
}
export function campanhaNova(conta) { const h = juntaConta(histNovo(), conta); h.conforto = structuredClone(conta.conforto); return h; }
export const campanhaVazia = h => !h.criado && !h.vencidas && !h.checkpoint;

// recompensa: devolve true só na primeira vez (e nunca em treino)
export function paga(h, id, treino) { if (treino || h.pago[id]) return false; h.pago[id] = 1; return true; }

export function venceParte(h, n) { // vitória na parte n (a primeira vez abre a seguinte)
  const nova = n > h.vencidas; h.vencidas = Math.max(h.vencidas, n); h.recorde = Math.max(h.recorde | 0, h.vencidas); h.checkpoint = h.cpAto = null; h.mortesCp = 0; h.parte = Math.min(HIST.partes, Math.max(h.parte, n + 1)); return nova;
}
export function recomeca(h, n) { // "Recomeçar a partir da Parte N": apaga escolhas e destinos da N em diante; recompensas, cartões, fitas, trajes e medalhas ficam
  const z = histNovo();
  for (const [k, p] of Object.entries(NASCE)) if (p >= n) h[k] = z[k];
  for (const [k, p] of Object.entries(NASCE_CASO)) if (p >= n) delete h.casos[k];
  const daqui = id => (+(/^p(\d+)\./.exec(id)?.[1] ?? 0)) >= n;
  h.resolvidos = h.resolvidos.filter(x => !daqui(/^p\d+\./.test(x) ? x : 'p1.' + x)); /* os casos da Parte UM não têm prefixo */ h.pistas = h.pistas.filter(x => !daqui(x)); h.falas = h.falas.filter(x => !daqui(x)); h.deducao = h.deducao.filter(x => !daqui(x));
  if (n <= 1) { h.testeAberto = false; h.nivelTeste = 2; h.pisoTeste = false; h.tentativas = 0; h.desempenho = .5; }
  h.recorde = Math.max(h.recorde | 0, h.vencidas); h.vencidas = Math.min(h.vencidas, n - 1); h.parte = n; h.checkpoint = h.cpAto = null; h.mortesCp = 0; return h;
}

export function zeraParte(h, n) { // "Recomeçar esta parte": casos, pistas e escolhas dela voltam ao começo; o nível do Teste fica, para sair e voltar não render ouro
  const z = histNovo(), dela = id => +(/^p(\d+)\./.exec(id)?.[1] ?? 1) === n; for (const [k, p] of Object.entries(NASCE)) if (p === n) h[k] = z[k]; for (const [k, p] of Object.entries(NASCE_CASO)) if (p === n) delete h.casos[k];
  for (const k of ['resolvidos', 'pistas', 'falas', 'deducao']) h[k] = h[k].filter(x => !dela(k === 'deducao' ? x + '.' : x)); h.checkpoint = h.cpAto = null; h.mortesCp = 0; return h;
}

export function novaHistoria(h) { recomeca(h, 1); h.ngPlus = Math.min(9, (h.ngPlus | 0) + 1); return h; } // Nova História+ (§2.7): do começo, com os veteranos sempre no máximo; modos, recompensas e coleção ficam
export const pisoVeterano = h => h.ngPlus ? 2 : -2;

// §1.4: resultado do teste da Parte UM
export function resultadoTeste(h, kd) {
  const n = h.nivelTeste, primeira = h.tentativas <= 1;
  if (kd >= 1) return { passou: true, tipo: n === 2 && primeira ? 'ouro' : 'max' };
  if (kd === 0) return { passou: true, tipo: 'normal' };
  const piso = pisoVeterano(h); if (n <= piso) return h.pisoTeste ? { passou: true, tipo: 'normal', insistiu: true } : { passou: false, nivel: piso, piso: true };
  return { passou: false, nivel: n - 1 };
}
export const kdHistoria = p => (p.inimigos | 0) - (p.mortes | 0) - (p.aliados | 0); // sem piso; suicídio e bomba já vêm em mortes
