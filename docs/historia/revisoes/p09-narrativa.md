# Parte NOVE, revisão de narrativa (onda 1)

Lido: roteiro (PARTE 9, §2, §7 a §10), `partes/p09.js`, `textos/p09.js` e, nas outras partes, o que toca nesta (UM, OITO e DOZE; o resto por busca). Nada foi rodado nem visto na tela: os minutos são estimativa de leitura do código.

**Críticos: 0. Altos: 0. Médios abertos: 5. Baixos abertos: 3.**

## Corrigido em `textos/p09.js` (ids iguais)
| Grav. | Id | Antes | Agora |
|---|---|---|---|
| médio | `fim.1` | A Rocha "rastreou o carro"; a DEZ começa com "Ele chamou, você veio" (`p10.pa.2`) | O Abenhata chama pelo rádio, com bandeira branca, ao vilarejo onde nasceu. É o gancho do roteiro |
| médio | `ch.4a`, `4b`, `4c` | A OITO diz que a dose da Kombi "não cura, faz dormir" (`p8.x.pkombi`), e aqui ela libertava os veteranos sem explicação | "Eles sorriem, mas não viraram": por isso, de perto, a dose acorda |
| médio | `ar.f5`, `ar.o4` | A ficha da Bia dizia "tinta roxa"; nas Partes UM e OITO é magenta | "Tinta magenta" |
| médio | `ci.10`, `mr.2`, `vs.2`, `du.7` | O rádio tratava a Daniela por "o visitante", "ele" | `{o/a}`, `{ele/ela}` |
| médio | `pi.foto`, `q.c1` | "Foto do Dan… de ele bater", errado para a Daniela e para nome trocado. A data também variava: antes de bater ou antes de a porta abrir | "A minha foto", sempre antes de a porta abrir |
| baixo | `sv.b1` | "Ela está usando a Célia": "ela" sem dono | "A Diretoria testa na Célia" |
| baixo | `sv.10` | "Tragam o que imprimiram", e ninguém imprimiu nada | "Imprimam essa ficha… vai servir de prova" (paga em `p12.ju.pf`) |
| baixo | `he.m2` | O Marreta pedia a porta da frente da Torre, por onde quem entra é o Dan | Pede "uma parede só para mim", o que ele recebe (`p12.de.mar1`) |
| baixo | `he.l3` | "Lá de cima", já dentro do helicóptero | "Daqui de cima" |
| baixo | `q.e3` | O porquê entregava a resposta ("quando ela me escolheu") | Fala só dos veteranos |

## Aberto (pede código)
Os textos novos abaixo só entram junto com o código: o teste recusa id sem uso.

1. **Médio. A foto da escola da OITO não paga** · `partes/p09.js:238`. Trocar `yield h.fala(['p9.sv.6', …])` por:
   `const ft = h.hist.resolvidos.includes('p8.escola'); if (ft) yield h.fala('p9.sv.ft'); yield h.fala(['p9.sv.6', 'p9.sv.7', 'p9.sv.8']);`
   No caminho A, depois de `p9.sv.a2`: `if (ft) yield h.fala('p9.sv.fta')`.
   - `p9.sv.ft`, Dan: "A pasta preta no portão da minha escola. Era isto que tinha dentro: eu."
   - `p9.sv.fta`, Célia: "E a pasta do portão… Eu levei você na mão, {querido}, e nem abri."
   - No Quadro (linha 245), com `p8.escola`, mais uma errada: `p9.q.o5` "A Célia no portão da escola, com a pasta preta"; `p9.q.e5` "Ela levou a pasta, mas não escolheu quem ia dentro." O total fica em 8, o máximo do §9.4.
2. **Médio. A DEDUÇÃO da OITO não dá vantagem** (§9.4) · `partes/p09.js:97`. Dinheiro, porque a loja é desta parte e um colete dado se perderia na troca de mapa:
   `if (v.grana === undefined) { const b = h.hist.deducao.includes('p8'); v.grana = b ? 1450 : 800; if (b) h.cartao('p9.x.vant', 'p9.x.vant1', 6); }`
   - `p9.x.vant`: "VANTAGEM DA DEDUÇÃO". `p9.x.vant1`: "Você já sabia como a LA vigia. A Rocha pôs mais $650 na sua conta."
   - A da NOVE já paga na DEZ (`p10.js:106`).
