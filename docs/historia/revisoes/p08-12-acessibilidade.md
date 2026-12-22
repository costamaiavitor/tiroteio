# Partes OITO, DEZ, ONZE e DOZE: revisão de acessibilidade

Feita em 21/12/2026 por leitura de código. Nenhum arquivo do jogo foi editado. **Nada foi visto na tela nem jogado**: os contrastes são contas com as cores do código. Referência: §2.8 do roteiro, regras fixas e WCAG 2.1 AA.

**Resultado:** nenhum crítico, 1 alto, o resto médio e baixo. O outro alto que eu tinha (aperto de mão da DEZ com "sem pressa") já estava corrigido no código quando reli: `p10.ap.como2` existe e o cartão fica 60 s.

**Como aplicar:** cada bloco é um pedaço de linha (`-` sai, `+` entra), porque as linhas são longas. O M0 vem primeiro: ele cria `calma(h)`, que os outros usam. Os números de linha são da leitura de hoje; se o arquivo mudou, procure pelo trecho.

**Conferido em uma cópia fora do projeto:** todas as trocas, menos a M4b, encaixam no código atual, `node --check` passa nos arquivos alterados e `historia-textos.test.mjs` passa 7 de 7 nas quatro partes. Isso prova sintaxe e textos, não o comportamento em jogo.

## Decisões minhas
- "Reduzir movimento" vence o plano único da DEZ e a viagem do elevador da ONZE, só com a opção ligada.
- "Sem pressa" usa sempre o `HIST.semPressa` (1,7) nos reflexos, no lugar dos números soltos.
- G1, G2 e G3 ficam em arquivos do motor: são só descrição e proposta.

## Achados

### A1 · ALTO · Altar da Parte ONZE: com "segurar vira alternar" o ritmo é impossível (Normal e Difícil, sem "sem pressa")
A pessoa toca 3 vezes e o jogo conta 2: a tecla de usar vira interruptor (`motor.js:126` liga `M.liga.use`), então o 2.º toque só desliga e não gera borda de subida. O altar nunca abre, e não há saída depois de N erros. Quem precisa de "alternar" fica presa no altar até ligar também "sem pressa". Correção: ler a tecla física, apagando o interruptor a cada quadro.

`js/historia/partes/p11.js:216`
```diff
- yield () => { const b = h.tecla('use'); t += h.dt; if (b && !ant)
+ yield () => { h.M.liga.use = 0; const b = h.tecla('use'); t += h.dt; if (b && !ant)
```

### M0 · MÉDIO · Base: um `calma(h)` por parte (as correções abaixo usam)
`h.prazoK` mistura a dificuldade; para janelas de reflexo falta um fator só de "sem pressa". Hoje cada parte usa um número solto (1,5 na OITO, 1,6 na DEZ, 1,5 e 1,6 na DOZE) em vez do `HIST.semPressa` (1,7).

`js/historia/partes/p08.js:10`
```diff
- const via = h => h.decidiu('escolha')
+ const calma = h => h.hist.conforto.semPressa ? h.M.HIST.semPressa : 1; // "sem pressa": estica janela e reflexo sem mexer na dificuldade
+ const via = h => h.decidiu('escolha')
```

`js/historia/partes/p08.js:14`
```diff
- * (h.hist.conforto.semPressa ? 1.5 : 1), naSaida
+ * calma(h), naSaida
```

`js/historia/partes/p10.js:15`
```diff
- const via = h => h.decidiu('escolha')
+ const calma = h => h.hist.conforto.semPressa ? h.M.HIST.semPressa : 1; // "sem pressa": estica janela e reflexo sem mexer na dificuldade
+ const via = h => h.decidiu('escolha')
```

`js/historia/partes/p10.js:17`
```diff
- * (h.hist.conforto.semPressa ? 1.6 : 1), naSaida
+ * calma(h), naSaida
```

`js/historia/partes/p10.js:133`
```diff
- lento = h.hist.conforto.semPressa ? 1.5 : 1,
+ lento = calma(h),
```

`js/historia/partes/p11.js:13`
```diff
- const via = h => h.decidiu('escolha')
+ const calma = h => h.hist.conforto.semPressa ? h.M.HIST.semPressa : 1; // "sem pressa": estica janela e reflexo sem mexer na dificuldade
+ const via = h => h.decidiu('escolha')
```

