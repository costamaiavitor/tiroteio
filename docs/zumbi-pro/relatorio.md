# Relatório do zumbi-pro

Branch `zumbi-pro`, a partir da `origin/main` de 20/12/2026. Só o modo zumbi mudou; PvP, Rodadas e Mata-mata ficaram como estavam. Os testes deles continuam com o mesmo resultado da main, conferido no fechamento.

Documentos da branch:
- `diagnostico.md`: o que a main tinha e o destino de cada achado;
- `armas.md`: números das armas antes e depois;
- este relatório: o que mudou, as decisões que tomei sozinho para o Caio revisar e os testes.

## 1. O que mudou, em uma frase por fase

- **Fase 1, bugs.** 14 correções; nenhuma rodada trava mais. Os casos corrigidos:
  - Carniceiro ou cão sem lugar para nascer;
  - Pregador fugindo com os últimos zumbis;
  - quem reconecta recupera bebidas, Bowie e a arma do Pack-a-Punch;
  - a arma pronta no PaP espera o dono caído;
  - escopeta e Pistolas Duplas recarregam direito;
  - o "segurar" vale na sala do título e não atravessa a parede;
  - a etapa da Vila que termina no intervalo libera a seguinte;
  - quem entra no meio vê a Caixa no ponto certo.

  A rede subiu para **PROTO 10** e os testes usam `pv: 10`.
- **Fase 2, armas.** Sensação de tiro e balanceamento, com todo número no `ZBAL`:
  - coice curto de câmera por peso da arma, com teto e desligado com "reduzir movimento";
  - abertura da mira na rajada;
  - marcador de abate;
  - cor do nível do PaP no nome da arma;
  - escopeta "na cabeça" só com a maior parte do dano na cabeça;
  - clique no fim da recarga atira;
  - pesos da Caixa e ursinho;
  - preço e munição do PaP por nível;
  - Mustang & Sally mais fraca e maravilhas que crescem no PaP 2 e 3.

  Tabelas em `armas.md`.
- **Fase 3, missões.** As cinco secundárias eram "ler e segurar" e não davam nada. Agora cada uma é de um tipo, paga ao terminar e tem uma falha justa (seção 2).
- **Fase 4, acabamento.**
  - HUD sem refazer o DOM a cada quadro.
  - Legenda do rádio no terço de baixo: em cima, batia no aviso grande do centro. A mira fica sempre livre, e a varredura confere o quadrado central nas missões.
  - Renascer com a barra de vida cheia.
  - Números do cão, Carniceiro, drops e nuvem tóxica no `ZBAL`.
  - Foto de rede dos zumbis sem lixo por zumbi.
  - Teste que prende o texto das dificuldades aos números.

## 2. As missões novas

Todas ficam nas rodadas de antes (`OBJ_RODADA`), entre as etapas principais e com a pausa entre elas. **Nenhuma abre porta** (cada teste confere). O painel diz o que fazer sem dizer onde; seta e marcador só no Fácil. Itens sorteados em salas baratas.

| Mapa · rodada | Missão | Tipo | Recompensa | Se falhar |
|---|---|---|---|---|
| Vila · 4 | **Igreja: as velas da missa das sete**. O aviso da Igreja dá a ordem de 4 velas (sorteada por partida); acender na ordem | sequência | 500 a cada um + Munição Máxima | vela fora da ordem apaga todas e chama 3 zumbis perto de alguém, dentro do teto de vivos e no máximo uma vez a cada 4 s; as velas só acendem durante a rodada (`ZBAL.missoes.velas`) |
| Vila · 11 | **Farol: pedido de socorro**. O gerador do Farol precisa aguentar 60 s, e o tempo só corre com alguém no rádio do posto | proteger objeto, com papéis | 750 + bebida grátis | gerador queimado guarda metade do tempo e volta no intervalo |
| Vila · 14 | **Mina velha: o 17**. Caçar o Tanque marcado (mais vida e maior) e levar o capacete aceso de volta ao quadro da Mina; quem leva chama os zumbis | caçar + levar sob pressão | 1000 + Morte instantânea | capacete no chão por 30 s apaga e o 17 volta na rodada seguinte |
| Sanatório · 4 | **Necrotério: a fita da gaveta 214**. Achar os 2 carretéis (salas baratas), levar ao gravador, ouvir e derrubar o Contido que sai da gaveta | achar e montar + caçar | 500 + Munição Máxima | carretel cai com quem cai; fica no chão |
| Sanatório · 13 | **Ala Psiquiátrica: o paciente 9**. Levar o paciente da cela até a Enfermaria pela porta B↔J; ele só anda com alguém perto | escoltar NPC | 750 + bebida grátis | caído, volta do último terço vencido, no intervalo |

