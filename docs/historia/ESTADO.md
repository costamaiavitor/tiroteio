# ESTADO — Modo História "O Caso 413"

Memória entre sessões (máximo 150 linhas). O histórico vai para `docs/historia/<id>.md`.

## Conserto das legendas (26/12/2026)
- **Defeito no ar desde 743e595:** as legendas de som só apareciam no Fácil, inclusive as que são a pista ou não têm áudio. Travava a DOIS (harmônio, esteira) e a SETE (sino). Conserto: `js/historia/legendas.js` (só cenário com áudio fica restrito) e teste que reprova se uma pista puder sumir.
- **Autorização do Caio (25/12, na conversa):** "Autorizo publicar o conserto das legendas de pista, as correções da Parte 1 e a retirada dos restos do Zumbis, quando todos os testes passarem, com a versão atual guardada para voltar. A trava para contas novas continua adiada. Escolho 1A no prólogo e 2B na passagem para o treino, para a próxima versão." Volta: `743e595`, branch local `volta-antes-legendas`.
- **Provado:** doze partes no Normal, mais UM, DOIS e SETE no Difícil, sem atalho; suíte inteira. Achados e corrigidos na rodada: parede invisível da caixa do Zumbis e convidado que montava o mapa duas vezes.
- **Testes corrigidos, sem afrouxar:** saída da sala na SETE e descida da passarela na QUATRO (jogador simulado), 8 casos na UM, campanha da Vila (concluía etapa no intervalo), quadro das velas; quatro falas do Paciente 9 entraram na `lore.md`.
- **Falha antiga e intermitente, igual em 743e595:** `partida-arma-real` quando o sorteio dá a `nova` a um bot (a arma fica vazia por alguns segundos depois da carga).
- **PC parado deixa os testes em modo de economia** (4x mais lentos, falham por tempo): `suites/ligeiro.ps1`, ligado pelo `t.mjs`.
- **Próxima versão:** `C:\dev\tiroteio-parte2`, branch `historia-parte2` (prólogo 1A, porta 412, DOIS etapa 2). Nada testado; só vai ao ar com um sim novo.

## Onde estamos (25/12/2026, noite)
- **Parte UM nova publicada em 25/12**, com o sim do Caio na conversa ("Autorizo publicar no jogo oficial a Parte 1 nova da história, assim que a conferência rápida passar, com a versão atual guardada para voltar. A trava para contas novas continua adiada."). Volta: `b18e900`, branch local `volta-antes-parte1`.
- **Trava dos modos:** segue adiada (`lancamento` em 2099) até o Caio aprovar o começo.
- Plano e os 11 itens: `planos/comeco-novo.md`. Histórico: `estado-ate-25dez.md`. Trabalho em `C:\dev\tiroteio-amigos`, branch `historia-amigos`.

## Provado antes de publicar
- Parte UM do começo ao fim no jogador simulado, oito casos; doze partes com robô; sete campanhas gravadas na versão anterior abrem no lugar certo.
- Campanhas, menu, casos, motor, bloqueio, isolada, vazamento, volta, atrito, confuso, textos; amigos (rede, sala, visita, menu, regras, partes); mata-mata, partida em rodadas, zumbis: sem falha. Três testes mudaram porque o pedido mudou: aviso de salvo uma vez por etapa e casos na aba Casos.
- Quadros por segundo no bairro, 1920x1080, antes e agora: RTX 4050 Médio 670 e 270, Alto 220–330 e 160–220; Intel integrada Baixo 168 e 148, Médio 110 e 85.
- Andando pelo bairro (`suites/comeco/anda.mjs`, duas voltas): RTX Médio pior trecho 171 (esquina da vila), um quadro acima de 33 ms, na largada; Alto 143 (feira e volta do comércio), quatro quadros acima. Integrada Médio pior 61 (praça) e 66 (volta da Vila dos Varais, cerca de 25 quadros acima de 33 ms por passada, tranco pequeno que se repete: **investigar**); Baixo pior 90.
- A OITO não usa o bairro novo. Na DOZE, só a última cena (`ultima`, sem combate): RTX Médio 567 e 313; integrada 122 e 93. Vista em imagem.
- Memória em 36 trocas de mapa: 186 MB antes, 200 MB agora, sem subir.

