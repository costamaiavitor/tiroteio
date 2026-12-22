# Partes DOIS, TRÊS, QUATRO, CINCO, SEIS, SETE e NOVE: experiência de quem joga pela primeira vez

Leitura do código e dos textos. Nada foi editado fora deste arquivo. Nenhum teste, robô ou navegador foi rodado.

**Críticos: 0. Altos: 2 (os dois na TRÊS).** O resto é médio ou baixo. Texto novo só entra junto com o código que o usa: o teste recusa id sem uso.

## GERAL (motor: só descrição)

- **G1, já corrigido no motor durante esta revisão (`js/historia/contexto.js:40`).** Reler a mesma pista não recomeça mais a contagem do "Pensar".
- **G2, médio, falta usar nas partes.** `h.semVolta()` sem lista conta todos os casos por resolver, inclusive os que ainda dá para fazer depois e os que já se perderam. O motor já aceita `{ casos: [...], cartao: 'X' }` (`contexto.js:46`), mas nenhuma parte passa a lista. Na TRÊS, a Cozinha (p03.js:140) avisa por três quando só o baralho fecha, e a ambulância (p03.js:222) conta o baralho, já impossível. Correção: `h.semVolta({ casos: ['p3.baralho'] })` e `h.semVolta({ casos: ['p3.ferrugem', 'p3.dentinho'] })`. SEIS, SETE e NOVE têm o mesmo caso, com a correção em cada parte. QUATRO e CINCO estão certas sem lista.

## Parte DOIS

Nenhum crítico ou alto.

- **Médio, `partes/p02.js:191`.** O Quadro exige `p2.qc.c1` (caixa devolvida) e `p2.qc.c2` (prontuários), mas a Fábrica abre com 4 das 6 respostas: dá para chegar sem ter visto as provas. Correção: `certas: [h.hist.pistas.includes('p2.pi.q6') ? 'p2.qc.c1' : 'p2.qc.c4', h.hist.pistas.includes('p2.pi.q2') ? 'p2.qc.c2' : 'p2.qc.c5', 'p2.qc.c3']`, com
  - `'p2.qc.c4': ['interface', 'Na Fábrica, ela disse: "Eu dei a eles um dia sem tristeza."']`
  - `'p2.qc.c5': ['interface', 'O bilhete da Estação: lavanda, metal e a assinatura "C."']`
- **Médio, `partes/p02.js:146`.** Ao seguir o cheiro, o objetivo apaga a lista das seis perguntas (de novo a cada recarga com `v.ch`), e "Pra onde eu ia?" manda para o Lago quando a trilha já está na Mina. Correção: `h.objetivo('p2.o.cheiro', 'p2.l.cheiro', Q6.map(q => [QT[q], !!h.vars[q]]))`; `'p2.l.cheiro'`: "Atrás das mariposas"; em `onde`, `'p2.w.cheiro'`: "As mariposas voam na minha frente, sempre para o lado certo."
- **Médio, `partes/p02.js:93`.** A Hora do Sino pode tocar durante a leitura do farol, das velas ou dos prontuários: `S.enigma` só vale com a caixa de digitar aberta, e o roteiro diz "nunca durante um enigma". Correção: somar ao primeiro `h.ate`: `&& ![['q3', -40, 130, 46], ['q2', -30, -124, 16], ['q5', 0, -36, 9]].some(([q, x, z, r]) => !h.vars[q] && h.dist([x, z]) < r)`.
- **Médio, `partes/p02.js:237-240`.** Cena, sete falas, caderno e três exames vêm antes da nuvem, e o único ponto salvo é a entrada da Fábrica. Correção: depois das falas, `v.fab = 1; h.guarda();`, e com `v.fab` pular até a nuvem.
- **Baixo, `partes/p02.js:212, 215, 220-221`.** A dica continua a mesma depois de o objetivo mudar. Correção: `h.pensar(null)` ao mandar para a Praça e, na torre, `h.pensar('p2.d.est')`: "São duas lâmpadas acesas do lado da torre. Aponto, atiro e elas apagam."
- **Baixo, `partes/p02.js:72`.** Quem é agarrado não lê a tecla. Correção: acrescentar ao texto "Aperte {tecla:use} várias vezes para se soltar."
- **Baixo, `partes/p02.js:90-91`.** Não dá para sair do armário até o sino parar (26 a 38 s). Correção: aceitar {tecla:use} para sair antes, por conta de quem joga.
- **Baixo, `partes/p02.js:268-271`.** O cais não tem dica. Correção: `h.pensar('p2.d.cais3')`: "As cargas de friso dourado fazem uma escada. Da mais alta eu alcanço o carro."
- **Baixo, `partes/p02.js:273`.** O lugar "Porto" é vago. Correção: `'p2.l.dentinho'`: "Carros pretos, no meio do Porto".

