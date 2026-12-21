# Armas do modo zumbi: antes e depois (zumbi-pro)

Números medidos **dentro do jogo** (`tiroteio-notas/pro/robo/ttk.mjs`: lê `W`, o `ZBAL` e a vida do zumbi comum que nasce em cada rodada), na `main` (antes) e na branch `zumbi-pro` (depois).

Modelo do cálculo, igual nas duas colunas: 10 m (escopetas a 5 m, todos os bagos acertando), queda `rm^(d/10)`, primeiro tiro em t = 0, recarga inteira quando o pente esvazia, semiautomática no máximo a 7 cliques/s, sem bebidas e sem acessórios, dano em área somado no alvo. TTK = `tiros/segundos` no **corpo** (a cabeça está em `ttk-*.json`). DPS = dano por segundo mantido (com a recarga). Preço de parede no Sanatório; caixa = peso no sorteio.

## Vida do zumbi comum (Fácil / Normal / Difícil)

| Rodada | Fácil | Normal | Difícil |
|---|---|---|---|
| 1 | 88 | 113 | 132 |
| 5 | 343 | 440 | 613 |
| 10 | 681 | 875 | 1264 |
| 15 | 1096 | 1409 | 2035 |
| 20 | 1764 | 2268 | 3276 |

## Papéis

