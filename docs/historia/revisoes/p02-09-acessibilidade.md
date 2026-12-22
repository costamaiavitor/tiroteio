# Partes DOIS a SETE e NOVE: revisão de acessibilidade

Feita em 21/12/2026 por leitura de código. Nenhum arquivo do jogo foi editado. **Nada foi visto na tela nem jogado.** Referência: §2.8 do roteiro, regras fixas e WCAG 2.1 AA.

**Resultado:** nenhum crítico, 3 altos (DOIS, QUATRO e SETE), o resto médio e baixo.

**Como aplicar:** cada bloco é um pedaço de linha (`-` sai, `+` entra). O M0 vem primeiro: ele cria `calma(h)`, que os outros usam. Os números de linha são da leitura de hoje; se o arquivo mudou, procure pelo trecho.

**Conferido em uma cópia fora do projeto:** todas as trocas em bloco de A1 a B8 encaixam no código atual, `node --check` passa nas sete partes e `historia-textos.test.mjs` passa 7 de 7 em cada uma. Isso prova sintaxe e textos, não o comportamento em jogo. As propostas S1, G1 e G2 não foram aplicadas nessa cópia.

## Decisões minhas
- "Sem pressa" usa o `HIST.semPressa` (1,7) nos reflexos que hoje o ignoram. Onde a parte já tem fator próprio (SETE 1,5; NOVE 1,35, 1,4 e 1,6; trenó da SEIS) não mexi.
- "Reduzir movimento" corta a viagem forçada da câmera na corda e na escada da CINCO, só com a opção ligada.
- No relógio da SETE, a legenda passa a numerar a badalada. Isso entrega a conta a quem usa legenda de sons; sem isso a pessoa não tem como contar.

## Altos

### A1 · ALTO · DOIS: no abraço do Sonâmbulo, "segurar vira alternar" perde metade dos toques
A pessoa aperta a tecla e só metade conta: `motor.js` (`acao`) liga `M.liga.use` num toque e desliga no outro, e a borda de subida some. Com o sino tocando, 9 toques viram 17 em 7, 5 ou 4 s (o dobro com "sem pressa"), e falhar mata. Correção: apagar o interruptor a cada quadro e ler a tecla física.

`js/historia/partes/p02.js:71`
```diff
- yield () => { const b = h.tecla('use'); if (b && !seg) n++;
+ yield () => { h.M.liga.use = 0; const b = h.tecla('use'); if (b && !seg) n++;
```

### A2 · ALTO · QUATRO: o painel do guindaste fecha na hora com "segurar vira alternar"
Quem chega agachado (normal, o trecho é furtivo) tem `liga.crouch` ligado, e o painel lê isso como "sair" no primeiro quadro. Fecha toda vez, até a pessoa desagachar, e nada explica o motivo. Além disso `liga.use` fica ligado do toque que abriu o painel, e o gancho ignora a tecla por até 12 s.

`js/historia/partes/p04.js:194`
```diff
- let carga = null, antes = true; const k =
+ let carga = null, antes = true; h.M.liga.use = h.M.liga.crouch = 0; const k =
```

### A3 · ALTO · SETE: as badaladas do relógio só dá para contar ouvindo
O lote 5 toca de 3 a 6 badaladas e pergunta quantas foram. A legenda é sempre igual, "[badalada do relógio, …]", e `hud.js:89` troca uma legenda repetida pela nova: na tela fica uma só, sem mudança. Quem não ouve só acerta no chute (1 em 4, com número novo a cada vez), e o caso dos lotes depende disso. SC 1.1.1 e §2.8.

`js/historia/partes/p07.js:129`
```diff
- h.som('p7.s.badala', [16.2, 6.9], 'hsSino');
+ h.toca('hsSino', [16.2, 6.9]); h.M.hud.som(`${h.t('p7.s.badala')}: ${i + 1}`);
```

## Médios

### M0 · MÉDIO · Base: um `calma(h)` por parte
`h.prazoK` mistura a dificuldade; para janelas de reflexo falta um fator só de "sem pressa".

`js/historia/partes/p02.js:6`
```diff
- const hip = (x, z, X, Z) =>
+ const calma = h => h.hist.conforto.semPressa ? HIST.semPressa : 1; // "sem pressa": estica janela e reflexo sem mexer na dificuldade
+ const hip = (x, z, X, Z) =>
```