## Parte TRÊS

- **ALTO, `partes/p03.js:181-185` (etapa `ferro`).** O `h.guarda()` do Brejo não vem com nenhuma variável. Quem morre para os zumbis de lá volta em [-20, 98], mas a etapa recomeça pedindo o ponto [-31, 75], já passado, com a gangue renascida e o objetivo "Passe pelo carregamento da gangue". É preciso andar para trás sem ninguém dizer. Correção: envolver de `yield h.chegar([-31, 75], 2)` até `yield h.chegar([-20, 98], 3)` em `if (!v.brejo) { ... v.brejo = 1; }`; pôr `h.objetivo('p3.o.brejo', 'p3.l.ferro')` fora do `if`; só então criar os zumbis e chamar `h.guarda()`.
- **ALTO, `partes/p03.js:149-157` (`laboratorio`).** A tela diz CHECKPOINT depois da destilação, mas nada registra que ela foi feita. Com zumbis ainda vivos na sala, morrer antes da saída refaz a base e os 90 segundos. Correção: `if (!v.dest) { base e destilação; v.dest = 1; } h.guarda();`. No meio, junto de `luz = true` (prog > 48): `v.pr = 48; h.guarda();`, começando com `prog = v.pr || 0` e pulando base e destilador quando houver `v.pr`.
- **Médio, `partes/p03.js:107` e `textos/p03.js:110, 127`.** Na fila e na Capela, andar em pé a menos de 7 m já acorda os zumbis, e nada ensina a agachar. Correção:
  - `p3.li.fila`: "Estão em fila. Igual dia de consulta. Passa {abaixado/abaixada}, Dani, que eles acordam com passo."
  - `p3.li.capela`: "Shh. Eles estão rezando. Vai {abaixado/abaixada}, bem devagar. Passo de pé eles já escutam."
  - na fila, `h.cartao('p3.x.quieto', 'p3.x.quieto2', 6)`: "Sem barulho" / "{tecla:crouch}: agachar não faz barulho. Andar e correr acordam quem está perto."
- **Médio, `partes/p03.js:70`.** Quando o Ferrugem pega o jogador, a fala não diz por quê. Correção: `h.diz(ouve ? 'p3.fe.pegoO' : 'p3.fe.pegoV')`: "O cego ouviu meu passo! Voltei. Com ele perto, me manda parar." / "A lanterna me pegou em pé! Voltei. Com ele perto, me manda esperar agachado."
- **Médio, `partes/p03.js:216`.** Na luta com o Pratinha a dica ainda fala de colete e forno. Correção: `h.pensar('p3.d.pratinha')`: "Sem colete ele sente qualquer tiro. Ele corre em cima de mim e depois para, para respirar. É aí que eu atiro."
- **Médio, `partes/p03.js:193-194` (chá).** Seis levas sentado, sem ponto salvo no meio nem munição por perto. Correção: `for (let i = v.cha | 0; ...)`, `v.cha = i + 1; h.guarda();` depois da terceira leva e, no começo e nesse ponto, `for (const k of ['primary', 'secondary', 'third']) if (inv[k]) h.municao(inv[k]);`.
- **Baixo, `partes/p03.js:131-135`.** A dica do cofre continua depois da gaveta aberta. Correção: `h.pensar(null)`.
- **Baixo, `partes/p03.js:58`.** A mesa das câmeras deixa de responder com mais de três zumbis vivos, sem explicação. Correção: Dan, uma vez: "Com zumbi acordado por perto eu não olho câmera. Primeiro eles."
- **Baixo, `partes/p03.js:72-73`.** Sair da mesa apaga a lista das três fichas. Correção: repor o objetivo com a mesma lista.
- **Baixo, `partes/p03.js:79`.** Reabrir o baralho repete quatro falas. Correção: mostrá-las só na primeira vez.
- **Baixo, `partes/p03.js:168-171`.** A dica dos canos chega antes da energia, e o quadro de força não tem lugar. Correção: `'p3.on.forca'`: "O quadro de força fica na parede oeste das Caldeiras."

