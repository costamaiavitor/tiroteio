# ESTADO — Modo História "O Caso 413"

Memória entre sessões (máximo 150 linhas). O histórico vai para `docs/historia/<id>.md`.

## Onde estamos
- **Fase 0 e Parte UM**: motor, ganchos e a Parte UM de ponta a ponta (primeira versão). Falta fechar a Fase 0 (lista abaixo).
- **Partes 2 a 12**: escritas em paralelo por agentes, cada um só nos seus `partes/pNN.js` e `textos/pNN.js`, pelo `guia-partes.md`.
- **Regra 12 mudada pelo Caio em 21/12/2026**: não esperar ele jogar no fim da 0.7 nem de cada parte; o robô e os revisores jogam. `HIST.duracao` só muda com tempo medido por gente. **Push e merge continuam só com a aprovação explícita dele.**

## Próxima ação exata
1. Receber cada parte: ler o diff, pôr os retratos que faltarem, rodar `historia-textos` e o robô (três caminhos), olhar as fotos, pôr em `PRONTAS` (`js/historia/menu.js`) e fazer o commit.
2. Fase 0, o que falta: `diagnostico.md` (itens do §7 do prompt); testes com jogo de verdade (percurso, teste em Rodadas, KD e abandono, que o robô pula); desempenho das aberturas; perfil na nuvem e trava (0.4, `HIST.bloqueio` fica falso até a Fase 13); teste de ritmo (`HIST.duracao`); ficha do detetive completa (calça, sapato, boné, boneco girando); "Antes, em O Caso 413…"; cartão "Você pulou:"; `HIST.botJogo` igual ao `BOT_DIFF`.
3. Fase 13 (desbloqueios §2.7), 14 (polimento), suíte inteira contra a base, bench, banca final, `relatorio.md` e o pedido de merge.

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

## Falhas que já existem na main (não são da história)
| Teste | Situação |
|---|---|
| `campanha-balanco` › "partida de verdade na Vila" | registrada no prompt e em `docs/zumbi-pro/relatorio.md` §6; ainda não rodada aqui |
| `lore` › "as 4 tabelas do jogo são as da lore.md" | vista em 21/12 nesta worktree, sem código mudado: o jogo tem `ZINT_TERM_TXT['vila-igreja'].base` e o `lore.md` não |
| desempenho do PvP na Arena e "pacote que não chega" do saque | citadas em `docs/zumbi-pro/relatorio.md` §5; confirmar na 0.1 |
| `campanha-zumbis-sanatorio` | 0 de 9 na base: tempo esgotado no clique do `#lbEdit`; rodar sozinho de novo |
| `carga-acoes` › "Arena: as primeiras ações" | falha na base (desempenho) |

A suíte da base ainda está rodando. A suíte inteira ainda não rodou com os ganchos.

## Conferido por cima (detalhe na 0.1)
- `PROTO` = 10. Os nomes `MN_MODOS`, `MX_MODES`, `ctComeca`, `startHost`, `saneSt`, `cleanProf`, `profSave`, `syncBots`, `teamPick`, `BOT_DIFF`, `bindCtxJunto`, `dsIntroStart`, `dsLoadEl`, `dsEndScreen` e `campCliOn` existem no `index.html`. O comportamento de cada um ainda não foi conferido.

## Problemas abertos
- Nenhum da história.

## Decisões
- Branch criada com `--no-track`, para um `git push` distraído não mirar a `main`.
- A falha do `lore` não foi corrigida: é da main e fora do escopo da história.

## Com o Caio
- Aprovar o merge, no fim. A mudança do `firestore.rules` (0.4) quem publica é o Vitor, pelo console.
