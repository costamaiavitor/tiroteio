# Parte SEIS, revisão de narrativa (onda 1)

Lido inteiro: roteiro (PARTE 6, §2, §8 a §10), `partes/p06.js`, `textos/p06.js`. Nas outras partes, só busca por nome e por id. Nada foi editado, rodado nem visto na tela: **os minutos são estimativa de leitura do código**.

**Críticos: 0. Altos: 1. Médios: 7. Baixos: 3.**

## Achados, com o texto novo pronto

### Alto
1. **A Célia conta duas histórias diferentes sobre o menino (caminho A).** `p6.gv.a4` (obrigatória): "Ele chorava sem fechar os olhos. Eu segurei a mão dele." Na DEZ, `p10.fi.c1`/`c2`: ela servia café, viu o menino passar no colo de um médico e quis achar que era sono. Na DOZE, o Abenhata diz "Ninguém segurou a minha" (`p12.qu.ab2`). A fala da SEIS estraga as duas cenas. Novo `p6.gv.a4`:
   - Célia: "Esse menino passou por mim, na recepção. Eu vi os olhos dele. …E não perguntei nada, {querido}."

### Médios
2. **O rádio da Célia funciona onde a Rocha disse que rádio não pega (caminho A).** `p6.ro.3` avisa que a pedra engole o sinal; `p6.ce.3` e `p6.gv.a1` são a Célia no rádio lá dentro. Na contradição da gaveta, a pessoa escolhe com razão "O rádio da Rocha não pega aqui dentro" e leva erro. Novo `p6.ce.3` (e o erro vira pista de que ela já trabalhou ali):
   - Célia: "O rádio da Rocha não entra aí, o meu entra: é a linha velha do arquivo. São cinco fogareiros, {querido}. …Foi o que me contaram."
3. **A Rocha se contradiz.** `p5.ro.5` e `p6.ro.4`: ela sabe que o cofre guarda o que a LA quer esquecer. `p6.so.3`: "Me disseram que aquele cofre guardava dinheiro." Novo `p6.so.3`:
   - Rocha: "…Um menino. Eu sabia que tinha coisa feia ali. Não sabia que tinha rosto."
4. **O guarda some da história.** O Dan promete voltar (`p6.gd.d1`: "É promessa, não é frase") e minutos depois a montanha cai sobre o arquivo. Ninguém comenta, nem no pé da montanha nem nas partes SETE a DOZE. Se foi solto, ele fica segurando a porta e também some. No `sope`, antes de `p6.so.4`, se `resolvidos` tem `p6.guarda`:
   - `v.guarda === 'q'`: `p6.so.g1` Dan: "O guarda segurou a porta até a gente passar. Ele não veio atrás."
   - `v.guarda === 'd'`: `p6.so.g2` Dan: "O guarda ficou lá embaixo. Eu prometi que voltava."
   - nos dois: `p6.so.g3` Lia: "Gelo guarda as coisas. Você disse que volta, então volta."
   - pagamento na montagem da DOZE (`p12.mo`, interface; vale para as duas escolhas, que não ficam no perfil): "A chuva lilás derreteu a encosta. De dentro do arquivo, alguém bateu. Duas vezes. Sim."
5. **O Fubá some.** `p6.so.cao`: "O Fubá vem com a gente. Não é pergunta." O nome dele não existe em nenhuma outra parte, e o Esconderijo da SETE e da OITO é o mesmo barraco. Correção no barraco da SETE (relatório p07) e na montagem da DOZE, em "Morro do Recado":
   - interface: "O Fubá dorme na porta da Mãe Joana. Agora, virado para dentro." (paga `p6.ba.cao`: "virado para fora")
6. **"Tomara que sim" nunca paga (caminhos A e C).** `p6.ba.pip` diz que uma segunda voz da LA torceu para o Dan ler o arquivo. Ninguém é revelado. Combina com o Faísca, controlado mas resistindo. No helicóptero da NOVE:
   - `p9.he.f4` Faísca: "No rádio perguntaram se o 413 leu o arquivo. Uma voz disse 'tomara que sim'. Era a minha. Eu nem sabia por quê."
   - Só tocar se `H.escolha` não for B; ou, para valer em qualquer caminho, tocar `p6.ba.pip` também no B, depois de `p6.ba.b2`.
7. **O cartão D pode ficar para trás sem aviso.** O §2.2 manda avisar antes de fechar cartões. `h.semVolta()` (`contexto.js:46`) conta só casos, e o laço da saída do cofre (`p06.js:165`) nem a chama quando os dois casos de dentro estão feitos. Correção na parte, no começo do laço: `if (!v.cartao && !v.avisou) { v.avisou = 1; yield h.fala('p6.gv.falta'); continue; }`
   - `p6.gv.falta` Dan: "Eu ainda não olhei o cofre inteiro. Quem sai com pressa volta com raiva."