## Parte QUATRO

Nenhum crítico ou alto.

- **Médio, `partes/p04.js:187` (`lia`).** Se o Ferrugem está lá (casos `ajuda` e `trai`), o cadeado só passa a funcionar depois de falar com ele, mas o objetivo diz "Desça e abra o cadeado". Quem vai direto à grade não encontra tecla nenhuma. Se ele trai e o jogador é visto, a conversa e a espera de 11 s se repetem inteiras. Correção: `if (amigo && !v.fe) { h.objetivo('p4.o.ferrugem', 'p4.l.lia'); ...conversa... v.fe = 1; h.guarda(); h.objetivo('p4.o.lia', 'p4.l.lia'); }`. `'p4.o.ferrugem'`: "Desça e fale com o Ferrugem, parado perto do contêiner verde".
- **Médio, `partes/p04.js:210, 213, 216`.** `v.viu`, `v.ent` e `v.foi` são marcados depois do ponto de entrada da etapa e sem `h.guarda()`. A morte devolve as variáveis salvas, então a cena da briga, a da empilhadeira e a do Abenhata (com a da Célia no caminho B) voltam a cada tentativa. Correção: chamar `h.guarda()` logo depois de cada cena, dentro do mesmo `if`.
- **Médio, `partes/p04.js:138` e `textos/p04.js:265-266`.** Ao errar a carga, a Lia alterna duas falas fixas: pode dizer "Solta antes" para quem soltou cedo demais. Correção: `const f = (((q.s - F.s) * F.dir) % VOLTA + VOLTA) % VOLTA; h.diz(F.freia > 0 ? 'p4.em.sombra1' : f < VOLTA / 2 ? 'p4.em.erro1' : 'p4.em.erro2');`, com
  - `p4.em.erro1`: "Cedo demais! Deixa ele chegar mais perto da carga!"
  - `p4.em.erro2`: "Tarde! Solta um pouquinho antes de ele chegar embaixo!"
- **Médio, `textos/p04.js:62`.** A dica da empilhadeira já entrega a solução da terceira fase na primeira. Correção: `p4.d.empi`: "A carga demora um instante para cair. Puxo a alavanca um pouco antes de ele chegar embaixo." Na fase 2, `h.pensar('p4.d.empi3')`: "Ele freia porque vê a sombra da carga no chão. Se a lâmpada apagar, não tem sombra."
- **Médio, `partes/p04.js:117` e `textos/p04.js:252`.** O frasco cai depois de 46 de dano, e ninguém diz isso. Correção: `p4.do.solta`: "Levei tiro demais e o frasco escapou da minha mão! Não deixa quebrar…"
- **Médio, `partes/p04.js:203-208`.** "Reviste o escritório" exige três coisas (armário, lacre e cartão), duas delas pequenas na mesma mesa, sem mostrar o que falta. Correção: trocar `n` por três marcas e passar a lista a `h.objetivo('p4.o.armas', 'p4.l.escritorio', [['p4.o.r1', r1], ['p4.o.r2', r2], ['p4.o.r3', r3]])`, refeita a cada achado: "O armário", "O lacre em cima da mesa", "O papel rasgado em cima da mesa".
- **Médio, `partes/p04.js:73` e `textos/p04.js:174`.** O livro-caixa não diz de quem são as folhas nem como tirá-las: o nome dos outros dois donos só aparece depois de roubar o Zóio. Correção: `p4.li.0`: "O Zóio, que ronda o lado oeste, tem folhas de um livro de contas no bolso. Por trás, {agachado/agachada}, eu tiro sem ele sentir."
- **Médio, `partes/p04.js:76`.** O blefe ao telefone pergunta "O que fazer com a voz do patrão?" sem lembrar como o patrão fala. Correção: antes de `p4.bl.1`, só na primeira vez, `'p4.bl.0': ['fala', 'Dan', 'O Lambari morre de medo do patrão. E o patrão fala pouco: não cumprimenta, não pede e não explica.']`.
- **Médio, `partes/p04.js:182` (`sobe`).** Ser visto depois de pegar os parafusos refaz a subida e a coleta. Correção: pôr os dois primeiros `h.chegar` dentro do `if (!v.parafuso)` e chamar `h.guarda()` depois de `p4.so.5`.
- **Médio, `partes/p04.js:166-173` (`cela`).** São quatro achados, um deles diferente em cada caminho, sem contagem. A dica cita só três. Correção: lista no objetivo: "O pão", "Os pratos", "A etiqueta na parede" e, no A, "A voz da cela ao lado"; no B, "As rodinhas no corredor"; no C, "O papel no chão".
- **Baixo, `partes/p04.js:190`.** `p4.d.grua` já vale antes de chegar ao painel. Correção: manter `p4.d.sobe` até lá.
- **Baixo, `partes/p04.js:198`.** Agachar com carga presa não sai do guindaste, e nada avisa. Correção: legenda "Solte a carga antes de sair."
- **Baixo, `p4.fe.3`.** Falta o gênero. Correção: "{Obrigado/Obrigada}, Ferrugem. Vai ficar tudo bem com você."
- **Baixo, `partes/p04.js:77-80 e 88`.** A linha da pipa não é salva (`h.guarda()`), e a pergunta da casa não tem saída (acrescentar "Agora não").