## Próxima ação exata
1. **O que o Caio disser depois de jogar vem na frente.**
2. Não testado: jogada à mão no Fácil e no Difícil, som ouvido por gente, memória longa, os oito casos com um convidado, revisão de quem não fez.
3. Ver em imagem: perseguição do guarda-chuva e cartão no chão, corrida até o banco, vassoura.
4. O jogador simulado às vezes fica até 3 min sem fechar nada no bairro: descobrir onde se perde.
5. Fechada a UM: uma página do que aprendi, e só então a Parte DOIS. `pintaChao` e `juntaPlacas` (`mapa.js`) servem para as outras partes.

## Agora (22/12, depois da pausa)
- **Economia pedida pelo Caio**: "peça que seja uma economia bem efetiva para durar as 5 horas de seção"; "Agentes apenas se uma skill utilizar mas se for por conta própria não use mesmo". Uma parte por vez, nesta sessão, saída filtrada. Os onze agentes autores foram parados; o trabalho deles está na árvore, sem commit.
- **Motor** (`atores.js`, prova `historia-atores` 4/4, reprova o motor antigo): amigo com posto não cai da laje; amigo bate 30% com o jogador armado parado há 10 s; zumbi larga alvo inalcançável.
- **Bateria** `suites/bateria.sh <saída> <partes>`: robô, morrer, sair e jogador sem robô, só resumo.
- **Relatório de cada parte**: `docs/historia/1.md` a `12.md`.
- **SETE** (`6a71376`), **NOVE** (`c40e296`) e **DEZ** (`092afe8`) provadas nos três caminhos. NOVE: a segunda onda da duna travou 1 vez no C, causa não achada; depois passou no navegador e 18 de 18 fora dele. **ONZE**: robô, morrer e sair passam; refúgio, altar e fonte paravam por erro do jogador simulado (lia o nome da família na lista escondida e digitava sempre o mesmo), corrigido em `tests/joga/p11.mjs`; a galeria parou 1 vez no B, em prova de novo. **DOZE**: as quatro provas do caminho padrão passam; faltam A, B e C.
- **Banca em DOIS, TRÊS e QUATRO (22/12)**: aprovadas com ressalvas; altos de progresso corrigidos (lista em `2.md`, `3.md`, `4.md`; prova em `tests/historia-casos.test.mjs`). Ficou para depois: `calma`/`abre` copiadas em dez partes, código morto da TRÊS, tiro do `brigao` igual ao de `atores.js`, recibo de XP só no navegador, jogador simulado no Fácil/Difícil e que não receba respostas prontas.
- **Duração (estimativa, não medida):** as doze somam 11,4 h de história e 3,6 h de casos em `HIST.duracao`; o roteiro §9.5 pede 31 h e 10,75 h. O roteiro proíbe encher linguiça: fica como está e vai dito ao Caio no relatório.
- Erros reais do jogo achados pelo jogador sem robô: DOIS, telhado da Padaria entalava e a Lia ficava atrás do moinho na estátua; SETE, o objetivo das placas ficava preso na tela depois das cinco (escrevia por cima do da Madame Vidro).
- O jogador simulado mira na cabeça desenhada (`api.zBoxes`), não em cima do pé: Congelado que parou andando fica inclinado.
- **CINCO** corrigida (detalhe em `docs/historia/5.md`). Falta: banca de novo só nas áreas mexidas; o jogador simulado ainda recebe pronto o código da escada. Já no menu.
- Motor (`63e228d`): aliado que não é essencial agora cai (SETE a DOZE: ver nas partidas sem robô se pesa); mais de 12 vivos vira ERRO; peça que brilha não estoura o bloom (`9934741`).