`js/historia/partes/p12.js:18`
```diff
- const VIDA = h =>
+ const calma = h => h.hist.conforto.semPressa ? HIST.semPressa : 1; // "sem pressa": estica janela e reflexo sem mexer na dificuldade
+ const VIDA = h =>
```

`js/historia/partes/p12.js:294`
```diff
- para = 2.2 * (h.hist.conforto.semPressa ? 1.6 : 1)
+ para = 2.2 * calma(h)
```

`js/historia/partes/p12.js:323`
```diff
- K.sino[seis ? 0 : 1] * (h.hist.conforto.semPressa ? 1.5 : 1)
+ K.sino[seis ? 0 : 1] * calma(h)
```

### M1 · MÉDIO · OITO, Pratinha: "sem pressa" e Fácil fazem ele perseguir por MAIS tempo
`perdeu > Q.some * reac(h)`: `reac` cresce com o conforto, então ele leva 6 s para desistir em vez de 3,5 (no Fácil com "sem pressa", 8,9 s; no Difícil, só 2,5 s). O fator está invertido.

`js/historia/partes/p08.js:216`
```diff
- (perdeu += dt) > Q.some * reac(h)
+ (perdeu += dt) > Q.some / reac(h)
```

### M1b · MÉDIO · OITO, Pratinha: o aviso "?" / "VISTO" nunca aparece
O HUD só mostra o indicador para quem está em `ronda` ou `vigia`, e ele é criado como `parado`. Quem não ouve não sabe que está sendo notado. O `cerebro` dele tem prioridade sobre o modo, então o comportamento não muda.

`js/historia/partes/p08.js:209`
```diff
- nome: 'Pratinha', arma: 'nova', modo: 'parado'
+ nome: 'Pratinha', arma: 'nova', modo: 'vigia'
```

`js/historia/partes/p08.js:210`
```diff
- a.cerebro = cer; a.modo = 'parado';
+ a.cerebro = cer; a.modo = 'vigia';
```

### M2 · MÉDIO · OITO, prazos fixos: alarme do carro (22 s) e ataque à Kombi
O alarme dá 22 s fixos para voltar à árvore e segurar a tecla. Na Kombi, o ritmo dos zumbis e o dano por segundo na lataria também ignoram "sem pressa".

`js/historia/partes/p08.js:104`
```diff
- alarme = 22; yield
+ alarme = 22 * calma(h); yield
```

`js/historia/partes/p08.js:157`
```diff
- v.lat -= Q.agarra * dific(h).dano * dt;
+ v.lat -= Q.agarra * dific(h).dano * dt / calma(h);
```

`js/historia/partes/p08.js:160`
```diff
- tZ = mus ? Q.ritmo[0] : Q.ritmo[1];
+ tZ = (mus ? Q.ritmo[0] : Q.ritmo[1]) * calma(h);
```

### M3 · MÉDIO · OITO, os dois que correm chegam pelos lados sem legenda
`snarl` só ganha legenda automática até 10 m; eles nascem a uns 13 m. Quem não ouve só lê "Esses dois correm!", sem direção. Correção: uma legenda para cada lado.

`js/historia/partes/p08.js:80`
```diff
- h.toca('snarl', [-12, 7]);
+ for (const x of [-12, 12]) h.som('ui.s.bote', [x, 7.4], 'snarl');
```

### M4 · MÉDIO · DEZ, reflexos que ignoram "sem pressa": tiro de tocaia e encaixe da foto
A janela do tiro de surpresa ao sair do esconderijo é 1,6 s fixo. A foto pede mira de 7 graus parada por 0,8 s, e a folga maior só existe no Fácil (duas vezes na mesma linha).

`js/historia/partes/p10.js:241`
```diff
- bote = p ? 1.6 :
+ bote = p ? 1.6 * calma(h) :
```

`js/historia/partes/p10.js:123` (trocar todas as ocorrências)
```diff
- K10.foto.ang * (h.dif === 0 ? 1.6 : 1)
+ K10.foto.ang * (h.dif === 0 || h.hist.conforto.semPressa ? 1.6 : 1)
```

### M4b · MÉDIO · DEZ, pratos: a legenda aponta sempre para o mesmo lugar
O prato entra ora por um lado, ora pelo outro, mas a legenda e o som saem sempre de [4.5, 3]. Quem não ouve vai para o lado errado ou perde tempo de reação. (Esta troca não passou pela cópia de teste; o trecho foi conferido no arquivo.)

`js/historia/partes/p10.js:136`
```diff
- h.som('p10.s.prato', [4.5, 3], 'hsToc');
+ h.som('p10.s.prato', [4.5 - (n % 2 ? -1 : 1) * 6, 3], 'hsToc');
```

