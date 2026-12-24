# ESTADO — Modo História "O Caso 413"

Memória entre sessões (máximo 150 linhas). O histórico vai para `docs/historia/<id>.md`.

## Onde estamos
- **Fase 0 e Parte UM**: motor, ganchos e a Parte UM de ponta a ponta (primeira versão). Falta fechar a Fase 0 (lista abaixo).
- **Partes 2 a 12**: escritas em paralelo por agentes, cada um só nos seus `partes/pNN.js` e `textos/pNN.js`, pelo `guia-partes.md`.
- **Regra 12 mudada pelo Caio em 21/12/2026**: não esperar ele jogar no fim da 0.7 nem de cada parte; o robô e os revisores jogam. `HIST.duracao` só muda com tempo medido por gente. **Push e merge**: em 21/12/2026, depois de ler que os dois dependiam do ok dele, o Caio respondeu na própria sessão: "faça independente do meu ok, se não tiver bom eu testo no jogo e peço depiis para voce mudaar". Leitura: não parar para pedir ok, e juntar na `main` **só no fim da Fase 14**, com o portão inteiro cumprido, nenhum achado crítico ou alto aberto e nenhuma falha nova contra a main. Nada de `--force`. Se ele disser o contrário, vale o contrário. `firestore.rules` continua com o Vitor e dependência nova continua fora.

## Próxima ação exata
**RETOMADO em 23/12/2026, 22h15 (Caio, pela orquestração). Sem agentes até ela avisar que o Jarvis liberou a vez.**
- **As cinco situações, etapa por etapa:** fechadas. Defeitos do jogo: as mortes seguidas zeravam quando a etapa guardava de novo no mesmo ponto, e a ajuda não ligava (motor, com prova em `historia-casos`); o Pratinha não percebia quem encostava nele. O resto era o jogador simulado: avançava até a porta dos inimigos (CINCO `leva1`, DOZE `defesa`), não parava para ouvir (ONZE `galeria`), trocava de casa à toa (OITO `escuro`). A antena da CINCO travou 1 vez e passou 3; causa não achada.
- **Dizer no relatório:** no Difícil, com barricada na ladeira, latas no beco e os moradores no fundo, quem avança na `leva1` morre quase sempre; quem segura a posição passa sem morrer.
- **Partidas inteiras, 23/12 22h41:** doze partes no Difícil e no Fácil, 24 de 24 (caminho A, sem robô); CINCO, OITO, ONZE e DOZE de novo no Normal; `historia-motor` 12/12, `historia-casos` 22/22.
- **24/12, madrugada, o Caio dorme:** não perguntar nada, não publicar nada; jogo mudo e sem janela. Pedido novo, na frente do fechamento: **`planos/checkpoints-e-slots.md`** (parte A agora; B só na 13B).
- **Velocidade:** doze partes medidas e `bench.sh` feito (Médio dentro da meta). Baixo: arena, dust e favela 23% a 41% piores com o PC ocupado; repetir com `perf/bench2.sh` e PC calmo. Tranco das aberturas: era a faca montada no meio da cena; agora sai na tela de carregar (`facaPronta`).
- **Suíte inteira terminou em 24/12, 7h39** (`suites/fim24/_resumo.txt`): 100 de 104 arquivos sem falha. `campanha-balanco` e `lore` já falhavam na base. `partida-arma-real`: a `main` falha igual (1 em 3, a espingarda Nova demora a baixar), não é da branch. `protecao-spawn`: resolvido. Com 1.200 voltas por lado e as mesmas sementes, o bot fere 291 (branch) e 294 (`main`) e mata 52 e 44: igual. O teste é que era instável; agora o jogador renasce antes da medida (6 de 6, e continua falhando se a vida do matador some do jogo). **Suíte sem falha nova contra a `main`.** **Bench no Baixo feito (24/12):** arena −9%, dust −3%, favela −10%, 8 medições por lado (`suites/bench24/`); meta de 10% cumprida. Próximo: `memo2h.mjs`, só com aviso. Sem agentes; banca só depois do reset semanal; memória de 2 h só com aviso da orquestração; bench no Baixo um mapa por vez.
- **Passou nesta noite:** `historia-campanhas` 8 de 8 (com duas abas), isolada, motor, menu, atrito, confuso, bloqueio, partida, memoria; `historia-casos` 23 de 23; `historia-volta` UM, SEIS e ONZE; as 12 partes no jogador simulado (a trava da `galeria` foi corrigida depois: 10 de 10 até ela; a ONZE inteira ainda não foi jogada de novo).
- **Próximo passo, nesta ordem:**
  1. FEITO: aviso de "NÃO SALVOU" (`historia-campanhas` 9 de 9; motor, menu, textos e a ONZE inteira passam).
  2. FEITO: suíte inteira, sem falha nova.
  3. **Suíte inteira e depois a memória de 2 h, encadeadas (24/12).** Em segundo plano: `node docs/historia/suites/cadeia.mjs`. Andamento em `suites/cadeia.txt`; suíte em `suites/pos-vazamento/`. A memória só começa se falharem apenas `campanha-balanco` e `lore`, com os mesmos nomes do `fim24`.
     - **Parar tudo (o Caio vai jogar):** criar o arquivo vazio `docs/historia/suites/PAUSA` e esperar `RODANDO` sumir. A suíte espera entre dois arquivos e segue quando `PAUSA` for apagado. A memória fecha o navegador em até 1 min, grava o resumo como PARADA e **não continua sozinha**: apagar `PAUSA` e rodar `MINUTOS=140 node docs/historia/suites/t.mjs docs/historia/suites/memo2h.mjs`.
     - Grava sozinho em `docs/historia/suites/memo24/`: `amostras.jsonl` (cerca de uma por minuto), `falhas.txt` e `resumo.txt`, refeito a cada amostra.
     - Ler: `resumo.txt`. Primeira linha `FIM` = acabou; `EM CURSO` parado há mais de 10 min = foi cortado, e o que está ali vale até aquele ponto. PASSA = menos de 100 MB de crescimento em 2 h, contando da 2ª volta em diante. `falhas.txt` tem que estar vazio.
     - Refazer o resumo das amostras: `node docs/historia/suites/memo-resumo.mjs`. Depois, preencher a linha da memória em `relatorio.md`.
     - **Antes** (`suites/memo24-antes/`, interrompido aos ~52 min por decisão da orquestração): +299 MB/h, +1.011 geometrias/h, +23.903 texturas/h.
     - **Dois vazamentos achados e corrigidos (24/12, `25c5b23`):**
       1. `index.html`, fim do `warmUp`: M4, AWP e M1911 do aquecimento ficavam com o esqueleto na placa, 32 texturas por mapa montado. **Já existia na `main`** (medido: 8 mapas, +256).
       2. `motor.js`, `monta`: os adversários do Teste eram esquecidos com `R.clear()`, sem sair da cena. É da história.
     - Depois, em 3 voltas de 59 mapas: texturas 224, 226, 228; geometrias 382, 406, 422; memória 399, 366, 373 MB. Prova: `tests/historia-vazamento.test.mjs` (falha sem a correção, inclusive confere as armas na mão por pixel).
     - Sobra pequena, da `main`, não mexida: moldes de zumbi e 2 placas de nome por visita a um mapa. Arquivos afetados: 11, 88 testes, sem falha.
  4. Banca com os roteiros de `banca-final.md`, e fechar `relatorio.md`.