## Portão de cada parte (só depois disto entra em `PRONTAS`, `js/historia/menu.js`)
1. Ler o diff e conferir item por item com a lista da parte no §5 do prompt e no roteiro; o que faltar é escrito ou fica anotado aqui.
2. `historia-textos` e o robô nos três caminhos (prova só etapas, textos e caminho a pé).
3. **Cada `h.robo` da parte tem de ser provado sem robô**, um a um (lista: `grep -n "h.robo"`). Foi assim que apareceu uma trava real: a granada fora dos mapas de zumbi não avisava a história, e o Percurso não tinha como passar do trecho 5. **Prova à parte do que o robô pula**: cada luta e desafio jogado por jogador simulado com as teclas do jogo; cada partida real com bots; cada cena, abertura e momento-assinatura em sequência de fotos olhadas.
4. **Onda 1** (§4.6): `qa-tester`, `ux-designer`, `accessibility-specialist`, `performance-analyst`, `narrative-director` (teste do chato) e `security-engineer` se mexer em perfil ou nuvem.
5. **Onda 2**: `banca-revisao` sobre `git diff hist-<parte>-inicio..HEAD`, dividida por área. Achado confirmado no código, corrigido, e a área rodada de novo.
6. Linhas da parte em `HIST.duracao`, relatório em `docs/historia/<parte>.md`, commit.

O Caio dispensou jogar no fim das partes; a revisão continua obrigatória.

## Como testar
- `node docs/historia/suites/t.mjs <arquivo…>`: fila de um navegador por vez (pausa a suíte da base enquanto roda).
- Limite por arquivo em `t.mjs`: 25 min (`MINUTOS`). Com outro programa pesado aberto, 9 não bastavam.
- Suíte da base (código de `c0f6fd2`): resumo em `docs/historia/suites/base/_resumo.txt`, termina com `FIM`.
- Robô: `HIST_PARTE`, `HIST_ETAPA`, `HIST_CENARIO`. Ele pula luta, cena, abertura e partida real: isso precisa de prova à parte.

## Ambiente
- Branch `modo-historia`, sem upstream, criada de `origin/main` em `c5757d1` (21/12/2026).
- `node_modules` instalado com `pnpm install --frozen-lockfile` (só o Playwright 1.63.0, do lockfile).
- `.claude/agents`: os 49 agentes do Game Studios, copiados sem mudança; nada além deles.
- `.claude/` e `docs/historia/suites/` estão no `info/exclude` do clone principal (vale para todas as worktrees).
- O clone `C:\dev\tiroteio` tem a `main` local atrasada: usar sempre `origin/main`.
- `core.autocrlf=true`: os arquivos ficam em CRLF no disco e LF no git. Teste que lê fonte precisa normalizar `\r\n`.

## Fatias feitas
| Sub-entrega | O que | Commit |
|---|---|---|
| 0.0 | worktree, agentes, dependências e este arquivo | `c0f6fd2` |
| 0.2 | ganchos no jogo e o motor | `6d70ba8` |
| 0.3 a 0.7 | Parte UM do começo ao fim, primeira versão | `4659dce` |
| 0.2 e guia | nascimento de cada mapa, regime de zumbi provado, guia das partes | `897382b` |
| 0.4 e 0.5 | ficha completa, recapitulação, desbloqueio (desligado) e provas da Fase 0 | `ed2ff11` |

Tags locais `hist-<id>-inicio`: 0.3 a 0.7 e 1 em `6d70ba8`, 2 a 7 em `897382b`, 8 a 12 em `ed2ff11`. Foram criadas depois do começo, no commit de onde cada trabalho partiu; as Partes 2 a 7 têm uma tag por parte, não por a/b/c, porque cada uma é escrita inteira.

## Falhas que já existem na main (não são da história)
| Teste | Situação |
|---|---|
| `campanha-balanco` › "partida de verdade na Vila" | falha na base; já registrada no prompt e em `docs/zumbi-pro/relatorio.md` §6 |
| `lore` › "as 4 tabelas do jogo são as da lore.md" | vista em 21/12 nesta worktree, sem código mudado: o jogo tem `ZINT_TERM_TXT['vila-igreja'].base` e o `lore.md` não |
| desempenho do PvP na Arena e "pacote que não chega" do saque | citadas em `docs/zumbi-pro/relatorio.md` §5; confirmar na 0.1 |
| `campanha-zumbis-sanatorio` | 0 de 9 na base: tempo esgotado no clique do `#lbEdit`; rodar sozinho de novo |
| `carga-acoes` › "Arena: as primeiras ações" | falha na base (desempenho) |

A suíte da base terminou com só estas falhas (81 arquivos).

