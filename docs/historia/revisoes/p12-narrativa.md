# Parte DOZE: revisão de narrativa

Feita por leitura de código, textos e roteiro. Nada foi jogado nem testado; os minutos são estimativa.

**Contra o roteiro:** presentes o Galdino na porta, os escritórios, o laboratório, o patamar, a defesa, o pano, as cinco revelações, o julgamento em 4 falas, o chefe em 4 fases, os finais A, B e C, a chuva, a montagem e a última cena. Nenhum crítico.

## Abertos (pedem código)

| Gravidade | Onde | O que a pessoa vê | Correção |
|---|---|---|---|
| **alto** | `partes/p12.js:198` e `:356` | Quem não libertou o Marreta ou a Vespa ouviu na NOVE "Eu volto para te buscar" (`p9.mr.n3`) e "a gente busca na Torre" (`p9.du.17u`, `17n`). Na Torre eles não aparecem e ninguém fala deles. | Na chuva (`antena`, linha 346), pôr os que faltam sentados na cobertura, sem o sorriso, com uma fala cada, e incluí-los no cartão da Rocha. Textos novos: Marreta "Recruta à vista… {Dani}? Você voltou."; Vespa "Eu sabia por onde você vinha." |
| médio | `partes/p12.js:282` e `:321` | Caminho C com menos de 6 aldeões: o Faísca diz que a Lia desceu à cabine (`ch.4c0`), mas ela continua agachada na sala. | Guardar o NPC da Lia e fazer `h.tira(lia)` antes de `ch.4c0`. |
| médio | `partes/p12.js:328-330` | Caminho B com a carta: a Lisandra manda a Célia voltar para o tanque, pede a carta com ternura e logo depois é empurrada. O castigo cai sobre quem acabou de se abrir. | No B, tocar a carta antes de `qu.b3`: b1, b2, carta, carta2, b3. A recaída na ordem justifica o empurrão. |
| médio | `partes/p12.js:108` (`arsenal`) | O revólver dourado e o Python não existem na Torre: sempre USP. | Dar `python` se `resolvidos` tiver `p10.pratos` ou `casas`. |
| médio | `partes/p12.js` (nenhum uso de `deducao`) | Acertar a DEDUÇÃO da ONZE não dá nada (§9.4). | Colete e granada na rua se `deducao.includes('p11')`. |
| baixo | `partes/p12.js:359` | Quem recusou a mão e não levou o cavalinho não tem cartão do Abenhata no epílogo. | Um cartão próprio para a recusa. |
| baixo | créditos | O roteiro pede todos os nomes. Faltam ao menos o Homem de terno, a Ilda e os convidados do leilão. | Uma linha nova; as atuais já estão cheias. |

## O final paga o que foi plantado?

**Pago:** corujaViva, marretaLivre e vespaLivre (quando verdadeiros), ferrugem, aldeoes, aperto de mão e recusa, recrutasExtra, arquivos da NOVE, lotes da SETE, casa da QUATRO, os três casos da ONZE, os oito cartões e as oito fitas (a última toca nos créditos).

| Não usado na DOZE | O roteiro obriga? |
|---|---|
| dentinhoHesita | Não. Pago nas Partes QUATRO e SETE. |
| segredoBia | Não. Pago na Parte OITO. |
| p9.fantasma | Não. Pago na hora. |
| "As cartas da mãe" (DEZ) | **Sim, e já é usado** em `partes/p12.js:329` e `:336`. |
| "A foto da feira" (DEZ) | Não. |
| "Pratos no ar" (DEZ) | Só o revólver, que hoje se perde (ver acima). |

## Corrigido em `textos/p12.js` (nenhum id mudou)

- **Alto, a idade das irmãs** (`ju.a4b`, `qu.c1`): a Lisandra dizia ter visto a Célia chegar numa cesta. A Célia chegou em 1959 e a Lisa é a mais nova. Agora ela diz que a Célia já estava lá quando nasceu, com a trança da Parte SEIS.
- `se.5a`, `ju.c1`, `pi.carta`: a carta era de 1979, quando a Lisa teria uns 17 anos e já raspara a placa da empresa. Passou a 1989. **Data escolhida por mim.**
- Gênero: `ju.m3` ("escolhido"), `pt.vespa` ("inteiro") e a piada do bigode em `ga.11`.
- `cr.fita1`: era outra fala; agora é o fecho da última fita da ONZE, como o roteiro manda.
- `qu.carta2`: "Diz para a Célia", com a Célia ao lado em B e C. Agora serve nos três.
- `mo.7`: paga o espaço vazio do painel do refúgio. `mo.8c`: "página 412" virou "linha 412".
- `sa.dias`: entrou a pizza do Dia 9. `ju.d4b`: a Rocha leu o livro pela câmera, não no convento.
- `la.2b`, `tr.f1`, `ju.d1b`: "Pelo rádio:" era dito em voz alta; virou "(rádio)".
- Créditos: "Tiroteio" virou "Dan Gun"; entraram a Célia, o Seu Tonhão e a Dona Amira.

## Teste do chato

| Etapa | min | Etapa | min |
|---|---|---|---|
| rua | 5 | sala | 5 |
| saguão | 4 | julgamento | 4 |
| escritórios | 8 | chefe | 12 |
| laboratório | 7 | queda | 3 |
| patamar | 4 | antena | 5 |
| defesa | 8 | lugares e última cena | 8 |

História: cerca de 73 min (orçamento 180). Casos: troféus 6, Galdino 5, andar 8; cerca de 19 (orçamento 60). Nenhum trecho passa de 15 min sem novidade.

**Rápido demais para o peso:**
- **Julgamento (4 min).** São as mesmas cinco pistas nas quatro mentiras, e a quarta sai por eliminação. Trocar as opções a cada fala por pistas que a pessoa juntou, e fazer a acusação em dois passos: a pista e depois o que ela prova. Os casos resolvidos (arquivos, lotes, carta) entram como prova extra, não só como fala.
- **Despedida da Célia no A (`an.a3` a `an.a7`).** Ela morre durante uma barra de carga. Depois da chuva, deixar a pessoa ir até a janelinha da cabine e encostar a mão antes de `an.a6`.
- **Galdino (5 min).** Dois trechos iguais. No segundo, o rádio de pilha volta a tocar sozinho e a pessoa tem de desligá-lo antes de mandá-lo andar.

## Não conferido

O ritmo real, a largura das linhas novas dos créditos e do cartão do painel na tela, e o teste de textos depois das edições.