Regras novas que valem para todas:
- **Avisos do centro em fila**: "MISSÃO PERDIDA", "MISSÃO CUMPRIDA" e "NOVO OBJETIVO" no mesmo tique saem um depois do outro (antes o último apagava os outros).
- **Missão que acaba recolhe os itens dela**: carretel ou capacete que ficou no chão sai do mapa.
- **Recompensa por etapa** (`ZBAL.missoes.premio`): paga uma vez, a todos, com o aviso "MISSÃO CUMPRIDA" ou "ETAPA CUMPRIDA".
- **Secundária que fica para trás** (`secundariaMin: 2`): se o time não fizer a secundária até a rodada da etapa seguinte, ela fica para trás com "MISSÃO PERDIDA", sem pagar. A primeira versão podia travar o mapa inteiro quando a missão era numa área que o time não comprou, como o Farol e a Mina velha.
- **Segurar com a zona vazia desce devagar** (`segurarVolta: .5`): antes, ficava parado ou zerava, dependendo do tipo.
- **Escolta com pontos de retomada** (`escoltaRetomadas: 3`): caída, volta do último terço, não do começo. Vale também para o Nogueira.

## 3. Decisões que tomei sozinho (para o Caio revisar)

Cada uma está num commit próprio e volta fácil.

1. **FN FAL mantido em 1500 na parede**, com a Galil indo a 2000. A FAL é semiautomática, tem outro papel e não tira a Caixa do jogo como a Galil tirava.
2. **Recarga cancelada pela troca de arma continua como no CoD**: a troca cancela e a munição não entra se o encaixe não aconteceu. Depois do encaixe, a munição já está na arma (F2-01).
3. **Ray Gun base mantida forte** (achado M5 do revisor), só com uma queda leve com a distância (`rm .97`). É a maravilha da Caixa e a referência do modo.
4. **Teto de velocidade do Normal de 6,1 para 5,8 m/s.** A regra de 13/10 diz que nenhum zumbi corre mais que o cão da dificuldade, e o cão do Normal chega só a 5,8. Isso muda o modo clássico: a referência `tests/ref/tipos-zumbi-classico.json` foi regravada só por isso, e conferi que, com 6,1, ela volta a bater.
5. **Nuke e Carpinteiro continuam pagando a todos**, inclusive a quem está morto, como no CoD.
6. **Um jogador ainda pode levar as 3 peças do gerador** (achado M5 das missões). Limitar a um item por pessoa muda o ritmo da etapa I, que já foi aprovada.
7. **Recompensas**: 500 / 750 / 1000 pontos e um drop por secundária, crescendo com a rodada; nas etapas principais, só pontos (250 a 500), porque elas já liberam Energia e chefes. Os valores estão em `ZBAL.missoes.premio`.
8. **Ordem das velas no aviso da Igreja, em todas as dificuldades.** Não é dica de lugar: é o enigma. No Fácil, a seta também segue a ordem.
9. **Agentes do Claude Code Game Studios** (commit `b197c41`, pasta `.claude`, ~260 arquivos) **fora do merge na main**. Serviram à revisão. O repositório é dividido com outras pessoas, e pôr 260 arquivos de ferramenta na main é decisão do dono. Ficam na branch.

## 4. Fica com o Caio