8. **A Parte SEIS não está em `HIST.duracao`** (`historia_config.js:62` só tem a Parte UM). O teste de ritmo passa sem medir nada daqui. Linhas prontas no fim.

### Baixos
9. `p6.gv.foto`: "Ele me encarou no cais." Na DOIS o olhar foi da janela do helicóptero, e muda por caminho. Nos três caminhos houve o chá da TRÊS: "Oito anos. Cabelo escuro na foto de antes. Na de depois… eu conheço esse olhar. Ele já me serviu chá."
10. `p6.ba.l4`: a Lia pergunta por que anotam os espirros, mas já se sabe resistente (`p5.es.lia2`). Novo: "A Dona Graça anota cada espirro meu. Diz que é o meu corpo dizendo não. Então eu espirro alto."
11. `p6.fu.1`: a ordem de enterrar o arquivo sai como "Rádio", o mesmo nome da voz falsa do caminho B. É um alto-falante: trocar quem fala para "Alto-falante" (o retrato já existe) ou "Sirene".

**Em outra parte:** `p9.he.c1` a `c3` (caminho A). O Dan pergunta "Quem?", e a Célia responde "A Lisa. …Ninguém", como se fosse segredo. Ela já contou tudo em `p6.ba.a1`, `p7.en.a1` e `p7.ba.a1`. Novo `p9.he.c2`, Dan: "A Lisa." Novo `p9.he.c3`, Célia: "A Lisa. Desde pequena ela carimba forte demais, {querido}."

## Roteiro, item por item
| Item | Situação |
|---|---|
| Travessia de clarão em clarão, Coruja na torre | tem, com rajada, lago, duas balas pedidas e o vulto |
| Congelados que só andam fora da vista, só a cabeça cede | tem; a Lia cobre as costas e espirra |
| Fogareiros com tiro no galão, vidro congelando | tem; cinco, e nenhum se acende igual |
| ONIUQA, espelho em 3 pedaços, AQUINO, etiqueta com a lanterna | tem; a linha da caderneta é a do roteiro |
| Duas fichas de 1990, foto do pequeno Abenhata, cena do §10.2 | tem |
| Avalanche, torre tombando, `corujaViva` | tem; curta para o peso |
| Quem mente (§2.2): A a Célia, B a gangue, C o bilhete falso | tem, com provas diferentes |
| Três casos, cartão D, Quadro, Esconderijo, vantagem da DEDUÇÃO da CINCO | tem |

**Pistas que pagam:** a ficha do menino (DEZ), ONIUQA (DOZE), a dívida da Coruja (NOVE e DOZE), a ausência dela (NOVE e DOZE), a Ilda (só nos créditos). **Gênero:** nenhuma fala trata o Dan só no masculino. **Cânone:** nenhum uso de 1, 7 ou 17; "Lisandra" não aparece; o Veio não é citado; 413 só do Dan. **Tom:** certo.

## Teste do chato (Normal, primeira vez, estimado)
| Etapa | Min | Leitura |
|---|---|---|
| chegada | 3 | certa |
| travessia (sem o cão) | 6 | boa: algo novo a cada clarão |
| cão (caso) | 3 a 4 | boa |
| pátio | 4 a 5 | certa |
| frio | 6 a 7 | a melhor da parte |
| refeitório (caso) | 2 a 3 | curto |
| guarda (caso) | 2 a 3 | curto para a melhor ideia de caso da parte |
| espelho | 3 a 4 | certa |
| gaveta | 4 a 5 | certa: não alongar |
| fuga | 1 | certa: tem de ser curta |
| trenó, torre e descida | 3, com a escolha e a cena | **rápida demais**: são uns 100 s de descida, no momento-assinatura |
| pé da montanha, barraco | 5 a 6 | certa |

**Nenhum trecho passa de 15 minutos sem novidade.** História: cerca de 40 min contra 2 h 15. Casos: cerca de 9 contra 45.

## Conteúdo proposto (cerca de +11 min)
### 1. "Olho emprestado", no pátio, entre as duas válvulas (+3 min)
O jogador vira a Coruja. O Dan (ator, como no trenó: `h.npc('Dan', …, { av: h.hist.av })`) gira a válvula de costas, e a pessoa olha da torre pela AWP. **Só fica parada a estátua que está dentro da luneta.** São 3 grupos, cada um vindo de um lado, e o jogador escolhe quem vigiar e em quem atirar, só na cabeça. É a regra do "Só cabeça" vista de cima, e cria o laço que dá peso à escolha da torre. Se uma encostar, volta ao começo do trecho.
- `p6.lu.1` Coruja: "Você vai de costas para o pátio. Então eu empresto o olho. O que eu vejo, não anda."
- `p6.lu.2` Dan: "E o que você não vê?"
- `p6.lu.3` Coruja: "Anda. Por isso eu não pisco. Gira."
- `p6.lu.4` Coruja: "Pronto. Agora você sabe como é aqui em cima. Muito bonito e muito sozinho."
- objetivo `p6.o.luneta`: "Vigie as estátuas pela luneta. Só a cabeça cede"

