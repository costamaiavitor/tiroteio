# Partes OITO, DEZ, ONZE e DOZE: experiência de quem joga pela primeira vez

Leitura do código e dos textos. Nada foi editado fora deste arquivo. Críticos: 0. Altos: 3.
Caminhos curtos: `p12.js` é `js/historia/partes/p12.js`; `textos/p12.js` é `js/historia/textos/p12.js`.

## Altos

**A1. "Pra onde eu ia?" some em quase toda etapa** · `js/historia/menu.js:74`
- Vê: quem se perde no Normal abre a caderneta e não acha ajuda nenhuma até 3 erros ou 240 s. As tabelas `onde` das partes quase nunca aparecem.
- Causa: o botão `#po` só é desenhado com `!M.pensar && M.lugar`, e quase toda etapa define `pensar`. O roteiro §2.1 pede "disponível sempre".
- Correção (motor, com quem cuida do menu): desenhar `#po` sempre que houver `M.lugar`, ao lado de "Pensar" ou da dica, e escrever a resposta num `<p>` próprio, sem apagar `#pens`.

**A2. O painel do andar secreto pode ficar sem solução** · `partes/p12.js:153` e `190-195`, `textos/p12.js:571`
- Vê: no patamar o teclado pede os oito números da escadaria do morro. Quem não examinou a placa nos escritórios não tem onde achá-los. O "Pensar" manda olhar as cópias dos escritórios, mas o elevador não volta para lá. O caso "O andar que não existe" fica impossível.
- Causa: as três cópias são pontos opcionais no meio de um tiroteio e nada chama a atenção para elas. Não viram pista. A aba Falas só guarda o que foi examinado, e só mostra textos da parte atual (ver M1).
- Correção: em `patamar`, criar um ponto que aparece depois de o painel ser aberto:
  `if (!h.robo && !feito(h, 'andar')) h.ponto([-20, -8], { txt: 'ui.ler', alt: 1, raio: 2.6, repete: 1, se: () => !!h.vars.pn }, function* () { yield h.nota('p12.pa.fotos'); });` com um adereço de papel no lugar.
  - `'p12.pa.fotos': ['nota', 'FOTOS DOS ESCRITÓRIOS\nVerso: lua, flor, folha, pomba.\nEscadaria, de baixo para cima: 2, 8, 4, 6, 5, 3, 9, 0.\nVidro: ONIUQA.']`
  - `p12.d.painel`: "Símbolos: o hino das velas. Números: a escadaria do morro. Letras: o espelho. O Boto deixou fotos dos três ao lado do painel."

**A3. A mãe manda o menino para o lado errado** · `textos/p10.js:93` (`p10.am.3`)
- Vê: "Cozinha e depois à direita", mas o quarto fica à esquerda de quem vem da sala. `p10.on.quarto` (linha 380) já diz esquerda.
- Correção: "Cozinha e depois à esquerda, senhor cavaleiro! E sem correr!"

## Médios

### Geral
**M1. Pistas de partes anteriores somem** · `js/historia/menu.js:69`. A aba só lista ids da tabela da parte atual (`M.tab[p]`). O julgamento e o painel da DOZE pedem memória das partes 2 a 11. Correção: carregar as tabelas das partes vencidas para essa aba, ou gravar o texto junto com a pista.

### Parte OITO
**M2. A volta não tem checkpoint** · `partes/p08.js:75-85`. Morrer na janela da Zuleide repete 5 falas, a lata, o ônibus e as lutas. Correção: `v.vo` com `h.guarda()` depois da conversa inicial, do ônibus e das falas do muro; pular o que já foi feito.

**M3. A Kombi não diz que é preciso atirar** · `partes/p08.js:162`, `textos/p08.js:143` e `151`. A primeira orientação geral vem com a lataria abaixo de 35, e a morte não explica a causa.
- `p8.x.comoK1`: "Acenda 12 trechos. Atire em quem agarrar a Kombi. {tecla:mark} liga a musiquinha: ela corre mais e atrai mais gente."
- `p8.x.lataria`: "A Kombi não aguentou. Atire em quem se agarrar nela."

**M4. A dica fala da fila quando o objetivo já é a Bia** · `partes/p08.js:146`. Correção: `h.pensar('p8.d.bia')`, fala do Dan: "A diretoria tem uma porta nos fundos. Os caixotes ficam logo depois: pular e, no ar, agachar."

### Parte DEZ
**M5. Morrer nos tanques repete caminhada, cena e ordem** · `partes/p10.js:252-254`. O último `guarda` é `v.ce = 3`, antes de tudo isso. Correção: envolver do `chegar` até a ordem em `if (!v.tq) { … v.tq = 1; h.guarda(); }`, deixando `h.pensar('p10.d.tanques')` fora.

