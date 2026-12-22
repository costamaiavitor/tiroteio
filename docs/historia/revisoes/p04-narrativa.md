# Parte QUATRO, revisão de narrativa (onda 1)

Lido: roteiro (PARTE 4, §2, §8, §9, §10), `partes/p04.js` e `textos/p04.js` inteiros; nas outras partes, só o que toca nesta (busca por nome e id). Nada foi editado, rodado ou visto na tela. Os minutos são estimativa de leitura do código, e o código proposto não foi rodado.

**Críticos: 0. Altos: 1. Médios: 4. Baixos: 4.**

## Achados

### 1. Alto. O pão do Seu Tonico não pode existir nos caminhos A e B
- **Onde**: `textos/p04.js` 68, 71, 104, 105, 106 e 323.
- **O que se vê**: o Dan reconhece pão fresco "do Seu Tonico". Nos caminhos A e B ele nunca ouviu esse nome (na DOIS, só `p2.c.*`, `p2.si.*` e `p2.ec.*`, todos do C), e no A a vila acabou em chamas (`p2.x.fimA`). É a primeira prova da "Contradição", então todo mundo passa por ela.
- **Correção**: o pão passa a ser da Mãe Joana, roubado do barraco aberto. Serve aos três caminhos e se paga na mesma parte.

```js
'p4.ce.pao': ['fala', 'Dan', 'Pão caseiro, ainda macio, num pano bordado: "Come e descansa. M.J." Pão assim fica duro em meio dia.'],
'p4.pi.pao': ['interface', 'Pão caseiro ainda macio, num pano bordado: "Come e descansa. M.J."'],
'p4.de.d1': ['fala', 'Dan', 'Pão macio não aguenta um dia de viagem. Quem assou isto mora perto.'],
'p4.de.a1': ['fala', 'Dan', 'Este pão é caseiro e está macio. Saiu do forno hoje. Tem gente boa morando aqui perto.'],
'p4.de.a1b': ['fala', 'Dentinho', 'Era o meu lanche! Eu peguei numa casinha aberta aqui do lado. Tá bom: "peguei".'],
'p4.q.o3': ['interface', 'O pão da cela ainda estava macio'],
'p4.ba.pano': ['fala', 'Dan', 'O mesmo bordado do pano da cela. M.J. O Dentinho roubou o lanche daqui, e foi esse lanche que me soltou.'], // nova
```
`p04.js:222`, no ponto da nota: `yield h.nota('p4.ba.nota'); yield h.fala('p4.ba.pano');`

### 2. Médio. O apito some para quem nunca o teve e nunca volta para quem o tinha
- **Onde**: `textos/p04.js:64`, `partes/p04.js:167` e `:203`.
- **Causa**: "Me levaram as armas, o apito, tudo" toca sempre, mas o apito só existe com o caso `bicicleta`. E a OITO diz "que peguei de volta no galpão" (`p8.pr.6s`), o que aqui não acontece.
- **Correção**:

```js
'p4.ce.1n': ['fala', 'Dan', 'Frio… chão de lata. Me levaram as armas, a mochila, tudo.'],
'p4.es.apito': ['fala', 'Dan', 'E no fundo do armário, o apito do Juninho. Pronto. Agora estou {inteiro/inteira}.'],
```
- `p04.js:167`: `h.hist.resolvidos.includes('bicicleta') ? 'p4.ce.1' : 'p4.ce.1n'`.
- `p04.js:203`, antes do `n++`: `if (h.hist.resolvidos.includes('bicicleta')) yield h.fala('p4.es.apito');`

### 3. Médio. O Ferrugem acusa o Dan de algo que ele não fez
- **Onde**: `textos/p04.js:157`, "Você me largou naquele rádio".
- **Causa**: `ferrugem: 'trai'` só nasce depois de o Dan guiá-lo até o fim e responder "Você apontou arma para criança. Não esqueço." (`p03.js:73`).
- **Correção**: `'p4.fe.t1': ['fala', 'Ferrugem', 'Você disse que não esquecia, lembra? Pois é. Eu também não esqueci.']`

### 4. Médio. "Com o armazém funcionando embaixo" não existe
- **Onde**: `guardas()`, `p04.js:57-65`. Na fuga há só três ou quatro rondas. Nada é carregado, ninguém trabalha, e a frase do roteiro era o que dava vida ao trecho.
- **Correção**: proposta 1.

