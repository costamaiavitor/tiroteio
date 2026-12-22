// Balanceamento e ritmo do modo história "O Caso 413": TODOS os números da história ficam aqui (padrão do zumbi_config.js).
// Quem importa: js/historia/*.js (carregados só ao entrar na História) e os testes. Os números do zumbi continuam no ZBAL.
export const HIST = {
  lancamento: Date.UTC(2026, 11, 22), // contas criadas antes disto já jogavam: ficam com todos os modos abertos quando o bloqueio for ligado
  bloqueio: false, // cadeado dos modos por parte (§2.7 do roteiro): desligado até a Fase 13
  nuvem: false, // o campo hist só sobe para a nuvem depois de o Vitor publicar o firestore.rules (padrão do AV_NUVEM)
  partes: 12,
  // §2.7: a parte que abre cada coisa (vale o maior número entre modo, mapa e opção)
  abre: {
    campo: { modo: 1 },
    rounds: { modo: 1, mapas: { miragem: 1, duna: 9, vilarejo: 10 }, wing: 8 },
    dm: { modo: 1, mapas: { arena: 1, armazem: 4, favela: 5, neve: 6, dust: 7 }, dmv: [4, 5, 7, 6, 1] }, // dmv: Todos contra todos, Times, Corrida armada, Só cabeça, Treino
    zombies: { modo: 2, mapas: { vila: 2, sanatorio: 3 }, zdiff: [2, 2, 10, 11] }, // Fácil, Normal, Difícil, Pesadelo
  },
  // dificuldade da ficha: 0 Fácil, 1 Normal, 2 Difícil
  dific: [
    { nome: 'Fácil', dano: .6, vida: .85, prazo: 1.25, reacao: 1.5, erros: 0, espera: 0 },
    { nome: 'Normal', dano: 1, vida: 1, prazo: 1, reacao: 1, erros: 3, espera: 240 },
    { nome: 'Difícil', dano: 1.4, vida: 1.2, prazo: .75, reacao: .7, erros: 6, espera: 480 },
  ], // dano e vida: dos inimigos; prazo: multiplica os relógios; erros/espera (s): quando o botão "Pensar" aparece
  // §2.5: na 2.ª morte seguida no mesmo checkpoint valem estes mínimos; na 3.ª, a tela oferece voltar ao início do ato
  checkpoint: { mortesPiso: 2, vida: 60, colete: 50, prazo: 45, mortesAto: 3 },
  vidaVolta: { espera: 5, porS: 14 }, // nos mapas sem zumbi: s sem apanhar até a vida voltar; vida por s (nos de zumbi vale a do jogo)
  morte: { dura: 1.8 }, // tela "O CASO NÃO ACABOU" (menos de 2 s; um toque pula)
  npc: { preso: 4, passo: 1.6, corre: 4.6, folga: 1.6, longe: 14 }, // s parado querendo andar até ser reposicionado; m/s; distância da escolta; m para correr atrás
  texto: { max: 160, cps: 42, rapido: 110, minimo: 1.4, porLetra: .045 }, // letras por segundo; legenda solta fica minimo + porLetra × letras (s)
  escolha: { relogio: 12 }, semPressa: 1.7, // com "Sem pressa": prazos, reflexos e olhos dos inimigos ficam esta quantidade de vezes mais lentos
  pular: { segura: .8 }, // s segurando a tecla para pular cena nunca vista
  cena: { max: 60 },
  usar: { alcance: 2.4, cone: .82 }, // m; cosseno do ângulo com a mira
  respirar: { ar: 14, volta: 3.5, dano: 8 }, // s de fôlego; s para encher; dano por s sem ar
  // furtividade: cone de visão (m, graus de cada lado), s até ser visto no meio da distância, s para esquecer
  visao: { longe: 15, ang: 48, perto: 2, enche: 1.1, esquece: 2.6, agachado: .55, escuro: .5, folga: 3 },
  // atores da história (antes da dificuldade)
  maxAtores: 12, // personagens vivos ao mesmo tempo, amigos e inimigos (gato não conta): meta de desempenho
  capanga: { vida: 100, dano: 11, cadencia: .5, rajada: 3, pausa: 1.3, alcance: 34, vel: 3.4, reacao: .7, erro: .055, cabeca: 1.6, pernas: .7, queda: 70, some: 14, alvo: 26 }, // cabeca e pernas: vezes o dano; queda: m em que o dano chegaria a zero; some: s até o corpo sumir; alvo: m até onde briga com outro ator
  amigo: { espera: 10, sozinho: .3, casca: .4 }, // s sem o jogador armado acertar ninguém até os amigos baterem mais fraco; vezes o dano deles; vezes o dano que levam
  torreta: { dano: 9, pausa: .55, alcance: 16 },
  jogador: { faca: [55, 95], explosao: { raio: 6, dano: 130, queda: .75 }, fogo: { dano: 10, cada: .25 }, gelo: { alcance: 9, cos: .8 } }, // contra os atores da história: faca [leve, forte]
  zumbi: { vida: 100, dano: 24, vel: 2.4, veloz: 4.6, golpe: 1.3, alcance: 1.15, desiste: 3, esquece: 12 }, // no máximo 40 por golpe (decisão do dono)
  sonambulo: { vel: 1.15, abraco: 1.1, livre: 3, toques: 6, tiros: 3 },
  // recapitulação "Antes, em O Caso 413…": dias fora do jogo
  recap: { dias: 2 },
  // Quadro do Caso: ligar 3; no 3.º erro o Dan aponta uma certa; até 2 tentativas vale a DEDUÇÃO
  quadro: { ligar: 3, dica: 3, deducao: 2 },
  // recompensa de cada parte, uma vez só
  lanternaLilas: 1.35, // força da lanterna para quem passou com distinção
  pago: { distincao: 200, xp: [400, 700, 600, 600, 600, 600, 600, 600, 700, 700, 800, 1500] },
  // Desafios do Faísca: medalhas = limites [ouro, prata, bronze]; tempo: vezes o tempo de referência; precisao: tiros errados; furtivo: vezes visto
  desafios: {
    medalhas: { tempo: [1, 1.35, 1.9], precisao: [0, 2, 5], furtivo: [0, 1, 3] }, xp: [40, 60, 100], quantos: { tempo: 10, precisao: 8, furtivo: 8 }, alcance: 26, radar: 30, passo: 4.4, porAlvo: 1.6, // m; m; m/s; s por alvo
    lista: [
      { id: 'arena', parte: 1, mapa: 'arena', tipo: 'precisao', nome: 'Tinta não volta', semente: 11 }, { id: 'vila', parte: 2, mapa: 'vila', tipo: 'tempo', nome: 'Sino das nove', semente: 23 },
      { id: 'sanatorio', parte: 3, mapa: 'sanatorio', tipo: 'furtivo', nome: 'Hora da visita', semente: 37 }, { id: 'armazem', parte: 4, mapa: 'armazem', tipo: 'furtivo', nome: 'Carga sem nota', semente: 41 },
      { id: 'favela', parte: 5, mapa: 'favela', tipo: 'tempo', nome: 'Sobe e desce', semente: 53 }, { id: 'neve', parte: 6, mapa: 'neve', tipo: 'precisao', nome: 'Dedo gelado', semente: 67 },
      { id: 'dust', parte: 7, mapa: 'dust', tipo: 'tempo', nome: 'Sol na nuca', semente: 71 }, { id: 'miragem', parte: 9, mapa: 'miragem', tipo: 'tempo', nome: 'Treino de sexta', semente: 83 },
      { id: 'duna', parte: 9, mapa: 'duna', tipo: 'precisao', nome: 'Agulha na areia', semente: 97 }, { id: 'vilarejo', parte: 10, mapa: 'vilarejo', tipo: 'furtivo', nome: 'Sem acordar ninguém', semente: 101 },
    ],
  },
  // Rodadas da história: dificuldade por bot (mesmos campos do BOT_DIFF do jogo); o índice é o nível do teste da Parte UM + 2
  botDiff: { '-2': { react: 1.2, turn: 3, err: .13, headP: 0, strafe: 0 }, '-1': { react: .9, turn: 3.6, err: .1, headP: 0, strafe: .2 } },
  botJogo: [{ react: .6, turn: 5, err: .06, headP: .1, strafe: 0 }, { react: .35, turn: 8, err: .032, headP: .25, strafe: 1 }, { react: .2, turn: 14, err: .016, headP: .45, strafe: 1 }], // cópia do BOT_DIFF (teste confere que é igual)
  // ritmo (testes/historia-ritmo): limites do §9.2 e metas do §9.5 do roteiro, em minutos e horas
  ritmo: { atividade: 15, novidade: 20, historiaMin: 28, totalMin: 37 },
  p5: { // Parte CINCO, por etapa (m, s, vida)
  dia: { some: 13, volta: 17 }, onibus: { perto: 12, trava: 2.6, freio: .9, passo: 1.7, calcado: .9, dano: 12 }, porao: { enche: 48, vaza: .1 }, som: 30, fio: { emenda: 4.2, dano: 4 },
  morador: { vida: 130, dano: 14, erro: .075, juntoDano: 15, juntoErro: .06, pausa: 1.7, levanta: 40 }, curativo: { s: 45, soro: 25 },
  levas: { um: [11, 3], dois: [5, 4, 4], tres: [5, 3, 6, 4], capanga: 7.5 }, ultima: { vida: 90, vel: 2.7, ritmo: .7, vivos: 11, usp: [12, 12], mp5: [30, 60], seca: 14, cada: 5 }, luzes: { raio: 2.3, pipa: .14, facil: .4, breu: 1.6, pisca: .5, dano: 22, piso: 60 } },
  p8: { // Parte OITO
    castigo: { piso: 20, dano: 15 }, colete: 60, municao: { usp: 72, mp5: 180, so: 60 }, pisca: 1.8, // castigo nunca cura; so: balas da rodada só de pistola; pisca: s entre duas piscadas da câmera do poste
    parceiro: { rocha: { dano: 12, erro: .04 }, tonico: { dano: 42, pausa: 2, erro: .035 }, celia: { pausa: 4.2, dano: 55, ve: 16, perto: 9, dorme: 2.4, lento: .4 }, larga: 15 },
    volta: { correm: 80 }, bateria: { vel: 1.9 }, gatos: { muda: 8, gira: 3, parada: 2.4, alarme: 22, medo: 5 }, // correm: vida dos dois que correm; s
    nevoa: { vel: 1.5, espera: 1.6, alcance: 7.9, mais: 1.1, perto: 9 }, // o vizinho do teste: m/s; s no vão; z que o jato alcança e quanto cresce por erro; m: só vem com o jogador na oficina
    escola: { fase: [8, 3.5, 7], suspeita: 1.6, perto: 9, folga: 1.1, vel: [1.35, 0, 3.3], nome: 1.7, senta: 14, erros: [2, 4, 6] }, // nome: s entre dois apitos; erros: quando a conta aparece, quando vale um a mais ou a menos e quando vale qualquer hora
    lua: { tempo: 24, foco: .15, largo: .3, ocioso: 12, alcance: 9 },
    kombi: { com: 1.9, sem: 1.05, meta: 12, gasto: .385, agarra: 2.6, encosta: 1.95, zumbis: [5, 3], ritmo: [2.5, 5], recarga: 14, volta: 55, tv: 45, vida: 75, vel: [2.3, 3.4], piso: 60, aviso: 35, conserto: 25, bia: 6.5, armados: { dano: 8, visao: 1.5, depois: 8 }, vizinhos: [3, 6, 9] }, // m/s com e sem musiquinha; trechos; % de gelo por m; lataria por s e zumbi; piso: lataria mínima ao voltar; depois e vizinhos: trechos acesos
    dupla: { vitorias: 2, vida: 130, dano: 10, limite: 28, marca: 5.5, par: 170, erro: .055, dist: [12, 7], visao: 1.6, escuro: 2.2, alivio: .85 }, // limite: s para o parceiro resolver sozinho; alivio: vezes o dano a cada derrota
    prat: { fase: 150, cego: 6, volta: 12, passo: 1.9, isca: 3.1, some: 3.5, apito: 8, meu: 6, costas: .4, arma: { dano: 24, rajada: 1, pausa: 1.9, reacao: 1.4, erro: .06, visao: .85 } },
  },
  // minutos esperados de cada etapa no Normal, primeira vez: [parte, id, minutos, atividade, traz novidade?, caso?]
  // São estimativas. Só mudam com tempo medido por gente jogando (§9.7).
  duracao: [
    [1, 'prologo', 6, 'andar', 1], [1, 'dias', 1, 'cena', 1], [1, 'bairro', 2, 'andar', 1], [1, 'bicicleta', 4, 'rastro', 1, 1], [1, 'muro', 4, 'conversa', 1, 1], [1, 'terno', 4, 'furtivo', 1, 1], [1, 'dia48', 4, 'rastro', 1], [1, 'saguao', 3, 'examinar', 1],
    [1, 'percurso', 10, 'tiro', 1], [1, 'aquece', 3, 'treino', 1], [1, 'teste', 8, 'partida', 1], [1, 'resultado', .7, 'cena', 1], [1, 'envelope', .3, 'cena', 0], [1, 'quarto', 4, 'dedução', 1],
    [5, 'abre', .5, 'cena', 1], [5, 'subida', 3, 'andar', 1], [5, 'chegada', 2, 'cena', 1], [5, 'dia', 6, 'conversa', 1], [5, 'graca', 7, 'furtivo', 1, 1], [5, 'pipas', 8, 'conversa', 1, 1], [5, 'antena', 5, 'examinar', 1, 1],
    [5, 'leva1', 2, 'tiro', 1], [5, 'leva2', 4, 'procura', 1], [5, 'leva3', 4, 'tiro', 1], [5, 'sinal', 3, 'examinar', 1], [5, 'terno', 5, 'dedução', 1], [5, 'ultima', 2, 'tiro', 1], [5, 'luzes', 3, 'furtivo', 1], [5, 'rocha', 3, 'cena', 1], [5, 'casa', 2, 'cena', 1],
    [8, 'abre', .5, 'cena', 1], [8, 'volta', 5, 'andar', 1], [8, 'bairro', 7, 'conversa', 1], [8, 'gatos', 8, 'furtivo', 1, 1], [8, 'escola', 8, 'dedução', 1, 1], [8, 'bia', 6, 'conversa', 1, 1],
    [8, 'kombi', 8, 'escolta', 1], [8, 'dupla', 6, 'tiro', 1], [8, 'escuro', 8, 'furtivo', 1], [8, 'telhado', 4, 'andar', 1], [8, 'barraco', 3, 'cena', 1],
  ],
};
