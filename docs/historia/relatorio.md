# O Caso 413: relatório do modo história (individual)

**Rascunho de 23/12/2026.** Falta preencher a velocidade, a suíte inteira e a banca final. Nada foi publicado.

## O que está pronto
- As doze partes, do bairro até a presidência, com três caminhos, casos extras, coleção e finais.
- O bloqueio dos outros modos para conta nova: abrem conforme a história avança. Conta antiga continua com tudo aberto.
- O menu da história, a caderneta, os Quadros de dedução, três dificuldades e as opções de conforto.

## O que foi provado
| O quê | Como | Resultado |
|---|---|---|
| Cada parte do começo ao fim, sem atalho | jogador simulado pelas teclas | UM a DOZE no Normal; no Fácil e no Difícil, 24 de 24 (caminho A) |
| Da UM à DOZE seguidas | robô, 18 combinações de caminho, aperto de mão e cartões | passa |
| Morrer e sair em cada ponto salvo | robô, `HIST_MORRE` e `HIST_SAI` | passa |
| Salvamento de versão anterior | 12 saves feitos com código antigo | abrem sem perder nada |
| Bloqueio dos modos | `historia-bloqueio` | 5 de 5 |
| Velocidade em placa de vídeo | `perf.mjs`, RTX 4050, Médio | A PREENCHER |
| Comparação com a `main` | `tools/bench/bench.mjs` | A PREENCHER |
| Memória em 2 horas | a definir | A PREENCHER |
| Suíte inteira contra a `main` | um arquivo por vez | A PREENCHER |
| Banca final | skill `banca-revisao` | A PREENCHER |

## O que não foi provado
- **As 40 horas.** A estimativa é de cerca de 15 horas: 11,4 de história e 3,6 de casos. O roteiro pede 42. Ninguém jogou para medir, e encher com enrolação foi proibido pelo próprio roteiro.
- **Gente jogando.** O jogador simulado recebe pronto o lugar do objetivo e as respostas das senhas e dos Quadros. Falta saber se uma pessoa acha e deduz sozinha, e se a dificuldade agrada.
- "Sem pressa" jogado do começo ao fim, e os caminhos B e C no Fácil e no Difícil.
- Três travas de uma vez só, sem causa achada: duelo dos telhados (SETE), segunda onda da duna (NOVE) e antena (CINCO). Todas passaram nas repetições.
- Prêmios num segundo aparelho: dependem de o Vitor publicar o `firestore.rules`.

## O que vale saber
- No Difícil, a primeira leva da CINCO castiga quem avança para o meio da ladeira (com barricada na ladeira, latas no beco e os moradores no fundo, 35 mortes seguidas no teste). Quem segura a posição passa sem morrer.
- Os trancos no começo da Parte UM vêm do jogo base, que monta armas e sons logo depois de abrir. Mexer nisso muda os outros modos, então ficou como sugestão.
- Trocar de conta no instante em que uma parte termina perde o XP daquela parte.

## Decisões tomadas
- Publicar o individual primeiro; a história com amigos vem depois, em outra entrega (decisão do Caio).
- O resto está em `ESTADO.md`, e o detalhe de cada parte em `1.md` a `12.md`.

## Como jogar e testar
1. Abra o jogo e escolha **História** no menu.
2. Comece pela Parte UM; cada parte vencida abre a próxima.
3. Se morrer, volta ao último ponto salvo. A partir da 2ª morte seguida no mesmo ponto o jogo ajuda, e na 3ª oferece voltar ao início do ato.
4. Dificuldade e conforto ficam no menu da história.

**Teste primeiro:** a Parte UM inteira, a primeira leva da CINCO no Difícil, a luta do Pratinha na OITO e a defesa da DOZE.
