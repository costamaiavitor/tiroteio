# Parte DOIS: revisão de narrativa

Só leitura: nenhum texto ou código foi mudado, nenhum teste ou navegador rodou. `T` = `js/historia/textos/p02.js`, `P` = `js/historia/partes/p02.js`, bíblia = `docs/atmosfera/biblia_terror.md`. Os textos novos estão prontos para colar.

**Resultado:** 0 críticos, 4 altos, 15 médios, 10 baixos.

## Altos

**A1. O cartão da LA contradiz o envelope** (T:303, `p2.fa.cartao`). O jogador lê "A LA disse que nunca tinha ouvido falar da vila". Ninguém disse isso: o envelope da Parte UM manda o 413 para lá (`textos/p01.js:291` e `:310`).
> `Um cartão da LA. Aqui? Me mandaram "verificar" uma vila que alguém de lá já conhecia.`

**A2. O Cabo explica o Veio** (T:189, `p2.q5.f2`). "O que ela tira de você fica lá embaixo, guardado" diz como a água funciona. O roteiro (linha 338) para em "Ela guarda".
> `Ela não mata. Ela guarda. Não me perguntem o quê. Fico com sede só de falar.`

**A3. A Parte DOIS entrega a pista 7 antes da TRÊS.** T:546 (`p2.ea.l2`, caminho A) diz "É ela a moça bonita de lilás", e T:343 (`p2.pe.fim2`) diz "Ficou mais nova". A descoberta é da Parte TRÊS (`textos/p03.js:141`, `:144`, `:319`); no A, o Dan "descobre" o que a Lia já contou. O roteiro (linha 367) quer aqui só o indício, a corrida.
> `p2.pe.fim2`: `Como a senhora corre assim? Eu tenho 14 anos e quase fiquei para trás.`
> `p2.ea.l2`: `Ela tem o cheiro da moça bonita de lilás. Mas a moça era nova. Deve ser filha dela.`
> `p2.qc.ok` (T:531, "deu na festa"): `Foi a Célia Aquino. Ela fez o perfume com a água preta, pagou a festa e testou em mim.`

**A4. As duas fitas escondidas contradizem o 1958 da bíblia** (T:607 a 612).
- Acampamento: a fita fala de tropa e "doze barracas". Na bíblia (linhas 250 a 254) é a colônia de férias da paróquia, com oito meninos levados "para a vacina". As 8 mochilas são cenário da Vila, perto do gravador.
- Castelo: a fita mostra a vila de 1958 "sorrindo". O sorriso é do perfume de hoje; em 1958 era a febre cinza, de sono (bíblia, linha 16). O Castelo era o posto que fotografava os moradores (linhas 288 a 295). A mulher do Cabo não existe no `lore.md`.

| id | texto novo |
|---|---|
| `p2.ft.a1` | `Cabo Nogueira, agosto de 1958. Acampamento da paróquia. Oito mochilas em fila, e nenhum menino.` |
| `p2.ft.a2` | `Disseram: as crianças primeiro, para a vacina. A fogueira ainda está acesa. Ninguém pôs lenha.` |
| `p2.ft.a3` | `Contei as mochilas três vezes. Se eu esquecer, que alguém ouça isto: eram oito. Oito.` |
| `p2.ft.b1` | `Cabo Nogueira, no Castelo. O tenente fotografou a vila. Trinta e seis rostos na muralha, um número embaixo de cada.` |
| `p2.ft.b2` | `Perguntei para que o número. Ele disse: "Para ninguém precisar lembrar o nome."` |
| `p2.ft.b3` | `Assinei a lista embaixo da assinatura dele. Não li nenhum nome. Ainda vou ter de ler.` |

A `b3` planta `p11.ft.1a` ("Eu assinei essa lista lá em cima, sem ler. Agora eu li.") e `p12.cr.fita2`.

## Médios

**Falas a trocar**

| Onde | Problema | Texto novo |
|---|---|---|
| T:389 `p2.dan.treme` | O roteiro (§2.6) pede outra fala | `Eu… só queria achar gatos.` |
| T:486 `p2.rb.vagao` | "Ele sorriu": o Abenhata encara, não sorri | `O helicóptero está levando a Célia. O Abenhata está na janela. Ele me viu. Ele não piscou.` |
| T:479 `p2.ra.2` | "Eu tenho um barco" foi dito no Porto (T:342); aqui ele está no Farol | `O barco do Porto queimou com as caixas. Tenho outro no Farol. Cabem três, se um não reclamar.` |
| T:444 `p2.c.dan` | "Carro, barco e plano" com a Célia já presa | `A Célia sabe o que fez. Essa gente só tem pijama e um sorriso que não é deles. Primeiro eles.` |
| T:530 `p2.qc.e4` | Diz que o cartão do terno é "de outro caso", mas nele está escrito "Perfumaria Lembrança?" | `Ele já perguntava da perfumaria antes de mim. Mas perguntar não é provar.` |
| T:231 `p2.ca.pads` | Em A e B o Dan nunca ouve o nome do padeiro, e a QUATRO o usa nos três caminhos | `PADARIA\nHoje: avental bordado "Seu Tonico" e cartuchos de caça.\n1958: receita de pão "sem a água do poço".` |

