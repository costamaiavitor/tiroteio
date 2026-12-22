# Parte TRÊS, "Dose Zero": revisão de narrativa (onda 1)

Li inteiros: roteiro (as linhas pedidas), bíblia do Sanatório (759 a 1976), `textos/p03.js` e `partes/p03.js`. Nada foi editado e nada foi rodado: tudo aqui vem de leitura do código. T = `js/historia/textos/p03.js`, P = `js/historia/partes/p03.js`.

**Contagem: 0 críticos, 3 altos, 12 médios, 7 baixos.**

Texto novo com id novo só entra junto com o código que o usa (o teste recusa id sobrando).

## Altos

**1. T:141 (`p3.cad.2`): o caderno de 1958 descreve a Célia adulta.**
- O que a pessoa vê: o doutor escreve "Vi uma moça de lilás sair e uma senhora voltar", e o Dan conclui que era a Célia (T:144).
- Causa: em 1958 a Célia era bebê. Ela é a menina da roda, entregue aos Aquino em 1959. A frase derruba a revelação da ONZE.
- Correção: `A água sem fixador devolve a juventude por algumas horas a quem a prepara. Depois cobra. A copeira saiu moça ao meio-dia e voltou velha à noite.` Trocar junto o `p3.dan.moca` (médio 5).

**2. P:138-141: Lambari, Zóio e Pipa podem morrer aqui, mas voltam vivos na QUATRO e na DEZ.**
- O que a pessoa vê: arromba a Cozinha, mata os três, e na QUATRO eles estão no caso "O livro-caixa". Na DEZ o Abenhata chama "Lambari, Zóio: comigo" (`p10.ce.3s`).
- Segundo caminho: quem resolveu o baralho e retoma a etapa `cozinha` encontra os três de novo. O passa-pratos some e só resta arrombar e lutar com quem foi embora em paz.
- Correção, em três pontos:
  - P:139: `if (feito(h, 'p3.baralho')) { v.kit = 1; paz = true; }`. O laço é pulado e os três saem.
  - Logo depois de criar `F`, eles deixam de morrer e fogem no 4.º acerto:
    ```js
    for (const a of F) { a.essencial = true; a.lev = 0; a.aoTiro = () => { a.reagiu = ''; if (++a.lev !== 4) return; if (!v.foge) { v.foge = 1; h.diz('p3.ba.foge'); } a.pose = ''; h.vai(a, [-29, 34], true); h.paralelo((function* () { yield h.qualquer([h.ate(() => a.chegou), h.espera(6)]); h.tira(a); a.vivo = false; })()); }; }
    ```
    O `a.reagiu = ''` é obrigatório: sem ele o motor só chama `aoTiro` uma vez por etapa (`motor.js:100`). É o mesmo uso dos Gêmeos (P:206).
  - No ramo da briga (P:141), trocar o `derrubar` do robô por `for (const a of F) h.tira(a)`, porque ator essencial não cai.
- Fala nova `p3.ba.foge`, Lambari: `Chega! Largo a arma, largo as cartas, largo tudo! Corre, Pipa!`
- Conferir ao aplicar: explosão e fogo também passam por `aoTiro`.

**3. P:20 e P:150: o armário "VEIO — LOTE 12" está em cima de uma máquina de bebida.**
- O que a pessoa vê: a placa flutua sobre uma máquina de vantagem dos Zumbis, e a base da cura sai dela. O armário de verdade, com frascos rotulados "VEIO, LOTE 12", fica 10 m ao sul e não faz nada.
- Causa: há sempre uma máquina em (-25,9; 10,5) (`index.html:2929`; o sorteio só troca qual). O armário do mapa está em (-26,2; 21) (`index.html:9488`). O `derivaMapa` não tira as máquinas.
- Correção: em P:150, `h.usar([-25.5, 21], …)`. Em P:20, tirar a placa "VEIO — LOTE 12", porque os frascos já têm rótulo. Não vi na tela.

## Médios

