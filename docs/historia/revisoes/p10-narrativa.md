# Parte DEZ, revisão de narrativa (onda 1)

Lido: roteiro (PARTE 10, §2, §7 a §10), `partes/p10.js`, `textos/p10.js` e, nas outras partes, o que toca nesta (busca por nome e por id; a ONZE, textos inteiros). Nada foi rodado nem visto na tela: os minutos são estimativa de leitura do código.

**Críticos: 0. Altos: 1, já corrigido. Médios abertos: 4. Baixos abertos: 3.**

## Corrigido em `textos/p10.js` (ids iguais)
| Grav. | Id | Antes | Agora |
|---|---|---|---|
| alto | `pa.4c`, `fim.3c` | No caminho C citavam "os moradores que você salvou", mas `aldeoes` pode ser 0 (`p02.js:262` e `288`) | Falam do Seu Tonico, que existe sempre no C |
| médio | `pa.2` | Ninguém dizia que foi o Abenhata quem chamou; `fe.o1` ("por que me chamou") ficava solto | "Ele chamou, você veio" |
| médio | `fi.r3` | "doutora Graça" (ela é a enfermeira Dona Graça) | "Dona Graça" |
| médio | `es.c1`, `es.o1` | Altura de mais de 1,5 m riscada na perna de uma carteira: pista impossível | Alturas anotadas a canivete no tampo |
| médio | `pr.rb1` | "Esperando esfriar menos": não explicava o chá frio, que o chá quente do fim (`fi.a1`) paga | "Ela fez chá e foi ver quem batia. Ninguém voltou para a mesa. Esfriou." |
| médio | `ap.1` | "Sente-se mal de pé?" (trocadilho que não fecha, com o Dan de pé) | "De pé é melhor. Sentado, eu serviria chá, e chá demora." |
| baixo | `fi.c4` | "Contei hoje": na recusa, ele já tinha ido embora | "hoje cedo, do lado do helicóptero", vale nos dois finais |
| baixo | `ca.2` | "Os vizinhos falam", com o vilarejo vazio | "falavam" |
| baixo | `ca.r4`, `ce.8`, `ce.some2`, `ce.3n` | só masculino | `{masc/fem}`, e "Sobrou a gente" |

## Aberto
1. **Médio. O Dan já sabia, e não conta.** Na SEIS ele leu a ficha do menino e concluiu "ele não pisca porque não consegue" (`p6.gv.f2`, `p6.gv.foto2`); a NOVE lembra isso (`p9.fim.2`). Na DEZ ninguém cita a ficha, e o Dan parece descobrir tudo agora. Correção em `volta`, depois de `vo.5`: Dan: "Eu li a sua ficha, no frio. Dizia: ensaio falhou." Abenhata: "Falhou para eles. Para mim, ainda não acabou." O diálogo do roteiro (`vo.1` a `vo.4`) fica intacto.
2. **Médio. O convite não existe na NOVE.** O gancho do roteiro é o Abenhata chamar com bandeira branca; `p9.fim.1` diz que a Rocha rastreou o carro. `pa.2` remenda. Correção na NOVE: Rocha: "O Abenhata mandou um endereço e uma palavra: 'Venha.' Fica num vilarejo que saiu do mapa."
3. **Médio. A DEDUÇÃO desta parte não dá vantagem na ONZE** (§9.4). Não existe `deducao.includes('p10')` em `p11.js`. A ONZE também não é cobrada na DOZE.
4. **Médio. O caso "A foto da feira" revela o que já se sabe.** O prêmio é o selo L.A., mas a ficha da SEIS já acusa a LA, `mn.16` cita "duas letras na porta" e o carro da noite traz a placa "L.A." (`p10.js:62`). Correção: tirar as letras de `mn.16` ("de farol aceso. Eu decorei o barulho do motor") e dar ao caso algo só dele: na terceira foto, pelo vidro do carro, uma moça de uns 28 anos que não olha para a pensão. Dan: "Ela é a única que não olhou." É a Lisandra, sem nome; prepara `p12.an.cav2` ("Foi ela") e a idade fecha com o §1.
5. **Baixo.** `ft.f2` diz que o fotógrafo "deixou as latas para alguém achar", e ele nunca é explicado. Uma assinatura no verso da última foto resolve: "Amira. Para quando ele voltar."
6. **Baixo.** `md.1` fala do menino "da carta", e nenhuma outra linha diz que carta era. Se a da mãe pedindo ajuda, basta `am.5` dizer "eu escrevi porque".
7. **Baixo.** Duas das três respostas certas do Quadro (olhos e cabelo) já estavam na ficha da SEIS; a novidade é o medo. A fala `q.ok` acerta ao pôr o peso nele.