## Parte CINCO

Nenhum crítico ou alto.

- **Médio, `partes/p05.js:246` e `textos/p05.js:50`.** Na última leva não há caixa de munição (`seco: 1`), mas a dica manda buscar "munição na porta da Mãe Joana". Correção: `pensar: 'p5.d.ultima'`: "Não tem mais caixa de munição. Atiro enquanto der, {junto/junta} dos outros. Quando acabar, a gente pensa."
- **Médio, `partes/p05.js:176-184` (`leva3`).** Cinco inimigos, conversa, escolha, prova e às vezes a armadilha do beco vêm antes da segunda metade, e o único ponto é a entrada. Morrer no fim refaz tudo. Correção: pôr da primeira `leva` até a prova (ou o beco) em `if (!v.m3) { ... v.emb = emb; v.m3 = 1; h.guarda(); }`; depois usar `const foi = !!v.foi; emb = v.emb | 0;`.
- **Médio, `partes/p05.js:87, 95, 104, 113, 119, 127`.** Começar uma pipa, a farmácia ou a antena apaga a lista das três decisões, e quem desiste no meio não a recupera: o objetivo fica preso no caso. Correção: criar `h.itens = () => [['p5.o.i1', v.d1 != null], ['p5.o.i2', v.d2 != null], ['p5.o.i3', v.d3 != null]]` e passá-la como terceiro argumento nesses objetivos. Em `:145`, chamar `h.lista()` antes de `p5.mj.6`.
- **Médio, `partes/p05.js:187-190` (`sinal`).** A frequência tem oito números, lidos numa escada longe do rádio, e nada os guarda. Correção: no Fácil, ou depois de um erro, uma barra que anota os degraus já pisados: `h.barra('deg', 'p5.b.deg', vistos / 8, FREQ.split('').map((c, i) => lido[i] ? c : '_').join(' '))`, com o degrau do vaso só depois de afastá-lo. `'p5.b.deg'`: "DEGRAUS ANOTADOS".
- **Médio, `textos/p05.js:271`.** O homem de terno chama o Dan de "o senhor" mesmo quando a jogadora é menina. Correção: "{O senhor/A senhora} de novo. Quer dizer… nunca vi {o senhor/a senhora} na vida." No mesmo caso: `p5.gr.5`: "Fica {quieto/quieta} que já passa. Pronto. Vai com cuidado."; `p5.v3.b1`: "{Esperto/Esperta}. O Dentinho apostou que você ia. Agora ele me deve um jantar."
- **Baixo, `partes/p05.js:57-72`.** A subida tem sete trechos e nenhum ponto no meio. Correção: guardar o trecho numa variável e chamar `h.guarda()` depois do quarto.
- **Baixo, `p5.o.i2`.** Não diz onde. Correção: "O que montar na ladeira, em frente à casa da Mãe Joana".
- **Baixo.** As falas de abertura da leva 1 e da última repetem a cada morte (mesma correção: variável e `h.guarda()`); o caso do homem de terno não lista as três provas; na segunda montagem, a peça já usada some sem explicação.