3. **Médio. As frases do teste não estão mais na caderneta** · `menu.js:69` mostra só as últimas 80 falas. O §1.4 manda guardá-las "porque voltam na Parte 9"; a esta altura, as da UM já saíram da lista. Correção dentro da parte, no começo de `chegada` e de `marretaE`: levar as seis para o fim da lista:
   ``const T = ['r1', 'mar', 'cor', 'ves', 'par', 'quefez'].map(k => `p1.te.${k}`); h.hist.falas = [...h.hist.falas.filter(x => !T.includes(x)), ...T];``
   (com crase, para o teste de ids não acusar textos de outra parte). No motor, o melhor é separar a aba por parte.
4. **Médio. Do Marreta ao fim da Duna são 20 a 25 minutos só de combate.** O §9.2 limita cada atividade a 15. A novidade não falta, falta trocar de atividade. Correção: conteúdo 1.
5. **Médio. "Rodada fantasma" não usa o jogador** · `partes/p09.js:162`. São três rotas fixas, e o Dan diz "eu parei do lado do caixote". O roteiro pede os movimentos do próprio Dan. Correção: conteúdo 3.
6. **Baixo. Três fichas plantadas e nunca reconhecidas**: Pipoca (`ar.f1`), Bia (`ar.f5`) e Pardal (`ar.f6`). Depois de `ar.5`: Dan: "Arame na antena, tinta magenta, tremedeira. Eu conheço três dessas crianças." No helicóptero, com o caso feito, Pardal: "'Serve de recruta comum.' É a coisa mais bonita que já escreveram de mim."
7. **Baixo.** Na nota do caminho B, o melhor detalhe ("chama pelo 413 quando dorme") não vira pista; `pi.cobaia` só cita o título.
8. **Baixo.** O bilhete da Célia (C) é opcional e quase não se vê; a dica da Rocha (`mr.cr`) chega 9 s depois. Nada trava.

**Dívida desta parte com a DOZE:** `mr.n3` ("Eu volto para te buscar") e `du.17u`/`17n` prometem o resgate de quem foi recolhido, e a DOZE não cumpre. Já está como alto em `p12-narrativa.md`. As falas daqui ficam: quem deve pagar é a Torre.

## Roteiro, item por item
| Item | Situação |
|---|---|
| Gancho dos "agentes felizes" | tem; continua a ordem ouvida no fim da OITO |
| Veteranos derrubados, dose de perto antes que levantem | tem |
| Mapa que se remonta, com tremor e linhas | tem, nas três rodadas e no corredor |
| Marreta e a parede errada; Vespa e o contrário | tem; as duas flags são gravadas |
| Frase certa entre 3, pelo rádio | tem; falta a consulta (item 3) |
| Duna, difusor, Faísca acorda, "Cobertura nova, criança. De nada." | tem; fala igual; ele é libertado sempre |
| Pardal e Boto | tem; a fala do roteiro está igual |
| Arquivo "RECRUTA 413 — SELEÇÃO", cena, carimbo | tem |
| Caminho B: "CÉLIA A. — cobaia final" | tem |
| Cartão G no servidor | tem, nos três caminhos |
| Os outros recrutas | tem; pago na DOZE |
| Os arquivos de seleção | tem; pago em `p12.ju.fi1` a `fi3` |
| Rodada fantasma, "Ainda é a criança." | tem; sem os movimentos do jogador (item 5) |
| Abertura com o KD de verdade | tem (`kdTeste`) |
| Helicóptero e pergunta do Quadro | tem; as 3 certas saem da história |

**Caminhos**: A (Célia no rádio, na cena do servidor, com escolha, e a bordo), B (cobaia) e C (bilhete, dose, nota) têm falas próprias e batem com a tabela do §2.2. **Cânone**: nenhum uso novo de 1, 7 ou 17; 413 só para o Dan; "a Lisa" escapa uma vez, como o §8 permite; "Lisandra" não aparece; o Veio não é citado. **Plantado e pago**: o sanduíche da câmera (`sv.a1`) volta no diário e na despedida da DOZE; a dívida da Coruja (SEIS) é paga na Duna.