## Roteiro, item por item
| Item | Situação |
|---|---|
| Passeio sem armas: escola, poço, feira; a Lia nota as "mais de duas frases" | tem |
| A noite de 1990: jogador menino, plano só, sem corte, sem tela preta, sombras antes dos médicos, fuga até o poço | tem; quem é pego é carregado de volta, sem corte |
| De volta: mesma rua, armado, proposta | tem |
| Cerco pelos mesmos esconderijos | tem (`ESC` é a mesma lista nas duas etapas) |
| As quatro falas do diálogo | iguais ao roteiro |
| Olhar do Abenhata, terceira e última vez completo | tem |
| Aperto: aviso igual, segurar, soltar recusa, 15 s, "Entendi." | tem; com "sem pressa" não há relógio |
| Apertou: Mesa Dourada; recusou: só a Rocha | tem, com falas e Esconderijo próprios |
| Cartão H na casa da infância | tem, nos três caminhos e antes do aperto |
| As cartas da mãe | tem; lida ou entregue é pago na DOZE (`qu.mael`, `qu.maee`, `an.mae`) |
| A foto da feira | tem; prêmio fraco (item 4) |
| Pratos no ar, revólver, "Você piscou." | tem |

**Plantado e pago**: o cavalinho sumido (`pi.cavalo`) volta na sala de troféus e no fim da DOZE, com a frase do banquinho repetida; 21h10 aparece na sala, na fala da mãe (`am.4`) e no relógio; o poço que "responde na quinta" volta na noite de 1990. **Caminhos**: A, B e C têm abertura, pergunta na escola, conversa no poço, ordem dos tanques e despedida próprias. **Cânone**: nenhum uso novo de 1, 7 ou 17; 413 só para o Dan; "Lisandra" não aparece; o Veio não é citado. "Sete barcos" (`pr.rc1`) é quantidade, não identifica nada.

## Teste do chato (Normal, primeira vez, estimado)
| Etapa | Minutos | Leitura |
|---|---|---|
| passeio | 10 a 11 | no limite do bom: quatro caminhadas de 35 a 50 s, todas com fala e um pequeno enigma no fim. Não alongar |
| rua | 1, mais casos | certa |
| foto (caso) | 5 a 6 | certa |
| pratos (caso) | 3 a 4 | certa |
| menino | 8 a 10 | certa; é o peso da parte |
| volta | 5 a 6 | certa |
| casa | 2 | certa |
| cartas (caso) | 4 a 5 | certa |
| aperto | 2 | certa: a pausa é o que pesa |
| cerco | 7 a 9 | quatro fases diferentes, mas **a primeira é onda comum** |
| Esconderijo | 4 a 5 | certa |

**Nenhum trecho passa de 15 minutos sem novidade.** O passeio é o mais longo sem ação; cada parada traz algo novo. História em cerca de 42 min contra 2 h do §9.5, e casos em cerca de 14 min contra 45.

### Conteúdo proposto
1. **Cerco, "a sombra agora é sua" (+3 min).** Na pensão, o holofote bate pelas janelas e joga a sombra dos agentes na parede antes de eles entrarem, como na noite de 1990 (a peça `sombra()` já existe, `p10.js:77`). A onda comum vira leitura: ver a sombra, escolher forno ou baú, pegar de surpresa. É o que o roteiro pede ("o jogador já sabe onde eles ficam") e troca a parte mais fraca do cerco.
2. **Volta, "o que ele vê" (+2 min).** Entre a ladeira e o beco, o Abenhata para diante de um esconderijo e pergunta: "Onde você se esconderia aqui?" O Dan aponta o lugar que lembra, e o Abenhata cobre dali na luta seguinte. A noite passa a valer como conhecimento, não só como memória.
3. **Foto, terceira imagem** (item 4): mais peso no mesmo tempo.

## Não conferido
Teste de textos e robô (sem terminal neste papel), a noite de 1990 vista em sequência de fotos, dificuldade real dos médicos e do cerco, som e a abertura da parte.