### M5 · MÉDIO · DEZ, "reduzir movimento" não vale quando o médico pega o menino nem no poço
Pego, o menino é arrastado de costas a 7 m/s pelo caminho inteiro, com a câmera junto. No poço, a câmera gira sozinha até meia volta em 2,2 s. Correção: corte seco, como o roteiro já manda na Parte DOZE. **Decisão minha**: só com a opção ligada; o plano único continua para os outros.

`js/historia/partes/p10.js:93`
```diff
- const P = E.trilha; while (P.length) {
+ const P = E.trilha; if (h.hist.conforto.reduzir) { P.length = 1; h.tele(P[0]); yield h.espera(.6); } else while (P.length) {
```

`js/historia/partes/p10.js:207`
```diff
- const k = Math.min(1, t / 2.2); me.yaw
+ const k = Math.min(1, t / (h.hist.conforto.reduzir ? .01 : 2.2)); me.yaw
```

### M6 · MÉDIO · ONZE, seis janelas fixas que ignoram "sem pressa"
Água preta puxa em 0,55 s; a fonte, em 0,5 s; o canto do Pregador dá 6 s para acertar; a Névoa chega 1,4 s depois do aviso; o fôlego do mergulho (6,5 a 11 s) só olha a dificuldade.

`js/historia/partes/p11.js:89`
```diff
- t / K.poco.some)
+ t / K.poco.some / calma(h))
```

`js/historia/partes/p11.js:89`
```diff
- t > K.poco.some)
+ t > K.poco.some * calma(h))
```

`js/historia/partes/p11.js:228`
```diff
- K.fonte.some) * .8
+ K.fonte.some / calma(h)) * .8
```

`js/historia/partes/p11.js:229`
```diff
- if (afunda > K.fonte.some) {
+ if (afunda > K.fonte.some * calma(h)) {
```

`js/historia/partes/p11.js:124, 125` (trocar todas as ocorrências)
```diff
- K.pregador.canto
+ (K.pregador.canto * calma(h))
```

`js/historia/partes/p11.js:153`
```diff
- yield h.espera(1.4); na = true;
+ yield h.espera(1.4 * calma(h)); na = true;
```

`js/historia/partes/p11.js:154, 187` (trocar todas as ocorrências)
```diff
- s: K.mergulho[h.dif],
+ s: K.mergulho[h.dif] * calma(h),
```

### M7 · MÉDIO · ONZE, freio do elevador: "a alavanca vermelha" só se acha pela cor, em 3,4 s
A fala dá só a cor. A legenda "o cabo estala" sai de [0, 0], onde o Dan está: a direção escrita é sem sentido. Correção: dizer o lugar e dar uma legenda com a direção da alavanca.

`js/historia/partes/p11.js:157`
```diff
- h.som('p11.s.estala', [0, 0], 'hsVidro');
+ h.som('p11.s.estala', null, 'hsVidro'); h.som('p11.s.alavanca', [-1.7, 1.6], 'hsToc');
```

`js/historia/textos/p11.js:16`
```diff
- 'p11.s.estala': i('o cabo estala'),
+ 'p11.s.estala': i('o cabo estala'), 'p11.s.alavanca': i('a alavanca do freio treme'),
```

`js/historia/textos/p11.js:41`
```diff
- O CABO! O freio, {Dani}, a alavanca vermelha!
+ O CABO! O freio, {Dani}! A alavanca no canto da gaiola, do outro lado da manivela!
```

### M8 · MÉDIO · ONZE, manivela: "alternar" é aplicado duas vezes
`h.tecla('use')` já vem alternada e ainda passa por `M.segurando`. O 2.º toque não desliga, e depois de 12 s o estado dos dois se separa: a manivela gira sozinha ou precisa de toque duplo. Correção: deixar só o `segurando`.

`js/historia/partes/p11.js:150`
```diff
- && h.M.segurando('manivela', h.tecla('use'))
+ && (h.M.liga.use = 0, h.M.segurando('manivela', h.tecla('use')))
```

### M9 · MÉDIO · ONZE, descida do elevador: as paredes correm em volta da câmera por 22 s ou mais com "reduzir movimento"
É a cena que mais dá enjoo da parte, e a opção não a toca. A barra DESCIDA já informa o avanço.

