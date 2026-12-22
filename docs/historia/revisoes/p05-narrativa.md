# Parte CINCO, revisão de narrativa (onda 1)

Lido: roteiro (PARTE 5, §2, §8, §9, §10), `partes/p05.js` e `textos/p05.js` inteiros; nas outras partes, só o que toca nesta (busca por nome e id). Nada foi editado, rodado ou visto na tela. Os minutos são estimativa de leitura do código, e o código proposto não foi rodado.

**Críticos: 0. Altos: 2. Médios: 6. Baixos: 6.**

## Achados

### 1. Alto. A caderneta chama o Dan e a Lia de "casal"
- **Onde**: `textos/p05.js:146`, `p5.pt.la`, no fim do caso da antena.
- **O que se vê**: 'a LA conta quantos dias falta para "o casal de resistentes"'. São crianças de 14 e 9 anos; com a Daniela, nem o gênero fecha. E a pista contradiz o que se ouviu: a voz diz "Dois resistentes" e "antes do inverno" (`p5.an.4`, `p5.an.6`), sem contar dias.
- **Correção**: `'p5.pt.la': ['interface', 'Ouvido na antena: a LA conta "dois resistentes" e quer os dois antes do inverno.']`

### 2. Alto. O homem de terno trata a Daniela no masculino
- **Onde**: `textos/p05.js:271`, no caminho principal. Na UM a mesma piada já varia (`p1.te.viu`).
- **Correção**: `'p5.te.a': ['fala', 'Homem de terno', '{O senhor/A senhora} de novo. Quer dizer… nunca vi {o senhor/a senhora} na vida.']`

### 3. Médio. Depois da noite das lanternas, volta a ser fim de tarde
- **Onde**: `p05.js:203-216` e `:248`. A cena das janelas é escuridão total; a seguinte, da Rocha, é ao pôr do sol (pedido do §10.2). Lido em sequência, o tempo anda para trás.
- **Correção**: o escuro foi do temporal e da luz cortada, o que combina com "Eles vêm antes de escurecer" (`p5.mj.4`). Cartão no começo de `rocha`: `h.M.hud.meio('dia', …); yield h.apos(1.8); h.M.hud.meio();`, como em `chegada` (`p05.js:78`).

```js
'p5.ro.t': ['interface', 'O TEMPORAL PASSOU'],
'p5.ro.s': ['interface', 'Embaixo das nuvens ainda sobrou um pedaço de tarde'],
'p5.te.o1': ['interface', 'Quando ficar escuro, acende a sua luz também'],
'p5.be.2': ['fala', 'Seu Bento', 'Pisei onde você pisou e cheguei. Hoje eu fico de vigia. Do chão.'],
```

### 4. Médio. Uma resposta certa conta como erro na "voz que mente"
- **Onde**: `textos/p05.js:236`, `p5.v3.x1`: "Está chovendo demais para alguém ver alguma coisa".
- **Causa**: em A e B a voz diz "eu estou vendo", debaixo de temporal. A objeção é boa, e o jogo responde "Não é isso que não fecha".
- **Correção**: `'p5.v3.x1': ['interface', 'A laje da Mãe Joana é mais alta do que o beco']`

### 5. Médio. "Sim, senhora" da Parte UM não fecha com o anel de ouro
- **Onde**: `p5.te.b1` e `b2`. Na UM, quem seguiu o homem o ouviu ao telefone: "Sim, senhora. Eu risco o nome." (`p1.te.b`). Aqui quem pagava é o Abenhata, e ninguém comenta.
- **Correção**: em `p05.js:195`, junto de `p5.te.cart` (só com `terno` resolvido). Aponta para a Madame Vidro sem dizer o nome.

```js
'p5.te.f1': ['fala', 'Dan', 'No meu bairro, o senhor falou "sim, senhora" ao telefone. O homem do anel não é uma senhora.'],
'p5.te.f2': ['fala', 'Homem de terno', 'A de óculos grossos. Ela dava as ordens. O de anel dava o dinheiro e ficava me olhando.'],
```

