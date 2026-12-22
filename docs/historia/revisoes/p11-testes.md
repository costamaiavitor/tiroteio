# Parte ONZE: testes (jogador sem robô)

**Situação da prova: o jogador (`tests/joga/p11.mjs`) está escrito, mas AINDA NÃO RODOU.** Tudo abaixo vem da leitura do código. Nenhuma etapa está provada sem robô até a seção "Prova" dizer o contrário.

## Para o autor da segunda passada: 8 trechos que eu já mudei em p11.js
Editei às 22:16, antes do aviso de não mexer. Estavam no disco na última conferência. Conferido depois da segunda passada (22:38): os 8 continuam no arquivo. Só a sintaxe (`node --check`) e o teste de textos foram conferidos; nada foi visto em tela.

| # | Gravidade | Onde | O que a pessoa vê e a causa | Conserto aplicado |
|---|---|---|---|---|
| 1 | crítico | `galeria`, laço das salas | Quem anda encostado na parede passa a 1,66 m do ponto certo (raio 1,6) nas salas 2 e 3. A história não conta a passagem, e a pessoa chega ao elevador sem nada acontecer, até voltar. | `h.chegar(S.certa, 2.4)` |
| 2 | alto | `galeria`, última linha | Mesmo caso no fim: cortando a quina para leste dá para passar a cerca de 2 m de [10, -13] (raio 1,8). | raio 3 |
| 3 | médio | `ANDAR[3]` | `frente(h)` fecha a gaiola com a pessoa ainda na borda (raio 1,9). O colisor nasce em cima dela e a joga para fora da grade. Não trava: o freio tem prazo. | `h.chegar([0, 0], 1.5)` |
| 4 | alto | `SINOS` | O terço guarda o progresso debaixo da água, sem ar por perto. Quem morre ou sai ali volta já se afogando. | mais um sino em `[-12, -17, 1.2]` |
| 5 | alto | `mergulho` | O cartão que ensina a prender o fôlego só aparecia depois de entrar na água, já perdendo vida. | cartão a 2,5 m da água |
| 6 | médio | `altar`, barra `toque` | O jogador fica travado no lugar e, passado o cartão de 6 s, nada diz a tecla. | `{tecla:use}` na barra antes da 1.ª batida |
| 7 | médio | `boca`, depois de `usar(BOCA)` | As tábuas são do mapa (index.html, `ATMOS.vila.J`) e continuam pregadas depois de arrancadas, inclusive na cena. | painel escuro em z = -140,15 e três tábuas no chão |
| 8 | alto | `convento` | A roda do mapa (raio 0,5) fica dentro da nossa (0,56), aberta para o sul e não para a pessoa: a madeira dela tapa a manta. | tarefa que acha a roda do mapa e a esconde |

## Motor (não é da parte)
- **O coordenador avisou que já foi corrigido (dano de meio em meio segundo); eu não conferi.** Era: **Alto. Dano sem ar depende dos quadros por segundo.** `contexto.js`, `respirar`, chama `M.danoJog(dano * M.dt)` a cada quadro, e `motor.js`, `fere`, faz `Math.max(1, Math.round(d))`. Cada quadro tira 1 de vida: 60 por segundo a 60 quadros, 144 a 144, quando a configuração pede 8. O colete também não gasta, porque o arredondamento devolve o valor. Atinge a Névoa do baile e a capela alagada; `h.respirar` também é usado nas Partes 2 e 12. Conserto: somar o dano em `respirar` e só chamar `danoJog` com a parte inteira quando passar de 1.

## Em aberto, sem conserto aplicado
- **Médio. A fonte dá para atravessar correndo, sem prender o ar.** Afundar leva 0,5 s (`K.fonte.some`) e os vãos entre as pedras têm de 1,1 a 3,1 m, contra cerca de 6 m/s de corrida. É conta de distância, não medida em jogo. Sugestão: baixar `some` para 0,3 e medir.
- **Pedras da fonte sem colisor: não trava.** Parece de propósito: um colisor de 0,27 m fecharia o caminho dos atores (`footFree` barra acima de 0,05). O pé fica uns 27 cm dentro da pedra, só visual (baixo).

## Atalhos do robô
A busca achava 43 linhas de saída, contando `h.robo` e `robo:` (várias na mesma linha do código). Pela leitura, em todos há um caminho para uma pessoa, com as ressalvas acima.

| Trecho | O robô pula | Sem ele |
|---|---|---|
| `afogado`, `pocos`, `escuta` | luz, tábuas e som | tábuas de 1,2 m ou mais; cair custa 12 de vida e volta à beira |
| `boca` (2) | mineiros e lugar das tábuas | escuro, lampião ou tiro; alcance de 3,2 m |
| `galeria` (2) | entrar na sala, Afogados | ver 1 e 2 |
| `pregador` | o canto | ferir corta o canto; sempre dá para atirar |
| `desce`, `manivela`, escola, baile (2), freio | luta e esperas | munição sem fim na gaiola; errar o freio só machuca |
| `asFitas` (2), `osNomes`, `mergulho`, `capela` | casos | opcionais; errar deixa repetir |
| `refugio` (flor e espera dos casos) | luz e casos | apagar a lanterna; a espera é só do robô |
| `altar` (escolha e ritmo) | ordem e batidas | errar repete; no Fácil vale só a ordem |
| `fonte` (3), `frasco` | maré, zumbis, animação | cair volta à última pedra |
| Sanatório (sinos, `derrubar` de 5 etapas, espera do `predio`, holofote) | combate | ninguém precisa cair; a espera do ferido acaba ao matar quem está perto |
| `convento` (3) | fila que reza | passar sem encostar, ou derrubar os três |

## Travas procuradas na leitura
Morrer ou sair em cada checkpoint, repetir a parte e escolher cada opção: só achei o item 4. A capela recomeça as velas ao morrer (menos de 5 minutos). Em "Jogar de novo", caso já resolvido não volta a ser oferecido. "Ainda não" no ponto sem volta deixa voltar aos casos.

## Prova
Pendente, na fila.

## Não conferi
Nada em tela ou foto; caminhos A e C; Fácil e Difícil; "segurar vira alternar"; medida de tempo real.
