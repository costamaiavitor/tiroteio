# ESTADO — Modo História "O Caso 413"

Memória entre sessões (máximo 150 linhas). O histórico vai para `docs/historia/<id>.md`.

## Onde estamos
- **Fase 0 e Parte UM**: motor, ganchos e a Parte UM de ponta a ponta (primeira versão). Falta fechar a Fase 0 (lista abaixo).
- **Partes 2 a 12**: escritas em paralelo por agentes, cada um só nos seus `partes/pNN.js` e `textos/pNN.js`, pelo `guia-partes.md`.
- **Regra 12 mudada pelo Caio em 21/12/2026**: não esperar ele jogar no fim da 0.7 nem de cada parte; o robô e os revisores jogam. `HIST.duracao` só muda com tempo medido por gente. **Push e merge**: em 21/12/2026, depois de ler que os dois dependiam do ok dele, o Caio respondeu na própria sessão: "faça independente do meu ok, se não tiver bom eu testo no jogo e peço depiis para voce mudaar". Leitura: não parar para pedir ok, e juntar na `main` **só no fim da Fase 14**, com o portão inteiro cumprido, nenhum achado crítico ou alto aberto e nenhuma falha nova contra a main. Nada de `--force`. Se ele disser o contrário, vale o contrário. `firestore.rules` continua com o Vitor e dependência nova continua fora.

## Próxima ação exata
**Parada de 21/12/2026, 22:55, por limite de uso da conta.** Retomar por aqui:
- `partes/p01.js` (cena `envelope` refeita: janela, chuva, luz que apaga) está sem commit e sem prova: rodar `historia-joga` com `HIST_PARTE=1 HIST_ETAPA=envelope HIST_ATE=quarto HIST_FOTOS=<pasta>`, olhar as fotos e só então commitar.
- Os roteiros de ataque do hacker e do sênior (`hk.mjs`, `senior.mjs`, no scratchpad da sessão) estavam na fila sobre `74dd28c`: sem resultado ainda. Falta também o jurado usuário confuso.
- Segunda passada: ONZE entregue; OITO, NOVE, DEZ, DOZE, DOIS e SETE escritas e esperando prova no navegador (sem relatório final); SEIS parou no limite de turnos; TRÊS, QUATRO e CINCO foram interrompidas no meio: conferir cada achado de `revisoes/` contra o arquivo.
- Às 22:54 as doze partes passavam em `node --check` e `historia-textos`. Só isso está provado nas partes DOIS a DOZE depois da segunda passada; elas seguem fora do git e fora de `PRONTAS`.
- Falta escrever `tests/joga/p02..p07.mjs` (jogador sem robô).

1. **Regressão primeiro**: a suíte inteira com os ganchos roda sozinha assim que a da base escrever `FIM`, num export limpo do último commit (`docs/historia/suites/ramo/`). Comparar com a base **antes de juntar qualquer outra parte**.
2. Fechar a Fase 0 e a Parte UM (lista em "Problemas abertos").
3. Receber cada parte pelo portão abaixo. As doze estão escritas; a onda 1 começou em 21/12 pelas Partes OITO, DEZ, ONZE e DOZE (`docs/historia/revisoes/`).
4. Fase 13 (desbloqueios §2.7), 14 (polimento), suíte inteira de novo, bench, banca final, `relatorio.md` e o pedido de merge.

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

A suíte da base terminou (81 arquivos, `docs/historia/suites/base/_resumo.txt`): só estas falhas. A suíte com os ganchos roda sobre `f15fe8f` (`suites/ramo/_resumo.txt`), um arquivo entre uma prova e outra; em 21/12 às 22:35 tinha 2 arquivos, sem falha.

## Conferido por cima (detalhe na 0.1)
- `PROTO` = 10. Os nomes `MN_MODOS`, `MX_MODES`, `ctComeca`, `startHost`, `saneSt`, `cleanProf`, `profSave`, `syncBots`, `teamPick`, `BOT_DIFF`, `bindCtxJunto`, `dsIntroStart`, `dsLoadEl`, `dsEndScreen` e `campCliOn` existem no `index.html`. O comportamento de cada um ainda não foi conferido.

## Problemas abertos
- **Jogador sem robô** (`tests/historia-joga.test.mjs`, mecânica de cada parte em `tests/joga/pNN.mjs`): a Parte UM inteira passa pelas teclas, com os três casos e o Teste reprovado várias vezes até passar. O de OITO a DOZE está escrito e na fila; o de DOIS a SETE falta escrever.
- **Regressão desconhecida**: a suíte inteira com os ganchos ainda não terminou.
- **Revisão**: motor e Parte UM com a onda 1 corrigida e 3 dos 4 jurados da onda 2 corrigidos (falta o usuário confuso; depois, rodar a banca só nas áreas mexidas). Onda 1 feita em todas as partes de DOIS a DOZE, com zero críticos; os autores estão na segunda passada. Relatórios em `docs/historia/revisoes/`.
- **Parte UM a conferir contra o §5 do prompt**: Desafios do Faísca no Campo de Tiro, fachada da LA, rodadas-surpresa, desbloqueio animado.
- Sem medição: desempenho das aberturas e bench contra a main. `HIST.duracao` só tem a Parte UM, e é estimativa: cerca de 42 min de história e 12 de casos, contra 2 h e 45 min do §9.5. A diferença vai para o relatório final.
- Fotos: `HIST_FOTOS=<pasta>` faz o jogador sem robô fotografar cada etapa (`HIST_TELA`, `HIST_GFX`, `HIST_CONFORTO`). Parte UM vista em 1280 no Baixo; faltam 1920 no Alto, reduzir movimento e daltonismo.

## Decisões
- **Duração (21/12/2026)**: todas as partes ficam abaixo do orçamento do §9.5. Entra só conteúdo com jogo de verdade; nada de encher. A diferença vai para o relatório final.
- **Conta de antes do lançamento** (`HIST.lancamento`, 22/12/2026): fica com todos os modos abertos quando o bloqueio for ligado. Vale a data da conta na nuvem, não o número de partidas. Se o merge sair noutro dia, mudar a data.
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
