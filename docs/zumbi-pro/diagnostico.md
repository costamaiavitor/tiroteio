# Diagnóstico do modo zumbi (Fase 0 do zumbi-pro)

Escopo: só o modo zumbi (Sanatório e Vila, as 4 dificuldades, objetivos do mapa e clássico). PvP, Rodadas e Mata-mata ficaram de fora.
Base: `origin/main` em 20/12/2026 (worktree de comparação `C:\dev\tiroteio-base`, sem edição).

## Como foi feito

1. **Suíte da main**: os 412 testes com o modo zumbi, um arquivo por vez (`--test-concurrency=1`). Na main, **410 passam e 2 falham**, e nenhuma das duas falhas é do zumbi:
   - "Arena: as primeiras ações… não compilam programa" (desempenho do PvP);
   - "saque-pacote: pacote que não chega" (rede do PvP).
   As duas continuam iguais na branch, e o relatório final as conta à parte.
2. **Robô de partida** (Playwright headless, `tiroteio-notas/pro/robo/jogar.mjs`): joga sozinho até a rodada 20, comprando portas, armas, bebidas e caixa. Rodou nas 3 primeiras dificuldades dos dois mapas e em 2 partidas pela rede, host + clientes (`rede2.mjs`).
3. **Quatro revisores**, só de leitura, cada um com um foco:
   - A: combate e economia, com a tabela de tempo para matar por arma, dificuldade e rodada;
   - B: missões, como designer;
   - C: testador;
   - D: código e desempenho.

## O que o robô mostrou na main

| Mapa · dificuldade | Rodada final | Observação |
|---|---|---|
| Sanatório · Fácil | 21 | sem travar |
| Sanatório · Normal | **14, parado** | a rodada não acabava: o Pregador fugia com os últimos zumbis (corrigido em F1-10) |
| Sanatório · Difícil | 21 | sem travar |
| Vila · Fácil, Normal, Difícil | 21 | sem travar; o robô não faz as missões, então a etapa fica na I |

O robô não teve erro de JavaScript em nenhuma partida. A rede com host + 3 jogadores ficou coberta pelos testes `objetivos-rede`.

## Achados e o que aconteceu com cada um

Legenda: **feito** (corrigido na branch, com teste), **mantido** (decisão de deixar como está, explicada no relatório) e **com o Caio** (muda o jogo o bastante para ele decidir).

### Quebra a partida

| Achado | Revisor | Situação |
|---|---|---|
| Rodada sem fim quando o Carniceiro ou o cão não acham lugar no anel (time num canto fechado) | C 1.1 | feito (F1-01: nasce numa janela ou ponto de subida) |
| Pregador entre os últimos da rodada foge para sempre | robô | feito (F1-10) |
| Uma etapa numa área não comprada (Farol, Mina velha) trava o resto do mapa | B A3 | feito: a secundária não feita fica para trás na rodada da etapa seguinte |
| Arma pronta no Pack-a-Punch some em 15 s sem devolução, e quem está caído não pega | A C2 | feito (F1-02) |

### Atrapalha (perde progresso, dessincroniza, regra errada)

| Achado | Revisor | Situação |
|---|---|---|
| Reconectar apaga bebidas, Juggernog, Bowie e a arma do PaP; quem caiu e volta perde as armas devolvidas | C 2.1, 2.2 | feito (F1-04) |
| Quick Revive em dupla: o parceiro sai e quem está caído perde na hora | C 2.3 | feito |
| Max Ammo no cliente dá granada HE a quem usa Semtex | C 2.5 | feito |
| Preços da Caixa, do Quick Revive solo e da munição duplicados entre cliente e host | C 2.4 | feito (`ZBAL.precos`); os **raios** de uso continuam copiados (ver "Ficou registrado") |
| "Segurar" contava através da parede e fora da sala do título | B A1 | feito (F1-08) |
| Na Vila, a etapa que acaba no intervalo não liberava a seguinte | B M1 | feito (F1-09) |
| `ler` apagava as leituras antigas do terminal (contagem do final completo) | B B1 | feito |
| Escopeta com o gatilho segurado parava a recarga no primeiro cartucho | A A1 | feito |
| Pistolas Duplas: só a da direita enchia; com Double Tap o host recusava tiros | A M1, M2 | feito (F2-03, F2-05) |
| Clique perdido no fim da recarga; recarga começando durante o saque | A B1, B2 | feito (F2-01, F2-02) |
| Um bago de escopeta na cabeça fazia o tiro inteiro valer como na cabeça | A M7 | feito (F2-04) |
| Folga fixa de 10% no teto de dano, menor que a dos acessórios | A M8 | feito (F2-06) |
| Quem entra no meio vê a Caixa começar a roleta do zero | C 3.1 | feito (PROTO 10) |
| Recomeço com a vida mostrada baixa (vinheta vermelha) e sem a seta da Caixa | D 3 | feito |
| Material do anel do Carniceiro dividido entre todos | D 4 | feito |
| Nuke e Carpinteiro dão pontos a quem está morto | C 2.6 | mantido (como no CoD, todos ganham) |