## Conferido por cima (detalhe na 0.1)
- `PROTO` = 10. Os nomes `MN_MODOS`, `MX_MODES`, `ctComeca`, `startHost`, `saneSt`, `cleanProf`, `profSave`, `syncBots`, `teamPick`, `BOT_DIFF`, `bindCtxJunto`, `dsIntroStart`, `dsLoadEl`, `dsEndScreen` e `campCliOn` existem no `index.html`. O comportamento de cada um ainda não foi conferido.

## Problemas abertos
- **Jogador sem robô** (`tests/historia-joga.test.mjs`, mecânica em `tests/joga/pNN.mjs`): as doze partes passam pelas teclas nos três caminhos. Só no Normal; falta Fácil e Difícil.
- **Revisão**: motor e Parte UM com as ondas 1 e 2 corrigidas e a banca repetida nas áreas mexidas (22/12): 1 alto (`h.trava` não travava desde `26f27f5`, em todas as partes) e 4 baixos, todos corrigidos e com teste. O que foi conferido nas Partes DOIS a DOZE entre `26f27f5` e essa correção, em etapa com `h.trava`/`h.senta`, tem de rodar de novo. Onda 1 feita de DOIS a DOZE, com zero críticos; autores na segunda passada. Relatórios em `docs/historia/revisoes/`.
- **Parte UM contra o §5 do prompt**: desafios do Faísca, fachada da LA, rodadas-surpresa e desbloqueio animado conferidos no código. Memória: igual depois de 5 trocas de etapa e de mapa (`historia-memoria` 2/2).
- Sem medição: desempenho das aberturas e bench contra a main. `HIST.duracao` só tem a Parte UM, e é estimativa: cerca de 42 min de história e 12 de casos, contra 2 h e 45 min do §9.5. A diferença vai para o relatório final.
- Fotos: `HIST_FOTOS=<pasta>` (`HIST_TELA`, `HIST_GFX`, `HIST_CONFORTO`). Parte UM vista inteira no Alto e com reduzir movimento e daltonismo.

## Decisões
- **Conferência final (pedido do Caio, repassado em 23/12/2026 por outra sessão)**: só depois de individual, 13B, Fase 14, suíte inteira e banca final encerrados. 20 agentes no individual e 10 no multiplayer, com as skills `game-feel` e `novo-jogo`, no mesmo ritmo econômico. Ler só na hora: `(pasta local da sessão, fora do repositório)`.
- **Publicar o individual antes do modo com amigos (23/12/2026)**: ofereci ao Caio "publicar o individual quando ele fechar e deixar o modo com amigos para depois" e ele respondeu "pois faça". Leitura, dita a ele: push e merge do individual quando o portão inteiro passar (suíte sem falha nova contra a main, bench, banca final sem crítico ou alto, `relatorio.md`), nunca `--force`; mudar `HIST.lancamento` para a data do merge. A 13B vem depois, em outra entrega.
- **Duração (21/12/2026)**: todas as partes ficam abaixo do orçamento do §9.5. Entra só conteúdo com jogo de verdade; nada de encher. A diferença vai para o relatório final.
- **Conta de antes do lançamento** (`HIST.lancamento`, 22/12/2026): fica com todos os modos abertos quando o bloqueio for ligado. Vale a data da conta na nuvem, não o número de partidas. Se o merge sair noutro dia, mudar a data.
- **Trocar de conta no meio de uma parte**: o prêmio nunca vai para a conta errada nem sai duas vezes; quem troca exatamente no fim da parte fica sem aquele XP. Limite aceito.
- **Trancos no começo da Parte UM (perfil do processador, 23/12, `suites/tranco.mjs`)**: nenhum vem da história. São da base, uma vez por abertura da página: armas em voxel (`vx*`), mãos (`maoBuild`, 240 ms), sons (`sampGrave`) e a pré-carga (`thPump`/`arVox`, 250 ms). Mudar mexe nos outros modos: vira sugestão no relatório. Falta olhar os das outras partes (TRÊS `refeitorio` 265 ms, `fuga` 168 ms).
- **Medir velocidade só na tomada e com o PC livre** (`folga`): na bateria a placa é segurada e o número sai falso. O PC caiu sozinho em 22/12 17:07, 23/12 02:30 e 14:10; a bateria de medidas retoma de onde parou.
- **Prêmio da história em dois aparelhos**: o recibo mora no navegador até o `firestore.rules` novo ser publicado, então um segundo aparelho pode receber de novo. Limite aceito.
- **Noite de 21/12/2026**: o Caio mandou seguir até o fim sem perguntar; toda dúvida é decidida pelo roteiro e registrada aqui.
- **Nova História+** (Fase 13): botão na capa depois da DOZE; volta à Parte UM com os veteranos sempre no máximo (`ngPlus`), sem descer de nível, mas com a garantia de passar na segunda derrota. Modos, recompensas, cartões, fitas, trajes e medalhas ficam.
- **Trajes** (Distintivo Dourado, Detetive de Gatos, Agência 413): mudam a cor da roupa do detetive, escolhidos na ficha; a roupa escolhida na ficha continua guardada.
- **Cartão de desbloqueio**: aparece no fim da parte só com o bloqueio ligado, com conta e na primeira vitória; o da Parte UM explica as teclas das Rodadas.
- `biblia_terror.md` (cerca de 450 KB): li até a linha 140. Na onda 1 das Partes DOIS e TRÊS, o `narrative-director` tem de ler a Vila (140 a 758) e o Sanatório (759 a 1976) inteiros e procurar contradições.
- No Fácil, o que dá para usar ganha losango e distância na tela (§2.1); nas outras dificuldades, nada aparece.
- O aquecimento do Teste ensina loja, plantar, desarmar e placar, cada passo com limite de tempo para nunca prender.
- Branch criada com `--no-track`, para um `git push` distraído não mirar a `main`.
- A falha do `lore` não foi corrigida: é da main e fora do escopo da história.

