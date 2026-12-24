# Checkpoints melhores, 5 campanhas salvas e entrada no meio

Pedido do Caio em 24/12/2026, repassado pela sessão de orquestração. Onde o resumo divergir, valem as palavras dele:

> "no modo História, Multiplayer e Single Player, ele deve ter vários checkpoints, escondidos ou não, veja como achar melhor no desenvolvimento do jogo, para salvar o modo campanha, para o usuário não ser obrigado a jogar as 15 horas seguidas do jogo [...] E no multiplayer, caso uma pessoa caia, continua a história, quando ele se reconectar, volta onde o host está, né? Tem que ter uma pessoa como host do modo História. Caso eu esteja jogando modo História com certas pessoas, e uma pessoa sair e entrar outra diferente, a pessoa entra com os itens baseados no desempenho do grupo, no começo, com os itens padrões, mas nada mais e nada menos, principalmente nada mais. Se você achar que é necessário uma pessoa começar sem nada, só com os itens básicos, porque entrou depois, faça. Porém, já que os itens do modo campanha são compartilhados no multiplayer, eu acho que ele deve entrar como junto com os itens do resto do esquadrão, mas os itens fica ao critério do Claude, mas o local tem que nascer no local junto com o resto do grupo. Então peço para ele fazer esses checkpoints e métodos de salvar a história e ter 3, 4, 5 slots para você poder jogar em diferentes meios e multiplayer ou single player ou modo história."

## Parte A: agora, antes de fechar o individual
1. Levantar os checkpoints das doze partes e o tempo entre eles; criar onde sair custa muito (sugestão: perder no máximo 5 a 10 min; tempo de robô é só estimativa).
2. Visível ou escondido, por trecho. Todo ponto seguro: nunca sem saída, sem munição para seguir ou no meio de cena. Ao sair, a pessoa sabe até onde está salvo.
3. Cinco campanhas independentes, com modo, parte e capítulo, dificuldade, tempo jogado e data. Criar, continuar, apagar (com confirmação).
4. O save que já existe vira a campanha 1 sem perder nada, inclusive de convidado para conta. XP, prêmio e desbloqueio pagos uma vez por conta, nunca por campanha.
5. Campanha estragada ou antiga não derruba o menu nem as outras. Duas abas não apagam em silêncio o progresso uma da outra.
6. Tudo no aparelho, como hoje; se a nuvem precisar mudar, só anotar (`firestore.rules` é do Vitor).

Pronto quando, em navegador de verdade: salvar, fechar e continuar em cada ponto novo volta certo, com itens e objetivo; cinco campanhas não se misturam; o save antigo migra; uma estragada não afeta as outras; nada pago em dobro; testes da história e suíte sem falha nova.

## Parte B: na 13B, só depois do individual fechado
1. Um anfitrião por campanha, gravação oficial na dele. Se ele cair, o grupo perde no máximo desde o último ponto. Trocar de anfitrião sozinho não foi pedido.
2. Alguém caiu: a história segue; nada que espera "todos" trava por quem saiu.
3. A mesma pessoa voltou: nasce junto do anfitrião, em lugar seguro, com o que era dela, sem ganhar nem duplicar. Em cena ou troca de mapa, entra quando for seguro.
4. Pessoa nova: nasce junto do grupo com o kit padrão daquele ponto mais o acesso ao que é do esquadrão; nunca acima dos companheiros.
5. Sair e entrar não duplica item, não recupera munição ou vida, não paga parte não jogada. O anfitrião valida.
6. KD somado e itens compartilhados continuam valendo.

Pronto quando, com 2 ou mais navegadores: queda e volta em combate, em cena e na troca de mapa; queda do anfitrião e retomada; saída de um e entrada de outro, com lugar e itens conferidos; tentativa de duplicar item.

## Limites
Modos comuns iguais e jogo sem mais peso (medir antes e depois). Individual sem nenhum `Peer`. Sem dependência nova. Sem push nem merge nesta noite. O que não for provado é dito.

