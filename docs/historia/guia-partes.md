# Guia de quem escreve uma parte da história

Cada parte é `js/historia/partes/pNN.js` (código) e `js/historia/textos/pNN.js` (textos). **Leia antes, inteiros**: este guia, `js/historia/partes/p01.js` (o modelo), `js/historia/contexto.js` (tudo o que `h` oferece), `js/historia/atores.js`, `js/historia/mapa.js`, `historia_config.js` e a sua parte no roteiro.

## Regras
1. **Só mexa nos seus dois arquivos.** Falta algo no motor? Resolva dentro da parte com `h.paralelo`, `h.adereco`, `h.colisor`, `a.cerebro` (função de IA do ator). Se for mesmo impossível, ou se achar um defeito no motor, descreva no relatório; não edite o motor.
2. O **roteiro manda**: cada cena, mecânica, caso secundário (3 por parte, §9.6), momento-assinatura (§10.3), cena de evento (§10.2), cartão rasgado (§2.4) e variação por caminho (A, B e C em `h.hist.escolha`) da sua parte tem de existir e ser **jogável**, com ideia própria. Falas que o roteiro dá entram iguais. Nada de encher linguiça: nenhuma onda repetida, coleta de dezenas de itens ou espera sem ação.
3. **Cânone**: fala e nota com até 160 letras (já com nome de 16 letras); 1, 7 e 17 nunca identificam coisa nova; "PARTE" sempre por extenso; 412 só da Célia, 413 só do Dan; "Lisandra" nunca numa `fala` antes da Parte DOZE; o Veio nunca é explicado; sem emoji; tecla sempre por `{tecla:ação}`. Variáveis: `{nome} {Dani} {querido} {o menino} {criança} {ele/ela}` (masculino/feminino).
4. **Tom** (§2.6): na Parte 2 ninguém morre na tela, os capangas caem feridos ou fogem. Zumbi comum no máximo 40 por golpe (o motor já garante). NPC de cena é `essencial`.
5. Nada de seta, brilho ou marcador apontando segredo. Som que muda decisão tem legenda: `h.som(id, posição, 'som')`. Informação nunca só por cor.
6. Tudo por teclado. Escolha com relógio sempre com `padrao`. Mecânica de reflexo respeita `h.hist.conforto.semPressa` e a dificuldade (`h.prazoK`, `h.dif` 0..2).
7. Código compacto no estilo do projeto (comentário curto em português onde a intenção não é óbvia). Sem dependência nova, sem luz criada no meio do jogo (use material com `brilho`), até 12 atores vivos nos mapas de PvP e 6 na Vila e no Sanatório.