`js/historia/partes/p03.js:27`
```diff
- const caminho = h => h.hist.escolha || 'B'
+ const calma = h => h.hist.conforto.semPressa ? h.M.HIST.semPressa : 1; // "sem pressa": estica janela e reflexo sem mexer na dificuldade
+ const caminho = h => h.hist.escolha || 'B'
```

`js/historia/partes/p04.js:68`
```diff
- const atras = (h, a) =>
+ const calma = h => h.hist.conforto.semPressa ? h.M.HIST.semPressa : 1; // "sem pressa": estica janela e reflexo sem mexer na dificuldade
+ const atras = (h, a) =>
```

`js/historia/partes/p05.js:5`
```diff
- const rota = h => ['A', 'B', 'C']
+ const calma = h => h.hist.conforto.semPressa ? h.M.HIST.semPressa : 1; // "sem pressa": estica janela e reflexo sem mexer na dificuldade
+ const rota = h => ['A', 'B', 'C']
```

`js/historia/partes/p06.js:48`
```diff
- const lia = (h, p, op) =>
+ const calma = h => h.hist.conforto.semPressa ? h.M.HIST.semPressa : 1; // "sem pressa": estica janela e reflexo sem mexer na dificuldade
+ const lia = (h, p, op) =>
```

`js/historia/partes/p09.js:6`
```diff
- const via = h => h.decidiu('escolha')
+ const calma = h => h.hist.conforto.semPressa ? h.M.HIST.semPressa : 1; // "sem pressa": estica janela e reflexo sem mexer na dificuldade
+ const via = h => h.decidiu('escolha')
```

### M1 · MÉDIO · DOIS: perseguições ignoram "sem pressa"
Os Sonâmbulos no sino, o fôlego nas três nuvens, o frasco no ar e o vagonete correm na velocidade normal. Na corrida da nuvem o fator era 1,4 solto.

`js/historia/partes/p02.js:80`
```diff
- K.sino.vel[h.dif]
+ K.sino.vel[h.dif] / calma(h)
```

`js/historia/partes/p02.js:198, 240, 247`
```diff
- s: K.folego[h.dif]
+ s: K.folego[h.dif] * calma(h)
```

`js/historia/partes/p02.js:246`
```diff
- const u = Math.min(1, t / 1.7)
+ const u = Math.min(1, t / (1.7 * calma(h)))
```

`js/historia/partes/p02.js:248`
```diff
- z -= 8.5 * h.dt
+ z -= 8.5 * h.dt / calma(h)
```

`js/historia/partes/p02.js:197`
```diff
- / (h.hist.conforto.semPressa ? 1.4 : 1)
+ / calma(h)
```

### S1 · MÉDIO · DOIS: apertar a tecla muitas vezes não tem alternativa (proposta)
Mesmo com o A1, o abraço exige toques repetidos. Proposta: com "sem pressa", segurar também conta, um ponto a cada 0,35 s. Depende do A1.

`js/historia/partes/p02.js:71`: declarar `let rep = 0;` antes do `yield () =>` e trocar
```diff
- if (b && !seg) n++;
+ if (b && (!seg || (h.hist.conforto.semPressa && (rep += h.dt) > .35))) { n++; rep = 0; }
```

### M2 · MÉDIO · TRÊS: a Pratinha ignora "sem pressa"
O tempo de fôlego, a velocidade e o intervalo do golpe são fixos.

`js/historia/partes/p03.js:216`
```diff
- if (f > 5.2)
+ if (f > (calma(h) > 1 ? 4 : 5.2))
```

`js/historia/partes/p03.js:216`
```diff
- u.anda(a, api.me.pos, 5.1, dt, 1.3)
+ u.anda(a, api.me.pos, 5.1 / calma(h), dt, 1.3)
```

`js/historia/partes/p03.js:216`
```diff
- bate = 1.1;
+ bate = 1.1 * calma(h);
```

### M3 · MÉDIO · TRÊS: as ondas da ilha ignoram "sem pressa"
Aviso curto e zumbis na velocidade cheia, inclusive os rápidos.

`js/historia/partes/p03.js:194`
```diff
- yield h.espera(.9); const Z = [];
+ yield h.espera(.9 * calma(h)); const Z = [];
```

`js/historia/partes/p03.js:194`
```diff
- { veloz: !!e.rap, v: e.v || 1.8 }
+ { veloz: !!e.rap && !h.hist.conforto.semPressa, v: (e.v || 1.8) / calma(h) }
```

### M4 · MÉDIO · TRÊS: o aviso do atirador do jardim é fixo em 1,1 s
O estalo do ferrolho, com legenda, vem sempre 1,1 s antes do tiro. As duas trocas vão juntas.