### Balanceamento (detalhes e números em `armas.md`)

| Achado | Situação |
|---|---|
| Mustang & Sally (M1911 PaP) melhor que quase tudo, por 5000 | feito (área 700 em 2,5 m para 300 em 2 m) |
| PaP 2 e 3 nas maravilhas só davam munição | feito (crescem nos níveis 2 e 3) |
| Sem abertura de mira na rajada; "coice" só no desenho | feito (abertura no zumbi + coice curto de câmera por peso, sem ele com "reduzir movimento") |
| Galil e FAL na parede por 1500 acima da Caixa | Galil a 2000; FAL **mantido** em 1500 (é a arma de parede de papel próprio, semiautomática) |
| ~29% da Caixa pior que a MP40 da parede; ursinho a 30% depois do 3º giro | feito (pesos lidos de W; ursinho 4 giros livres e 10/15/20/30%) |
| Python fraca; Ray Gun sem queda com a distância | feito (Python 260; Ray Gun cai um pouco) |
| Bowie mata com um golpe até a rodada 11 | feito (750) |
| PaP: custo e munição iguais em todo nível | feito (`ZBAL.pap`) |
| Host não confere a munição do cliente | **mantido como risco** (mudaria a rede inteira; anotado) |

### Missões (designer)

As 5 secundárias eram todas "ler e segurar" e não davam nada. A Fase 3 fez as 5 propostas do revisor B:
- caça: Mina velha;
- sequência: Igreja;
- objeto com operador: Farol;
- achar e montar: Necrotério;
- escolta: Ala Psiquiátrica.

A Fase 3 também incluiu a recompensa por etapa, a falha justa (o segurar desce devagar e a escolta retoma do último terço) e a secundária que fica para trás. Ver `relatorio.md`.

Os achados de missão que ficaram para o Caio decidir:
- M2: a porta dizer o destino ("Abrir porta: Necrotério"). Pode contar como dica fora do Fácil.
- M3: a chave do Laboratório só tira a trava; a porta continua paga.
- M5: um jogador pode levar as 3 peças de uma vez. Mantido.

### Código e desempenho

| Achado | Situação |
|---|---|
| HUD refazia o `innerHTML` a cada quadro com marcador na tela | feito (pool de `span`) |
| Foto de rede dos zumbis com array e `join()` por zumbi a 20 Hz | feito (mesma saída na rede, conferida pela referência do clássico) |
| Números soltos (cão, Carniceiro, drops, nuvem do Tóxico) | feito (`ZBAL.cao/carniceiro/drops/toxico`). O teto de velocidade do Normal estava **acima** do cão (6,1 × 5,8) e foi corrigido |
| Texto da dificuldade repetia números de outro lugar | feito (teste prende o texto aos números) |
| `zBuildWalk` refaz a grade inteira ao abrir porta | registrado: o índice de colisão é compartilhado com o PvP, fora do escopo |
| Histórico `z.ph` com objeto novo por zumbi a cada 50 ms; lixo por tiro em `zCands` | registrado (ganho pequeno com o teto de 30 vivos, mexe em leitores sensíveis) |

## Ficou registrado, sem mudança

- Raios de uso copiados entre o cliente (`zInteract`) e o host (`srvZUse`). Hoje o host tem 0,6–0,8 m de folga e funciona. Unificar mexe na rede inteira.
- Separação O(n²) dos zumbis: cabe com 30 vivos.
- Efeitos que dependem do FPS (`updateFx`): são compartilhados com o PvP.
