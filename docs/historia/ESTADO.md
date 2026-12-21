# ESTADO — Modo História "O Caso 413"

Memória entre sessões (máximo 150 linhas). O histórico vai para `docs/historia/<id>.md`.

## Onde estamos
- **Sub-entrega**: 0.0 (time e worktree) concluída em 21/12/2026. A próxima é a **0.1 Diagnóstico**, ainda não começada.
- **Passo do ciclo (§4 do prompt)**: 1, Retomar.
- **Parada atual (regra 12)**: o Caio abre uma sessão nova em `C:\dev\tiroteio-historia`. Aberta a sessão, a parada está cumprida.

## Próxima ação exata
1. Ler inteiros `C:\dev\tiroteio-notas\historia\prompt-claude-code.md` e `C:\dev\tiroteio-notas\historia\roteiro.md`.
2. Conferir se os agentes do Game Studios carregaram (tabela §3.2). Se faltar algum, usar um agente comum com o arquivo de `.claude/agents/` como papel.
3. Conferir `git log --oneline hist-0.0-inicio..HEAD` e `git status` com este arquivo.
4. Criar a tag local `hist-0.1-inicio` e começar a 0.1:
   - leitura obrigatória da regra 4;
   - suíte inteira na base, um arquivo por vez, com a saída em `docs/historia/suites/`, para fechar a lista de falhas da main;
   - confirmar no jogo aberto (`tests/_jogo.mjs`) cada item do §7 do prompt; as diferenças vão para `docs/historia/diagnostico.md`;
   - `technical-director` e `lead-programmer` escrevem `docs/historia/arquitetura.md`.
5. Seguir direto pela 0.2 até a 0.7, que é a próxima parada.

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
| 0.0 | worktree, agentes, dependências e este arquivo | o commit que criou este arquivo |

## Falhas que já existem na main (não são da história)
| Teste | Situação |
|---|---|
| `campanha-balanco` › "partida de verdade na Vila" | registrada no prompt e em `docs/zumbi-pro/relatorio.md` §6; ainda não rodada aqui |
| `lore` › "as 4 tabelas do jogo são as da lore.md" | vista em 21/12 nesta worktree, sem código mudado: o jogo tem `ZINT_TERM_TXT['vila-igreja'].base` e o `lore.md` não |
| desempenho do PvP na Arena e "pacote que não chega" do saque | citadas em `docs/zumbi-pro/relatorio.md` §5; confirmar na 0.1 |

Rodados na 0.0: `campo-tiro` (5 de 5) e `lore` (9 de 10). A suíte inteira ainda não rodou nesta worktree.

## Conferido por cima (detalhe na 0.1)
- `PROTO` = 10. Os nomes `MN_MODOS`, `MX_MODES`, `ctComeca`, `startHost`, `saneSt`, `cleanProf`, `profSave`, `syncBots`, `teamPick`, `BOT_DIFF`, `bindCtxJunto`, `dsIntroStart`, `dsLoadEl`, `dsEndScreen` e `campCliOn` existem no `index.html`. O comportamento de cada um ainda não foi conferido.

## Problemas abertos
- Nenhum da história.

## Decisões
- Branch criada com `--no-track`, para um `git push` distraído não mirar a `main`.
- A falha do `lore` não foi corrigida: é da main e fora do escopo da história.

## Com o Caio
- Abrir a sessão nova.
- Mais à frente: a mudança do `firestore.rules` (0.4) quem publica é o Vitor, pelo console.