| # | Onde | Problema | Correção |
|---|---|---|---|
| 1 | `index.html:10655` | No mapa, a gaveta 214 bate **três vezes iguais** (0,6 s) quando se chega a 3 m. A história ensina "toc… toc-toc", e esse ritmo é o enigma do altar na ONZE. Dá para ouvir os dois. | Não armar esse gatilho com `HS.on`. Não confirmei que ele dispara na história. |
| 2 | T:140 | "Deixei a receita na fita", mas quem grava a fita é o Nogueira, depois que o doutor sumiu (T:186). | `Dose, tentativa final. São três partes, e eu só tenho duas. A terceira não se compra nem se fabrica. A receita ficou com quem não fala mais.` E `p3.pi.dose`: `Dose: três partes. A receita ficou "com quem não fala mais"` |
| 3 | T:83, 87, 92 | Os três caminhos prometem uma dose pronta de 1958. Ela nunca aparece e ninguém comenta. | Fala nova depois do caderno, `p3.dan.receita`, Dan: `Não tem dose guardada, Lia. Nunca teve. Tem receita, e falta uma parte.` |
| 4 | T:288 | "O frasco fica com eles", logo depois de o jogador receber a Dose (P:195). Depois a Lia diz "E com a dose". | `Acabou o chá. Foi um prazer. Leve o frasco. Se você chegar ao portão, eu já escolhi.` |
| 5 | T:144, 319, 320 | Caminho A: a Lia já contou no barco que a Célia é a moça de lilás (`p2.ea.l2`). Aqui vira descoberta de novo. | `dan.moca`: `A moça de lilás e a Célia são a mesma, com idades trocadas. Por isso ela corria tanto.` / `am.a2`: `Então era isso. A senhora virava moça por umas horas.` / `am.a3`: `Virava. Três horas por dia eu tinha a idade em que ainda dava tempo. Não me peça para achar isso feio.` |
| 6 | P:131, P:227 | Caminho C: o bilhete da Recepção é opcional, mas o Dan e a Lia sempre o citam. | P:131: usar `mocaC` só com `v.bil`; sem ele, `mocaB`. `am.c1` cita a nota do cano, que é obrigatória: `A dona Célia riscou no cano: "escute a criança". A criança sou eu?` |
| 7 | T:352, T:366 | Caminhos B e C: o Ferrugem só aparece na DOIS pelo caminho A, mas aqui ele reconhece o Dan e o Dan o acusa do que não viu. | `fe.b`: `Você é {o menino} que o patrão procura! Tá. Tá bom. Eu faço. Minha perna tá ruim, mas eu faço.` / `fe.o2`: `"Você ajudou a cercar uma vila inteira. Não esqueço."` |
| 8 | P:227-228 | Caminho A: a Célia ficou na ambulância, há uma xícara morna no capô, e ela não diz nada. | Fala nova depois do Quadro, só no A, `p3.am.a4`, Célia: `{Querido}, alguém pôs uma xícara no capô. Eu me abaixei e não vi o rosto. Vi o anel.` |
| 9 | P:97 | A DEDUÇÃO da DOIS não dá vantagem (§9.4). É a única falta do roteiro. | Na `chegada`, depois do colete do caminho C: `if (h.hist.deducao.includes('p2') && !v.bonus) { v.bonus = 1; h.colete(Math.min(100, h.colete_ + 60)); h.cartao('p3.x.vant', 'p3.x.vant1', 7); }`. Textos: `VANTAGEM DA DEDUÇÃO` / `Você provou quem fez isso com a vila. Desta vez, o colete vai antes do portão.` Conferir se `h.colete` soma ou define. |
| 10 | T:135, 138, 139 | O enigma da gaveta se entrega em qualquer dificuldade: o Dan diz que são as celas, o painel dá a ordem e o erro repete. | `gav`: `Fechadura de seis números, dois de cada ficha` / `dan.bib`: `Três fichas pela metade e um quadro inteiro na Biblioteca. Um completa o outro.` / `gav.erro`: `Não abriu. Tem nome parecido de propósito nesse quadro. E a ordem deve estar nos papéis.` O quadro e o "Pensar" bastam. A senha 638542 está certa. |
| 11 | T:256 | Fixador puro não muda ninguém: na DOIS ele precisa da água preta. | `Caixas de Lembrança com o Fixador Ouro. Estão carregando para o lago. Se uma quebra, muda quem está perto.` |
| 12 | `historia_config.js:62` | `HIST.duracao` só tem a Parte UM, então o teste de ritmo não cobre esta. | Usar a tabela do teste do chato, abaixo, como primeira estimativa. |

## Baixos

- T:278, "A enfermeira da noite. Gelada até viva.": o prédio fechou em 1958, antes de o Abenhata nascer. Novo, que planta a SEIS e a DEZ: `Touca de enfermeira. Eu conheci uma assim, quando era menino. Mão gelada.`
- T:201, "O doutor procurou isso a vida inteira": o Programa durou cerca de um ano. Novo: `A gente lembra. O doutor numerou uma vila inteira e nunca achou isso.`
- T:200, gênero: `Então a gente é {estragado/estragada} igual?`
- T:343, "Dan e Lia" fixo erra com Daniela ou nome trocado: `O motor morreu. O Abenhata escreveu "3" no vidro: você e a Lia são o terceiro ingrediente.`
- T:86 e T:318: a Célia "acha a chave" e "deixou o motor ligado", mas ele já estava ligado (T:96). Novos: `Achei o botão da sirene, {querido}. Vou tocar. Eles nunca gostaram de barulho.` e `Você demorou, {querido}. Eu não desliguei o motor, para esquentar os seus pés.`
- T:151: a Lia não teria como saber o nome do Lambari. Novo: `Tem três jogando baralho na cozinha. Um deles já está sem bota. Ele perde sempre.`
- Para o dono da QUATRO: `p4.fe.t1`, "Você me largou naquele rádio", contradiz esta parte, porque o Dan o guiou até o fim. Novo: `Você me tirou de lá e jogou na minha cara. Eu lembro das duas coisas.` Em `p4.fe.3`, "Obrigado" pede `{Obrigado/Obrigada}`.