## Andamento da parte A (24/12, 2h45)
**Decisões**
- Cinco chaves no aparelho, `hist.<conta>.c1` a `.c5`. `hist.<conta>` segue com o que é da conta e uma cópia da campanha em uso: o `index.html` lê dali para abrir os modos, e dela nasce a campanha 1 de quem já jogava. A cópia também recupera a campanha em uso se a chave dela estragar.
- Da conta: recorde, modos abertos, pagos, medalhas, fitas, trajes, conforto. Da campanha: todo o resto, inclusive os cartões, porque eles mudam a história.
- Convidado para conta: botão "Copiar" em Campanhas. A do convidado continua lá, e os pagos vão junto, para não pagar duas vezes.
- `modo` ('so' ou 'amigos') já vai no formato salvo, para a 13B não migrar de novo.
- Pausa mostra há quanto tempo e onde salvou; a capa mostra o ponto salvo.
- Pontos salvos: o jogo já tem um no começo de quase toda etapa e mais de 330 no meio. Pela estimativa, quase nenhum trecho passa de 6 min; o Teste da Parte UM (8 min) é uma partida e não dá para partir.

**Escrito, provado no navegador (`historia-campanhas` 8 de 8; isolada, motor, menu, atrito, confuso e bloqueio passam):** `estado.js` (`juntaConta`, `campanhaNova`, `campanhaVazia`), `motor.js` (`carrega`, `grava`, `campanhas`, `abreCampanha`, `apagaCampanha`, `doConvidado`, `trazCampanha`), `menu.js` (tela `campanhas`).

**Parte A fechada em 24/12.** `historia-campanhas` 8 de 8.
- Tempo sem salvar medido com o jogador simulado (ele anda mais rápido que gente, então serve para comparar, não como minuto real). Maiores: o Teste da UM (partida inteira, não se parte), a chegada ao bairro na UM 149 s, o dia na CINCO 126 s (já salva a cada tarefa e a cada pipa), a vila na DOIS 112 s, a montagem final da DOZE 100 s (cena, dá para pular).
- Pontos novos: `prologo` (depois do ônibus e da lata), `aquece` (depois da loja), `dia48` (cada marca e a maleta) e todos os marcos da `travessia`. A volta em cada um passa no Node (`historia-volta`) e nos cinco da UM também no navegador.
- `galeria` da ONZE: causa achada e corrigida. No ramal errado da terceira sala a escuta ficava muda, e quem se perdia no escuro não tinha pista da volta. Agora o vento vem da sala da vez. Antes 2 travas em 6; depois 10 de 10. Teste em `historia-casos`.

**Maior trecho sem salvar, por parte (estimativa).** Conta: o tempo previsto da etapa em `HIST.duracao`, vezes a fração dela que o jogador simulado passou sem salvar. Abaixo de 45 s simulados o teste não anota o trecho, então o número é um teto, e o real é menor. Não é tempo de gente jogando.

| Parte | Trecho | Minutos, no máximo |
|---|---|---|
| UM | `percurso` | 10 (e tem um ponto no meio) |
| DOIS | `vila` | 7,4 |
| TRÊS | `refeitorio` e outros | 5 |
| QUATRO | `galpao` | 10,1 (e tem dois pontos no meio) |
| CINCO | `terno` | 5 |
| SEIS | `frio` | 10,7 (e tem dois pontos no meio) |
| SETE | `fundos` | 7,2 |
| OITO | `dupla` | 6 |
| NOVE | `marreta` | 9 |
| DEZ | `casa` | 6 |
| ONZE | `galeria` | 6,1 |
| DOZE | `julgamento` | 8 |

O Teste da UM (8 min) é uma partida: quem perde recomeça a partida, como no roteiro.

**Achado na releitura (24/12, 3h10), corrigido:** com duas abas em campanhas diferentes, sair da partida abria a campanha da outra aba. Agora cada aba lembra a sua. `historia-campanhas` passa com esse caso (8 de 8).