### 2. "Os recibos voam", trecho novo entre a torre e a descida (+2 min)
A avalanche trouxe o arquivo junto: gavetas e papéis descem ao lado do trenó. Três folhas voam em linhas arriscadas, perto de pedra e tronco; passar nelas pega. É opcional, e perder não custa nada. São os "recibos" que o cofre fingia guardar, e cada um paga em outra parte. A leitura fica no pé da montanha, na calma.
- `p6.vo.1` Lia: "O arquivo está descendo com a gente! Pega! Pega papel!"
- nota `p6.vo.r1`: "RECIBO, 1989. Raspar um nome da placa de fundação. Pago em dinheiro. L. A." (UM e DOZE)
- nota `p6.vo.r2`: "RECIBO, 1990. Um cavalinho de madeira, tirado da casa do menino. Guardar com os outros. L. A." (DEZ e DOZE)
- nota `p6.vo.r3`: "RECIBO. Doze casas de São Lázaro, desmontadas e numeradas. Quem vende: L. A. Quem compra: L. A." (QUATRO e SETE)
- `p6.vo.2` Dan: "Recibo de nome raspado, de brinquedo e de casa. Ela paga para apagar e depois guarda o que apagou."

### 3. "A galeria", logo depois dos recibos (+1 min)
Túnel contra avalanche, escuro, só com o farol do trenó e a neve entrando atrás. Três bifurcações: o lado certo é o que tem vento, com som e legenda de direção e a neve do chão correndo para lá. Com o cão, ele late no lado certo. Com a Coruja na garupa, ela apaga a dúvida uma vez. Lado errado não mata: volta por uma rampa e perde distância.
- `p6.ga.1` Lia: "Dois buracos! Qual?" `p6.ga.2` Dan: "O que respira. Buraco que tem vento tem saída."
- `p6.ga.3` Coruja: "Esquerda. Eu atirei e o som não voltou." (trocar o lado conforme a bifurcação)
- `p6.s.vento`: "vento entrando pela abertura"

### 4. Caso do guarda, "quente ou frio" (+3 min)
Depois da ordem do espelho, o Dan quer saber o nome dele. O crachá está num dos armários do posto e do corredor. O Dan anda, e o guarda bate: duas batidas quando está mais perto, três quando está mais longe, com legenda. A mesma regra do sim e do não, agora com o corpo. A promessa passa a ter nome.
- `p6.gd.n1` Dan: "Eu não sei o seu nome. Bate duas se eu estiver esquentando."
- `p6.gd.n2` Dan: "Anselmo. Vigia da noite. Doze anos de casa. Muito prazer, Anselmo."
- `p6.gd.d1` passa a ser: "Está bem, Anselmo. Eu volto com alguém que saiba curar isso. É promessa, não é frase."

### 5. Caso do refeitório, seguir a Ilda (+2 min)
Depois de acertar, o Dan engatinha pelo buraco da fileira P e lê três sinais dela: a colher que caiu, o cotovelo na geada, uma vela pela metade. No fim, o armário com a arma e o recado:
- nota `p6.rf.n2`: "Quem achar isto está com frio e com fome. A escopeta é do Dácio. O pão é meu, mas pode pegar. Ilda"

Com tudo isso a história fica perto de 47 min e os casos perto de 14. Continua abaixo do orçamento, e o §9.5 manda aceitar: não proponho mais nada que valha a pena.

### Linhas para `HIST.duracao` (tempo atual, estimado)
`[6, 'chegada', 3, 'conversa', 1], [6, 'travessia', 6, 'andar', 1], [6, 'cao', 4, 'rastro', 1, 1], [6, 'patio', 5, 'tiro', 1], [6, 'frio', 7, 'enigma', 1], [6, 'refeitorio', 3, 'dedução', 1, 1], [6, 'guarda', 3, 'conversa', 1, 1], [6, 'espelho', 4, 'enigma', 1], [6, 'gaveta', 5, 'dedução', 1], [6, 'fuga', 1, 'corrida', 1], [6, 'treno', 3, 'corrida', 1], [6, 'sope', 1.5, 'conversa', 0], [6, 'barraco', 4, 'dedução', 1]`

## Não conferido
Teste de textos e robô (sem terminal neste papel: o tamanho das falas novas foi contado no olho), tela, som, dificuldade real, abertura da parte.