- **Curta** (escopetas: Olympia, Stakeout, SPAS-12, Trench, HS-10, KS-23): muito dano por tiro, queda forte com a distância (`rm` 0,6 a 0,7).
- **Média** (submetralhadoras e fuzis): SMG com queda maior (0,8 a 0,88) e mais cadência; fuzil com queda pequena (0,95).
- **Longa** (Dragunov, PSG1, L96, Kar98k, M14, FAL): quase sem queda, um tiro na cabeça vale muito.
- **Multidão**: metralhadoras (MG42, HK21, RPK, Stoner) com pente grande e, desde a zumbi-pro, mira que abre na rajada; explosivos (LAW, China Lake, Besta) com área; maravilhas (Ray Gun, Mark II, Wunderwaffe, Arma Trovão, Winter's Howl).

## O que mudou (tudo no `zumbi_config.js`)

| Mudança | Antes | Depois | Por quê |
|---|---|---|---|
| Mustang & Sally (M1911 PaP), área | 700 em 2,5 m | 300 em 2 m | era a melhor arma do jogo fora as maravilhas, saindo da pistola inicial por 5000 |
| Python | 180 de dano, 36 de reserva, peso 6 | 260, 48, peso 4 | revólver abaixo da M14 de 500 |
| B23R | 70 de dano | 90 | a pior da Caixa |
| Ray Gun, queda | 1 (nenhuma) | 0,97 | também era a melhor de longe |
| Pesos da Caixa (CZ75, Five-seven, C96, PM63 / Spectre, Uzi, Kiparis) | 6 | 3 / 4 | ~1 em 3 giros dava arma pior que a MP40 da parede; o `ajuste` do ZBAL nem chegava aos pesos (o sorteio lia a tabela crua) |
| Galil na parede | 1500 | 2000 | ganhava de 30 das 43 armas da Caixa |
| Pack-a-Punch, custo dos níveis | 5000 / 10000 / 20000 | 5000 / 8000 / 15000 | o nível 3 custava 6× mais por ponto de ganho que o 1 |
| Munição de arma com PaP | 4500 em qualquer nível | 2500 / 3500 / 4500 | a M14 PaP pagava 9× o preço da arma |
| Wunderwaffe PaP II / III | corrente igual ao nível 1 (14 saltos, 8 m) | 18 / 9 m e 22 / 10 m | os níveis 2 e 3 não davam nada |
| Arma Trovão PaP II / III | cone de 18 m nos três | 21 m / 24 m | idem |
| Ursinho | 3 giros livres, 30% em todo giro | 4 livres, 10 / 15 / 20 / 30% | a Caixa mudava ~3,6 vezes antes de dar uma maravilha |
| Faca Bowie | 1000 por golpe | 750 | um golpe até a rodada 11 do Normal (agora até a 9) |
| Rajada das automáticas | mira não abria no zumbi | abre por tiro seguido (SMG 0,0012, LMG 0,0015, outras 0,0008; teto 8 tiros) | a MG42 acertava a cabeça de qualquer distância sem custo |
| Coice de câmera | nenhum (só o modelo na mão) | por peso da arma, com teto e desligado em "reduzir movimento" | peso distinto entre pistola, SMG, escopeta e precisão |

## Tabela das armas base (Normal)

| Arma | Papel | Versão | Dano | Intervalo (s) | Pente + reserva | Recarga (s) | Parede | Caixa | DPS | TTK R1 | TTK R10 | TTK R20 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Wunderwaffe DG-2 | longa | igual | 50000 | 1,1 | 3 + 9 | 3,6 | – | 1,2 | 21739 | 1/0 | 1/0 | 1/0 |
| Ray Gun | multidão (explosivo) | antes | 1000 + 300 área | 0,3 | 20 + 160 | 2,7 | – | 4 | 2989 | 1/0 | 1/0 | 2/0,3 |
| | | **depois** | 1000 + 300 área | 0,3 | 20 + 160 | 2,7 | – | 4 | 2920 | 1/0 | 1/0 | 2/0,3 |
| Ray Gun Mark II | longa | igual | 700 | 0,38 | 21 + 168 | 2,6 | – | 2 | 1389 | 1/0 | 2/0,38 | 4/1,14 |
| Winter's Howl | média/longa | igual | 1100 | 0,35 | 6 + 36 | 2,6 | – | 1,2 | 1334 | 1/0 | 1/0 | 3/0,7 |
| MG42 | multidão (LMG) | igual | 80 | 0,05 | 125 + 500 | 5 | – | 5 | 844 | 2/0,05 | 12/0,55 | 30/1,45 |
| PSG1 | longa | igual | 500 | 0,3 | 10 + 50 | 3 | – | 5 | 833 | 1/0 | 2/0,3 | 5/1,2 |
| Dragunov | longa | igual | 450 | 0,25 | 10 + 40 | 3,2 | 2000 | 5 | 789 | 1/0 | 2/0,25 | 6/1,25 |
| HK21 | multidão (LMG) | igual | 110 | 0,1 | 125 + 500 | 5 | 2500 | 6 | 746 | 2/0,1 | 9/0,8 | 22/2,1 |
| SPAS-12 | curta | igual | 90×8 | 0,35 | 8 + 32 | 3,5 | 1500 | 6 | 737 | 1/0 | 2/0,35 | 4/1,05 |
| Stoner63 | multidão (LMG) | igual | 100 | 0,08 | 75 + 375 | 4,2 | – | 5 | 699 | 2/0,08 | 10/0,72 | 24/1,84 |
| RPK | multidão (LMG) | igual | 90 | 0,09 | 100 + 400 | 4,5 | 2500 | 6 | 633 | 2/0,09 | 11/0,9 | 27/2,34 |
| China Lake | multidão (explosivo) | igual | 200 + 1300 área | 1 | 2 + 20 | 3 | – | 4 | 596 | 1/0 | 1/0 | 2/1 |
| HS10 | curta | igual | 70×8 | 0,28 | 6 + 48 | 3 | – | 6 | 556 | 1/0 | 3/0,56 | 6/1,4 |
| Famas | média | igual | 85 | 0,065 | 30 + 270 | 2,5 | – | 7 | 544 | 2/0,07 | 11/0,65 | 29/1,82 |
| Enfield | média | igual | 100 | 0,09 | 30 + 270 | 2,6 | – | 7 | 538 | 2/0,09 | 10/0,81 | 24/2,07 |
| Galil | média | antes | 90 | 0,085 | 35 + 315 | 2,8 | 1500 | 8 | 518 | 2/0,09 | 11/0,85 | 27/2,21 |
| | | **depois** | 90 | 0,085 | 35 + 315 | 2,8 | 2000 | 8 | 518 | 2/0,09 | 11/0,85 | 27/2,21 |
| AUG Swarovski | média | igual | 95 | 0,085 | 30 + 270 | 2,7 | – | 7 | 516 | 2/0,09 | 10/0,77 | 26/2,13 |
| STG-44 | média | igual | 100 | 0,1 | 30 + 270 | 2,6 | – | 7 | 509 | 2/0,1 | 10/0,9 | 24/2,3 |
| Trench Gun | curta | igual | 85×8 | 0,6 | 6 + 60 | 3 | – | 6 | 498 | 1/0 | 2/0,6 | 5/2,4 |
| M72 LAW | multidão (explosivo) | igual | 200 + 1600 área | 1 | 1 + 10 | 2,6 | – | 4 | 497 | 1/0 | 1/0 | 2/3,6 |
| Commando | média | igual | 80 | 0,075 | 30 + 270 | 2,5 | 2000 | 8 | 480 | 2/0,07 | 12/0,82 | 30/2,17 |
| L96A1 | longa | igual | 900 | 1,3 | 5 + 40 | 3,4 | – | 5 | 455 | 1/0 | 1/0 | 3/2,6 |
| FN FAL | média/longa | igual | 130 | 0,12 | 20 + 180 | 2,7 | 1500 | 8 | 444 | 1/0 | 8/1 | 19/2,57 |
| PPSh-41 | média | igual | 50 | 0,055 | 71 + 284 | 3 | – | 6 | 437 | 3/0,11 | 21/1,1 | 54/2,92 |
| Besta | multidão (explosivo) | igual | 300 + 1100 área | 0,8 | 1 + 12 | 2,4 | – | 4 | 433 | 1/0 | 1/0 | 2/3,2 |
| Stakeout | curta | igual | 80×8 | 0,75 | 6 + 54 | 3,2 | 1500 | 0 | 402 | 1/0 | 2/0,75 | 5/3 |
| KS-23 | curta | igual | 150×6 | 0,9 | 3 + 36 | 3 | – | 5 | 396 | 1/0 | 2/0,9 | 4/5,7 |
| M1927 Thompson | média | igual | 60 | 0,085 | 50 + 250 | 2,8 | – | 6 | 374 | 3/0,17 | 17/1,36 | 43/3,57 |
| Kar98k | longa | igual | 600 | 1,1 | 5 + 50 | 2,8 | – | 6 | 358 | 1/0 | 2/1,1 | 4/3,3 |
| M16 | média/longa | igual | 95 | 0,22 | 30 + 270 | 2,4 | – | 7 | 301 | 2/0,22 | 10/1,98 | 26/5,5 |
| Python | média/longa | antes | 180 | 0,35 | 6 + 36 | 3 | – | 6 | 201 | 1/0 | 6/1,75 | 14/10,55 |
| | | **depois** | 260 | 0,35 | 6 + 48 | 3 | – | 4 | 291 | 1/0 | 4/1,05 | 10/6,15 |
| Spectre | média | antes | 45 | 0,06 | 30 + 180 | 2,3 | – | 6 | 280 | 3/0,12 | 23/1,32 | 60/5,84 |
| | | **depois** | 45 | 0,06 | 30 + 180 | 2,3 | – | 4 | 280 | 3/0,12 | 23/1,32 | 60/5,84 |
| Uzi | média | antes | 48 | 0,07 | 32 + 192 | 2,4 | – | 6 | 278 | 3/0,14 | 22/1,47 | 57/6,32 |
| | | **depois** | 48 | 0,07 | 32 + 192 | 2,4 | – | 4 | 278 | 3/0,14 | 22/1,47 | 57/6,32 |
| MP5K | média | igual | 45 | 0,075 | 30 + 120 | 2,2 | 1000 | 0 | 264 | 3/0,15 | 23/1,65 | 58/6,47 |
| AK-74u | média | igual | 60 | 0,085 | 20 + 160 | 2,4 | 1200 | 0 | 263 | 3/0,17 | 17/1,36 | 42/8,29 |
| MP40 | média | igual | 50 | 0,1 | 32 + 192 | 2,3 | 1000 | 0 | 256 | 3/0,2 | 20/1,9 | 52/7,4 |
| Kiparis | média | antes | 48 | 0,055 | 20 + 160 | 2 | – | 6 | 254 | 3/0,11 | 23/3,21 | 58/7,13 |
| | | **depois** | 48 | 0,055 | 20 + 160 | 2 | – | 4 | 254 | 3/0,11 | 23/3,21 | 58/7,13 |
| G11 | média/longa | igual | 110 | 0,35 | 45 + 270 | 3 | – | 6 | 251 | 2/0,35 | 9/2,8 | 22/7,35 |
| Olympia | curta | igual | 60×8 | 0,3 | 2 + 38 | 2,4 | 500 | 0 | 248 | 1/0 | 3/3 | 7/9 |
| PM63 | média | antes | 42 | 0,05 | 20 + 160 | 1,8 | – | 6 | 240 | 4/0,15 | 27/3,1 | 68/8,75 |
| | | **depois** | 42 | 0,05 | 20 + 160 | 1,8 | – | 3 | 240 | 4/0,15 | 27/3,1 | 68/8,75 |
| Five-seven | média/longa | antes | 55 | 0,1 | 20 + 120 | 1,6 | – | 6 | 234 | 3/0,29 | 17/2,29 | 44/9,34 |
| | | **depois** | 55 | 0,1 | 20 + 120 | 1,6 | – | 3 | 234 | 3/0,29 | 17/2,29 | 44/9,34 |
| Mauser C96 | média/longa | antes | 90 | 0,14 | 10 + 80 | 2,4 | – | 6 | 223 | 2/0,14 | 11/3,83 | 27/8,51 |
| | | **depois** | 90 | 0,14 | 10 + 80 | 2,4 | – | 3 | 223 | 2/0,14 | 11/3,83 | 27/8,51 |
| CZ75 | média/longa | antes | 60 | 0,12 | 15 + 135 | 1,8 | – | 6 | 217 | 2/0,14 | 16/3,94 | 40/9,17 |
| | | **depois** | 60 | 0,12 | 15 + 135 | 1,8 | – | 3 | 217 | 2/0,14 | 16/3,94 | 40/9,17 |
| M14 | média/longa | igual | 100 | 0,15 | 8 + 92 | 2,3 | 500 | 0 | 217 | 2/0,15 | 10/3,65 | 24/8,05 |
| B23R | média/longa | antes | 70 | 0,3 | 15 + 120 | 1,7 | – | 6 | 161 | 2/0,3 | 14/3,9 | 35/13,6 |
| | | **depois** | 90 | 0,3 | 15 + 120 | 1,7 | – | 6 | 207 | 2/0,3 | 11/3 | 27/9,5 |
| M1911 | inicial | igual | 35 | 0,17 | 8 + 80 | 1,6 | – | 0 | 90 | 4/0,51 | 27/9,22 | 69/24,36 |

## Pack-a-Punch das armas de referência (Normal, R20 no corpo)

| Arma | Nível | DPS antes | DPS depois | TTK R20 antes | TTK R20 depois |
|---|---|---|---|---|---|
| Mustang & Sally | I | 2643 | 1264 | 3/0,34 | 7/1,02 |
| Mustang & Sally II | II | 4617 | 2208 | 2/0,15 | 5/0,61 |
| Mustang & Sally III | III | 7567 | 3618 | 2/0,14 | 3/0,29 |
| Afterburner | I | 615 | 615 | 26/2,5 | 26/2,5 |
| Afterburner II | II | 1060 | 1060 | 18/1,53 | 18/1,53 |
| Afterburner III | III | 1780 | 1780 | 12/0,88 | 12/0,88 |
| Lamentação | I | 1290 | 1290 | 14/1,1 | 14/1,1 |
| Lamentação II | II | 2237 | 2237 | 9/0,61 | 9/0,61 |
| Lamentação III | III | 3781 | 3781 | 7/0,41 | 7/0,41 |
| SPAZ-24 | I | 1895 | 1895 | 2/0,35 | 2/0,35 |
| SPAZ-24 II | II | 3317 | 3317 | 2/0,32 | 2/0,32 |
| SPAZ-24 III | III | 5613 | 5613 | 1/0 | 1/0 |
| D115 Desintegrador | I | 2036 | 2036 | 3/0,5 | 3/0,5 |
| D115 Desintegrador II | II | 3585 | 3585 | 2/0,23 | 2/0,23 |
| D115 Desintegrador III | III | 6088 | 6088 | 2/0,2 | 2/0,2 |
| Barracuda FU-A11 | I | 2056 | 2056 | 15/0,7 | 15/0,7 |
| Barracuda FU-A11 II | II | 3554 | 3554 | 10/0,41 | 10/0,41 |
| Barracuda FU-A11 III | III | 5976 | 5976 | 7/0,24 | 7/0,24 |
| Porter's X2 Ray Gun | I | 7207 | 7041 | 1/0 | 1/0 |
| Porter's X2 Ray Gun II | II | 12241 | 11959 | 1/0 | 1/0 |
| Porter's X2 Ray Gun III | III | 20392 | 19922 | 1/0 | 1/0 |

## TTK nas três dificuldades (corpo; armas que mudaram e referências)

| Arma | Versão | Fácil R1 | Fácil R10 | Fácil R20 | Normal R1 | Normal R10 | Normal R20 | Difícil R1 | Difícil R10 | Difícil R20 |
|---|---|---|---|---|---|---|---|---|---|---|
| M1911 | antes | 3/0,34 | 21/6,6 | 54/18,61 | 4/0,51 | 27/9,22 | 69/24,36 | 4/0,51 | 39/12,86 | 99/35,86 |
|  | depois | 3/0,34 | 21/6,6 | 54/18,61 | 4/0,51 | 27/9,22 | 69/24,36 | 4/0,51 | 39/12,86 | 99/35,86 |
| Mustang & Sally | antes | 1/0 | 1/0 | 3/0,34 | 1/0 | 2/0,17 | 3/0,34 | 1/0 | 2/0,17 | 5/0,68 |
|  | depois | 1/0 | 2/0,17 | 5/0,68 | 1/0 | 3/0,34 | 7/1,02 | 1/0 | 4/0,51 | 9/1,36 |
| MP40 | antes | 2/0,1 | 16/1,5 | 41/6,3 | 3/0,2 | 20/1,9 | 52/7,4 | 3/0,2 | 29/2,8 | 75/12 |
|  | depois | 2/0,1 | 16/1,5 | 41/6,3 | 3/0,2 | 20/1,9 | 52/7,4 | 3/0,2 | 29/2,8 | 75/12 |
| Galil | antes | 2/0,09 | 8/0,6 | 21/1,7 | 2/0,09 | 11/0,85 | 27/2,21 | 2/0,09 | 15/1,19 | 39/6,03 |
|  | depois | 2/0,09 | 8/0,6 | 21/1,7 | 2/0,09 | 11/0,85 | 27/2,21 | 2/0,09 | 15/1,19 | 39/6,03 |
| Python | antes | 1/0 | 4/1,05 | 11/6,5 | 1/0 | 6/1,75 | 14/10,55 | 1/0 | 8/5,45 | 20/15,65 |
|  | depois | 1/0 | 3/0,7 | 8/5,45 | 1/0 | 4/1,05 | 10/6,15 | 1/0 | 6/1,75 | 14/10,55 |
| B23R | antes | 2/0,3 | 11/3 | 27/9,5 | 2/0,3 | 14/3,9 | 35/13,6 | 2/0,3 | 20/7,4 | 50/19,8 |
|  | depois | 2/0,3 | 8/2,1 | 21/7,7 | 2/0,3 | 11/3 | 27/9,5 | 2/0,3 | 15/4,2 | 39/14,8 |
| SPAS-12 | antes | 1/0 | 2/0,35 | 4/1,05 | 1/0 | 2/0,35 | 4/1,05 | 1/0 | 3/0,7 | 6/1,75 |
|  | depois | 1/0 | 2/0,35 | 4/1,05 | 1/0 | 2/0,35 | 4/1,05 | 1/0 | 3/0,7 | 6/1,75 |
| Dragunov | antes | 1/0 | 2/0,25 | 4/0,75 | 1/0 | 2/0,25 | 6/1,25 | 1/0 | 3/0,5 | 8/1,75 |
|  | depois | 1/0 | 2/0,25 | 4/0,75 | 1/0 | 2/0,25 | 6/1,25 | 1/0 | 3/0,5 | 8/1,75 |
| MG42 | antes | 2/0,05 | 9/0,4 | 24/1,15 | 2/0,05 | 12/0,55 | 30/1,45 | 2/0,05 | 17/0,8 | 44/2,15 |
|  | depois | 2/0,05 | 9/0,4 | 24/1,15 | 2/0,05 | 12/0,55 | 30/1,45 | 2/0,05 | 17/0,8 | 44/2,15 |
| Ray Gun | antes | 1/0 | 1/0 | 2/0,3 | 1/0 | 1/0 | 2/0,3 | 1/0 | 1/0 | 3/0,6 |
|  | depois | 1/0 | 1/0 | 2/0,3 | 1/0 | 1/0 | 2/0,3 | 1/0 | 1/0 | 3/0,6 |

## Ficou como está (registrado)

- Kar98k mata com um tiro na cabeça até a 20 do Normal: papel de precisão, o ferrolho de 1,1 s é o custo.
- Olympia de 500 é a melhor relação custo/efeito das rodadas 1 a 8 (como no CoD).
- Pontos por acerto não dependem do dano (10 por acerto, como no CoD).
- A faca comum segue 150 (inútil depois da rodada 2 do Normal, de propósito).
- Reload cancel: trocar de arma depois do encaixe do pente fica com a munição (como no CoD); antes do encaixe, a recarga se perde e o pente fica como estava.
- O host não confere a munição de cada jogador (o cliente é a fonte). Não achei divergência reproduzível; um cliente alterado poderia ter munição infinita. Fica como risco conhecido (seção "O que ficou" do relatório).
