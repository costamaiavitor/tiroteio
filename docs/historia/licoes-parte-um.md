# O que a Parte UM ensinou (25/12/2026)

Para usar nas Partes DOIS a DOZE. Ainda falta a opinião do Caio depois de jogar: o que ele disser corrige esta página.

## O que afastava
1. Lugar vazio com pessoas paradas esperando a tecla F.
2. Caso que se resolve apertando F na ordem, sem nada para perceber.
3. O jogo contando o segredo no objetivo ("siga o homem de terno").
4. Avisos demais ao mesmo tempo: a tela falava mais que o mundo.
5. Promessa grande com chegada pequena (a LA era uma sala cinza).

## O que fazer em cada parte
1. **Jogar antes de mudar**, no Fácil e no Difícil, e tirar fotos. O plano nasce do que se viu, não do código.
2. **Primeiros 30 segundos**: a pessoa vê algo vivo ou estranho, e quer chegar perto, antes de ler um objetivo.
3. **Gente com rotina.** Cada pessoa tem um caminho, um gesto em cada parada, um jeito de falar e memória do que o jogador fez. Conversa entre dois moradores vale mais que placa.
4. **Um verbo por caso** (seguir, ouvir, comparar, esperar). A prova está no mundo antes de alguém confessar, e a resposta errada também parece possível.
5. **O importante se esconde no meio do comum.** Nem o objetivo nem o Dan dizem que aquilo importa.
6. **Dificuldade muda a investigação**, não só o dano: Fácil sugere onde olhar; Normal não; Difícil põe um suspeito a mais ou uma pista falsa que se desmente no mundo.
7. **Tela quieta.** Legenda lateral só no Fácil. Um aviso por vez. A lista de casos fica na caderneta.
8. **Mundo que responde**: o que foi resolvido muda uma fala, uma luz, um som.

## O que já está pronto para reaproveitar
| Peça | Onde | Dá |
|---|---|---|
| Moradores com rotina, casos e memória | `partes/p01-gente.js` (`vila`) | só os próximos existem (limite de 12); hoje presa à UM, tirar para o código comum na DOIS |
| Gestos | `corpo.js` (`jeito`) | varrer, conversar, anotar, consertar, costurar… |
| Som do lugar e do passo | `vida` e `piso` do mapa | som por posição, passo por tipo de chão |
| Bichos, folhas, fumaça, roupa | `partes/p01-vida.js` | tudo em poucos desenhos |
| Chão pintado e placas juntas | `mapa.js` (`pintaChao`, `junta`) | detalhe sem pesar |

## Cuidados que custaram tempo
- Parada de morador dentro de poste ou degrau: conferir todas contra as colisões (`suites/comeco/paradas.mjs`).
- Medir quadros **andando**, com o pior trecho e as travadinhas, na placa boa e na integrada. A média parada esconde o problema.
- Mapa usado por outra parte: conferir quem o importa. A última cena da DOZE usa o bairro.
- Etapa mudou, partida salva antiga continua abrindo: provar com partidas gravadas na versão anterior.
- Forro, letreiro e parede só se julgam em imagem, de vários pontos.
- Teste que muda porque o pedido mudou: o novo tem de ser igual ou mais exigente.
- O jogador simulado prova que dá para terminar. Não prova que é claro, justo ou divertido.

## Código comum: as doze partes antes de publicar
- Em 25/12/2026 foi ao ar um defeito nosso. As legendas de som passaram a aparecer sozinhas só no Fácil, e enigmas das Partes DOIS e SETE usavam a legenda como pista. Só a Parte UM tinha sido jogada inteira.
- Mudou algo fora de `partes/pNN*` ou `textos/pNN.js`? As doze partes rodam sem atalhos (`historia-joga`) antes de publicar.
- Esconder algo da tela pede uma pergunta antes: alguém usa isto para jogar? Na dúvida, aparece. A lista das legendas fica em `js/historia/legendas.js`.
- O jogador simulado de algumas partes intercepta a legenda antes de ela ser desenhada. Ele passa mesmo com ela escondida: por isso existe o teste da lista.
- Foto de lugar escuro só vale com a lanterna no estado em que o jogo a deixa.
