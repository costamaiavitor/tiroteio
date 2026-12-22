# Parte SETE, revisão de narrativa (onda 1)

Lido inteiro: roteiro (PARTE 7, §2, §8 a §10), `partes/p07.js`, `textos/p07.js`. Nas outras partes, só busca por nome e por id. Nada foi editado, rodado nem visto na tela: **os minutos são estimativa de leitura do código**.

**Críticos: 0. Altos: 2. Médios: 6. Baixos: 3.**

## Achados, com o texto novo pronto

### Altos
1. **A Lia diz que a Dose Zero quebrou.** `p7.ba.l1`: "Quando ela quebrou, eu não espirrei." O frasco sai inteiro do salão (`p7.vd.8`), está em cima da mesa naquele mesmo barraco (`p7.ba.dose`) e é usado na OITO e na ONZE. Novo `p7.ba.l1` (a OITO cita a segunda metade em `p8.of.l1`, então ela fica):
   - Lia: "Cheirei o frasco de perto e não espirrei. A Dose de verdade não cheira a nada."
2. **A Dose é "uma gota só", e as partes seguintes gastam mais de uma.** `p7.le.2` ("a última gota… uma só no mundo") e `p7.vd.8` ("Uma gota só"). Na OITO, `p8.of.2a/2b/2c` põem "uma gota da Dose Zero" no gelo da Kombi, e na ONZE ela ainda existe. Do jeito que está, a Kombi gasta a cura inteira. É um frasco:
   - `p7.le.2` Leiloeiro: "Na vitrine, o último frasco de 1958. Um só no mundo: a Dose Zero."
   - `p7.vd.8` Dan: "Está gelada. Um frasco menor que o meu dedo, e esse barulho todo. Peguei a Dose Zero."
   - `p7.ab.9` Abenhata: "Fique com o frasco. Eu quero ver o que você faz com ele."
   - `p7.vd.1` ("Vocês brigam pela gota. Eu fiz um rio.") pode ficar: é imagem.

### Médios
3. **O Nilo se oferece como testemunha e some.** `p7.ba.n2`: "Se precisar de testemunha, eu lembro de cada palavra." Não há Nilo em nenhuma outra parte. Na montagem da DOZE, se `resolvidos` tem `p7.prato`:
   - interface: "O Nilo abriu uma cozinha no morro. No julgamento, repetiu doze anos de conversa, palavra por palavra."
4. **A porta, o banco e o berço (caso "Prato do dia") não pagam.** A pista `p7.pi.prato` aponta para a sala de troféus da DOZE, que não os mostra. Lá, se `resolvidos` tem `p7.prato`:
   - `p12.tr.prato` Dan: "Uma porta de hotel, um banco de trem e um berço com dois nomes. O salão inteiro vendeu isto para ela sem saber."
5. **O Fubá (SEIS) não está no barraco.** Se `resolvidos` tem `p6.cao`, pôr o cão (a função `cao` da p06) na porta, com:
   - `p7.ba.cao` Lia: "O Fubá cheirou o seu avental inteiro e deitou em cima. Agora é dele."
6. **O cartão E pode ficar para trás sem aviso.** Mesmo defeito da SEIS: `h.semVolta()` (`contexto.js:46`) conta só casos, e em `p07.js:193` nem é chamada se o caso do fone foi feito. Correção na parte, depois de usar a porta: `if (!h.hist.cartoes.includes('E') && !v.avisou && !h.robo) { v.avisou = 1; yield h.fala('p7.fu.falta'); continue; }`
   - `p7.fu.falta` Dan: "Depois do palco eu não volto aqui. Será que eu olhei os três cômodos direito?"
7. **A Madame Vidro vira chefe sem nunca ter falado com o Dan.** Só é ouvida de longe em `p7.c3.2` e `c3.3`; a próxima fala dela já é no palco. A queda dela pesa pouco. Resolvido pela proposta 1.
8. **A Parte SETE não está em `HIST.duracao`** (`historia_config.js:62` só tem a Parte UM). Linhas prontas no fim.

### Baixos
9. **Gênero de quem é servido.** `p7.pr.e1` ("Ele nem pediu ainda") e `p7.pl.erro` ("Ele olhou para a placa") também tocam com a Dona Iolanda.
   - `p7.pr.e1`: "Esta mesa ainda não pediu. A ordem da comanda importa: hotéis, exército, cartola."
   - `p7.pl.erro`: "A placa voltou para a minha mão. É de outra pessoa. Quem disse o nome inteiro de quem?"