### 6. Médio. No caminho C, a esquerda do bilhete é a direita do jogador
- **Onde**: `textos/p05.js:219`. Os dois inimigos entram por x -28 (`p05.js:169`), a oeste. Quem defende olha para o sul e tem o oeste **à direita**. O bilhete fala do ponto de vista de quem sobe.
- **Correção**: `'p5.v1.c': ['fala', 'Lia', 'Outra pipa caiu! "Dois pela esquerda de quem sobe." É o lado da caixa d\'água!']`

### 7. Médio. O rádio do Pipoca funciona na SEIS sem o caso da antena
- **Onde**: `p06.js:247` toca `p6.ba.pip` ("A antena pegou a LA hoje cedo") em A e C sem conferir o caso. Aqui, sem o caso, "este rádio não pega nada" (`p5.es.rad0`). No caminho B, quem fez o caso não ouve nada dele.
- **Correção, na SEIS**: tocar `p6.ba.pip` só com `h.hist.resolvidos.includes('p5.antena')`, em qualquer caminho; sem ele, em A e C, `'p6.ba.pip0': ['fala', 'Pipoca', 'Só chiado. A antena continua torta desde o temporal.']`.

### 8. Médio. As frases que o Dan ouviu mudam na caderneta
- **Onde**: `p5.pt.ordem` (147) e `p5.q.c1` (332) citam "vivo" entre aspas; a voz disse `{vivo/viva}` (`p5.si.3`). Também `p5.pt.vivo` (142), `p5.cap.1` (112) e `p5.v1.vivo` (220).
- **Correção**: `{vivo/viva}` nos cinco; em `p5.v1.vivo`, "Cuidado com o 413! {Vivo/Viva}! {Morto/Morta}, o patrão não recebe!". A pergunta "Quem quer o 413 vivo?" fica: é do roteiro, e "o 413" é o número.

### Baixos
9. **Gênero**: `p5.gr.5` (177), "Fica {quieto/quieta} que já passa"; `p5.v3.b1` (251), "{Esperto/Esperta}. O Dentinho apostou…".
10. **"Ele chegou aqui faz um mês"** (`p5.si.7`): no Dia 30 ele ainda estava no bairro, e a porta abriu no Dia 48. Trocar por "faz duas semanas".
11. **"Eu dormi quarenta e oito dias do lado dele"** (`p5.te.ok1`): o Dan voltava para casa. Trocar por "Eu passei quarenta e oito dias do lado dele."
12. **Os números da escadaria aparecem antes da chuva que os revela.** O mapa `tarde` da subida já tem `numeros: true` (`p05.js:233`), e `p5.si.1` diz que a chuva lavou a cal. Correção: `tarde` com `numeros: false` e um mapa `poente` igual, com `numeros: true`, para `rocha` e `casa`.
13. **Os cães soltos na QUATRO somem.** Em `chegada`, com `h.hist.casos.caes`: `'p5.lia.caes': ['fala', 'Lia', 'Os cachorros subiram pela escadaria. A Dona Graça já deu nome para os dois. São nomes de remédio.']`
14. **O "barraco da Mãe Joana" da SEIS à OITO** é o cômodo do pé do morro da QUATRO, não a casa vermelha daqui. Uma linha da Mãe Joana na SEIS resolve: "Arrumei o barraco de baixo para vocês. É menor, mas a porta não emperra."