- Sem push nem merge sem o Caio.
- **13B em `C:\dev\tiroteio-amigos` (24/12, 16h30):** pronta e provada em navegador (convite pelo menu, 7 de 7 da rede, 12 partes, vagão), `HIST.amigos` desligado. Parte CINCO jogada inteira a dois, 3 vezes completa (`tests/historia-amigos-joga.test.mjs`, 10 min). **Juntada em `modo-historia` às 18h15, só local.** Voltar: branches `volta-historia-24dez` e `volta-amigos-24dez`. Falta sobre o código junto: suíte e memória; **suíte e memória de 2 h só com aviso da orquestração**. 25/12: banca única, relatório, teste do Caio. Testes leves: só `historia-{amigos-espelho,amigos-regras,amigos-sala,amigos-visita,estado,roteiro,textos}`; o resto abre navegador.
- **Decidido sem o Caio (24/12; pela orquestração, ele disse às 16h10 para decidirmos e ver na volta):** o convidado vê a câmera da cena; juntar a 13B ao individual localmente. **Limite registrado, não mexer:** no Teste da UM o convidado só assiste.
- **A resolver no individual:** `historia-joga` (Parte UM) falhou na suíte de 24/12 às 12:08 na etapa `teste`: 400 s sem mudar a marca, que não olha rodada nem placar. Repetir sozinho com o placar à vista antes de culpar jogo ou teste. A cadeia não começa a memória com essa falha.
- **Para o Caio amanhã:** ok para publicar o individual quando fechar; jogar (dificuldade e duração); pedir ao Vitor o `firestore.rules`.