`js/historia/partes/p03.js:161`
```diff
- s.pronto < 1.1 && !av
+ s.pronto < 1.1 * calma(h) && !av
```

`js/historia/partes/p03.js:161`
```diff
- else if (s.pronto > 1.5) av = false
+ else if (s.pronto > 1.1 * calma(h)) av = false
```

### M5 · MÉDIO · QUATRO: a empilhadeira ignora "sem pressa" e perde a legenda
A velocidade é fixa, e o motor só tem legenda com direção na primeira fase; nas outras, quem não ouve não sabe de onde ela vem.

`js/historia/partes/p04.js:141`
```diff
- * (F.lento > 0 ? .55 : 1); F.s +=
+ * (F.lento > 0 ? .55 : 1) / calma(h); F.s +=
```

`js/historia/partes/p04.js:143`
```diff
- < 14 && f === 1) h.som('p4.s.motor'
+ < (f === 1 ? 14 : 9)) h.som('p4.s.motor'
```

### M6 · MÉDIO · QUATRO: a briga pela Dose ignora "sem pressa"
Estes inimigos têm cérebro próprio: reação, pausa entre rajadas e o dano que faz largar o frasco são fixos.

`js/historia/partes/p04.js:96`
```diff
- K.reacao * dif().reacao *
+ K.reacao * dif().reacao * calma(h) *
```

`js/historia/partes/p04.js:99`
```diff
- K.pausa * dif().reacao *
+ K.pausa * dif().reacao * calma(h) *
```

`js/historia/partes/p04.js:117`
```diff
- D.dano > 46
+ D.dano > 46 * calma(h)
```

### M7 · MÉDIO · CINCO: a antena solta sozinha em 12 s com "alternar"
O interruptor de usar vence no meio do ajuste. O vento também ignora "sem pressa".

`js/historia/partes/p05.js:130`
```diff
- h.pos.y > 5.5 && h.tecla('use')
+ h.pos.y > 5.5 && (h.M.liga.use = 0, h.M.segurando('antena', h.tecla('use')))
```

`js/historia/partes/p05.js:130`
```diff
- raj * h.dt * (seg ? 1 : 2)
+ raj * h.dt * (seg ? 1 : 2) / calma(h)
```

### M8 · MÉDIO · CINCO: telhado, corrida no escuro e mordida ignoram "sem pressa"
A telha cede, os zumbis correm e o aviso da mordida (0,42 s) valem o mesmo com a opção ligada.

`js/historia/partes/p05.js:90`
```diff
- r += h.dt / (h.dif === 2 ? .8 : h.dif ? 1.1 : 1.5)
+ r += h.dt / ((h.dif === 2 ? .8 : h.dif ? 1.1 : 1.5) * calma(h))
```

`js/historia/partes/p05.js:207`
```diff
- z.vv = 2.5 + (i % 3) * .55 + h.dif * .25;
+ z.vv = (2.5 + (i % 3) * .55 + h.dif * .25) / calma(h);
```

`js/historia/partes/p05.js:44`
```diff
- z.bate = .42; z.espera = 1.4;
+ z.bate = .42 * calma(h); z.espera = 1.4 * calma(h);
```

### M9 · MÉDIO · CINCO: corda e escada arrastam a câmera com "reduzir movimento"
São 1,5 s e 1,3 s de viagem que a pessoa não controla.

`js/historia/partes/p05.js:66`
```diff
- yield* anima(h, 1.5, k => { const s =
+ yield* anima(h, h.hist.conforto.reduzir ? .01 : 1.5, k => { const s =
```

`js/historia/partes/p05.js:71`
```diff
- yield* anima(h, 1.3, k => h.tele(
+ yield* anima(h, h.hist.conforto.reduzir ? .01 : 1.3, k => h.tele(
```

### M10 · MÉDIO · SEIS: os Congelados andam na velocidade cheia com "sem pressa"
O tempo até a mordida já respeita a opção (`h.prazoK`); a velocidade (3,2 a 4,7 m/s) não. Virar a câmera a tempo é o reflexo da cena.

`js/historia/partes/p06.js:62`
```diff
- K.anda(b, me.pos, G.derrete ? 2.3 : op.vel || [3.2, 4, 4.7][h.dif], dt, 1.05)
+ K.anda(b, me.pos, (G.derrete ? 2.3 : op.vel || [3.2, 4, 4.7][h.dif]) / calma(h), dt, 1.05)
```