### 5. Médio. No caminho A, a Célia some entre o barraco e o morro
- **Onde**: ela está no barraco (`p04.js:223`), mas só a Lia sai com o Dan (`p4.fi.*`), e na CINCO a Mãe Joana conta que ela "subiu antes, na carroça do gás" (`p5.a.1`).
- **Correção**: fala nova, só no A, antes de `p4.fi.1` (`p04.js:226`):
`'p4.fi.a': ['fala', 'Célia', 'Com este pé eu não subo escada, {querido}. Passou uma carroça de gás. Eu vou na frente e aviso que vocês chegam.']`

### Baixos
6. **Salto de hora.** O barraco é noite com estrelas (`p04.js:162`), eles saem correndo ("tem gente vindo"), e a CINCO abre ao entardecer. Correção: `'p4.fi.1': ['fala', 'Lia', 'Acorda, {Dani}! Você dormiu até de tarde. Tem gente lá em cima. E tem gente vindo lá de baixo.']`, com `yield h.preto(1, .6); yield h.preto(0, .6);` antes dela.
7. **Gênero**: `p4.o.cabine` (linha 38), "sem ser visto", vira "sem ser {visto/vista}".
8. **`p4.cs.4`** fala em três lugares postos, e `p12.tr.mesa` em dois ("Igual ao contêiner"). Correção na DOZE: "Uma mesa posta, de novo. Um prato usado. Os outros, limpos, com poeira."
9. **O livro-caixa** só rende no Quadro daqui, que é o que o roteiro pede. Se a DOZE quiser pagar: prova extra no julgamento, em `p12.ju.m2`, ao lado dos lotes.

## Roteiro, item por item
| Item | Situação |
|---|---|
| Gancho, caderneta na meia; Célia A, B e C (falas do roteiro iguais) | tem |
| Interrogatório ao contrário, três mentiras, chave esquecida | tem |
| Fuga pelo alto, avisos só em A e C | tem; falta o armazém funcionando (item 4) |
| Lia com metade do cadeado, "Você demorou." | tem |
| Guindaste, três contêineres pela ordem de carga | tem |
| Manifesto (cena do §10.2) e cartão B no escritório | tem |
| Dose quente: brilho, som de vidro, todos contra todos | tem; curta (proposta 2) |
| Empilhadeira de rota fixa, três fases, carga na hora certa | tem |
| Abenhata pega a Dose sem pressa, encarando | tem |
| Livro-caixa (furta, blefa, troca), cães, contêiner errado | tem os três |
| Esconderijo e a pergunta do Quadro | tem; as 3 certas saem da história |

**Pistas que pagam depois**: `p4.casa` (DOZE), manifesto (DOZE), `ferrugem` ajuda (DOZE), `dentinhoHesita` (SETE), DEDUÇÃO (colete do Rafa, na CINCO). Os cães pagam aqui, na Dose quente, como manda o roteiro.

**Cânone**: 413 só do Dan; "Lisandra" não aparece; o Veio não é citado; nenhum uso novo de 1, 7 ou 17. Nenhuma fala me pareceu passar de 160 letras, mas não rodei o teste de textos.

**Tom**: o Dentinho, o Pipa e o Lambari são o melhor da parte. Não mexer.

## Teste do chato (Normal, primeira vez, estimado)
| Etapa | Minutos | Leitura |
|---|---|---|
| cela | 3 | certa |
| dentinho | 3 a 4 | certa |
| sobe | 2 a 3 | curta (proposta 1) |
| lia | 2 | certa |
| galpao, sem casos | 4 a 5 | certa |
| livro-caixa / cães / casa (casos) | 5 a 6 / 2 / 2 a 3 | a casa é curta para o peso (proposta 3) |
| escritorio | 2 a 3 | certa |
| dose | 3 a 5 | **rápida para o momento-assinatura** (proposta 2) |
| empilha | 4 a 6 | certa: três fases, três ideias |
| saida | 1 a 2 | certa: não alongar |
| barraco | 4 | certa |

História em cerca de **33 min** contra 2,5 h do §9.5; casos em cerca de **10 min** contra 45. **Nenhum trecho passa de 15 minutos sem novidade.** As propostas somam uns 10 min. Chegar ao orçamento só com enchimento: melhor aceitar a parte mais curta. `HIST.duracao` ainda não tem linhas da QUATRO.