**Pistas que as outras partes cobram e a DOIS não planta**
1. O Dan respirou na Fábrica (`p3.dan.c3`). Fim de `fabrica` (P:240), depois do último `h.chegar`: `h.diz` com `Respirei um pouco. Doeu a cabeça… e passou. Ainda estou com medo. Que bom.`
2. A página rasgada (`p3.b.1`, caminho B). Nota nova depois de `p2.fa.cad2` (P:235): `CADERNO DE FÓRMULAS, página arrancada pela metade\n"Dose, Santa Inês, 1958. Uma só…"`
3. O cheiro igual nas casas fechadas (pista 1). Junto da janela (P:215 e 216): `Pela fresta vem um cheiro. Lavanda… e alguma coisa de metal.`

**Consequências e vantagens**

4. Caminho C com zero salvos: a Lia diz "Eles ainda estão sorrindo no banco" (T:571; P:316). Se `q === 0`, usar: `O banco ficou vazio. Eu deixei o hinário aberto, para o caso de alguém vir.`
5. `p2.pi.letra` entra sempre (P:212), mesmo para quem não leu o recado da UM. Condição: `if (h.hist.pistas.includes('p1.pi.letra'))`.
6. O cofrinho só paga no A (P:265), e o colete velho só na Fábrica e no A. Em `doze`, `sino` e `corridaB`: `if (h.tem('colete')) h.colete(60)`; o cofrinho deve render os mesmos pontos ou munição.
7. A dedução da UM não vale nada aqui (§9.4 pede uma vantagem na parte seguinte). Em `estacao`, com `h.hist.deducao.includes('p1')`, dar a pista `Quem raspou um nome na LA também pode ter apagado esta vila do mapa.` e um colete na Fábrica. A TRÊS também não consulta `'p2'`.
8. A amostra vazia, que o roteiro (linha 342) chama de "pista para o Quadro", não entra nele (P:191). Opção: `A amostra vazia: "Lembrança — para esquecer a saudade"`; motivo: `Diz o que o perfume promete, não quem o fez.`
9. O relógio das 17h12 não volta (roteiro, linha 316). O cenário existe, mas `atmosTick` sai quando `ZC.on` é falso (`index.html:3511`), e na história ele é falso. Em `estacao`: `h.som` e a fala `O relógio da plataforma andou um minuto e voltou para 17h12. Sozinho. Eu vi.`

## Baixos
- T:5: "Chegue sem pressa" não está no roteiro. T:385: falta o Pipa: `Eu falei que tinha ouvido! Lambari, Brasa, Caneco, Zóio, Pipa: pega {o menino}!`
- T:483: `Só eu. Tudo bem. Corre só {um/uma}, então corre mais rápido.`
- A plaquinha 412 (pista 2) não aparece no corpo da Célia nem nos textos da UM à TRÊS que procurei. Basta uma peça clara no pulso em `fabrica`, sem fala.
- Duas faixas na Praça. Fala ao olhar a antiga, em (0; 3,5; −7): `Esta diz "Festa de São Lázaro, 15 de agosto". É de 1958. Ninguém tirou.`
- Hospital: papéis de 1958 ao lado dos de hoje. Fala: `Estes são de 1958, de um Dr. Aurélio. Os da mesa são desta semana.`
- Fábrica: a bíblia diz engarrafadora. Fala: `Rótulos velhos no chão: "Água de São Lázaro". Ela só trocou o rótulo.`
- Há dois harmônios no mausoléu: o de 1958, em (−38,5; −4,25), e o do caso, em (−38,6; 0). Usar o antigo ou tirar o novo.
- "A casa que canta" planta "Dá para voltar", e não achei quem pague. Uma fala da Lia na TRÊS ou na QUATRO resolve: `O moço do harmônio chorou, lembra? Então tem volta.`
- O estilingue não toca sinos, e não dá para sumir no poço (roteiro, linhas 292 e 294).
- C com menos de 6: ninguém diz como saem da vila. B: ninguém diz quem move o vagão.