## Parte SEIS

Nenhum crítico ou alto.

- **Médio, `partes/p06.js:202` (`treno`).** `v.larga` não é salvo: a cena da largada volta a cada batida na descida, o trecho em que mais se morre. Correção: `h.guarda()` depois da cena, dentro do `if`.
- **Médio, `partes/p06.js:87 e 165`.** O aviso da nevasca conta três casos quando só o do cão fecha, e o do cofre conta também o cão, já perdido (ver G2). Correção: `h.semVolta({ casos: ['p6.cao'] })` e `h.semVolta({ casos: ['p6.guarda', 'p6.refeitorio'] })`.
- **Médio, `partes/p06.js:82` e `textos/p06.js:44`.** No trecho das duas balas a dica continua dizendo "é só esperar o próximo", mas a Coruja só atira se alguém pedir. Correção: `h.pensar('p6.d.pede')` em `i === 5` e `h.pensar('p6.d.trav')` em `i === 6`; `'p6.d.pede'`: "Agora a Coruja só atira se eu pedir, com {tecla:mark}. São duas balas: uma para achar o rumo, outra para corrigir."
- **Médio, `partes/p06.js:232` (`espelho`).** Os pedaços recolhidos não são salvos: morrer de frio no caminho do terceiro devolve os três ao chão. Correção: `h.guarda()` depois de `v.pc.push(i)`.
- **Baixo, `partes/p06.js:148-149`.** Depois de bater no guarda não dá para adiar a pergunta da ordem. Correção: opção "Ainda não sei", que sai.
- **Baixo.** O refeitório pede cinco exames sem contagem (pôr "n de 5" no objetivo), e as falas do quinto fogareiro repetem ao morrer.

## Parte SETE

Nenhum crítico ou alto.

- **Médio, `partes/p07.js:141 e 193`.** O sino avisa por três casos, mas o "Lance às cegas" ainda vem; a porta do palco conta os dois do salão, já perdidos (ver G2). Correção: `h.semVolta({ casos: ['p7.lotes', 'p7.prato'] })` e `h.semVolta({ casos: ['p7.lance'] })`.
- **Médio, `partes/p07.js:207` (`palco`).** `v.pa = 1` não é salvo, e as três falas de abertura voltam a cada derrota para o campeão. Correção: `v.pa = 1; h.guarda();`.
- **Médio, `partes/p07.js:171` e `:222`.** O mesmo na primeira rua da corrida (três falas) e na primeira fase da Madame Vidro (duas). Correção: `if (!v.co) { ...falas...; v.co = 1; h.guarda(); }` e `if (!v.vi) { ...falas...; v.vi = 1; h.guarda(); }`; as granadas do Dentinho ficam fora do `if`.
- **Médio, `partes/p07.js:243` e `textos/p07.js:41`.** "Passe pelos agentes e chegue ao helicóptero" sugere correr, mas só derrubar os três avança. Correção: `p7.o.heli`: "Derrube os três agentes da LA que guardam o helicóptero".
- **Médio, `partes/p07.js:240-245` (`saida`).** As falas de abertura e, no caminho A, a chegada ao carro não são salvas: morrer repete tudo. Correção: `if (!v.sai) { ...falas...; v.sai = 1; h.guarda(); }` nos três caminhos; no A, `v.carro = 1; h.guarda();` depois de `p7.sa.6`, pulando o `h.chegar` do carro quando já feito.
- **Médio, `partes/p07.js:145-154` (`leilao`).** São cerca de 28 falas com só o chá no meio e nenhum ponto salvo: quem sai do jogo ouve tudo de novo. Correção: `v.le = 1; h.guarda();` depois da cena `p7.voz`, pulando até ali quando houver `v.le`.
- **Médio, `partes/p07.js:212`.** Sob tiro de três, o objetivo da corda não diz qual canto, e a dica ainda fala de faca. Correção: `p7.o.corda`: "Corte a corda da cortina, no canto do fundo do palco, do lado da cozinha" e `h.pensar('p7.d.corda')`: "A corda clara desce no canto do fundo, do lado da cozinha. É só cortar: a cortina cai em cima deles."
- **Médio, `partes/p07.js:231`.** A luta com a Madame Vidro não repõe munição entre as fases. Correção: `h.municao('mp5'); h.municao('deagle');` a cada troca de fase.
- **Baixo, `p7.lo.q0`.** Não diz a tecla da lanterna. Correção: "Um deserto bem comum. Mas a tinta está grossa demais. Com a lanterna ({tecla:flashlight}) de lado eu veria o relevo."
- **Baixo, `p7.pl.erro`.** Diz "Ele" também para a Iolanda. Correção: escolher a fala por campeão.

