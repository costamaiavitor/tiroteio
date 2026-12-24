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