## Conteúdo proposto (rascunho de código, não rodado)

### 1. "A carona" (+3 min), etapa nova entre `lia` e `galpao`
A ponte rolante leva carga por cima do galpão, e o Dan viaja em cima. Embaixo, a gangue trabalha e conversa. Duas vezes uma lanterna varre a carga: só não vê quem está agachado.

```js
{ id: 'carona', ato: 2, mapa: 'galpao', cp: 1, pos: [-21.5, 14.2, N_], objetivo: 'p4.o.carona', lugar: 'p4.l.tetos', pensar: 'p4.d.carona', *roda(h) {
  h.vars.parafuso = 1; guardas(h, { celia: comCelia(h) });
  yield* furtiva(h, (function* () {
    const A = [-19, 2.9, 5.4], B = [-6, 3.4, 10.9], C = ponteRolante(h, A[0], A[2], 4.6);
    const cx = h.adereco(g => { const m = h.malha(2.2, .3, 2.2, 0xb58450); m.position.y = -.15; g.add(m); }); cx.position.set(...A);
    yield h.usar([-19, 2.6, 5.4], { txt: 'p4.u.carona', alt: .6, raio: 2.4, yRobo: 2.6 });
    h.diz(['p4.cr.1', 'p4.cr.2', 'p4.cr.3', 'p4.cr.4']); let k = 0, av = 0;
    while (k < 1 && !h.robo) { yield; k = Math.min(1, k + h.dt / 34);
      const y = 3 + Math.sin(k * PI) * 2, x = A[0] + (B[0] - A[0]) * k, z = A[2] + (B[2] - A[2]) * k;
      cx.position.set(x, y, z); C.x = x; C.z = z; C.y = y + 1.7; C.poe(); h.tele([x, y, z]);
      const luz = (k > .3 && k < .42) || (k > .64 && k < .76), aviso = (k > .24 && k < .3) || (k > .58 && k < .64);
      if (aviso && !av) { av = 1; h.som('p4.s.facho', [x, 9]); } if (!aviso && !luz) av = 0;
      if (luz && !h.tecla('crouch')) { h.morre('p4.m.visto'); yield; } }
    yield h.chegar([-6, 3.1, 10.9], 1.6, { alt: .9 }); })()); } },
```
```js
'p4.o.carona': ['interface', 'Volte ao teto dos contêineres e pegue carona na carga'],
'p4.u.carona': ['interface', 'subir na carga'],
'p4.d.carona': ['fala', 'Dan', 'A carga anda sozinha, e ninguém olha duas vezes para uma caixa. Só não posso parecer gente: agachar.'],
'p4.s.facho': ['interface', 'uma lanterna sobe: agache'],
'p4.cr.1': ['fala', 'Capanga', 'Vinte e quatro cidades numa noite. Quem compra tanto perfume?'],
'p4.cr.2': ['fala', 'Capanga', 'Quem compra não sente o cheiro. Eu vi o motorista deles: máscara e luva.'],
'p4.cr.3': ['fala', 'Capanga', 'E as casas? Eu desmontei uma cozinha tijolo por tijolo. O cliente mandou não rachar as xícaras.'],
'p4.cr.4': ['fala', 'Capanga', 'Pergunta para o patrão. Vai. Olha nos olhos dele e pergunta.'],
```
Também prepara o "contêiner errado" e a coleção da DOZE. **Conferir**: se `h.tele` a cada quadro respeita agachar (se não, travar com `h.trava` e ler `h.M.api.keys`, como em `p03.js:63-66`).

### 2. Dose quente em três paradas (+3 min)
Hoje basta sobreviver 38 s em qualquer canto. Com o gancho mudando de lugar, quem carrega precisa **atravessar** o galpão, e cada parada muda a regra. Em `doseQuente` (`p04.js:104-122`):