**M6. A foto não lembra a tecla nem avisa que o lugar está errado** · `partes/p10.js:120-122`. O cartão dura 8 s; com a foto erguida longe do ponto não há resposta. Correção: barra fixa com `h.t('{tecla:mark}')` e, com `erg && d >= K10.foto.longe` por 6 s, `p10.ft.h6` (Dan): "Daqui nada se parece com a foto. Primeiro eu preciso achar o lugar."

### Parte ONZE
**M7. O enigma de cada fita só aparece por 9 s** · `partes/p11.js:171`. A pista guardada é genérica. Correção: `h.pista(F.ouve)` junto do cartão.

**M8. Dentro da Capela o objetivo continua "Entre na Capela"** · `partes/p11.js:255`. A porta seguinte só abre depois de falar com o ferido. Correção, depois de `chegar([-11, 0])` e se `!h.vars.fer`: `h.objetivo('p11.o.ferido', 'p11.l.capela')`, "Fale com o homem caído na Capela".

**M9. A fuga não diz para que lado** · `partes/p11.js:235`. O lugar mostrado é "a fonte", com zumbis velozes atrás. Correção: `p11.l.cano`, "Boca do cano, a leste da fonte", e entrada em `onde`: "O cano fica do lado leste, perto da parede do norte."

**M10. Errar o ritmo obriga a refazer as três escolhas** · `partes/p11.js:212-217`. Correção: guardar `certa = true` quando a ordem sair certa e, na volta do laço, usar `Q = [0, 1, 2]` e repetir só o ritmo.

**M11. O aviso sem volta vem depois das pedras da fonte** · `partes/p11.js:218` e `233`. Correção: no fim de `altar`, se sobrar caso, Lia (`p11.al.6`): "Se ficou coisa para ver no refúgio, vê agora. Depois da fonte a gente só sai pelo cano."

### Parte DOZE
**M12. No julgamento, a resposta certa segue a ordem da lista** · `partes/p12.js:272-274`. As certas são 0, 1, 2 e 3: basta escolher sempre a próxima linha. Correção: `P = ['p12.ju.pm', 'p12.ju.pr', 'p12.ju.pe', 'p12.ju.pt', 'p12.ju.pf']` e `certa` 2, 0, 4 e 1.

**M13. A linha de defesa pune sem ser ensinada** · `partes/p12.js:242`. A barra cai com inimigo em z < -6. Como eles perseguem o Dan, recuar até a caixa de munição (z -10,6) os puxa para lá. Correção: antes da primeira leva, uma vez, Rocha (`p12.de.linha`): "Fique na frente, 413! Se você recuar até a escada, eles vêm atrás, e a linha cai!"

**M14. "Acerte a trava amarela" continua depois do acerto** · `partes/p12.js:245-246`. Correção: em `fecha`, `h.objetivo('p12.o.oeste', 'p12.l.escada')`: "Segure a boca do oeste até a leva acabar".

**M15. Nos casos opcionais não há saída** · `partes/p12.js:209`, `219`, `230`. Depois de entrar, só se volta ao patamar resolvendo. Correção: ponto repetível junto à chegada (`S.carga`; `[0, 4.2]`; `T.ini`), texto "voltar ao patamar", com `h.preto(1, .4)`, `h.vaiPara('patamar')` e `h.ate(() => false)`, como na linha 205. No Galdino, só com `!anda`. O progresso em `h.vars` já permite retomar.

**M16. O caso do Galdino não diz onde estão os barulhos nem por que falhou** · `partes/p12.js:380`, `textos/p12.js:438`.
- `onde['p12.l.saguao']`: "Telefone na mesa lilás, a oeste. Café no canto sudoeste. Catraca do lado leste."
- `p12.m.galdino`: "Pegaram o Seu Galdino no caminho. Ligue um barulho longe antes de mandar ele andar."

**M17. No fim do caminho B, a dica contradiz o objetivo** · `partes/p12.js:311` e `318`. O objetivo é "Não se esconda", mas o `pensar` ainda diz "Primeiro o armário". Morrer ali repete a fala da Lia que manda entrar num armário já trancado. Correção: com `v.ar >= 3`, `fita` recebe `[]`; em `encara`, `h.pensar('p12.d.encara')`.
- `p12.d.encara`: "Agora é de frente. Ela vem devagar: eu recuo, atiro e não paro."
- `p12.o.encara`: "Não se esconda: encare e atire"
- Mesmo problema no caminho A (linha 308): `p12.o.golpe` "Atire até a Lisandra cair", com `p12.d.golpe`: "A Célia já passou. Agora a bala entra a qualquer hora."

**M18. Na antena, morrer na carga repete a dose e a conversa** · `partes/p12.js:341`. `v.carga = 1` é gravado e nunca lido. Correção: `if (!v.carga) { …dose e falas…; v.carga = 1; h.guarda(); }`. Depois, `h.pensar('p12.d.carga')`: "Perto da torre a carga anda depressa. Longe dela, leva o dobro do tempo."