## O que está certo
- **Escolha:** aviso, três opções, 30 s, tempo esgotado = B e os três finais seguem o roteiro.
- **Cânone:** "Lisandra" não aparece; não vi 1, 7 ou 17 em coisa nova, nem fala acima de 160 (contagem a olho). Gênero em ordem, fora T:483.
- **Pistas pagas adiante:** hino, esconde-esconde, FUJA, armário (B), moradores (C), Fixador e Seu Tonico.
- **Farol:** o Morse antigo "AINDA NAO ACABOU" (`index.html:5535`) **não** atrapalha o FUJA. Ele só pisca com `ZC.on`, desligado na história.
- **T:535, "Ainda não acabou":** é o refrão da bíblia. Manter.

## Teste do chato (minutos estimados por leitura, não medidos)

| Etapa | min | Etapa | min |
|---|---|---|---|
| estação | 3 | escolha | 1 |
| praça | 4 | cais / armário / doze | 9 / 6 / 5 |
| lia | 8 | nuvem | 1 |
| vila, só as perguntas | 35 | corrida / sino | 4 / 6 |
| fábrica | 6 | fim | 4 |
| perseguição e Mesa | 6,5 | **história** | **cerca de 80** |

- **Orçamento:** história 80 de 270 min; casos cerca de 28 de 90 (casas 14, esconde 6, canta 5, fitas e cripta 3).
- **Risco de mais de 15 min sem novidade:** do começo de `vila` até a 2ª resposta, porque a Hora do Sino só vem com 2 respondidas (P:132). Correção: trocar `[2, 4, 5]` por `[1, 3, 5]`; o teto de 4 na parte continua.
- **Rápidas demais para o peso:** Praça, Fábrica, B e C.

### Propostas prontas para virar código

**1. Praça, "a última hora da festa" (+4 min).** Entre os pratos e o bolo (P:214). Três objetos com `exa`, em qualquer ordem, mais o prato que já existe:
- copo tombado: `O copo caiu e ninguém levantou. O suco ainda está úmido.`
- vela de número: `As velas foram sopradas. Teve parabéns.`
- sapatinho no chão: `Um sapato de criança, virado para a Igreja. Esta correu.`

Depois, `h.escolher('O que aconteceu por último?', …)` com `Sopraram as velas` / `Largaram os garfos` / `Uma criança correu`. Certa: a terceira. Erro: `Não. Quem larga o garfo assim não corre. Outra pessoa correu.` Acerto: `Todo mundo parou. Uma criança, não. Ela foi para a Igreja.` Prepara a Lia. Conferir os pontos com `h.livre`.

**2. Janela, o quarto prato (+0,5 min).** Uma cadeira pequena vazia na mesa da família (P:111) e a fala `Quatro pratos e três pessoas. O menor está limpo.` Paga em `p3.li.c2`.

**3. Fábrica, "o turno recomeça" (+4 min).** Antes do caderno (P:235). A esteira liga sozinha, como na bíblia, e passam garrafas a cada 2,5 s. O jogador para a alavanca (`h.usar`) quando passa a de rótulo de cabeça para baixo; errar só reinicia a volta. Som em legenda a cada garrafa (`rótulo certo` / `rótulo virado`), para não depender da visão. Dentro está a página da Dose (item 2 dos médios). Fala: `A máquina trabalha sem ninguém. Ela ainda está no turno de 1958.`

**4. B, o Ferrugem abre o armário (+2 min).** Depois da primeira escuta (P:278). Com o Dan escondido, passos, a porta abre, 2 s de silêncio. Capanga: `Não tem ninguém aqui, não!` e, baixinho: `Fica quieto. Eu também queria estar aí.` Dan: `Ele me viu. E fechou a porta.` Planta `p3.fe.b` e combina com `p3.ab.B`.

**5. C, quatro grupos, quatro problemas (+4 min).** Hoje os quatro são iguais (P:285).
- Estação: só levantam depois que um sino toca (acertar com o estilingue). `Estão esperando o trem.`
- Sebe: um anda para o lado errado e volta com barulho do estilingue.
- Celeiro: a porta pede `segura: 2`.
- Fazenda: família que só vai se os três derem a mão. `Eles não soltam uns dos outros. Então vão os três.`

O prazo de 240 s precisa ser medido de novo; se faltar folga, somar 15 s por grupo.

Com as cinco, a história vai a cerca de 90 a 95 min. Continua longe de 270: o número do orçamento deve ser revisto por quem o definiu, em vez de esticar a parte.

## Não conferido
- Nada foi visto na tela: enquadramentos, colisões, posições novas e tempos reais. Os minutos são estimativa.
- As partes QUATRO a DEZ e a DOZE foram consultadas só por busca de texto, não lidas inteiras; "nunca paga" quer dizer "a busca não achou".
- O tamanho das falas foi conferido a olho, sem contador.
