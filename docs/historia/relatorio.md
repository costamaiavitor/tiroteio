# O Caso 413: relatório do modo história (individual)

**Rascunho de 24/12/2026, 3h15.** Falta a memória e a banca final. Nada foi publicado.

## O que está pronto
- As doze partes, do bairro até a presidência, com três caminhos, casos extras, coleção e finais.
- O bloqueio dos outros modos para conta nova: abrem conforme a história avança. Conta antiga continua com tudo aberto.
- Cinco campanhas por conta, para criar, abrir e apagar. O save antigo vira a campanha 1, e quem jogou como convidado copia para a conta. Prêmios e modos abertos valem para todas.
- A pausa e a capa dizem onde o jogo está salvo.
- O menu da história, a caderneta, os Quadros de dedução, três dificuldades e as opções de conforto.

## O que foi provado
| O quê | Como | Resultado |
|---|---|---|
| Cada parte do começo ao fim, sem atalho | jogador simulado pelas teclas | UM a DOZE no Normal; no Fácil e no Difícil, 24 de 24 (caminho A) |
| Da UM à DOZE seguidas | robô, 18 combinações de caminho, aperto de mão e cartões | passa |
| Morrer e sair em cada ponto salvo | robô, `HIST_MORRE` e `HIST_SAI` | passa |
| Salvamento de versão anterior | 12 saves feitos com código antigo | abrem sem perder nada |
| Bloqueio dos modos | `historia-bloqueio` | 5 de 5 |
| Campanhas | `historia-campanhas`, no navegador | 8 de 8, com duas abas abertas em campanhas diferentes |
| Velocidade em placa de vídeo | `perf.mjs`, RTX 4050, Médio, limite de 60 | quase tudo perto de 60 FPS; vila (DOIS) 45 a 49, `alas` (ONZE) 48, barraco (SETE) 49, fila e jardim (TRÊS) 54. Aberturas da DOIS, SETE e DOZE: 52 a 60 FPS, maior engasgo de 90 ms. Sobram engasgos únicos de 0,1 a 0,6 s em algumas etapas |
| Comparação com a `main` | `tools/bench/bench.mjs` | Médio: dentro dos 10%. Baixo: também dentro. Arena −9%, dust −3% e favela −10% (mediana de 8 medições por lado, alternadas, PC calmo, 24/12); mapas de zumbi, armazém e neve medidos antes. Os 23% a 47% a mais de antes eram do PC ocupado. Nesses mapas o quadro leva uns 1,5 ms e varia muito, então o número diz "não piorou", não "melhorou" |
| Memória em 2 horas | `memo2h.mjs` | a primeira, parada aos 52 min, mostrou dois vazamentos, já corrigidos. Em 3 voltas de 59 mapas depois da correção: 399, 366 e 373 MB. Falta repetir as 2 horas |
| Suíte inteira contra a `main` | um arquivo por vez, 104 arquivos | nenhuma falha nova. `campanha-balanco` e `lore` falham igual na `main`; `partida-arma-real` falha às vezes nas duas. `protecao-spawn` era um teste instável nas duas, consertado |
| Banca final | skill `banca-revisao` | A PREENCHER |

## O que não foi provado
- **As 40 horas.** A estimativa é de cerca de 15 horas: 11,4 de história e 3,6 de casos. O roteiro pede 42. Ninguém jogou para medir, e encher com enrolação foi proibido pelo próprio roteiro.
- **Gente jogando.** O jogador simulado recebe pronto o lugar do objetivo e as respostas das senhas e dos Quadros. Falta saber se uma pessoa acha e deduz sozinha, e se a dificuldade agrada.
- "Sem pressa" jogado do começo ao fim, e os caminhos B e C no Fácil e no Difícil.
- Três travas de uma vez só, sem causa achada: duelo dos telhados (SETE), segunda onda da duna (NOVE) e antena (CINCO). Todas passaram nas repetições.
- O tom das falas lido por inteiro. Só regras checáveis por comando foram conferidas (datas, nomes, tamanho).
- Prêmios num segundo aparelho: dependem de o Vitor publicar o `firestore.rules`.

## O que vale saber
- **Para contar ao Vitor: a `main` tem um vazamento de memória de vídeo.** A cada mapa montado, em qualquer modo, sobram 32 texturas do esqueleto da M4, da AWP e da M1911 usadas no aquecimento. São pequenas e só somem ao recarregar a página. A correção é uma linha no fim do `warmUp`, no `index.html`, e por enquanto está só nesta branch (`25c5b23`).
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