## Roteiro, pistas, caminhos e cânone

- **Roteiro**: tem tudo, menos a vantagem da DEDUÇÃO (médio 9). Sem Esconderijo e sem pedaço de cartão, como o roteiro pede.
- **Pistas que pagam**: três batidas → altar da ONZE. Três ingredientes e os resistentes → QUATRO, CINCO e ONZE. DEDUÇÃO daqui → QUATRO. Dentinho → QUATRO e SETE. Ferrugem → QUATRO e DOZE. Pratinha → OITO.
- **Pista que não paga**: a dose pronta de 1958 (médio 3).
- **Caminhos**: A tem os médios 5 e 8; B, o 7; C, o 6 e o 7. O resto muda certo nos três.
- **Cânone**: nenhum uso novo de 1, 7 ou 17. 412, 413, Aquino e Lisandra não aparecem. O Veio não é explicado.
- **Bíblia**: contradições no armário (alto 3) e no ritmo da 214 (médio 1). Ambulância, mesa de chá e fornos batem.

## Teste do chato

Estimativa minha pela leitura (Normal, primeira vez), não tempo medido.

| Etapa | Min | Etapa | Min |
|---|---|---|---|
| chegada | 5-6 | jardim | 2-3 |
| fila | 1,5-2 | torre | 3 |
| recepcao | 3-4 | caldeiras | 3-4 |
| capela | 2-3 | ferro | 3-4 |
| refeitorio | 3-4 | ilha | 5-6 |
| biblioteca | 5-7 | fuga | 1-2 |
| cozinha | 1 | gemeos | 5-6 |
| necroterio | 4-5 | cemiterio | 1,5-2 |
| laboratorio | 3-4 | ambulancia | 4-5 |

- **História: 55 a 70 min, contra 180 do orçamento.** Casos: 9 a 14 min, contra 60 (Ferrugem 2-3, baralho 3-5, Dentinho 4-6).
- Nenhum trecho passa de 15 min sem novidade. O problema é duração, não monotonia.
- Rápidas demais para o peso: Ferrugem (a rota dá 20 s andando), fuga (126 m de corrida) e cemitério (última calma antes da captura).

## Conteúdo proposto (soma de 7 a 9 min, não testado)

1. **Ferrugem, "a câmera apaga" (+2 min).** No trecho da Recepção (P:64, `n === 2`) a tela vira chiado, e o jogador guia só pelo que ele ouve. Quatro avisos sorteados, em legenda, com prazo vezes `prazoK`; errar é o `fe.pego` de hoje.
   - `Pé arrastando. Pertinho.` → para
   - `Bota. Bota e chaveiro.` → espera
   - `Nada. Só o meu coração.` → vai
   - Abertura, Ferrugem: `A luz da sua câmera apagou. Você ainda tá aí? Não me larga aqui.` Dan: `Estou aqui. Me diz o que você ouve.`
2. **Fuga, "fecha a rua com ouro" (+1 min).** Duas ou três caixas de Fixador na rota. Um tiro solta a nuvem e segura os Gêmeos por 6 s (reaproveita o `muda`, P:183). Pratinha: `Nuvem! Por fora, mano, por fora!`
3. **Cemitério, "a cova de hoje" (+1 min).** Cova aberta em (-43, -78), ao lado do início. Dan: `Cova aberta, terra molhada. A plaqueta diz 347. Isto fechou em 1958.` Lia: `Então quem cavou hoje?` Quando o jogador olha de novo, a plaqueta marca 348 (assinatura da bíblia).
4. **Recepção, o livro de admissões (+1 min, opcional).** Dan: `Livro de admissões. A última família escrita é a 411. Depois, duas linhas numeradas e em branco: 412 e 413.` Lia: `A de baixo é o seu número, Dani. Quem escreveu, se está todo mundo morto?` Prepara a ONZE e o fim da DOZE (`p12.mo.l1`: "A linha 412 está em branco. Sempre esteve").
5. **Dentinho em movimento (+1-2 min).** Em uma das quatro conversas o ponto do sinal anda devagar, e o jogador acompanha para manter a "voz clara".
6. **Ilha, a valsa avisa (sem alongar).** O gramofone da bíblia engasga antes de cada saída do lago, com legenda de direção: segunda pista além do olhar do Abenhata.
7. **Maior buraco: as 2 h que faltam.** As ideias acima não fecham a conta. Ou o orçamento desta parte cai, ou ela ganha um ato novo. É decisão do Caio, não do autor da parte.

## Não conferido

- Nenhum teste, robô ou navegador. Nada visto na tela: som, legibilidade, dificuldade e tempo real.
- As correções e o conteúdo proposto não foram executados.
- Se os eventos de ambiente do mapa (gaveta 214, plaqueta, valsa) disparam durante a história.
- Desbloqueio "Zumbis no Sanatório" ao terminar a parte.
- Partes UM e CINCO a DEZ e a DOZE só por busca; o limite de 160 letras, só pela leitura.