## Parte NOVE

Nenhum crítico ou alto. O que já está em `p09-narrativa.md` e `p09-testes.md` não se repete aqui.

- **Médio, `partes/p09.js:214-215` (`rVespa`).** Na primeira rodada, quem faz exatamente o que a Rocha pede é contado como quem repetiu. A Vespa copia a rua do meio. O jogador entra pela oeste ou pela leste, essa rua fecha em z -15,8 e a única passagem que se abre (z -13 a -8) dá na rua do meio. `R.r` segue a posição atual, vira `'m'` e a Vespa reage em 0,95 s em vez de 2, sem o dano dobrado. Correção: vale a rua escolhida até o fechamento. Em `:214`, `if (!R.fixa) R.r = me.pos.x < -3 ? 'o' : me.pos.x > 3 ? 'l' : 'm';`; em `:215`, logo depois de `const ... l = R.r || 'm';`, `R.fixa = 1;`.
- **Médio, `partes/p09.js:105 e 219` e `p9.vs.p1`.** Depois de qualquer derrota a Rocha diz "Ela sabia (...) Troque os dois", mesmo a quem trocou os dois e perdeu no tiroteio ou no relógio. A pessoa conclui que a regra é outra. Correção: em `:105`, `yield h.fala(K.perde?.(R) || K.perdeu[Math.min(v[l] - 1, 1)]);` e, na Vespa, `perde: R => v.vsl < 2 && !R.contato ? 'p9.vs.p0' : null`. `'p9.vs.p0'`, Rocha: "A ideia estava certa. Faltou derrubar ela a tempo. Agora ela copia esta rodada: troque a rua e o passo."
- **Médio, `partes/p09.js:90-92` (`radio`).** O rádio dos veteranos nunca é ensinado: só aparece uma barra "RÁDIO" com a tecla. E a resposta errada faz o veterano atacar na hora. Correção: em `marretaE`, depois de `p9.mr.5`, `h.cartao('p9.x.radio', 'p9.x.radio1', 8)`: "FALE PELO RÁDIO" / "{tecla:mark}: ele começa uma frase do teste e você completa. A certa faz ele hesitar. A errada irrita."
- **Médio, `partes/p09.js:191-193` (`cidade`).** A torreta do corredor mata de verdade, e o único ponto é a entrada da cidade: morrer repete a cena, a rua que fecha e as falas. Correção: envolver da cena até `yield h.fala('p9.ci.6')` em `if (!v.ru) { ...; v.ru = 1; h.guarda(); } else { S.nasce(bloco([0, 2, 18, .9], { h: 4, fixo: 1 }), true); h.objetivo('p9.o.corredor', 'p9.l.corredor'); }`.
- **Médio, `partes/p09.js:273`, `p9.o.letreiro`, `p9.du.sm`, `p9.du.rm`.** Os textos mandam pedir a parede "enquanto ele corre", mas a corrida é a 9 m/s e dura de meio segundo a pouco mais de dois. A parede pedida durante o grito também serve, com mais 0,75 a 1,45 s (mais com "sem pressa"). Correção:
  - `p9.o.letreiro`: "Quando o Marreta gritar, peça uma parede bem na frente dele"
  - `p9.du.sm`: "Ligaram a gravação do Marreta! É só luz e mau humor. Quando ele gritar, pede a parede na frente!"
  - `p9.du.rm`: "É o Marreta mesmo! Quando ele gritar, pede a parede na frente. O letreiro faz o resto!"
