# Parte DOZE: relatório do testador

**Estado: parcial.** Só leitura de código até aqui. O jogador sem robô (`tests/joga/p12.mjs`) está escrito e na fila; nenhuma etapa foi provada no navegador ainda.

## Para o autor da segunda passada

Três consertos meus entraram em `js/historia/partes/p12.js` antes do aviso de não editar. Se a sua versão não os tiver, refaça. Nenhum foi provado no navegador.

| Gravidade | Onde | O que a pessoa vê | Causa | Conserto |
|---|---|---|---|---|
| **alto** | `escuro`, sala do leste (`v.s === 2`), `h.regra({ marca })` | Mira no peito do blindado, marca, e ouve o som de erro. | `h.mirando()` traça sem os atores: o ponto cai na parede atrás do agente, a mais de 2,2 m dele. Só marcava quem mirasse no chão ao lado. | `naMira(h)`: o mesmo raio com `h.M.atores.cands()`; vale o agente com `a.id === m.id` e, sem ele, a regra antiga dos 2,2 m. |
| médio | `escuro`, `v.s === 1` e `v.s === 2` | Quem morre ou sai na sala do meio volta na sala do oeste com o relógio do sorriso já correndo, e apanha através da parede. | `h.chegar(E.porta1)` e `h.chegar(E.porta2)` ficavam no fim do bloco anterior, depois do `h.guarda()`; na volta eram pulados. | Os dois `h.chegar` passaram para o começo do bloco seguinte. |
| médio | `chefe` | Quem gasta as balas na casca fica sem munição na fase em que só a cabeça cede, e só sai dali morrendo. | Não havia caixa na Presidência; o arsenal só volta na troca de fase. | `PT.presidencia.caixa: [19, 12]` e `caixa(h, S.caixa)` antes de `projeta`. |

## Defeitos do motor (não editei)

| Gravidade | Onde | O que a pessoa vê | Conserto |
|---|---|---|---|
| **alto** | `contexto.js`, `h.respirar`, com `fere` em `motor.js` | Soltar a tecla na nuvem mata em menos de 2 s a 60 quadros por segundo, em vez de cerca de 12 s, e o dano muda com o FPS. `fere` arredonda para no mínimo 1 por chamada, e `respirar` chama a cada quadro. | Juntar em `M.tosse` e ferir a cada 0,5 s com `HIST.respirar.dano * .5`. |
| médio | `contexto.js`, `h.escolher` com `grave` | A opção 1 é aceita no primeiro toque, sem confirmar: a seleção já nasce nela. | Com `op.grave`, começar com `sel = -1`. |

## Os atalhos do robô, pela leitura

São 31 usos de `h.robo` e 1 de `robo:`. Linhas do arquivo das 22:17. "Passa" quer dizer que o código deixa uma pessoa terminar; a prova pelas teclas ainda falta.

| Linhas | O que o robô pula | Sem robô |
|---|---|---|
| 109, 111, 154, 202 (duas), 234 | munição, conversas e objetos de examinar | Passa: tudo opcional. |
| 120 | espera dos cartões | Passa: Espaço, Enter ou o tempo. |
| 136, 243 | desgaste da porta e da linha de defesa | Passa: zerar volta ao checkpoint do grupo ou da leva. |
| 146 | lanterna na placa | Passa: opcional, repete até ler com luz. |
| 164 | achar o agente que finge | Passa: errar custa vida e repete a rodada. |
| 168 | blindagem dos agentes | Passa só com o conserto da marca (acima). |
| 179, 184, 185, 186 | a virada e as três válvulas | Passa: c0, t0, c1, t1, c2 se ligam nessa ordem, e a saída fica em c2. |
| 193 | ordem dos símbolos | Passa: errar recomeça os quatro; "Deixar para depois" sai. |
| 205 | ordem dos três casos | Passa: qualquer ordem, ou nenhum. |
| 214, 215, 216 | barulhos e o Galdino pego | Passa: os barulhos se repetem; se o pegam, volta ao trecho. |
| 224 | arrumar o quarto | Passa: cada coisa troca de lugar sem limite. |
| 236 (duas), 237 (duas) | casinhas e a peça levada | Passa: errar não gasta nada. |
| 288, 307, 319, 325 | vida do chefe, braço erguido, costas livres e rádio | Passa: as janelas se repetem e a vida tirada fica. |
| 341, 344 | zumbis e a carga da antena | Passa: a carga sobe mesmo longe, mais devagar. |

**Finais:** pela leitura, A, B e C são alcançáveis, com aperto de mão ou recusa. `maoAbenhata` vazio conta como recusa.

**Sair no meio:** nos três casos opcionais não há volta ao patamar sem resolver (já é o M15 de `p08-12-experiencia.md`). Não prende, porque os três têm solução ali dentro.

## Ainda não conferido

Os cenários A, B e C pelas teclas, com 0, 1 e 4 recrutas; morrer e voltar em cada checkpoint. Em especial `lab`, `galdino` e `chefe`: pela leitura têm saída, mas falta a prova.