## Roteiro, item por item
| Item | Situação |
|---|---|
| Subida com tábua, corda e escada dos moradores | tem |
| "Aqui ninguém fica para trás…" | tem, igual |
| Três decisões que mudam a defesa | tem; mudam posto, montagem e queda |
| Três levas: escadaria, luz cortada, chuva e beco que desaba | tem |
| A voz que mente (A, B e C), com prova na caderneta | tem; ver itens 4 e 6 |
| Frequência nos degraus | tem; a DOZE volta a pedir a mesma (`p12.js:198`) |
| "Mantenha o recruta 413 vivo…" | tem, igual |
| Homem de terno, cartão C, "A Dona Lisa…" | tem, igual |
| Munição acaba, o morro acende, a Rocha chega | tem |
| Remédio, quatro pipas, antena | tem; as pipas aumentam a luz e somam aliados |
| Esconderijo e a pergunta do Quadro | tem; as 3 certas saem da história |

**Pistas que pagam depois**: `graca` (SEIS e SETE), escadaria (DOZE), "a menina que respirou" (NOVE), DEDUÇÃO (colete, na SEIS). **Que não pagam**: a antena (item 7) e o homem de terno, que só volta nos créditos; a proposta 3 o liga à OITO.

**Caminhos**: A, B e C têm falas próprias na chegada, nas três levas, na mentira e no Esconderijo, e batem com o §2.2. A confissão da Célia no A ("Eu troco sempre. É o meu defeito.") é a melhor fala da parte.

**Cânone**: 413 só do Dan; "Lisandra" não aparece; o Veio não é citado; nenhum uso novo de 1, 7 ou 17. Nenhuma fala me pareceu passar de 160 letras, mas não rodei o teste de textos.

## Teste do chato (Normal, primeira vez, estimado)
| Etapa | Minutos | Leitura |
|---|---|---|
| subida | 3 | boa: uma ideia por laje |
| chegada | 2 | certa |
| dia, só as decisões | 3 | curta: decide e não vê o efeito (proposta 1) |
| remédio / pipas / antena (casos) | 4 a 5 / 8 a 9 / 3 | os melhores casos das duas partes |
| leva1 | 3 | certa |
| leva2 | 3 | a mais parecida com a anterior (proposta 2) |
| leva3 | 4 | certa |
| sinal | 3 | certa |
| terno | 3 | certa, com espaço (proposta 3) |
| ultima | 2 a 3 | certa: não alongar |
| luzes | 2 a 3 | **rápida para o momento-assinatura** (proposta 4) |
| rocha e casa | 5 | certa |

História em cerca de **35 min** contra 2,5 h do §9.5; casos em cerca de **16 min** contra 1 h. **Nenhum trecho passa de 15 minutos sem novidade**, mas as três levas seguidas (10 min de tiro) são o ponto mais perto de cansar. As propostas somam uns 9 min. O resto só viria de enchimento: melhor aceitar a parte mais curta. `HIST.duracao` ainda não tem linhas da CINCO.

## Conteúdo proposto (rascunho de código, não rodado)

### 1. "O ensaio" (+3 min), no fim de `dia`
Antes da guerra, uma brincadeira: três moradores fazem papel de gangue e tentam chegar à porta da Mãe Joana. O Dan pega cada um **encostando**, sem arma, e descobre como as montagens funcionam. Entra em `p05.js:145`, antes do `semVolta`; é pulável.