10. **A Rocha mistura "tu" e "você"** (nas outras falas é sempre "você"):
    - `p7.la.1r`: "413, a mesa de som. Liga o seu fone nela. Vou dar lance como se fosse compradora por telefone."
    - `p7.pa.6r`: "Eles também não veem você. {Agachado/Agachada}, você não existe. Escuta os passos."
11. **Em outra parte:** `p9.he.c2`/`c3` tratam a Lisa como segredo depois de `p7.en.a1` e `p7.ba.a1` a `a4`. Texto novo no relatório p06.

## Roteiro, item por item
| Item | Situação |
|---|---|
| Garçom sem arma, bandeja, encarar levanta suspeita, bebida derramada | tem |
| Dentinho reconhece; hesita se o caso da TRÊS foi feito; tiram o colete | tem, nas duas versões |
| Corrida armada com a lista do modo, barracas que se desfazem | tem: 18 abates e a faca, com tempestade e telhados |
| Palco só com a faca, holofote que apaga, público mascarado | tem |
| Placa "L.A." e o alto-falante | tem; a voz conversa antes, muito bom |
| Falas do roteiro (a voz, "Dou o dobro!", a Rocha no C) | iguais |
| Madame Vidro: som das lentes, reflexo, lance falso | tem |
| Três casos, cartão E, Quadro, Esconderijo, vantagem da DEDUÇÃO da SEIS | tem |

**Caminhos:** A (a Célia no fone e no carro), B (o lote vendido, a caixa aberta com chave, o helicóptero) e C (a gaiola, a escolta e a prisão pela Rocha) batem com a tabela do §2.2, com cena final própria. **Pistas que pagam:** os cinco lotes (DOZE), a manivela (OITO), "está comendo direito?" (NOVE), a cela da Célia (NOVE), "eu a vendi" (DEZ). **Gênero do Dan:** certo em todas. **Cânone:** nenhum uso de 1, 7 ou 17; "Lisandra" não aparece; o Veio não é citado; 412 não aparece. **Tom:** certo; o Dentinho e o Nilo são os melhores textos da parte.

## Teste do chato (Normal, primeira vez, estimado)
| Etapa | Min | Leitura |
|---|---|---|
| chegada, a fila | 4 a 5 | boa |
| garçom, sem casos (3 conversas e as placas) | 6 a 7 | certa; o risco de ser visto quase não aparece |
| prato (caso) | 3 a 4 | certo |
| lotes (caso) | 4 a 5 | bom: cinco jeitos de examinar |
| leilão | 4 a 5 | **o trecho mais parado**: 25 a 30 falas, e o jogador só serve um chá e escolhe duas respostas |
| corrida | 7 | boa: três blocos diferentes |
| fundos, sem o caso | 1 a 2 | certa |
| fone (caso) | 3 | certo |
| palco | 4 a 5 | certa: não alongar |
| Vidro | 5 a 6 | certa |
| saída | 2 a 3 | certa |
| barraco | 4 | certa |

**Nenhum trecho passa de 15 minutos sem novidade.** Com os dois casos do salão, a pessoa fica uns 15 min lá dentro, mas alterna escuta, enigma e exame. História: cerca de 42 min contra 2 h 15. Casos: cerca de 11 contra 45.

## Conteúdo proposto (cerca de +8 min)
### 1. "Três taças": a Madame Vidro testa o garçom (+3 min)
Depois das placas e antes do sino. Ela chama o Dan ao balcão: uma das três taças tem a mistura dela, e ele tem de servir a certa. Três provas, uma por taça, em qualquer ordem:
- olhar contra o lustre: uma deixa um anel dourado no vidro;
- pôr perto do carrinho de sobremesa: a Lia espirra ou não (som com legenda);
- mexer: a errada não faz bolha.

Taça errada: ela sorri, a suspeita sobe bastante e as taças trocam de lugar. Ensina o ouro e o espirro antes de os dois importarem e apresenta a chefe cara a cara.
- `p7.tv.1` Madame Vidro: "Você. Mão firme, cara de susto. Três taças. Uma delas é minha. Traga as outras duas."
- `p7.tv.2` Dan: "E se eu errar, senhora?"
- `p7.tv.3` Madame Vidro: "Alguém nesta sala vai ficar muito feliz. Para sempre."
- `p7.tv.4` Lia: "(do carrinho) …atchim. Foi o pudim."
- `p7.tv.err` Madame Vidro: "Quase. Eu adoro quase. Troquei de lugar. De novo."
- `p7.tv.ok` Madame Vidro: "Certo. Que desperdício você ser {garçom/garçonete}. Eu nunca bebo do que faço. Regra da casa."
- pista `p7.pi.taca`: "A Madame Vidro nunca prova a própria mistura. O ouro deixa um anel no vidro."
- na cena do palco, "Nunca testei em gente. Ora… eu sou gente." passa a quebrar a regra que ela mesma disse.