`js/historia/partes/p11.js:134`
```diff
- y += h.dt * 2.4 * f;
+ y += h.hist.conforto.reduzir ? 0 : h.dt * 2.4 * f;
```

### M10 · MÉDIO · DOZE, escritórios: a luz da sala salta de 8% para 40% a cada marca, sem olhar "reduzir flashes"
São saltos secos a cada 6 a 9 s durante a sala inteira. Correção: com a opção, luz média fixa (24%), que ainda mostra os agentes.

`js/historia/partes/p12.js:153`
```diff
- let on = false; for (;;) { yield; const k = h.agora < claro; if (k !== on) { on = k; h.luz(k ? .4 : .08); } }
+ let on = 0; for (;;) { yield; const k = h.hist.conforto.flashes ? .24 : h.agora < claro ? .4 : .08; if (k !== on) { on = k; h.luz(k); } }
```

### M11 · MÉDIO · DOZE, corrida do chefe no palco: "sem pressa" não aumenta a janela de esquiva
O aviso fica mais longo, mas ela continua mirando no Dan até 0,25 s antes de sair e corre a 13 m/s. O tempo real para sair da frente é o mesmo. Correção: travar a mira 0,6 s antes e correr mais devagar pela mesma distância.

`js/historia/partes/p12.js:298`
```diff
- if (E.t > .25) {
+ if (E.t > (h.hist.conforto.semPressa ? .6 : .25)) {
```

`js/historia/partes/p12.js:298`
```diff
- E.m = 'corre'; E.t = 1.5;
+ E.m = 'corre'; E.t = 1.5 * calma(h);
```

`js/historia/partes/p12.js:298`
```diff
- b.vel.x = E.d[0] * 13; b.vel.z = E.d[1] * 13;
+ b.vel.x = E.d[0] * 13 / calma(h); b.vel.z = E.d[1] * 13 / calma(h);
```

### M12 · MÉDIO · DOZE, jato do chefe: sem legenda e sem "sem pressa"
O jato sai a cada 1,5 a 2,2 s. De costas, só o som avisa, e `hsSpray` não está na lista de legendas do motor.

`js/historia/partes/p12.js:122`
```diff
- .multiplyScalar(op.vel || 10)
+ .multiplyScalar((op.vel || 10) / calma(h))
```

`js/historia/partes/p12.js:122`
```diff
- h.toca('hsSpray', de);
+ h.som('p12.s.jato', de, 'hsSpray');
```

`js/historia/textos/p12.js:471`
```diff
-   'p12.s.avisa': [
+   'p12.s.jato': ['interface', 'jato de água preta'],
+   'p12.s.avisa': [
```

### M13 · MÉDIO · DOZE, final do sino: o rádio certo só é anunciado uma vez, e "sem pressa" alonga a tecla
A legenda com direção dura 3,2 s e não volta: quem não ouve procura entre três rádios numa sala de 46 m. E `segura: 1.2 * h.prazoK` faz segurar 2 s com "sem pressa" e só 0,9 s no Difícil (invertido).

`js/historia/partes/p12.js:325`
```diff
- yield olhaPara(h, p, 'p12.u.canal', { segura: 1.2 * h.prazoK, alt: 1.2 });
+ yield h.qualquer([olhaPara(h, p, 'p12.u.canal', { segura: 1.2 / h.prazoK, alt: 1.2 }), (function* () { for (;;) { yield h.espera(4); h.som('p12.s.canal', p, 'hsRadio'); } })()]);
```

### M14 · MÉDIO · DOZE, porta do Galdino, linha de defesa e marcas ignoram "sem pressa"
São medidores que matam (`p12.m.porta`, `p12.m.linha`) e marcas que somem em 3 s ou 3,4 s. O clarão da rodada do sorriso dura 2,6 s fixos, com prazo de 9 s ou mais para ler as poses no escuro.

`js/historia/partes/p12.js:136`
```diff
- P -= n * K.porta.gasta * DANO(h) * h.dt;
+ P -= n * K.porta.gasta * DANO(h) * h.dt / calma(h);
```

`js/historia/partes/p12.js:243`
```diff
- linha -= n * K.linha * DANO(h) * h.dt;
+ linha -= n * K.linha * DANO(h) * h.dt / calma(h);
```

`js/historia/partes/p12.js:159`
```diff
- marcados.set(a, h.agora + 3.4);
+ marcados.set(a, h.agora + 3.4 * calma(h));
```

`js/historia/partes/p12.js:251`
```diff
- marc.set(a, h.agora + 3);
+ marc.set(a, h.agora + 3 * calma(h));
```

