// Balanceamento e ritmo do modo história "O Caso 413": TODOS os números da história ficam aqui (padrão do zumbi_config.js).
// Quem importa: js/historia/*.js (carregados só ao entrar na História) e os testes. Os números do zumbi continuam no ZBAL.
export const HIST = {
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
  escolha: { relogio: 12 },
  pular: { segura: .8 }, // s segurando a tecla para pular cena nunca vista
  cena: { max: 60 },
  usar: { alcance: 2.4, cone: .82 }, // m; cosseno do ângulo com a mira
  respirar: { ar: 14, volta: 3.5, dano: 8 }, // s de fôlego; s para encher; dano por s sem ar
  // furtividade: cone de visão (m, graus de cada lado), s até ser visto no meio da distância, s para esquecer
  visao: { longe: 15, ang: 48, perto: 2, enche: 1.1, esquece: 2.6, agachado: .55, escuro: .5 },
  // atores da história (antes da dificuldade)
  capanga: { vida: 100, dano: 11, cadencia: .5, rajada: 3, pausa: 1.3, alcance: 34, vel: 3.4, reacao: .7, erro: .055 },
  zumbi: { vida: 100, dano: 24, vel: 2.4, veloz: 4.6, golpe: 1.3, alcance: 1.15 }, // no máximo 40 por golpe (decisão do dono)
  sonambulo: { vel: 1.15, abraco: 1.1, livre: 3, toques: 6, tiros: 3 },
  // recapitulação "Antes, em O Caso 413…": dias fora do jogo
  recap: { dias: 2 },
  // Quadro do Caso: ligar 3; no 3.º erro o Dan aponta uma certa; até 2 tentativas vale a DEDUÇÃO
  quadro: { ligar: 3, dica: 3, deducao: 2 },
  // recompensa de cada parte, uma vez só
  pago: { xp: [400, 700, 600, 600, 600, 600, 600, 600, 700, 700, 800, 1500] },
  // Rodadas da história: dificuldade por bot (mesmos campos do BOT_DIFF do jogo); o índice é o nível do teste da Parte UM + 2
  botDiff: { '-2': { react: 1.2, turn: 3, err: .13, headP: 0, strafe: 0 }, '-1': { react: .9, turn: 3.6, err: .1, headP: 0, strafe: .2 } },
  botJogo: [{ react: .6, turn: 5, err: .06, headP: .1, strafe: 0 }, { react: .35, turn: 8, err: .032, headP: .25, strafe: 1 }, { react: .2, turn: 14, err: .016, headP: .45, strafe: 1 }], // cópia do BOT_DIFF (teste confere que é igual)
  // ritmo (testes/historia-ritmo): limites do §9.2 e metas do §9.5 do roteiro, em minutos e horas
  ritmo: { atividade: 15, novidade: 20, historiaMin: 28, totalMin: 37 },
  // minutos esperados de cada etapa no Normal, primeira vez: [parte, id, minutos, atividade, traz novidade?, caso?]
  // São estimativas. Só mudam com tempo medido por gente jogando (§9.7).
  duracao: [],
};