## Formato
```js
export default { n: 4, elenco: { 'Nome': { cor: '#…', tipo, escala } },
  mapas: { nome: { base: 'armazem', regime: 'explora' | 'rodadas', tira(b), extras(k) → [k.B(x, z, larg, prof, alt, material, y, cor)], decora(D), ceu: {…}, chega: [x, z], cor: '' | 'z' | 'lilas', escuro: true, regiao: [x0, x1, z0, z1], semArvores, tema } },
  lugares: { nome: [x, z] ou [x, y, z] },
  etapas: [{ id, ato, mapa, cp: 1, pos: [x, z, yaw] ou [x, y, z, yaw], objetivo, lugar, pensar, regiao, extra, *roda(h) { …; return 'proxima' } }] };
```
- A primeira etapa é `{ id: 'abre', …, *roda(h) { h.trava(true); yield h.titulo(); } }`. A última devolve `'fim'`. Sem `return`, segue para a próxima da lista.
- **`yield` de espera**: `h.fala`, `h.chegar`, `h.usar`, `h.escolher` (devolve o índice), `h.derrubar`, `h.onda`, `h.alvos`, `h.escoltar`, `h.segurar`, `h.respirar`, `h.cena`, `h.quadro`, `h.partida`, `h.espera(s)`, `h.ate(fn)`, `h.qualquer([…])` (devolve `[índice, valor]`), `[a, b]` (todas). `yield*` para `h.contradiz` e `h.dia`. **Parênteses** em `(yield x) === 0`.
- `cp: 1` guarda o checkpoint na entrada da etapa. `h.vars` sobrevive ao checkpoint; o resto (atores, portas, adereços, colisores, tarefas) some na troca de etapa e tem de ser refeito no começo da `roda`. `h.guarda()` guarda no meio (a etapa recomeça do início com as `vars` atuais). Morte custa no máximo 5 minutos.
- As armas ficam entre etapas do mesmo mapa e no checkpoint. Ao **trocar de mapa** o jogador fica sem nada: dê de novo com `h.arma(id, { mag, res, equipa: false })`.
- Mapa todo novo: `base: 'arena'` com `tira: () => true` e `extras` começando por `k.floor(48, 40), ...k.border(48, 40, 5)` (veja o `complexo` da p01). Parede que o jogador não pode pular: altura acima de 1,2 m. Passagem agachado: entre 1,25 e 1,75 m livres. Degrau que se pula: até 1,05 m. Porta: vão de 2 m ou mais.
- Vila e Sanatório: nascem com as portas fechadas; abra com `h.abrePorta('AB')`. Os cômodos e as portas estão nas plantas. `mapa.regiao`/`etapa.regiao` é a área onde os atores acham caminho (até uns 90 × 90 m): **ponha sempre que houver ator que anda**.
- yaw: 0 olha para o norte (−z), `Math.PI` sul, `Math.PI/2` oeste (−x), `-Math.PI/2` leste (+x).
- Furtividade: ator com `modo: 'ronda', ronda: [[x, z, espera]…]` ou `modo: 'vigia'` enche `a.ve` (0..1) ao ver o jogador; `h.qualquer([objetivo, h.furtivo()])` termina com `[1]` se foi visto tempo demais. `h.esconde(true)` deixa o jogador escondido.
- Atores amigos que lutam: `h.npc(nome, pos, { faccao: 'amigo', arma: 'ak47', modo: 'luta', essencial: false })`. `modo: 'segue'` segue o Dan.
- Escolha que fica no perfil: `h.decide(chave, valor)`, `h.caso(chave, valor)`, `h.decidiu(chave)`. **Só as chaves de `js/historia/estado.js` (FLAGS, CASOS) são guardadas.** Caso secundário resolvido: `h.resolvido(id, idTexto)`; conferir `h.hist.resolvidos.includes(id)` antes de oferecer.
- Cena que revela algo: `h.cena('p4.manifesto', planos, { pulou: 'p4.x.manifesto' })`; o texto (`interface`, uma linha) vira o cartão "VOCÊ PULOU:" para quem pula.
- `h.pista(idTexto)` escreve na caderneta. `h.cartaoLA('B')` dá o cartão rasgado.
- **No fim da parte** há a visita ao Esconderijo (no máximo 5 minutos, pulável, com conversas novas) e o **Quadro do Caso** com a pergunta do §9.4: `yield h.quadro({ pergunta, certas: [3 ids], outras: [[id, idPorqueNão], …3 a 5], acerto })`. As 3 certas sempre saem da história principal.
- Se um caso secundário puder ser feito depois, ele fica disponível enquanto o jogador estiver no mapa; nunca trava a história.