- **Pistolas Duplas no host**: o host não sabe os acessórios de cada jogador (eles moram só no cliente). Para não recusar tiros de quem usa as Duplas com Double Tap, o host aceita o dobro da cadência quando o tiro chega marcado como "duas mãos", só nas pistolas que aceitam o acessório. Um cliente editado pode usar isso para atirar mais rápido com uma pistola. Fechar de vez exige o cliente declarar os acessórios ao entrar (mudança de rede). O `shot` geral (comum a todos os modos) continua com o limite antigo e pode marcar como suspeito quem usa as Duplas de verdade: é anterior a esta branch e fica igual no PvP.
- **Reconectar no meio da rodada**: volta com as bebidas, a vida e a teia de quando saiu, mas renasce no ponto inicial (sai do cerco). Guardar a posição exige mexer no renascimento comum.
- **Fala do paciente com a porta fechada**: hoje ele só diz "Sozinho eu não vou". Uma fala de "porta trancada" sem dizer onde fica a porta é um ajuste de texto.
- **Radar com o chefe e o elite fora do Fácil**: o losango amarelo do minimapa segue o chefe de campo e o elite que foge em qualquer dificuldade. Já era assim na main. As missões novas (caçado e ordem das velas) seguem a regra "só no Fácil". Falta o Caio dizer se o radar do chefe é exceção.
- **"Última rodada" no painel da secundária** antes de ela ficar para trás.

- **Porta dizer o destino** ("Abrir porta: Necrotério [1250]"). Ajudaria a achar a sala do título, mas pode contar como dica fora do Fácil.
- **Chave do Laboratório**: hoje ela só tira a trava e a porta continua paga. O documento de objetivos diz "abre com a chave".
- **O host não confere a munição do cliente.** Um cliente editado atira sem gastar. Fechar isso muda a rede inteira.
- **Falas de rádio das missões novas**: só a escolta do paciente tem fala própria. As outras usam os avisos do centro.

## 5. Testes

- Os testes novos ficam em quatro arquivos. Cada missão nova tem teste de ponta a ponta: ativa, completa, paga uma vez, falha do jeito certo e não abre porta.
  - `zumbi-pro-bugs.test.mjs`
  - `zumbi-pro-armas.test.mjs`
  - `zumbi-pro-missoes.test.mjs`
  - `zumbi-pro-missoes-novas.test.mjs`
- Suíte do zumbi inteira, um arquivo por vez: ver seção 6, com o resultado do fechamento.
- Na main, 2 testes falham e nenhum dos dois é do zumbi (desempenho do PvP na Arena e o "pacote que não chega" do saque). Continuam iguais na branch.

## 6. Resultado do fechamento

Banca de revisão (5 personas) no diff da branch, sem a pasta `.claude`. Reprovou na primeira rodada. Achados principais:
- um comentário `//` engolia o código da Caixa para quem entra no meio;
- o caçado da partida anterior aumentava um zumbi comum;
- itens órfãos quando a missão ficava para trás;
- a vela errada sem espera, o que permitia chamar zumbis sem fim;
- aviso do Farol que não chegava ao cliente;
- avisos do centro que se apagavam;
- números fora do `ZBAL`;
- reconectar curava;
- o radar mostrava a ordem das velas fora do Fácil.

Todos foram corrigidos no commit `b6bee2b`, com testes. Os que ficam com o Caio estão na seção 4.

A segunda rodada da banca (só nas correções) achou mais quatro problemas:
- reconectar ainda curava: o renascimento punha a vida em 100 depois de repor a dela;
- o critério de "morreu do lado de fora" estava errado;
- dois avisos ficavam fora da fila;
- faltava conferir a janela.

Todos foram corrigidos no `070e452`.

**Suíte do zumbi** (43 arquivos, 225 testes, um arquivo por vez com `--test-concurrency=1`):
- 224 passam.
- 1 falha: `campanha-balanco` › "partida de verdade na Vila", que espera a etapa II e vê I → C1. Ela falha igual na `main` intocada (`a6bcccf`) e no commit anterior às missões novas, então é anterior a esta branch e fica registrada aqui.
- Na primeira passada, outros arquivos esgotaram o tempo de 200 s porque o robô jogava ao mesmo tempo (`interativos-maquinas`, `pausa-solo`, `pontos-sem-tiro`, F1-10). Rodados de novo com a máquina livre, todos passaram.
- O teste do Pregador (`campanha-zumbis-sanatorio`) foi ajustado: com ele sozinho na rodada, a regra nova dos últimos (F1-10) o faz vir, e o teste agora simula o meio da rodada.

**Robô** (Normal, 1 jogador, partida inteira):
- Sanatório chegou à rodada 21, contra 14 na `main`.
- Vila chegou à rodada 21.
- Nenhum erro de página nos dois.

**O que não sobe**: o commit `b197c41` (agentes e skills do Claude Code Game Studios em `.claude/`, cerca de 260 arquivos) serviu só para esta revisão e fica fora da `main`.
