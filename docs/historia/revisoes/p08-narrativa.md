# Parte OITO, revisão de narrativa (onda 1)

Lido: roteiro (PARTE 8, §2, §7 a §10), `partes/p08.js`, `textos/p08.js` e, nas outras partes, o que toca nesta (busca por nome e por id, não leitura inteira). Nada foi rodado nem visto na tela: os minutos são estimativa de leitura do código.

**Críticos: 0. Altos: 1, já corrigido. Médios abertos: 5. Baixos abertos: 3.**

## Corrigido em `textos/p08.js` (ids iguais)
| Grav. | Id | Antes | Agora |
|---|---|---|---|
| alto | `zu.4` | A Zuleide, mãe da Bia (`p1.mu.c2`), listava os gatos sumidos e não dizia nada da filha sumida | Diz que a Bia está a salvo e grita toda noite sem dizer de onde. Vira também o gancho do caso, sem entregar o telhado nem o segredo do muro |
| médio | `te.11`, `q.c3` | O homem do poste usava "terno". O homem de terno das Partes UM e CINCO vigiava **para o Abenhata**, e a pista apontava para o culpado errado no Quadro | "Gravata e crachá preto" |
| médio | `pr.6s` | "Ainda tenho o apito": a Parte QUATRO diz que o apito foi levado (`p4.ce.1`), e ninguém o devolve | "peguei de volta no galpão" |
| médio | `vo.corre` | "São os meninos do futebol", e em seguida o objetivo é derrubar os dois a tiro | "Nunca vi ninguém daqui correr assim" |
| baixo | `q.e4` | "se protegia do lado de fora. Não olhava para ele" (frase torta) | refeita |
| baixo | `o.onibus`, `o.sai`, `b.pare`, `pr.v1` | só masculino | `{masc/fem}` |

## Aberto
1. **Médio. A foto da escola não paga na Parte NOVE.** O roteiro (§9.6) diz "pista para a P9". `p9.js` não consulta `p8.escola` e nenhum texto da NOVE fala da pasta ou do portão. Hoje ela só rende `p8.ba.foto` (caminho A) e a troca de cartões do Quadro. Correção: no servidor da NOVE, depois de `p9.sv.5`, se `resolvidos` tem `p8.escola`: Dan: "A pasta preta no portão da escola. Era isto que tinha dentro: eu."
2. **Médio. A DEDUÇÃO desta parte não dá vantagem na NOVE.** O §9.4 promete uma vantagem na parte seguinte. Não existe `deducao.includes('p8')` em `p09.js`. Correção: colete e cartão no começo da NOVE, como a OITO faz com a SETE (`p08.js:62`).
3. **Médio. A Kombi, peça central da parte, passa rápido demais** (ver "Teste do chato").
4. **Médio. "A Lia e o parceiro transformam a Kombi" é só conversa e cena.** Jogável é apenas a bateria (`p08.js:114-117`).
5. **Médio. Mãe e filha se reencontram sem uma palavra.** Com o caso feito, a Bia aparece ao lado da Zuleide no telhado (`p08.js:224`) e ninguém comenta. Correção depois de `te.8`: Zuleide: "E a minha menina desceu. Com tinta até na orelha." Bia: "Mãe. Fui eu que pichei o muro." Zuleide: "Eu sei, filha. Era a frase da minha mãe." Fecha o segredo da Parte UM. "Minha mãe" supõe que a avó é a materna, o que a UM não diz.
6. **Baixo.** `pr.13` promete devolver o segundo apito ao sorveteiro, que nunca aparece. Uma linha no epílogo da DOZE resolve, ou a frase sai.
7. **Baixo.** Nos caminhos B e C a pasta da escola nunca é explicada; a correção 1 também cobre isso.
8. **Baixo.** Se o caso do muro foi ignorado na UM, `zu.4` é a primeira vez que se ouve o nome da Bia. Funciona ("a minha Bia").

