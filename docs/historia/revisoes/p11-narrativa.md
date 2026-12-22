# Parte ONZE: revisão de narrativa

Feita por leitura de código, textos e roteiro. Nada foi jogado nem testado; os minutos são estimativa.

**Contra o roteiro:** presentes a boca, a galeria, o Pregador, o elevador com quatro andares, o refúgio, o altar, a fonte, a mistura do sangue, o cano, o Sanatório com a Hora do Sino, a roda, o quadro e os três casos. A, B e C variam em todas as cenas da Célia. Nenhum crítico.

## Abertos (pedem código)

| Gravidade | Onde | O que a pessoa vê | Correção |
|---|---|---|---|
| médio | `partes/p11.js` (nenhum uso de `deducao`) | Acertar a DEDUÇÃO da DEZ não dá nada, e o §9.4 promete vantagem na parte seguinte. | Na entrada, se `h.hist.deducao.includes('p10')`, dar colete cheio e cartão, como `partes/p10.js:105`. Pede um texto novo. |
| médio | `partes/p11.js:20` (`armado`) | Quem ganhou "Pratos no ar" começa com a USP; o revólver dourado some. | Trocar a condição por `x => /casas\|pratos/.test(x)`. |
| médio | `partes/p11.js:249-262` (Torre d'água a túneis) | Cerca de 18 min seguidos de tiroteio com a mesma ideia (a sineta acorda os mortos). | Ver "Teste do chato". |
| baixo | `historia_config.js:62` | `duracao` só tem a Parte UM; o ritmo da ONZE não é cobrado por teste. | Pôr as linhas da ONZE quando houver tempo medido. |

## Corrigido em `textos/p11.js` (nenhum id mudou)

- **Alto, a Lia de 1958** (`pr.3`, `pr.4`, `ft.2c`, `no.g3`, `cp.2`, `al.1`, `am.l3`): ela falava como quem viveu lá embaixo em 1958, e a frase "me pergunta de novo depois da Torre" nunca tinha resposta. Agora quem desceu foi a avó, já citada nas Partes DOIS e TRÊS, e a maria-chiquinha da escola era dela. **Decisão minha:** o roteiro não explica de onde a Lia sabe.
- `co.c2`: dizia que "Aquino" está na pulseira, que só traz 412. Agora liga à gaveta do gelo e apresenta a plaquinha.
- `co.a4`, `co.a5`: a Célia pede desculpa à Lia. Paga `p2.ea.l4` ("Se um dia ela pedir desculpa, me chama"), que ficava solto. **Acréscimo meu.**
- `no.g2`: citava uma "faca do Cabo" que nunca apareceu.
- `fim.2m`: prometia a Mesa Dourada na porta; na DOZE ela está no patamar.

## Teste do chato

| Etapa | min | Etapa | min |
|---|---|---|---|
| boca | 6 | Torre d'água | 3 |
| galeria | 8 | jardim | 3 |
| Pregador | 4 | prédio | 4 |
| elevador | 11 | alas | 5 |
| refúgio | 4 | túneis | 4 |
| altar | 3 | convento | 5 |
| fonte | 6 | ambulância | 5 |

História: cerca de 70 min (orçamento 150). Casos: nomes 10, fitas 9, capela 6; cerca de 25 (orçamento 45).

**Trecho sem novidade: Torre d'água a túneis.** Uma ideia própria por lugar:
- **Jardim:** o jardineiro da Parte TRÊS continua podando no meio da gangue. Os mortos não atacam quem anda atrás dele; seguir a volta dele atravessa o jardim sem tiro.
- **Prédio:** a pessoa toca a campainha da Recepção e escolhe para que lado os mortos vão, em vez de só esperar a sineta.

**Rápido demais para o peso: a roda (5 min).** É a maior revelação da parte. Antes da manta, deixar a pessoa entrar na fila dos mortos e avançar no passo deles; quem corre desfaz a fila.

## Não conferido

O ritmo real, a leitura das falas em cena e o teste de textos depois das edições.