`js/historia/partes/p12.js:163`
```diff
- claro = h.agora + 2.6; h.diz(R[r][2]);
+ claro = h.agora + (h.hist.conforto.semPressa ? K.sorriso * h.prazoK : 2.6); h.diz(R[r][2]);
```

### M15 · MÉDIO · DOZE, montagem e créditos passam sozinhos em 6 a 9 s, sem dizer a tecla
Com "sem pressa" o texto precisa esperar a pessoa (SC 2.2.1), e nada na tela fala do Espaço.

`js/historia/partes/p12.js:120`
```diff
- t += h.M.dtReal; const a = !!(k.Space || k.Enter); if (!a) solto = true; if (h.robo || t >= s || (solto && a && t > .3)) { k.Space = k.Enter = false; return
+ t += h.M.dtReal; h.M.hud.pula(0, h.t('ui.pula')); const a = !!(k.Space || k.Enter); if (!a) solto = true; if (h.robo || (t >= s && !h.hist.conforto.semPressa) || (solto && a && t > .3)) { k.Space = k.Enter = false; h.M.hud.pula(null); return
```

### M16 · MÉDIO · DOZE, cartões da montagem: texto claro direto sobre a cena
`#hsMeio` não tem fundo. Pelas cores do código, o título lilás dá 1,55:1 e o texto 1,13:1 sobre a parede da Igreja (0xe8e2cf); a luz da noite melhora isso, e só uma foto mede o valor final. Correção: tarja escura.

`js/historia/partes/p12.js:355`
```diff
- `<h1>${h.t(tit)}</h1><p>${h.t(txt)}</p>`
+ `<div style="padding:14px 30px 16px;background:rgba(4,5,7,.8)"><h1>${h.t(tit)}</h1><p>${h.t(txt)}</p></div>`
```

### M17 · MÉDIO · DOZE, "a mesa lilás" não existe: a mesa é marrom
O objetivo, a fala do Galdino, a dica e o "Pra onde eu ia?" mandam achar pela cor, mas a caixa em [-16, -6] é 0x6e5236. O que identifica é a placa ACOLHIMENTO.

`js/historia/textos/p12.js:21`
```diff
- Tem um na gaveta da recepção, na mesa lilás.
+ Tem um na gaveta da mesa com a placa ACOLHIMENTO.
```

`js/historia/textos/p12.js:520`
```diff
- Ache um crachá na gaveta da mesa lilás
+ Ache um crachá na gaveta da mesa do ACOLHIMENTO
```

`js/historia/textos/p12.js:565`
```diff
- A mesa dela é a única lilás deste prédio.
+ A mesa dela é a que tem a placa ACOLHIMENTO.
```

`js/historia/textos/p12.js:506`
```diff
- A mesa lilás fica a oeste, atrás da coluna, com a placa ACOLHIMENTO.
+ A mesa fica a oeste, atrás da coluna, com a placa ACOLHIMENTO.
```

### B1 · BAIXO · DOZE, cabos e válvulas mudam no mundo só pela cor, ou não mudam
O cabo ligado troca vermelho por lilás na mesma caixa; a válvula fechada não muda nada (`rotation.y = 0` já era 0). A lista do objetivo mostra o "✓", por isso é baixo.

`js/historia/partes/p12.js:340`
```diff
- D.caixa(C[i][0], 1, C[i][1], .3, .2, .3, v.ca[i]
+ D.caixa(C[i][0], 1, C[i][1], v.ca[i] ? .14 : .4, v.ca[i] ? .9 : .16, v.ca[i] ? .14 : .4, v.ca[i]
```

`js/historia/partes/p12.js:182`
```diff
- c.position.set(V[i][0], .6, V[i][1]); g.add(m, c); }));
+ c.position.set(V[i][0], .6, V[i][1]); if (v.v[i]) m.scale.setScalar(.55); g.add(m, c); }));
```

`js/historia/partes/p12.js:185`
```diff
- faz[i].rotation.y = 0;
+ faz[i].children[0].scale.setScalar(.55);
```

### B2 · BAIXO · Legenda com direção para um som que sai do próprio jogador
Com distância 0 a conta da direção dá um lado qualquer ("[o meu apito, à direita]").

`js/historia/partes/p08.js:213`
```diff
- h.som('p8.s.meuApito', h.pos);
+ h.som('p8.s.meuApito');
```