## Regras que a revisão da Parte UM ensinou
- **Lanterna**: só acende em mapa com `lanterna: true` no def. Ponha em todo mapa escuro.
- **Casos e lugares**: o `export default` aceita `casos: ['id', …]` (contagem "2 de 3" e aviso de ponto sem volta) e `onde: { 'id.do.lugar': 'id.do.texto' }` (uma linha dizendo onde fica, para o botão "Pra onde eu ia?"). Ao abrir um caso: `h.aberto('id-do-caso', 'id.do.nome')`. Antes de um ponto sem volta: `do … while (!(yield* h.semVolta()))`.
- **Trecho longo**: `h.guarda()` no começo de cada passo, com o passo atual em `h.vars`, para morrer ou sair nunca custar mais de 5 minutos.
- **Gênero**: Dan pode ser Daniela. Toda palavra que trata o Dan no masculino vira `{masc/fem}`: `{Bem-vindo/Bem-vinda}`, `{o/a}`, `{pronto/pronta}`.
- **Teclas**: só ações do `BIND_DEF` (mirar é `aim`, placar é `board`, loja é `buy`). O teste de textos recusa as outras.
- **Treino ("Jogar de novo")** não escreve em `h.hist`: `h.decide` e `h.caso` já cuidam disso; não grave por fora.
- **Tinta**: `h.regra({ tinta: true })` faz a granada do próprio jogador não machucar. `h.loja(true)` abre a loja fora das Rodadas.
- **Alvo escondido e recriado**: chame `a.tira()` e crie outro; nunca ligue `visible` de novo à mão.
- **`h.robo` esconde trava**: cada atalho do robô precisa de uma prova com jogador simulado, sem robô, pelas teclas do jogo (modelo: `tests/historia-percurso.test.mjs`).
- Peça os casos do roteiro com o tamanho dele: caso que se resolve em 2 minutos quando o roteiro pede 15 é caso incompleto.

## Textos
`js/historia/textos/pNN.js`: `export default { 'p4.fa.1': ['fala', 'Quem', 'Texto'], 'p4.o.sai': ['interface', '…'], … }`, tipos `fala`, `nota`, `escrito`, `interface`. Prefixo `pN.` em todo id. Pode escrever num `.txt` (`id|Quem|texto`, `|=|` interface, `|~|` nota, `|"|` escrito) e gerar com `python -X utf8 tools/historia/textos.py entrada.txt saida.js "cabeçalho"`. Todo id citado no código aparece **inteiro entre aspas** no arquivo da parte (nada de montar id com `+`, a não ser terminando em `.n`). Quem fala precisa de retrato em `retratos.js`: se faltar, liste no relatório com pele, cabelo e roupa.

## Provar
Use o terminal no diretório do projeto. **Todo teste de navegador passa pela fila**: `node docs/historia/suites/t.mjs <arquivo…>` (pode esperar a vez; rode com prazo de 10 minutos). Nunca chame `node --test` direto num teste de navegador, nunca pare processo que não é seu, nunca abra janela.
1. `node --check js/historia/partes/pNN.js` e `HIST_PARTE=N node --test --test-reporter=tap tests/historia-textos.test.mjs` (Node puro, sem fila; com `HIST_PARTE` só confere a sua parte).
2. Robô: `HIST_PARTE=N node docs/historia/suites/t.mjs tests/historia-robo.test.mjs`. `HIST_ETAPA=id` começa no meio. `HIST_CENARIO='{"escolha":"A"}'` põe campos no perfil: rode **os três caminhos** quando a parte variar. O robô prova que a etapa termina e que existe caminho a pé até cada ponto. Se o robô teleporta para dentro de uma parede ou não há caminho, **o jogador também ficaria preso**: conserte o lugar, nunca esconda o aviso.
3. Fotos: `node tools/historia/fotos.mjs N <pasta> <roteiro.json>` (formato no cabeçalho; rode pela fila: `node docs/historia/suites/t.mjs` só aceita arquivos sem argumento, então crie na pasta temporária um `.mjs` de uma linha que ajusta `process.argv` e importa o script). Junte com `python tools/historia/folha.py <pasta> <folha.png>` e **olhe a imagem**: objeto flutuando, parede no caminho, texto cortado ou cena escura demais é defeito.
4. O robô não joga por reflexo: pense como jogador em cada etapa. Dá para entender o que fazer? Dá para falhar e tentar de novo? Tem como ficar preso?

**Não faça commit, push nem troque de branch.** No relatório: o que foi feito cena por cena, o resultado exato dos comandos, as decisões que o roteiro não dava, o que ficou de fora ou não foi provado, defeitos do motor e retratos que faltam.