**Situação em 23/12/2026** (o PC desligou às 02:30 e 02:51; a fila recomeçou): lanterna corrigida (cena de dia, corte de câmera e lugar claro). **Parte UM fechada** (`1.md`). **Agora:** desempenho (medir antes e depois), fechar o individual num commit, 13B e Fase 14. Antes disso, em 22/12:
- **Suíte inteira da branch terminou** (sobre `f15fe8f`): duas regressões de verdade, corrigidas no jogo: `controles` (a tecla da caderneta gerava aviso; agora a tecla da história cede sozinha, `bindCede`) e `telas-menu` (o botão História fazia a coluna rolar em 1280x720). Fora isso, só as falhas da base (`campanha-balanco`, `lore`). A suíte inteira roda de novo na Fase 14, sobre o código final.
- **Roupa dos personagens** (`vestir.js`): o jogo sorteava o avatar pelo id e a Célia era um soldado barbudo. Agora sai do retrato, e fica pronta na tela de carregar.
- Cena `envelope` refeita e vista em foto. Roteiros de ataque do hacker e do sênior sem achado aberto; viraram `tests/historia-atrito.test.mjs`.
- **No menu (`PRONTAS`): UM a DOZE, e o bloqueio dos modos ligado** (`34f4e72`, 23/12). NOVE a DOZE provadas nos três caminhos, com robô, morrendo e saindo; banca completa, 1 alto (maré da fonte) corrigido. `historia-volta` volta a cada ponto salvo; `historia-inteira` joga da UM à DOZE nas 18 combinações. Ficou para depois: texto de barra e placa fora de `textos/`, uns números do chefe da DOZE fora de `HIST`, malhas repetidas entre partes, código morto (`void`).
- `historia-robo` ganhou `HIST_MORRE=1` (morre em cada checkpoint) e `HIST_SAI=1` (fecha e continua em cada etapa), para a Fase 13.

**Pedido novo do Caio (22/12, repassado por outra sessão com as palavras dele):** "deixar o jogo leve, jogabilidade confortável e nada de delay ou peso, e o modo história ter a versão multiplayer ou individual; se for multiplayer o KD soma, loot compartilhado e afins; muito cuidado com regressão e sempre usar as skills". Como entra no plano:
- **Leveza e conforto: valem já, em cada parte.** Medir antes de mexer (quadro médio e piores, engasgo, memória por troca de mapa, carga, atraso da tecla). Metas da regra 13 mantidas. Números antes e depois no relatório.
- **Fase 13B, história com amigos: só depois do individual pronto e provado**, em commits próprios, antes da Fase 14. Desenho curto em `docs/historia/planos/13b-amigos.md` antes do código. Atrás da chave `HIST.amigos` (desligada até estar provada com 2 ou mais navegadores, com queda e reconexão).
- **Ordem confirmada pelo Caio (22/12):** "foque primeiro no single player e quando estiver perfeito o single player, foque na multiplayer no modo história". Nada de multiplayer (nem código, nem agente) até o individual fechar: 12 partes provadas sem robô onde ele pula, duas ondas de revisão, zero achado crítico ou alto, desempenho na meta e suíte sem falha nova. Aí, um commit marca o individual fechado, e o multiplayer parte dele, rodando os testes do individual a cada bloco.
- **Muda a regra "nunca abre sala"**: vale só para o individual, onde os testes seguem exigindo zero `Peer`.

1. Fechar as partes pelo portão abaixo, poucas por vez, na ordem do roteiro.
2. Fechar a Fase 0 e a Parte UM (lista em "Problemas abertos").
3. Receber cada parte pelo portão abaixo. As doze estão escritas; a onda 1 começou em 21/12 pelas Partes OITO, DEZ, ONZE e DOZE (`docs/historia/revisoes/`).
4. Fase 13 (desbloqueios §2.7), 14 (polimento), suíte inteira de novo, bench, banca final, `relatorio.md` e o pedido de merge.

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
- **Conferência final (pedido do Caio, repassado em 23/12/2026 por outra sessão)**: só depois de individual, 13B, Fase 14, suíte inteira e banca final encerrados. 20 agentes no individual e 10 no multiplayer, com as skills `game-feel` e `novo-jogo`, no mesmo ritmo econômico. Ler só na hora: `C:\Users\FOFOLINDO\AppData\Local\Claude-Data\claude_pzs8sxrjxfjjc\side-session-notes\local_a57389da-8179-4559-ba70-d2c17ed4e9b3\prompt-conferencia-final.md`.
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