```js
const PAR = [[12, 1], [-12, 1], [-6, 2]], FASE = 16, ALVO = FASE * 3; let est = 0, longe = 0; // a última é a de hoje
// o gancho vai até a parada; o tempo só conta perto dele (troca o `t += dt * …` da linha 117)
C.x += (PAR[est][0] - C.x) * Math.min(1, dt * 1.4); C.z += (PAR[est][1] - C.z) * Math.min(1, dt * 1.4);
if (D.com === 'eu') { if (hip(h.pos.x - C.x, h.pos.z - C.z) < 8) t += dt * (vivos.length ? 1 : 4); else if (!longe) { longe = 1; h.diz('p4.do.longe'); } }
if (est < 2 && t >= FASE * (est + 1)) { est++; longe = 0; if (est === 1) { h.luz(.3); h.som('p4.s.luz'); h.diz('p4.do.p2'); } else { h.luz(1); h.diz(['p4.do.p3', 'p4.do.p3b']); novo(); novo(); } }
```
A saída da linha 120 continua em `[-6, 2]`.
```js
'p4.do.longe': ['fala', 'Lia', 'O gancho só desce se eu enxergar você! Vem para perto dele!'],
'p4.do.p2': ['fala', 'Lia', 'Desligaram a luz! Agora só dá para ver o frasco. Você é a lâmpada, {Dani}! Mudei o gancho de lado!'],
'p4.do.p3': ['fala', 'Capanga', 'Chega de brigar entre nós! Todo mundo {no moleque/na menina}!'],
'p4.do.p3b': ['fala', 'Lia', 'Eles fizeram as pazes! Isso é péssimo! Última parada, no meio!'],
```

### 3. "O contêiner errado": pôr a mesa como na foto (+3 min)
Hoje são quatro textos e uma pergunta. A foto passa a mostrar **como a família sentava**; três peças estão trocadas. Acertar abre a gaveta com a ficha. Entra em `casa()` depois de `p4.cs.5`, no lugar da entrega direta de `p4.cs.6`.

```js
yield h.fala('p4.cs.m0'); yield h.nota('p4.cs.foto'); const LUG = [[20.4, 15.1], [21.4, 15.1], [20.9, 15.75]], CERTO = [2, 0, 1], P = [null, null, null];
LUG.forEach((p, i) => h.ponto(p, { txt: 'p4.u.lugar', alt: .9, raio: 1.6, cone: .9, repete: 1, se: () => !h.vars.mesa }, function* () { P[i] = yield h.escolher('p4.cs.mp', ['p4.cs.k1', 'p4.cs.k2', 'p4.cs.k3'], { robo: CERTO[i] }); h.toca('hsToc'); if (P.every(x => x != null)) { if (P.every((x, j) => x === CERTO[j])) h.vars.mesa = 1; else { h.errou(); yield h.fala('p4.cs.me'); } } }));
h.ponto([22.6, 13.5], { txt: 'ui.ler', alt: 1.7, raio: 2.3, cone: .8, repete: 1 }, function* () { yield h.nota('p4.cs.foto'); });
yield h.ate(() => h.vars.mesa); h.toca('hsTranca', [24, 16.6]); yield h.fala('p4.cs.m1');
```
```js
'p4.u.lugar': ['interface', 'mudar o que está neste lugar'],
'p4.cs.m0': ['fala', 'Dan', 'As três coisas da mesa estão trocadas. Quem arrumou isto copiou a foto com pressa.'],
'p4.cs.foto': ['nota', 'JANTAR, 1958\nA colher pequena fica no canto da janela.\nOs óculos, ao lado dela.\nO cachimbo, sozinho, de costas para a parede.'],
'p4.cs.mp': ['interface', 'O que vai neste lugar?'],
'p4.cs.k1': ['interface', 'Os óculos'],
'p4.cs.k2': ['interface', 'O cachimbo'],
'p4.cs.k3': ['interface', 'A colher pequena'],
'p4.cs.me': ['fala', 'Dan', 'Não ficou como na foto. A janela é a referência.'],
'p4.cs.m1': ['fala', 'Dan', 'Um estalo no guarda-louça. A gaveta só abre com a mesa certa. Alguém treina isto toda semana.'],
```
A janela está em x 18; por isso o lugar `[20.4, 15.1]` leva a colher, o `[21.4, 15.1]` os óculos e o `[20.9, 15.75]` o cachimbo. `p4.cs.6` troca "embaixo do pires" por "na gaveta".

## Não conferido
Teste de textos, robô, legibilidade das etiquetas, dificuldade real da Dose e da empilhadeira, som, e a abertura da parte (vi só que existe em `aberturas.js`).