`js/historia/partes/p12.js:135`
```diff
- h.som('p12.s.apito', h.pos, 'hsSino');
+ h.som('p12.s.apito', null, 'hsSino');
```

### B3 · BAIXO · ONZE, recados na rocha com contraste 2,48:1
"VOLTEI AQUI 3 VEZES", "SÓ ÁGUA" e "NÃO É AQUI" ajudam a achar o caminho, mas são bege sobre rocha cinza, no escuro (mínimo para letra grande: 3:1).

`js/historia/partes/p11.js:44`
```diff
- 1.9, .4, t, { gira: g, vazado: true, cor: '#d8d2c4' }
+ 1.9, .4, t, { gira: g, fundo: '#2a2622', cor: '#d8d2c4' }
```

### B4 · BAIXO · ONZE, frasco da Dose Zero: o leitor de tela não recebe as duas gotas
O texto entra por `textContent`, fora da região lida, e fica cerca de 3 s.

`js/historia/partes/p11.js:239`
```diff
- q('p11leg').textContent = h.t(t);
+ q('p11leg').textContent = h.t(t); h.M.hud.voz(h.t(t));
```

`js/historia/partes/p11.js:239`
```diff
- yield h.espera(2.1);
+ yield h.espera(2.1 * calma(h));
```

### B5 · BAIXO · DEZ, o esconderijo não diz a tecla de agachar; DOZE, a carga é "a porta amarela"
A primeira vez de cada ação deve mostrar a tecla (§2.1). A porta tem a placa CARGA, mas a frase só dá a cor.

`js/historia/textos/p10.js:315`
```diff
- Aqui, agachado, ninguém vê você.
+ Aqui, agachado ({tecla:crouch}), ninguém vê você.
```

`js/historia/textos/p12.js:513`
```diff
- O elevador de carga é a porta amarela.
+ O elevador de carga é a porta amarela com a placa CARGA, na parede do leste.
```

### G1 · MÉDIO · Motor: "alternar" fica preso depois de 12 s
`motor.js:126` testa `M.liga[a] ? 0 : …`. O valor vencido ainda é diferente de zero, então o toque seguinte só limpa e nada acontece. Afeta o aperto de mão e toda ação de segurar repetida no mesmo ponto.

`js/historia/motor.js:127`
```diff
- M.liga[a] = M.liga[a] ? 0 : base.now
+ M.liga[a] = M.liga[a] > base.now ? 0 : base.now
```

### G2 · MÉDIO · HUD: cartões de instrução e legendas somem no mesmo tempo com "sem pressa"
Vários cartões são a única explicação do trecho: `p8.x.comoK1` (10 s), `p8.x.comoP1` (12 s), `p11.x.luz2` (8 s), `p11.x.fonte2` (9 s).

`js/historia/hud.js:103`
```diff
- timers.push({ t: dur, f: () => c.remove() });
+ timers.push({ t: dur * (conf().semPressa ? HIST.semPressa : 1), f: () => c.remove() });
```

`js/historia/hud.js:87`
```diff
- dur: dur ?? tempoLegenda(txt),
+ dur: dur ?? tempoLegenda(txt) * (conf().semPressa ? HIST.semPressa : 1),
```

### G3 · MÉDIO · HUD: rótulos das barras (relógios, estado) sem fundo
`.hsb` só tem sombra de texto. Texto claro (#eef0f2) sobre a tarde clara do Vilarejo (cerca de #b9b2a8) dá 1,8:1, estimado pelas cores, sem contar a sombra (mínimo 4,5:1, SC 1.4.3).

`js/historia/hud.js:20`
```diff
- .hsb{width:min(340px,60vw)}
+ .hsb{width:min(340px,60vw);padding:4px 10px;background:rgba(7,8,10,.72)}
```

## Conferido e em ordem
Prazos do elevador e do freio, fases da escola, máquina de lavar, rotas da Kombi, giro do laboratório, sorriso, tremor, `h.clarao`, chuva e helicóptero respeitam as opções. Velas, flor e tanques têm forma ou rótulo próprio. Todo `{tecla:id}` das quatro partes existe, e nenhum texto filtrado traz tecla escrita à mão.

## NÃO conferido
- Tela real: contraste, tamanho de letra e sobreposição.
- As partes jogadas com cada opção ligada, inclusive depois destas correções.
- Leitor de tela real, controle e jogo só com teclado (mirar depende do mouse).
- Legenda dos passos dos atores e o menu e a pausa inteiros.
- Os textos foram lidos por filtro, não linha a linha.