## Roteiro, item por item
| Item | Situação |
|---|---|
| Gancho, caminho do prólogo ao contrário (lixeira, ônibus, murinho, lata) | tem |
| Kombi: rota escolhida, luzes, musiquinha que atrai e desliga | tem; curta |
| Dupla: parceiro por caminho, até 3 rodadas, Lia marca fora do placar | tem |
| Pratinha: fala do roteiro igual, casa por casa, apito opcional | tem; "Eu vou lembrar do seu rosto" (P3) é pago em `pr.v2` |
| Biscoito no telhado, tom menor, vista das ruas, fala da Zuleide igual | tem, e é o fim da parte |
| Cartão F na caixa de correio | tem; continua disponível na etapa do telhado |
| Três gatos, com traje | tem |
| Escola: fila, sinal, recreio, foto | tem; o pagamento falta (item 1) |
| Bia: segredo guardado, contado ou caso não feito | tem as três versões |
| Esconderijo e pergunta do Quadro | tem; as 3 certas saem da história |

**Caminhos**: A, B e C têm falas próprias em todas as cenas com parceiro e batem com a tabela do §2.2. A manivela do carro (P7, A) é paga em `ko.2a`; o "está comendo direito" (P7, B), no rádio. **Cânone**: nenhum uso novo de 1, 7 ou 17; 413 só para o Dan; "Lisandra" não aparece; o Veio não é citado.

## Teste do chato (Normal, primeira vez, estimado)
| Etapa | Minutos | Leitura |
|---|---|---|
| volta | 5 | boa: algo novo a cada minuto |
| bairro, sem casos | 3 a 4 | curta (item 4) |
| gatos (caso) | 5 a 6 | três ideias diferentes, boa |
| escola (caso) | 4 a 5 | curta para um caso de 15 a 30 |
| Bia (caso) | 2 a 3 | curta: um diálogo |
| kombi | 4 a 5 | **rápida demais**: 12 trechos de 14 m em média, a 1,9 m/s, são cerca de 90 s de rua |
| dupla | 4 a 5 | certa |
| escuro | 6 a 8 | certa |
| telhado | 4 | certa: não alongar |
| barraco | 4 | certa |

**Nenhum trecho passa de 15 minutos sem novidade.** O risco é o contrário: história em cerca de 35 min contra 2 h do §9.5, e casos em cerca de 13 min contra 1 h.

### Conteúdo proposto
1. **Kombi, "a rua acorda" (+5 a 6 min).** No 3.º, no 6.º e no 9.º trecho, um vizinho acorda e muda o jogo, cada um de um jeito:
   - o Seu Tonhão abre a oficina: a Kombi atravessa por dentro, um atalho novo no mapa de ruas, com o Dan abaixando para não bater na porta;
   - o Juninho e o Caíque passam de bicicleta (o Caíque agora sabe andar, se o caso foi feito) e gritam qual rua tem corrente, para o jogador escolher com informação;
   - o Léo acende todas as TVs de uma casa: os zumbis vão para lá, e dá para passar com a musiquinha ligada.
2. **Montar o difusor (+3 min).** Três peças da Kombi (freezer, bomba de chantilly, caixa de som) e três mangueiras. Ligação errada solta chantilly na Lia; a certa borrifa a primeira névoa num zumbi que entrou na oficina, e o jogador vê o efeito antes de sair.
3. **Escola, "a chamada" (+4 min).** No meio do caminho o sinal manda todos para a Sala B. O Dan tem de sentar na carteira dele (a que ele já reconhece em `es.mesa`) e responder na vez certa, contando os nomes na ordem da lista. A foto fica depois.
4. **Bia (+3 min).** Com o segredo contado, as desculpas pedem um gesto: buscar na Sala B, com a fila passando, a lata de magenta da avó. Com o segredo guardado, os dois fazem juntos o caminho de volta pelo telhado.

## Não conferido
Teste de textos e robô (sem terminal neste papel), legibilidade na tela, dificuldade real das lutas, som e a abertura da parte.