- **Médio, `partes/p09.js:195 e 292`.** O painel avisa também pelos arquivos, que ainda dá para ler depois; o heliponto conta os dois casos da cidade, já perdidos (ver G2). O cartão G, do servidor, fica para trás sem aviso. Correção: em `:195`, `h.semVolta({ casos: ['p9.recrutas', 'p9.fantasma'] })`; em `:292`, trocar a condição por `if (yield* h.semVolta({ casos: ['p9.arquivos'], cartao: 'G' })) break;`.
- **Baixo, `partes/p09.js:272-273` (`dunaE`).** A dica continua perguntando "qual frase é dele?" depois de o Faísca acordar. Correção: em `v.du === 2`, `h.pensar('p9.d.parede')`: "Miro perto do agente e aperto {tecla:mark}. A parede nasce entre nós dois e derruba quem está do lado."; em `v.du === 3`, `h.pensar('p9.d.corre')`: "Tiro não derruba o Marreta. Parede derruba, se ele bater nela correndo. O grito vem antes."
- **Baixo, `partes/p09.js:194`.** Depois do corredor a dica ainda explica o chão que treme. Correção: `h.pensar('p9.d.painel')`: "O painel fica no pátio do Bomb B. Antes dele, vale procurar o que está parado no lugar errado."
- **Baixo, `partes/p09.js:264`.** Morrer a caminho do Depósito B repete as três falas de abertura. Correção: `if (!v.duf) { ...falas...; v.duf = 1; h.guarda(); }`.
- **Baixo, `partes/p09.js:155-158` (`chegada`).** Achar o Pardal e o Boto não é salvo: quem lê gavetas e sai do jogo refaz fachada, senha e sete falas. Correção: `v.pb = 1; h.guarda();` depois de `p9.re.10` e, com `v.pb`, abrir a fachada e ir direto ao objetivo `p9.o.entra`.
- **Baixo, `partes/p09.js:184`.** As três gravações usam a mesma cena `p9.replay`: a partir da segunda o jogo a trata como já vista, e um toque na tecla de pular perde a rota nova. Correção: um id por gravação, `` `p9.replay${v.fg}` ``.

## O que está bom (não mexer)

- **DOIS:** ponto salvo por pergunta, onda e badalada; a Lia ensina o armário e o estilingue; o portão da Fábrica avisa.
- **TRÊS:** conversas não se repetem; o baralho tem regra e saída; a água explica a morte; avisos antes de fechar.
- **QUATRO:** os cães se ensinam sozinhos; o blefe pode ser desligado; a empilhadeira salva por fase.
- **CINCO:** quem cai é puxado de volta com ajuda; pipas reiniciam rápido; as escolhas das levas usam provas do próprio caminho.
- **SEIS:** travessia salva por trecho; gelo e rajada ensinados antes; a escolha da Coruja diz custo e consequência.
- **SETE:** a regra do salão está em cartão; a expulsão explica o motivo; o lance falso traz a conta na pergunta.
- **NOVE:** cair custa a rodada, não a partida, e a derrota final segue a história; a "última chance" é avisada; o turno dos felizes ensina antes de cobrar e volta só à última porta; as frases do teste voltam à caderneta; o fantasma tem "Agora não"; gavetas e pastas ficam salvas; as três provas do Quadro são sempre vistas.

## Decisões tomadas

- Repetir cena ou conversa depois da morte é médio quando há combate difícil logo depois e baixo nos outros casos. A cena já vista pode ser pulada; as falas, só avançadas uma a uma.
- A rua da Vespa ficou em médio: a rodada continua possível, só mais difícil do que o texto promete.

## Não conferi

- Nada foi jogado nem rodado: durações, dificuldade e legibilidade são leitura de código. As correções não foram testadas.
- Se os pontos novos de `h.guarda()` ficam livres de parede e de inimigo.
- QUATRO: se há por onde subir perto do contêiner verde quando o Ferrugem trai.
- SEIS: se os 58 s da fuga bastam.
- NOVE: a passagem única da Vespa sai das medidas das paredes, não de teste na tela.

