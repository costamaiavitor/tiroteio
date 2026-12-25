// Legenda de som da história (h.som). Sem classificação, aparece: o erro seguro é sobrar texto, nunca faltar pista.
// AMBIENTE: só cenário, e sempre com áudio tocando. Aparece sozinha no Fácil; nas outras, com "sempre" em Conforto. Os sons comuns do jogo (passos, tiros) também são ambiente (motor.js).
// PISTA: serve para achar, contar, desviar ou acertar a hora. Aparece até com "nunca" em Conforto.
// O resto (acontecimento): aparece em toda dificuldade, menos com "nunca".
const junta = o => new Set(Object.entries(o).flatMap(([p, s]) => s.split(' ').map(i => `${p}.s.${i}`)));
export const AMBIENTE = junta({
  p2: 'trem porta vidro heli tremE badala sinoB guincho convulsa', p3: 'energia motor gaiola', p4: 'batida freio', p5: 'tiros freio', p6: 'chora sirene motor vento dentes',
  p7: 'vaia motor', p8: 'tv miado gira', p10: 'carro heli sirene falante', p11: 'figuras grade', p12: 'miado sino sinol gaveta',
});
export const PISTA = junta({
  p1: 'miado radio', p2: 'curto longo forte fraco conta virou riso risoP harmonio latido rolo relogio rot rotV arvore passosC vozes que sinoT', p3: 'tres apito engasga mira folego tonto corda gav cano bolha',
  p4: 'rosna calmo late chama facho vazio batente vidro caiu gemido', p5: 'assobio seca chiado cortada clara telha tilinta arranha', p6: 'latido rosna rajada racha espirro vapor bat2 bat3 quente frio estalo latrota',
  p7: 'badala golpe cartola leque medalha luneta lentes spray espirro', p8: 'arranha alarme sobe bipe chamada sinal marca0 marca1 meuApito apito folego', p9: 'sussurro pisa susto tremor',
  p10: 'anel range passos pesado', p11: 'bolha nevoa acorda silencio responde inspira expira para sino sinofim vozes voz canto', p12: 'facho pilha marca gira inspira avisa telefone cafe catraca',
});
export const nivel = (id, audio) => PISTA.has(id) ? 2 : AMBIENTE.has(id) && audio ? 0 : 1;