### 2. "A mão da poltrona": o Dan levanta a placa da L.A. (+3 min)
A poltrona não tem braço. No leilão, depois do chá, a voz escolhe quem levanta a placa por ela. Troca a parte assistida por jogo, e a pessoa percebe tarde o que está ajudando a comprar. Três lances, com a placa na mão ({tecla:use} levanta), lendo o salão:
- quando o Barão mexe na cartola, ele está blefando: não cobrir;
- quando o Coronel toca a medalha, ele vai até o fim: cobrir na hora;
- quando a Iolanda fecha o leque, ela desistiu: esperar o martelo.

Errar custa suspeita, e a voz corrige. Nunca trava: no terceiro erro ela diz qual é o sinal. Depois do terceiro lance entra a cena atual, com as duas falas do roteiro iguais, e a placa está na mão do Dan.
- `p7.mp.1` Alto-falante: "{Garçom/Garçonete}. Eu não tenho mão aí. Empreste a sua."
- `p7.mp.2` Alto-falante: "O Barão mexe na cartola quando mente. O Coronel toca a medalha quando não vai parar. Aprenda."
- `p7.mp.3` Alto-falante: "O leque fechou. Ela desistiu. Não gaste o meu dinheiro com quem já perdeu."
- `p7.mp.err` Alto-falante: "Cedo demais. Eu disse para olhar as mãos, não as caras."
- `p7.mp.ok` Alto-falante: "Você aprende depressa. Eu sabia."
- depois de `p7.vz.6`, `p7.mp.4` Dan: "Fui eu. A placa estava na minha mão."
- caminho B, resposta da Rocha, `p7.mp.5b`: "Você levantou uma placa, 413. Quem comprou foi ela. Guarda a diferença."
- caminho A, `p7.mp.5a` Célia: "Ela sempre usou a mão dos outros, {querido}. Usou a minha por anos."
- caminho C, `p7.mp.5c` Célia: "Não faça essa cara, {querido}. Eu também já levantei coisa para ela."

"Eu sabia" é pista honesta da NOVE: a Diretoria já o conhecia.

### 3. A caçada tem plateia (+2 min)
Entre a tempestade e os telhados, os compradores apostam dos terraços e um deles pode ajudar. O Dan escolhe, pelo que ouviu nas conversas, a quem gritar por uma vantagem. Paga a escuta do salão:
- o Coronel joga munição se ouvir o que quer (`p7.c2.4`);
- a Iolanda fecha o portão de um beco se o Dan falar da placa que ela teme (`p7.c1.3`);
- o Barão denuncia onde está um atirador se o Dan citar os trinta anos (`p7.c1.4`).

Frase errada: vaia, e nada muda.
- `p7.pg.p`: "A quem pedir ajuda?"
- `p7.pg.c` Coronel Ramiro: "Esse aí não cansa! É disso que eu falo! Joguem um carregador!"
- `p7.pg.i` Dona Iolanda: "Se a voz quer {ele/ela}, eu quero o contrário. Fechem aquele beco!"
- `p7.pg.b` Barão Valença: "Trinta anos perdendo para aquela placa! Tem um na torre do sul, {rapaz/moça}!"

Com tudo isso a história fica perto de 50 min. Continua abaixo do orçamento, e o §9.5 manda aceitar: o palco, a Vidro e os lotes estão no tamanho certo.

### Linhas para `HIST.duracao` (tempo atual, estimado)
`[7, 'chegada', 5, 'examinar', 1], [7, 'garcom', 7, 'furtivo', 1], [7, 'prato', 4, 'enigma', 1, 1], [7, 'lotes', 5, 'examinar', 1, 1], [7, 'leilao', 5, 'conversa', 1], [7, 'corrida', 7, 'tiro', 1], [7, 'fundos', 2, 'examinar', 1], [7, 'lance', 3, 'enigma', 1, 1], [7, 'palco', 5, 'faca', 1], [7, 'vidro', 6, 'chefe', 1], [7, 'saida', 3, 'tiro', 1], [7, 'barraco', 4, 'dedução', 1]`

## Não conferido
Teste de textos e robô (sem terminal neste papel: o tamanho das falas novas foi contado no olho), tela, som, dificuldade real da suspeita, dos lances e das lutas, abertura da parte. Não conferi se a sala de troféus da DOZE tem lugar para os três objetos do achado 4.
