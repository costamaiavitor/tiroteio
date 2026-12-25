// Balanceamento e ritmo do modo história "O Caso 413": TODOS os números da história ficam aqui (padrão do zumbi_config.js).
// Quem importa: js/historia/*.js (carregados só ao entrar na História) e os testes. Os números do zumbi continuam no ZBAL.
export const HIST = {
  lancamento: Date.UTC(2099, 0, 1), // trava adiada (Caio, 25/12/2026) até o começo novo da história ir ao ar: aí, pôr a data real. Conta criada antes disto fica com todos os modos abertos
  amigos: true, // história com amigos (Fase 13B): provada com 2 navegadores; false esconde o convite
  bloqueio: true, // cadeado dos modos por parte (§2.7 do roteiro), só para conta nova com login: ligado na Fase 13. false abre tudo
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
  lanterna: { perto: 8, min: .07, minDia: .03, dia: .15, sol: 1.5, claro: 2.9, cone: .86, ve: .12 }, // de perto o facho enfraquece para não estourar a imagem; `dia` vale onde o sol passa de `sol` ou sol mais ambiente passam de `claro` (em cena de dia ele apaga)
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
  p2: /* Parte DOIS */ { tonico: { doze: 30, sino: 26, pausa: 2.6 }, sino: { dura: 26, vel: [1.7, 2.1, 2.5], solta: [7, 5, 4], max: 4 }, folego: [11, 8, 6.5], doze: 240, ica: 95, nuvem: [2, 2.5, 2.9], volta: 25, badaladas: 5,
    colete: { cripta: 60, deducao: 40, corrida: 50 }, cofrinho: 1500, capanga: { vida: 90, dentinho: 150, cacador: 70 }, escuro: { n: 5, juntos: [2, 2, 3], ritmo: 2.2, reacao: 1.5 }, // prêmios dos casos e a luta do Porto
    esteira: { garrafas: 6, virada: 3, passo: 2.5, cansa: 1.6 }, estatua: { conta: [3.4, 2.8, 2.3], varia: .5, alonga: .4, reflexo: .45, olha: 1.7, mexe: .7 }, notas: { ritmo: 1.3, lento: 1.9 }, // quebra-cabeças
    persegue: { frasco: 1.7, raio: 3.3, dura: 9, vag: 8.5, dano: 18 }, ondas: { n: [6, 6, 9, 5, 8], juntos: [3, 3, 2, 3, 4] } },
  p3: /* Parte TRÊS */ {
    capanga: 8, balaMin: 24, dedColete: 60, aldeiaColete: 60, // dano por tiro, bala mínima ao começar um trecho, coletes de prêmio
    sinal: { ve: 14, acha: 3, perde: 7, perdeAnda: 5, vel: .75, anda: 6 }, // rádio do Dentinho, em metros e m/s
    fe: { cego: 1.25, lanterna: 1.35, ouveVai: 4.4, ouveAgacha: 2.6, ve: 7.5, medo: 1.1, avisos: 6, janela: 4.6 }, // Ferrugem
    lab: { meta: 90, escuro: 48, claro: 64, deriva: .05, gira: .3, bomDe: .25, bomAte: .75, zumbi: 6, capanga: 11, dano: 7 }, // destilador, em segundos bons
    awp: { dano: 30, pausa: 3.4, reacao: 2.4, erro: .018, vida: 70 },
    agua: { sobe: .0125, sobeCalma: .006, comeca: .15, baixa: .3, erra: .18, afoga: 1.65, zumbi: 7 }, // porão
    nuvem: { raio: 4.6, raioEu: 3.4, dano: 18, raioFuga: 7, segura: 6 }, // caixas do Fixador
    fuga: { dano: 5, erro: .1, pausa: 2.2, longe: 26 }, gem: { pratinha: { vida: 380, ciclo: 7.2, corre: [5.2, 4], bate: 1.1, dano: 22, dif: [.6, 1, 1.4], vel: 5.1 }, dano: 5, erro: .09, pausa: 2.3, colete: 300, dif: [.85, 1, 1.2], tonto: 5.5, esfria: 7, alcance: 12, largura: 4 },
  },
  p4: /* Parte QUATRO */ {
    gente: 11, // teto de atores vivos quando chega reforço
    ouvido: { minimo: 4, noAlto: 1.25, latas: 16, parafuso: 11, parafusoCada: 2.2, latido: 18, susto: 12, trai: 60 },
    curioso: { anda: 2.1, corre: 4, olha: 2.8, desiste: 9 },
    bolso: .7, bolsoRaio: 2.4, trinco: 2, chave: 1.2, // segundos segurando
    caes: { pausa: 2.2, sorte: 1.6, aviso: .45, rosna: 1.7, passo: .5, barulho: 9, medo: 1.6, vel: 3.6, sozinhos: 90, postos: 150 },
    carona: { tempo: 36, luz: [[.24, .34], [.48, .6], [.75, .86]], aviso: .08, reflexo: .5, chances: 1 },
    grua: { vel: 6, desce: 7, pega: [1.9, 1.3], encaixa: [1.9, 1.6], devolve: 2.4 },
    trai: 11, colete: 60,
    dose: { parada: 13, perto: 8.5, pertoManso: 12, solta: 46, semNinguem: 4, total: 15, porDif: 3, juntos: 6, nasceCada: 2.2, vida: 80, vidaTenente: 190, noDan: .5, entreEles: 1.3, mordida: 34, mordeCada: 1.7, trava: .8 },
    chefe: { vel: [6.2, 7.6, 8.6], velDif: [.85, 1, 1.12], bateria: 3.5, lento: .55, bate: 38, danoDif: [.6, 1, 1.4], caixa: 18, caixaCada: 5.5, caixaVoo: 1.25, cargaNoDan: 35, tonto: 3.4, acerta: 2.2, acertaFacil: 3, gravidade: 28, sobe: 1.5, freia: 1.1, balanco: 2.6, ajudante: 70 },
    saida: { zumbis: 4 },
  },
  p5: { // Parte CINCO, por etapa (m, s, vida)
  dia: { some: 13, volta: 17 }, onibus: { perto: 12, trava: 2.6, freio: .9, passo: 1.7, calcado: .9, dano: 12 }, porao: { enche: 48, vaza: .1 }, som: 30, fio: { emenda: 4.2, dano: 4 },
  morador: { vida: 130, dano: 14, erro: .075, juntoDano: 15, juntoErro: .06, pausa: 1.7, levanta: 40 }, curativo: { s: 45, soro: 25 },
  levas: { um: [11, 3], dois: [5, 4, 4], tres: [5, 3, 6, 4], capanga: 7.5 }, ultima: { vida: 90, vel: 2.7, ritmo: .7, vivos: 11, usp: [12, 12], mp5: [30, 60], seca: 14, cada: 5 }, luzes: { raio: 2.3, pipa: .14, facil: .4, breu: 1.6, pisca: .5, dano: 22, piso: 60 } },
  p6: /* Parte SEIS */ {
    armas: { usp: 72, nova: 24, awp: 40 }, colete: 50,
    coruja: { luz: 5.5, balas: 2, volta: 20 }, rajada: { cada: 2.6, aviso: .8, dura: 2.6, x: 52, z: 14 }, gelo: { parado: -.3, anda: .46, corre: 1.5, seca: .4 },
    estatua: { vida: 90, vel: [3.2, 4, 4.7], derrete: 2.3, dano: 22, alcance: 1.3, morde: 1.6, juntas: 3, volta: 3.4 },
    luneta: { volta: 15, limpa: 4, vel: [1, 1.25, 1.5], ajuda: .6, encosta: 1.75 },
    frio: { dura: 27, aquece: .3, agua: .45, alarme: .55 }, etiqueta: 3.2, batidas: 6, cracha: { cada: 1.1, passo: .6 }, fita: { s: 40, raia: 5, latas: 12, ouro: 11, prata: 8, bronze: 5 },
    fuga: 58, escolha: 14,
    treno: { vel: [19, 24, 26], calmo: 19, lado: 10.5, pulo: 7.6, peso: 19, dist: 46, volta: 1.3, voltaC: 2, bate: 13, bateDif: 1.5, bateC: 9, tonto: .55, dens: [.42, .58, .68] }, gaveta: { vel: 16, velC: 12, bate: 11, bateC: 7 }, galeria: { bate: 12, bateC: 7, tonto: 1.5 }, cabo: { largo: 2.2, largoC: 3.2 },
  },
  p7: /* Parte SETE */ {
    suspeita: { ritmo: [.24, .34, .46], semPressa: .6, deducao: .75, alcance: 11, perto: 4, pertoK: 1.25, carencia: .7, cai: .13, teto: .96, disfarce: 11, placa: .3, prato: .35, frasco: .3, taca: .3 },
    escuta: { raio: 4.4, fala: 1.3, cone: .93 },
    mao: { prazo: 7, gesto: 1.3 },
    barraca: { vida: 100, meia: 50, tiroMin: 7, tiroK: .22, tiroTeto: 34, capanga: 12, luneta: 60 },
    corrida: { n: [6, 6, 4], juntos: [2, 3, 2], juntosDificil: 3, juntosBeco: 1, ritmo: [1.4, 1.2, 1], bala: 240, granadas: 2, areia: { visao: .55, dist: 5, erro: .09 }, campeao: { dano: 13, dist: 7, rajada: 1, pausa: 1.1, vida: 110 }, faro: 3.5, neblina: [1.5, 15] },
    luneta: { vida: 80, mira: 2.7, trava: .38, dano: 46 },
    plateia: { prazo: 45, colete: 50, granadas: 1 },
    lance: { prazo: 30, pergunta: 10, chama: .55, erro: 9, seco: 5, aviso: 8, pinga: 2.2, ouve: 5 },
    colete: 60, coleteSaida: 40, guarda: 95,
    palco: { vida: 100, campeao: 220, apara: .7, dano: 24, arma: .62, aberto: 1, vel: 3, velEscuro: 2.4, alcance: 1.95, capanga: { dano: 6, erro: .12, pausa: 1.8, reacao: 1.6, vida: 400 } },
    vidro: { vida: 480, fases: [.67, .34], dano: 28, alcance: 3.7, carga: .95, procura: 7, acha: 4.4, some: 1.2, exposta: 3.6, lance: 8, pergunta: 9, agarraVel: .45, agarra: 6, agarraAcha: 3, anda: .95, neblina: 13.5, bala: { deagle: 70, mp5: 240 } },
    saida: { bala: { mp5: 180, deagle: 42 }, motor: 7, raioMotor: 20, onda: { n: 5, juntos: 2, ritmo: 2.4 }, agente: { dano: 8, erro: .07, reacao: 1.3, pausa: 1.5 }, escolta: 4.5 },
  },
  p8: { // Parte OITO
    castigo: { piso: 20, dano: 15 }, colete: 60, municao: { usp: 72, mp5: 180, so: 60 }, pisca: 1.8, // castigo nunca cura; so: balas da rodada só de pistola; pisca: s entre duas piscadas da câmera do poste
    parceiro: { rocha: { dano: 12, erro: .04 }, tonico: { dano: 42, pausa: 2, erro: .035 }, celia: { pausa: 4.2, dano: 55, ve: 16, perto: 9, dorme: 2.4, lento: .4 }, larga: 15 },
    volta: { correm: 80 }, bateria: { vel: 1.9 }, gatos: { muda: 8, gira: 3, parada: 2.4, alarme: 22, medo: 5 }, // correm: vida dos dois que correm; s
    nevoa: { vel: 1.5, espera: 1.6, alcance: 7.9, mais: 1.1, perto: 9 }, // o vizinho do teste: m/s; s no vão; z que o jato alcança e quanto cresce por erro; m: só vem com o jogador na oficina
    escola: { fase: [8, 3.5, 7], suspeita: 1.6, perto: 9, folga: 1.1, vel: [1.35, 0, 3.3], nome: 1.7, senta: 14, erros: [2, 4, 6] }, // nome: s entre dois apitos; erros: quando a conta aparece, quando vale um a mais ou a menos e quando vale qualquer hora
    lua: { tempo: 24, foco: .15, largo: .3, ocioso: 12, alcance: 9 },
    kombi: { com: 1.9, sem: 1.05, meta: 12, gasto: .385, agarra: 2.6, encosta: 1.95, zumbis: [5, 3], ritmo: [2.5, 5], recarga: 14, volta: 55, tv: 45, vida: 75, vel: [2.3, 3.4], piso: 60, aviso: 35, conserto: 25, bia: 6.5, armados: { dano: 8, visao: 1.5, depois: 8 }, vizinhos: [3, 6, 9] }, // m/s com e sem musiquinha; trechos; % de gelo por m; lataria por s e zumbi; piso: lataria mínima ao voltar; depois e vizinhos: trechos acesos
    dupla: { vitorias: 2, vida: 130, dano: 10, limite: 28, marca: 5.5, par: 170, erro: .055, dist: [12, 7], visao: 1.6, escuro: 2.2, alivio: .85 }, // limite: s para o parceiro resolver sozinho; alivio: vezes o dano a cada derrota
    prat: { esbarra: .75, fase: 150, cego: 6, volta: 12, passo: 1.9, isca: 3.1, some: 3.5, apito: 8, meu: 6, costas: .4, arma: { dano: 24, rajada: 1, pausa: 1.9, reacao: 1.4, erro: .06, visao: .85 } },
  },
  p9: { // Parte NOVE
    reacao: [1.45, 1, .75], forca: [.6, 1, 1.4], // Fácil, Normal, Difícil: tempo de reação e dano dos inimigos
    grana: { comeca: 800, deducao: 1450, ganhou: 1400, perdeu: 900, teto: 4000 }, preco: { colete: 650, mp5: 1200, fumaca: 300 },
    rodada: { doses: 2, perde: 3, marreta: 110, vespa: 100 }, radio: { comeca: 4, espera: 22, hesita: 4.5, prazo: 10 },
    marreta: { anda: 2.7, corre: 9, mira: 1.2, dano: 15, erro: .05, pausa: 2.3, alcance: 9, batida: 38, tontoParede: 1.3, tontoBatida: 1.1, dose: 8, avisa: 1, avisaTarde: 9 },
    vespa: { vida: 150, vidaDuna: 190, dano: 7, erro: .05, reflexo: [2, .95, .25], alcance: 19, costas: 2, esquiva: .35, esquivaDura: 6, hesita: 1.6, dose: 7 },
    feliz: { vida: 70, dano: 9, erro: .06, reage: 1.3, pausa: 1.3, pausaMais: .7, anda: 2.9 },
    torreta: { dano: 7, alcance: 44, pausa: .62, troca: 3.6 }, fantasma: { dano: 30, espera: 9, passo: 4.4, replay: 9, falhasEco: 2 },
    turno: { gasta: .8, volta: .3, perto: 9, cheira: 3, ordem: 8, armadilha: 6 },
    duna: { granada: 24, raio: 2.8, ritmo: 3.4, pavio: 1.5, parede: 4.5, paredeDura: 9, paredeVespa: 70, colete: 60, pergunta: 14, errar: 12, aliado: 600, ondas: [[6, 3], [3, 1], [4, 2]] },
  },
  p10: { // Parte DEZ
    menino: { altura: .6, olho: [.9, .42], desce: 1.1 }, // fração da altura do Dan; olhos do menino em pé e agachado (m)
    medico: { longe: 8.5, ang: .62, enche: 1, passo: 1.55, escala: 1.35, calma: 3.5, arrasta: 7 },
    aperto: { segura: 2.4, folga: .4, espera: 15 },
    pratos: { rodadas: [3, 4, 3], ajuda: .25, reage: [1.5, 1.18, .9], hesita: .5, erra: .12 }, // s até o tiro dele, por dificuldade
    foto: { perto: 1.1, ang: .13, firme: .8, longe: 7 }, lupa: { raio: .05, passo: .3, zoom: 3, dica: 25 }, // raio de acerto e passo em frações da foto
    cerco: { luz: 2.7, aviso: 1.1, dano: 13, sombra: 4.2, susto: .95, reforco: 3, bote: 1.6 },
    agente: { vida: 80, dano: 9 }, blindado: { vida: 340, dano: 13, rajada: 1, pausa: 2.2, dist: 8, escala: 1.12 }, onda: { n: 8, juntos: 3, ritmo: 1.4 }, tanques: { vida: 90, ritmo: 3.2, juntos: 3, total: 16, cura: 60 },
    cobre: { dano: 34, erro: .02, rajada: 1, pausa: 1.7 }, aliado: { erro: .06, dano: 11 }, abenhata: { dano: 40, erro: .02, rajada: 1, pausa: 1.5 }, rocha: { dano: 17, erro: .03, rajada: 4 }, // quem luta do lado do Dan: na volta e no cerco
    armas: { mp5: 210, usp: 84, python: 48, colete: 50, vantagem: 90 }, pedra: { batida: .8, conta: 5, folga: .42 },
  },
  p11: { // Parte ONZE
    arma: { mp5: 120, reserva: 60, colete: 60, premio: 100 }, mineiro: { vel: 1.7, luz: 15, perto: 1.6, ouve: 7, raiva: 2 },
    afogado: { vel: 1.9, casa: 1.2, luz: 13, certo: 5, perto: 1.5, ouve: 9, raiva: 1.4 }, poco: { some: .55, dano: 12 }, escuta: { parado: 1, cada: 3.6 },
    pregador: { vida: 300, canto: 6, corta: 70, folga: 5, max: 3, vel: 2.9 }, elevador: { desce: 22, peso: .4, espera: 13, cada: 3.4 }, mergulho: [11, 8.5, 6.5],
    fonte: { ar: 5.5, volta: 3, baixa: .75, sobe: .9, cobre: .4, some: .5, dano: 8 }, toque: { pausa: [.5, 2.2], junto: [.06, .65] }, sino: { calma: 21, aviso: 2.6, hora: 12 },
    garra: { vida: 70, max: 3, sobe: 1.3, primeira: 1.4, cada: 1.6, dano: 10, alcance: 1.25 }, lia: { perto: 2.6, perde: 30, vel: 2 }, escola: { gira: 11, pausa: 4.5, vel: 2.1 },
    baile: { vezes: 3, pausa: 4, aviso: 1.4, dura: 4.6, mais: .5, vel: 2.2, cabo: 3 }, leva: { n: 5, juntos: 2, ritmo: 1.6 }, freio: { tempo: 3.4, dano: 18 },
    fita: { longe: 7, certo: 1.8, olha: .8 }, altar: { primeira: 15, entre: 4, ajuda: 4, razao: .7 }, capanga: { dano: 9, visao: .7 }, morto: { acorda: 1.5, perto: 4, briga: 6, rumo: 3.2 }, holofote: { luz: 11, perto: 1.5 },
    jardim: { perto: 3.8, fora: 1, passo: 1.5, poda: 2.6, cada: 13, graca: 1.3, gelo: 3.4, mexe: .35, solto: 3 }, campainha: { dura: 10 }, fila: { corre: .4, sino: 2.4 },
  },
  p12: { // Parte DOZE
    apito: [14, 5], granadas: 2, zumbi: { vida: 90, dano: 18, golpe: 1.4 }, agente: { dano: 8, onda: 7, vida: 90 }, amigo: 7, // s de recarga e de efeito do apito; dano por golpe e por tiro
    porta: { gasta: .022, volta: .4, vel: [2.1, 4.1], ondas: [[7, 4, 1.4], [8, 5, 1.1], [5, 3, 1.6]] }, // por zumbi encostado, por s; o que o Galdino conserta entre dois grupos; m/s; [quantos, juntos, s entre eles]
    marca: [4.5, 8], recarga: [2.2, 4.2], sorriso: 9, escuro: { marca: 3.4, coruja: 60, errou: 26, erro: .08, visao: .7, blindado: { dano: 7, erro: .09, vida: 300 } }, // Coruja viva ou a Rocha no lugar dela: s entre marcas e entre tiros; s para achar o agente armado
    gira: [15, 10], lab: { vel: 2.3, valvula: 1.4 }, // s no chão e no teto do laboratório
    facho: 1.9, pego: .45, foge: { vezes: 5, lento: .55 }, // raio do facho do acervo; s dentro dele até o alarme; tentativas até os fachos apagarem; da 3.ª em diante andam mais devagar
    barulho: 17, galdino: { vida: 130, vel: 2, passo: 1.7, pega: 1.3, perto: 2.8, ouve: [9, 30], raiva: 3, segue: 11, pilha: 40 }, // s de cada distração; m/s; m a que o zumbi pega o Galdino, nota o Dan e ouve passo e tiro; s de raiva; s até a pilha acabar na 3.ª vez
    linha: .05, defesa: { ondas: [[16, 6, 1], [9, 4, 1.8], [18, 6, 1]], vida: 85, sozinha: .012, volta: .4 }, // o que a linha perde por s e inimigo que passa; o que ela recupera sozinha por s e entre as ondas
    chefe: [1500, 1500, 5, 1300], nuvem: [6, 8], atordoa: 2.6, sino: [6.5, 3.6], ultimo: [700, 600, 1.5], braco: [3.6, 200], lavanda: 8, costas: 7, // vida das fases (a do palco é em facadas); s sem e com nuvem; s caída; s de sino com 6 ou mais e com menos; o fim no A e no B, e quantas vezes a vida no C; s e dano para baixar o braço; s até a lavanda e de costas livres
    golpe: { neve: 18, corre: 28, perto: 20, berro: 48, sino: 18, jato: 14, jatos: [12, 12, 11] }, investe: 13, // dano de cada golpe do chefe; m/s da investida
    carga: 50, cob: { vida: 80, ritmo: 1.3, juntos: [3, 6, 7], longe: 2.2 }, // s da antena; zumbis ao mesmo tempo nos cabos, na carga e no fim; vezes mais devagar longe da torre
  },
  // minutos esperados de cada etapa no Normal, primeira vez: [parte, id, minutos, atividade, traz novidade?, caso?]
  // São estimativas. Só mudam com tempo medido por gente jogando (§9.7).
  duracao: [
    [1, 'prologo', 6, 'andar', 1], [1, 'dias', 1, 'cena', 1], [1, 'bairro', 2, 'andar', 1], [1, 'bicicleta', 4, 'rastro', 1, 1], [1, 'muro', 4, 'conversa', 1, 1], [1, 'terno', 4, 'furtivo', 1, 1], [1, 'dia48', 4, 'rastro', 1], [1, 'saguao', 3, 'examinar', 1],
    [1, 'percurso', 10, 'tiro', 1], [1, 'aquece', 3, 'treino', 1], [1, 'teste', 8, 'partida', 1], [1, 'resultado', .7, 'cena', 1], [1, 'envelope', .3, 'cena', 0], [1, 'quarto', 4, 'dedução', 1],
    // caminhos: nas etapas que só um lado joga, a tabela conta um caminho (DOIS e QUATRO: o A), nunca a soma dos três
    [2, 'abre', .5, 'cena', 1], [2, 'estacao', 4, 'andar', 1], [2, 'praca', 4, 'conversa', 1], [2, 'lia', 6, 'furtivo', 1], [2, 'vila', 12, 'dedução', 1], [2, 'vila', 8, 'furtivo', 1],
    [2, 'vila', 8, 'examinar', 1], [2, 'vila', 6, 'conversa', 1, 1], [2, 'vila', 6, 'rastro', 1, 1], [2, 'vila', 6, 'quebra-cabeça', 1, 1], [2, 'fabrica', 6, 'examinar', 1], [2, 'persegue', 4, 'corrida', 1],
    [2, 'mesa', 5, 'dedução', 1], [2, 'escolha', 1, 'cena', 1], [2, 'cais1', 3, 'furtivo', 1], [2, 'cais2', 3, 'tiro', 1], [2, 'cais3', 3, 'andar', 1], [2, 'nuvem', 1, 'cena', 1],
    [2, 'corridaA', 3, 'corrida', 1], [2, 'fimA', 2, 'cena', 1],
    [3, 'abre', .5, 'cena', 1], [3, 'chegada', 4, 'andar', 1], [3, 'fila', 4, 'furtivo', 1], [3, 'recepcao', 4, 'examinar', 1], [3, 'capela', 4, 'quebra-cabeça', 1], [3, 'refeitorio', 5, 'furtivo', 1],
    [3, 'biblioteca', 5, 'dedução', 1], [3, 'cozinha', 4, 'examinar', 1], [3, 'necroterio', 4, 'examinar', 1], [3, 'laboratorio', 7, 'quebra-cabeça', 1], [3, 'jardim', 4, 'rastro', 1], [3, 'torre', 4, 'andar', 1],
    [3, 'caldeiras', 5, 'tiro', 1], [3, 'ferro', 3, 'furtivo', 1], [3, 'ilha', 3, 'andar', 1], [3, 'fuga', 2, 'corrida', 1], [3, 'gemeos', 5, 'conversa', 1, 1], [3, 'cemiterio', 5, 'examinar', 1, 1],
    [3, 'ambulancia', 5, 'rastro', 1, 1],
    [4, 'abre', .5, 'cena', 1], [4, 'cela', 5, 'examinar', 1], [4, 'dentinho', 5, 'conversa', 1], [4, 'sobe', 5, 'andar', 1], [4, 'lia', 3, 'conversa', 1], [4, 'carona', 3, 'furtivo', 1],
    [4, 'galpao', 12, 'furtivo', 1], [4, 'galpao', 4, 'quebra-cabeça', 1], [4, 'galpao', 4, 'conversa', 1, 1], [4, 'galpao', 4, 'examinar', 1, 1], [4, 'galpao', 4, 'rastro', 1, 1], [4, 'escritorio', 5, 'examinar', 1],
    [4, 'dose', 6, 'tiro', 1], [4, 'empilha', 4, 'corrida', 1], [4, 'saida', 2, 'andar', 1], [4, 'barraco', 3, 'cena', 1],
    [5, 'abre', .5, 'cena', 1], [5, 'subida', 3, 'andar', 1], [5, 'chegada', 2, 'cena', 1], [5, 'dia', 6, 'conversa', 1], [5, 'graca', 7, 'furtivo', 1, 1], [5, 'pipas', 8, 'conversa', 1, 1], [5, 'antena', 5, 'examinar', 1, 1],
    [5, 'leva1', 2, 'tiro', 1], [5, 'leva2', 4, 'procura', 1], [5, 'leva3', 4, 'tiro', 1], [5, 'sinal', 3, 'examinar', 1], [5, 'terno', 5, 'dedução', 1], [5, 'ultima', 2, 'tiro', 1], [5, 'luzes', 3, 'furtivo', 1], [5, 'rocha', 3, 'cena', 1], [5, 'casa', 2, 'cena', 1],
    [6, 'abre', .5, 'cena', 1], [6, 'chegada', 2, 'andar', 1], [6, 'travessia', 5, 'rastro', 1], [6, 'patio', 6, 'tiro', 1], [6, 'luneta', 4, 'mira', 1], [6, 'porta', 2, 'tiro', 1],
    [6, 'frio', 7, 'andar', 1], [6, 'frio', 6, 'conversa', 1, 1], [6, 'frio', 6, 'examinar', 1, 1], [6, 'travessia', 5, 'rastro', 1, 1], [6, 'espelho', 5, 'quebra-cabeça', 1], [6, 'gaveta', 5, 'examinar', 1],
    [6, 'fuga', 2, 'corrida', 1], [6, 'treno', 2, 'corrida', 1], [6, 'torre', 2, 'andar', 1], [6, 'papeis', 4, 'dedução', 1], [6, 'galeria', 3, 'furtivo', 1], [6, 'descida', 2, 'andar', 1],
    [6, 'sope', 2, 'conversa', 1], [6, 'barraco', 3, 'cena', 1],
    [7, 'abre', .5, 'cena', 1], [7, 'chegada', 5, 'dedução', 1], [7, 'garcom', 6, 'furtivo', 1], [7, 'garcom', 5, 'quebra-cabeça', 1], [7, 'garcom', 6, 'conversa', 1, 1], [7, 'garcom', 7, 'dedução', 1, 1],
    [7, 'leilao', 7, 'dedução', 1], [7, 'corrida', 9, 'tiro', 1], [7, 'corrida', 2, 'conversa', 1], [7, 'fundos', 2, 'andar', 1], [7, 'fundos', 6, 'rastro', 1, 1], [7, 'palco', 6, 'faca', 1],
    [7, 'vidro', 5, 'tiro', 1], [7, 'saida', 4, 'tiro', 1], [7, 'barraco', 3, 'cena', 1],
    [8, 'abre', .5, 'cena', 1], [8, 'volta', 5, 'andar', 1], [8, 'bairro', 7, 'conversa', 1], [8, 'gatos', 8, 'furtivo', 1, 1], [8, 'escola', 8, 'dedução', 1, 1], [8, 'bia', 6, 'conversa', 1, 1],
    [8, 'kombi', 8, 'escolta', 1], [8, 'dupla', 6, 'tiro', 1], [8, 'escuro', 8, 'furtivo', 1], [8, 'telhado', 4, 'andar', 1], [8, 'barraco', 3, 'cena', 1],
    [9, 'abre', .5, 'cena', 1], [9, 'chegada', 6, 'examinar', 1], [9, 'recrutas', 7, 'conversa', 1, 1], [9, 'cidade', 5, 'andar', 1], [9, 'marreta', 8, 'tiro', 1], [9, 'marreta', 2, 'conversa', 1], [9, 'vespa', 7, 'tiro', 1], [9, 'fantasma', 7, 'rastro', 1, 1],
    [9, 'turno', 7, 'furtivo', 1], [9, 'arquivos', 6, 'examinar', 1, 1], [9, 'duna', 9, 'tiro', 1], [9, 'duna', 2, 'conversa', 1], [9, 'servidor', 7, 'dedução', 1], [9, 'heli', 4, 'dedução', 1],
    [10, 'abre', .5, 'cena', 1], [10, 'passeio', 8, 'conversa', 1], [10, 'rua', 4, 'andar', 1], [10, 'menino', 10, 'furtivo', 1], [10, 'volta', 7, 'tiro', 1], [10, 'casa', 6, 'examinar', 1], [10, 'foto', 5, 'dedução', 1, 1], [10, 'pratos', 5, 'tiro', 1, 1], [10, 'cartas', 6, 'rastro', 1, 1],
    [10, 'aperto', 3, 'cena', 1], [10, 'cerco', 11, 'tiro', 1], [10, 'pensao', 3, 'conversa', 1], [10, 'heli', 4, 'dedução', 1],
    [11, 'abre', .5, 'cena', 1], [11, 'boca', 5, 'furtivo', 1], [11, 'galeria', 7, 'rastro', 1], [11, 'pregador', 5, 'tiro', 1], [11, 'elevador', 6, 'escolta', 1], [11, 'refugio', 5, 'examinar', 1], [11, 'fitas', 8, 'rastro', 1, 1], [11, 'nomes', 9, 'dedução', 1, 1], [11, 'capela', 7, 'furtivo', 1, 1],
    [11, 'altar', 3, 'dedução', 1], [11, 'fonte', 5, 'furtivo', 1], [11, 'torre', 5, 'rastro', 1], [11, 'jardim', 4, 'furtivo', 1], [11, 'predio', 4, 'tiro', 1], [11, 'alas', 5, 'examinar', 1], [11, 'tuneis', 4, 'furtivo', 1], [11, 'convento', 6, 'conversa', 1], [11, 'ambulancia', 4, 'dedução', 1],
    [12, 'abre', .5, 'cena', 1], [12, 'rua', 5, 'tiro', 1], [12, 'saguao', 3, 'examinar', 1], [12, 'escuro', 6, 'furtivo', 1], [12, 'lab', 5, 'dedução', 1], [12, 'patamar', 5, 'conversa', 1], [12, 'galdino', 8, 'escolta', 1, 1], [12, 'secreto', 6, 'examinar', 1, 1], [12, 'trofeus', 7, 'furtivo', 1, 1],
    [12, 'defesa', 8, 'tiro', 1], [12, 'sala', 3, 'cena', 1], [12, 'julgamento', 8, 'dedução', 1], [12, 'chefe', 13, 'tiro', 1], [12, 'queda', 1, 'cena', 1], [12, 'antena', 7, 'tiro', 1], [12, 'lugares', 3, 'cena', 1], [12, 'ultima', 4, 'conversa', 1],
  ],
};