## Teste do chato (Normal, primeira vez, estimado)
| Etapa | Minutos | Leitura |
|---|---|---|
| chegada | 6 a 7 | certa |
| arquivos (caso) | 3 a 4 | curta: ler seis fichas e uma pergunta |
| cidade | 3 a 4 | certa |
| recrutas (caso) | 3 a 5 | certa |
| fantasma (caso) | 4 a 6 | certa |
| marreta | 6 a 8 | certa |
| vespa | 5 a 6 | certa |
| duna | 9 a 11 | certa; a última fase é a mais comum |
| servidor | 4 a 5 | **rápida demais**: a reviravolta da parte só se assiste |
| helicóptero | 4 a 5 | certa |

**Nenhum trecho passa de 15 minutos sem novidade**, mas o combate seguido passa (item 4). História em 37 a 46 min contra 2,5 h do §9.5; casos em 10 a 15 min contra 45.

### Conteúdo proposto
1. **"O turno dos felizes" (+5 min), etapa nova entre `vespa` e `duna`, no mapa `bastidor`.** Para levar o difusor até a Duna, o Dan passa por três portas no meio da troca de turno, sem atirar. O Marreta ou a Vespa, se livre, finge que ainda sorri e o escolta; sem nenhum dos dois, vai o Pardal, de paletó de agente. Em cada porta o rádio pergunta, e o Dan responde como agente feliz. As duas primeiras respostas já foram ouvidas em `ch.7`.
   - Porta 1, Rádio: "Quem é a sua família?" Opções: "Minha mãe." / **"A Diretoria."** / "A Mesa Dourada."
   - Porta 2, Rádio: "Quem é o inimigo?" Opções: "O 413." / **"Quem não sorri."** / "Ninguém."
   - Porta 3, Rádio: "Do que você tem medo?" Opções: "De nada!" / "De altura." / **"O que é medo?"** Quem é feliz esqueceu a palavra, como o Sonâmbulo da DOIS.
   - Errar: "Tom incorreto. Repita sorrindo." A porta repete a pergunta com outra ordem. No segundo erro, um agente vem cheirar o Dan, que fica parado até ele ir embora.
   - Pardal: "Eu estou sorrindo? Não sinto o meu rosto." Marreta: "Eu passei dias assim. É só não pensar em nada. Eu sou bom nisso."
2. **Servidor, "três pastas" (+3 min).** Depois da cena, o Dan mexe no terminal: três pastas, em qualquer ordem, e a conversa com a Célia, a Lia ou o Dan só começa com as três lidas. Assim a pessoa junta a prova de que a vilã também era peça, em vez de ouvir a conclusão.
   - RECRUTA 413: o parecer que hoje o Faísca lê (`sv.6`).
   - PORTARIA, nota: "Dia 9: pizza. Insiste.\nDia 22: chuva. Insiste.\nDia 30: segue o nosso homem. Insiste.\nDia 48: ABRIR." O Dia 30 só entra se o caso do homem de terno foi feito.
   - RECEPÇÃO, nota: "Deixem a ficha na mesa dela, sem remetente.\nEla vai achar que a ideia foi dela.\nL.A."
3. **Fantasma, a terceira gravação é a pessoa de verdade (+1 min).** Durante a segunda tentativa, guardar a posição do jogador a cada 0,6 s, até 20 pontos, em `v.eco` (lista rasa de 40 números, o limite do checkpoint). A terceira rodada toca esse caminho no lugar de `ROTAS[2]`. Com menos de 12 m andados, vale a rota fixa. Dan: "Espera. Isso não é do teste. Isso sou eu, agora há pouco."
4. **Duna, "escolhe a forma" (+2 min).** Antes da última fase, o Faísca pergunta como o Dan quer o mapa, sem relógio: **ponte** (três plataformas de 1 m para atirar do alto), **labirinto** (seis paredes que cortam a Vespa em pedaços) ou **praça** (tudo desce e ninguém tem cobertura). É `S.muda` com três listas. Faísca: "Você manda, eu construo. Ponte, labirinto ou praça?" A fase mais comum vira decisão, e o momento-assinatura cresce.

## Não conferido
Teste de textos e robô (sem terminal neste papel; as linhas trocadas foram medidas só por leitura), legibilidade na tela, dificuldade real das rodadas, som. As correções de código e os conteúdos propostos não foram testados.