**M19. Muita fala seguida depois do chefe** · `partes/p12.js:328-331`. No caminho B com todos os casos são umas 14 falas sem mexer no jogo. Correção: antes do bloco do Abenhata, `h.trava(false); yield h.usar(ab, { txt: 'ui.falar', raio: 3 }); h.trava(true);`.

## Baixos

| Onde | O que vê | Correção |
|---|---|---|
| `textos/geral.js`, `ui.ant.9` | "antes de ele bater" ignora a Daniela | "antes de {ele/ela} bater na porta" |
| `p08.js:111` | O portão da escola toca e não responde antes da bateria | ponto com `se: () => !v.bat`, Dan: "Primeiro a Kombi. Depois eu volto aqui." |
| `p08.js:114` | Dica fala de gatos durante a bateria; 4 falas repetem se morrer | `h.pensar(null)` na bateria; `v.of = 1; h.guarda()` depois das falas |
| `textos/p08.js:154` | Rodada escura sem a tecla da lanterna | "Eles apagaram a rua. {tecla:flashlight}: lanterna" |
| `p08.js:211` | A caixa de luz some por alguns segundos sem motivo | manter o ponto; durante a espera, `hsErro` e "O fusível ainda está quente." |
| `p10.js:92-93` | Ser pego longe faz a volta refazer cada desvio | cortar o laço da trilha ao cruzar um ponto antigo |
| `p10.js:132-135` | Cada nova tentativa dos pratos repete falas e perguntas | `v.prF` para as falas; pular pergunta já feita |
| `p10.js:165`, `167` | Três coisas a examinar sem contagem | `h.objetivo` com itens marcados a cada exame |
| `p10.js:212-213` | Conversa longa antes da mala | passar `vo.7` e `vo.8` para a caminhada, com `h.diz` |
| `p10.js:223` | Itens da casa nunca são marcados | tirar os itens |
| `p10.js:250` | Depois da leva do holofote o objetivo não muda | `h.objetivo('p10.o.beco', 'p10.l.beco')` antes de `chegar([2, -3])` |
| `p11.js:163` | Morrer num andar repete a descida | `if (v.dsc !== v.nv) { yield* desce(h, l, v.nv); v.dsc = v.nv; h.guarda(); }`, conferindo o cenário que `desce` monta |
| `p11.js:199` | A flor está na sala do altar; o lugar diz Refúgio | `p11.o.of3`: "Flor, na sala do altar" |
| `p11.js:216` | "O ritmo está na caderneta" nem sempre é verdade (M1) | `p11.x.ritmo2`: "{tecla:use} põe uma oferenda: uma, espera, duas juntas." |
| `p11.js:274` | A lista mostra três itens, mas só um funciona por vez | mostrar só os já liberados |
| `p12.js:134` | A tecla do apito some em 6 s | barra fixa com `h.t('{tecla:mark}')`, como na OITO |
| `p12.js:147`, `159`, `165`, `170` | A dica continua a do trecho anterior | `h.pensar(null)` junto do novo objetivo: aí "Pra onde eu ia?" aparece |
| `p12.js:191` | Reabrir o painel zera a contagem de erros da dica | `if (h.M.pensar !== 'p12.d.painel') h.pensar('p12.d.painel')` |
| `p12.js:206` | O patamar não lista o que falta | passar os três casos como itens de `h.objetivo` |
| `p12.js:353`, `375` | Nada diz que os cartões finais passam com Espaço | linha no rodapé: "Espaço: continuar" |

## O que está bom
- OITO: a escola ensina antes de punir; checkpoint por rodada e por casa; aviso antes da Kombi.
- DEZ: esconderijo ensinado antes dos médicos; ser pego não repete conversa; o poço explica o erro e libera na quinta tentativa; aviso na mesa.
- ONZE: conversas não se repetem; checkpoint por zona; fonte e Hora do Sino ensinadas.
- DOZE: checkpoint por grupo na rua, por sala, por válvula, por leva e por fase do chefe; o laboratório avisa antes de virar; cada fase do chefe diz o que fazer e dá dica depois de tiros perdidos; aviso antes da defesa.

## Decisões tomadas
- A2 é alto, e não crítico: o caso é opcional e a história segue.
- A1 e M1 são do motor: só descritos.
- M15: os casos têm porta de volta ao serem resolvidos e aviso antes de fechar; falta só poder desistir.

## Não conferi
- Nada foi executado: nem navegador, nem robô, nem testes, nem capturas. As correções não foram testadas.
- Duração real de cada trecho, dificuldade dos combates e legibilidade na tela. "Quantas falas" é contagem no código.
- Se `[-20, -8]` (A2) e os pontos de saída de M15 ficam livres e visíveis: conferi só as plantas no código.
- Se a troca de ordem do julgamento (M12) passa nos testes: só procurei em `tests/`, e nenhum cita essas pistas pelo id.
- `prompt-claude-code.md` §5 não foi lido.