## Com o Caio
- Testar no jogo e dizer o que mudar. A mudança do `firestore.rules` (0.4) quem publica é o Vitor, pelo console.
- **Teste do Caio (24/12, 18h25):** cópia congelada da d0781e2 em `C:\dev\dangun-teste` (fora do git), porta 8413, só neste PC, amigos ligado e conta desligada só nela. Três atalhos na área de trabalho: `Dan Gun - teste`, `- amigo` (outro perfil do Chrome) e `- partes` (abre qualquer parte, gravação própria). Correção no jogo não chega lá sozinha: refazer a cópia.

## Revisão de fora da Parte UM (25/12), corrigida só no código
Nota do revisor para "vontade de continuar": 7 de 10. **As correções não foram testadas nem publicadas**: rodar `historia-textos`, `historia-casos`, `historia-confuso` e a parte inteira quando o PC voltar.
- Corrigido: homem de terno já na rua antes do caso e sem fala que o entrega; objetivo muda depois da primeira recusa; bicicleta não se resolve pelo menu nem sem ouvir dois suspeitos; Zuleide sem contradição; pista do coreto; cores do varal escondidas no Difícil; luz sem a resposta no objetivo; conta dos gatos; falas da Bia, do Tonhão, do Tião e do Galdino; distância das conversas entre moradores.
- Construído, também **por testar**: no pão, um caminho falso de chinelo até a praça (Normal e Difícil), a tábua solta nos fundos e a pergunta "por onde entra?"; na luz, Seu Tonhão como suspeito e a acusação ao Seu Valter (2, 3 ou 4 nomes por dificuldade). Errar explica o fato que desmente e deixa tentar de novo. Ver em imagem: pegadas, buraco e tábua.
- Trancos na Vila dos Varais (integrada): **sem correção**. No Médio andar ali não redesenha sombra, e no Baixo, sem sombra nenhuma, o trecho também é dos mais lentos. Suspeitas: chão pintado visto de raspão ou enfeites juntados no mapa inteiro. `suites/comeco/trava.mjs` desliga uma peça por vez; rodar antes de mexer.
- Esperam o Caio: prólogo e o trecho entre o saguão e o treino (duas ideias de cada no fim de `planos/comeco-novo.md`). Depois: repetição de "lavanda e metal", carimbo "resolvido" no rádio, provérbios demais.
- Não mexer: casa vazia, confissão da Bia, finais do Valter e do Tião.