```js
if (!v.ensaio && !h.robo && (yield h.escolher('p5.en.p', ['p5.en.s', 'p5.en.n'])) === 0) { yield h.fala(['p5.en.1', 'p5.en.2']); let pegos = 0;
  for (const [n, de, meio] of [['Kauã', [4, 12], [4, -4]], ['Rafa', [28, 6], [26, -5]], ['Pipoca', [-19.6, 14], [-11, -8]]]) { const a = h.npc(n, de, { id: 'en' + n }); let i = 0; h.som('p5.s.corre', a, 'hsToc'); h.vai(a, meio, true);
    const r = yield h.qualquer([h.ate(() => h.dist(a) < 1.6), h.ate(() => { if (a.chegou && !i) { i = 1; a.chegou = false; h.vai(a, [0, -11.4], true); } return i && Math.hypot(a.pos.x, a.pos.z + 11.4) < 1.4; })]);
    if (r[0] === 0) { pegos++; h.toca('hsPista'); yield h.diz('p5.en.pego'); } else yield h.diz('p5.en.passou'); h.tira(a); }
  yield h.fala(pegos > 1 ? 'p5.en.bom' : 'p5.en.ruim'); } v.ensaio = 1;
```
```js
'p5.en.p': ['interface', 'Ensaiar a defesa antes?'],
'p5.en.s': ['interface', 'Ensaiar: pegar três "invasores" sem arma'],
'p5.en.n': ['interface', 'Não precisa'],
'p5.en.1': ['fala', 'Rafa', 'Eu, o Kauã e o Pipoca somos a gangue. Se a gente encostar na porta da Mãe Joana, você perdeu.'],
'p5.en.2': ['fala', 'Lia', 'É pega-pega. Só que o prêmio é o morro.'],
'p5.en.pego': ['fala', 'Lia', 'Pegou! Esse já era!'],
'p5.en.passou': ['fala', 'Mãe Joana', 'Este chegou à minha porta. Amanhã ele não vem rindo.'],
'p5.en.bom': ['fala', 'Tunico', 'Você aprende o morro depressa. Tem gente que nasceu aqui e se perde.'],
'p5.en.ruim': ['fala', 'Tunico', 'Melhor errar agora, que é de brincadeira. Já sabe por onde eles passam.'],
'p5.s.corre': ['interface', 'alguém sobe correndo'],
```
**Conferir**: o Rafa e o Pipoca já estão em cena; esconder os originais enquanto o ensaio dura.

### 2. Leva 2: "A lanterna que pisca" (+2 min)
O objetivo diz "Cada lanterna é um deles". No meio da leva, isso deixa de ser verdade: uma lanterna pisca três vezes. É um morador perdido, e a leva vira uma escolta no escuro. Em `leva2`, fazer `luz` guardar `a.luzG = g` e trocar o `yield leva(…)` da linha 175 por duas metades (5 e 4) com isto no meio:

```js
if (!h.robo) { const m = luz(h.npc('Morador', [-19.6, 14.5], { id: 'perdido' })), pisca = h.paralelo((function* () { for (;;) { for (let i = 0; i < 6; i++) { m.luzG.visible = i % 2 === 0; yield h.espera(.22); } m.luzG.visible = true; yield h.espera(1.6); } })());
  h.objetivo('p5.o.perdido', 'p5.l.morro'); h.diz(['p5.v2.p1', 'p5.v2.p2']); yield h.chegar(m, 2.6); pisca.cancela(); m.luzG.visible = false; yield h.diz('p5.v2.p3');
  d.inv([-28, 11], { alerta: false, visao: 1.5 }); yield h.escoltar(m, [-1.4, -11.4], 3); yield h.diz('p5.v2.p4'); h.tira(m); h.objetivo('p5.o.leva2', 'p5.l.morro'); }
```
```js
'p5.o.perdido': ['interface', 'Ache a lanterna que pisca três vezes e traga quem está com ela'],
'p5.v2.p1': ['fala', 'Lia', 'Aquela lá pisca três vezes e para! As deles não piscam!'],
'p5.v2.p2': ['fala', 'Dan', 'Três vezes. É alguém pedindo para não levar tiro.'],
'p5.v2.p3': ['fala', 'Morador', 'Não atira! Eu moro na casa azul! Saí para buscar a minha mãe e apagaram o mundo!'],
'p5.v2.p4': ['fala', 'Mãe Joana', 'Entra, criatura. A sua mãe está aqui dentro desde cedo, reclamando do meu café.'],
```
O piscar é forma, não cor, e fica abaixo de 3 flashes por segundo.

### 3. O homem de terno: "o outro fotógrafo" (+2 min)
Depois das duas contradições, ele deixa o Dan olhar as fotos. Em uma, atrás do Dan sentado na escada da LA, há **outro** homem fotografando. Liga o homem à OITO ("gravata e crachá preto", `p8.te.11`) e à ficha da NOVE. Em `homem`, antes de `p5.te.b4`:

```js
yield h.fala('p5.te.g0'); let ok = false; while (!ok) { yield h.usar([28.3, -18.4], { txt: 'p5.u.fotos', alt: 1.6, raio: 2.8, cone: .72 }); yield h.nota('p5.te.gn'); ok = (yield h.escolher('p5.te.gp', ['p5.te.go1', 'p5.te.go2', 'p5.te.go3'], { robo: 2 })) === 2; if (!ok) { h.errou(); yield h.fala('p5.te.ge'); } }
yield h.fala(['p5.te.g1', 'p5.te.g2']); h.pista('p5.pt.foto');
```
```js
'p5.u.fotos': ['interface', 'olhar as quatro fotos da escada'],
'p5.te.g0': ['fala', 'Homem de terno', 'Tem quatro fotos da escada que eu nunca entreguei. Não gostei do que saiu nelas. Olha você.'],
'p5.te.gn': ['nota', 'Dia 3: a escada, um poste, {um menino/uma menina}.\nDia 9: a escada, o poste, uma pizza.\nDia 15: a escada, dois postes.\nDia 22: a chuva, um poste.'],
'p5.te.gp': ['interface', 'Qual foto está errada?'],
'p5.te.go1': ['interface', 'A do dia 9: a pizza'],
'p5.te.go2': ['interface', 'A do dia 22: a chuva'],
'p5.te.go3': ['interface', 'A do dia 15: dois postes'],
'p5.te.ge': ['fala', 'Dan', 'Não. Essa parte eu lembro, porque era eu. O que mudou em volta de mim?'],
'p5.te.g1': ['fala', 'Dan', 'O segundo poste é um homem. Gravata, crachá preto e uma câmera. E a câmera está virada para mim.'],
'p5.te.g2': ['fala', 'Homem de terno', 'Eu fotografava os carros. Ele só fotografava você. Achei mais saudável não perguntar.'],
'p5.pt.foto': ['interface', 'Alguém de gravata e crachá preto me fotografava na porta da LA.'],
```

### 4. As lanternas: "uma janela falha" (+1 min)
Hoje as cinco janelas funcionam igual. A terceira passa a **falhar com o Dan dentro**: a quarta acende primeiro, a terceira pisca devagar por 3 s e apaga. É o único momento em que a luz não basta. Em `luzes`, `acende` devolve `{ g, l }` (o adereço e a entrada de `L`). No laço, trocar `acende(F)` por `const nova = acende(F)`, com `let ant = null` antes dele, e logo depois:

```js
if (i === 3 && ant) h.paralelo((function* () { h.diz('p5.lu.f1'); for (let k = 0; k < 4; k++) { ant.g.visible = k % 2 === 1; yield h.espera(.75 * h.prazoK); } ant.g.userData.tira(); L.splice(L.indexOf(ant.l), 1); h.som('p5.s.apaga', [ant.l.x, ant.l.z], 'hsTranca'); h.diz('p5.lu.f2'); })()); ant = nova;
```
```js
'p5.lu.f1': ['fala', 'Seu Bento', 'A minha pilha está acabando! Corre para a outra, {Dani}! Corre!'],
'p5.lu.f2': ['fala', 'Lia', 'Apagou! Mas olha: duas acenderam no lugar!'],
'p5.s.apaga': ['interface', 'uma janela se apaga'],
```
Sem o Seu Bento salvo (`!v.pa`), `p5.lu.f1` sai na voz de um Morador, como já faz `p5.lu.5b`. Depois de apagar, acender duas janelas da encosta com `acesa()`.

## Não conferido
Teste de textos, robô, legibilidade dos degraus e das pipas, dificuldade real das levas, som, e a abertura da parte (vi só que existe em `aberturas.js`).