### M11 · MÉDIO · SEIS: a neve ignora "reduzir movimento"
São 420 flocos em volta da câmera na nevasca e 320 vindo de frente a 24 m/s no trenó. A troca deixa 30% deles, mais lentos; a névoa, que é a regra da cena, não muda.

`js/historia/partes/p06.js:38`
```diff
- n = 420, cor = 0xffffff) { //
+ n = 420, cor = 0xffffff) { if (h.hist.conforto.reduzir) { n = Math.round(n * .3); vento = vento.map(k => k * .4); } //
```

### M12 · MÉDIO · NOVE: a gravação do Dan anda igual com "sem pressa"
O tempo para se posicionar cresce, mas o alvo passa a 4,4 m/s e há uma bala só. Com a troca, as paradas também ficam mais longas (`poe` já calcula isso).

`js/historia/partes/p09.js:186`
```diff
- a = poe(r, 4.4, R);
+ a = poe(r, 4.4 / calma(h), R);
```

### G1 · MÉDIO · Motor (não é meu, só proposta): reação e mordida ignoram "sem pressa"
O `historia_config.js` promete prazos e reflexos dos inimigos mais lentos, mas em `atores.js` só `visao` (linha 97) aplica. Vale para todas as partes.
- `js/historia/atores.js:32`, depois de `dif`: `const reac = () => dif().reacao * (M.hist.conforto.semPressa ? HIST.semPressa : 1);`
- `js/historia/atores.js:114`: `K.reacao * D.reacao *` passa a `K.reacao * reac() *`
- `js/historia/atores.js:119`: `(a.o.pausa || K.pausa) * D.reacao *` passa a `(a.o.pausa || K.pausa) * reac() *`
- `js/historia/atores.js:129`: `a.bate = .42; a.espera = K.golpe;` passa a `{ const s = M.hist.conforto.semPressa ? HIST.semPressa : 1; a.bate = .42 * s; a.espera = K.golpe * s; }`
- Não mexer no erro de mira (linha 122): ali `D.reacao` é pontaria.

### G2 · MÉDIO · Motor (não é meu, só proposta): um toque em "usar" fica ligado por até 12 s
Com "alternar", o toque que fala com alguém ou abre um painel deixa `M.liga.use` ligado. É a causa de fundo de parte do A2.

`js/historia/motor.js`, função `acao`
```diff
- const u = M.uso; u.fn(); return true;
+ const u = M.uso; M.liga.use = 0; u.fn(); return true;
```

## Baixos

### B1 · BAIXO · DOIS: a legenda do gravador escondido sai sem direção
O som tem lugar; a legenda não diz qual.

`js/historia/partes/p02.js:161`
```diff
- h.som('p2.s.rolo'); h.toca('uiTick', [x, z]);
+ h.som('p2.s.rolo', [x, z], 'uiTick');
```

### B2 · BAIXO · DOIS: o letreiro das horas some em 2 s e não tem fundo
Texto claro sobre a cena clara do amanhecer. O contraste não foi medido na tela.

`js/historia/partes/p02.js:314`
```diff
- h.M.hud.meio('', `<h2>${h.t('p2.ec.horas')}</h2>`); yield h.apos(2);
+ h.M.hud.meio('', `<div style="padding:14px 30px 16px;background:rgba(4,5,7,.8)"><h2>${h.t('p2.ec.horas')}</h2></div>`); yield h.apos(2 * calma(h));
```

### B3 · BAIXO · TRÊS: o ritmo do laboratório ignora "sem pressa"
Só o termômetro desacelera.

`js/historia/partes/p03.js:156`
```diff
- zt = 6
+ zt = 6 * calma(h)
```

`js/historia/partes/p03.js:156`
```diff
- ct = 11
+ ct = 11 * calma(h)
```

### B4 · BAIXO · TRÊS e QUATRO: zumbis chegam de vários lados sem legenda do lado certo
Na sirene da TRÊS, um gemido só, num ponto fixo, vale por três entradas. Na saída da QUATRO não há nenhum.

`js/historia/partes/p04.js:219`
```diff
- for (const p of [[23.8, 9.6], [14, -11], [24, -9.6]]) Z.push(h.zumbi(p, {}));
+ for (const p of [[23.8, 9.6], [14, -11], [24, -9.6]]) { Z.push(h.zumbi(p, {})); h.som('p4.s.gemido', p, 'groan'); }
```

`js/historia/partes/p03.js:100`
```diff
- h.som('p3.s.gemido', [20, -84], 'groan'); for (const p of [[20, -83], [21, -52], [-21, -52]]) {
+ for (const p of [[20, -83], [21, -52], [-21, -52]]) {
```

`js/historia/partes/p03.js:100`
```diff
- h.zumbi(p, { rumo: [0, -52], veloz: h.dif > 1 });
+ h.zumbi(p, { rumo: [0, -52], veloz: h.dif > 1 }); h.som('p3.s.gemido', p, 'groan');
```

### B5 · BAIXO · QUATRO: a lista do manifesto passa em 5,6 s fixos
É texto para ler. As três trocas vão juntas.

`js/historia/partes/p04.js:207`
```diff
- t: 5.6, reto: 1, faz: () => h.toca('hsRisco')
+ t: 5.6 * calma(h), reto: 1, faz: () => h.toca('hsRisco')
```

`js/historia/partes/p04.js:206`
```diff
- while (t < 7)
+ while (t < 7 * calma(h))
```

`js/historia/partes/p04.js:206`
```diff
- t / 5.6
+ t / (5.6 * calma(h))
```

### B6 · BAIXO · CINCO: três tempos fixos
Aviso do freio do ônibus, 40 s para levantar um aliado e o cartão do dia.

`js/historia/partes/p05.js:105`
```diff
- yield h.espera(.9);
+ yield h.espera(.9 * calma(h));
```

`js/historia/partes/p05.js:158`
```diff
- h.espera(40)
+ h.espera(40 * h.prazoK)
```

`js/historia/partes/p05.js:78`
```diff
- h.apos(1.8)
+ h.apos(1.8 * calma(h))
```

### B7 · BAIXO · CINCO: legenda com direção para som do próprio jogador
A telha e o vidro estalam debaixo dos pés, e a direção sai sem sentido.

`js/historia/partes/p05.js:90`
```diff
- h.som('p5.s.telha', p, 'hsToc')
+ h.som('p5.s.telha', null, 'hsToc')
```

`js/historia/partes/p05.js:122`
```diff
- h.som('p5.s.vidro', me.pos, 'hsVidro')
+ h.som('p5.s.vidro', null, 'hsVidro')
```

### B8 · BAIXO · SEIS: o galão que balança no segundo fogareiro
Vai e volta a até 5,5 m/s. Não há relógio, mas o frio corre.

`js/historia/partes/p06.js:130`
```diff
- move: t => [Math.sin(t * 2.1) * 2.6, -Math.abs(Math.sin(t * 2.1)) * -.35, 0]
+ move: t => [Math.sin(t * 2.1 / calma(h)) * 2.6, -Math.abs(Math.sin(t * 2.1 / calma(h))) * -.35, 0]
```

## Conferido e em ordem
- **Teclas:** todo `{tecla:…}` das sete partes aponta para tecla que existe e segue o remapeamento. A única escrita à mão é "1 vai, 2 para, 3 espera agachado, 4 desliga" (`p3.fe.ordens`): são os números lidos crus pela cena, fora do remapeamento.
- **DOIS:** Morse com legenda curto/longo, velas com símbolo além da cor.
- **TRÊS:** canos com anéis e legenda, ordens do Ferrugem com rótulo, cenas do olhar com "reduzir".
- **QUATRO:** cães e caixote com prazo e legenda; contêiner da Lia com número além da cor.
- **CINCO:** porão, escada e chuva respeitam as opções; o 6 e o 9 têm sublinhado; as dicas de lugar trazem direção além da cor da casa.
- **SEIS:** latidos com direção e pegadas, galões com ÁGUA e QUEROSENE escritos, batidas com "duas" e "três" na legenda, fuga em `h.prazoK`, trenó mais lento com "sem pressa", tremor da câmera desligado com "reduzir".
- **SETE:** suspeita, luneta, golpes de faca, martelo, blefes e a Madame Vidro respeitam "sem pressa" e têm legenda; os compradores têm chapéu, leque, medalhas e estetoscópio além da cor.
- **NOVE:** paredes, granadas (anel e legenda), Marreta, Vespa, doses, ordens do rádio e o farejo respeitam "sem pressa"; a parede errada tem letreiro e cabos.

## NÃO conferido
- Nada na tela: contraste real, tamanho de letra, leitura no escuro (palco da SETE, luzes da CINCO) e enjoo no trenó da SEIS.
- Nada jogado: nenhuma troca foi testada em partida, nem com "alternar" ou "sem pressa" ligados.
- Controle, leitor de tela e daltonismo simulado.
- Outras sessões editam estes arquivos; os trechos foram reencontrados ao gerar este relatório.
