# Fase 13B: O Caso 413 com amigos (o corte)

Pedido do Caio: checkpoints; quem cai volta junto do anfitrião; pessoa nova entra junto do grupo, com os itens do grupo, "nada mais e nada menos, principalmente nada mais"; abates somados e itens compartilhados. Regras em `checkpoints-e-slots.md`, parte B.

## Como funciona
O anfitrião joga a história de sempre, no aparelho dele, com o motor de sempre. Os amigos acompanham: veem o mesmo mapa, personagens, objetos, falas e objetivo, andam, atiram e ajudam. O roteiro roda num lugar só, então não há duas versões da história para discordar.

## Entra
1. Sala por convite, até 4 pessoas, aberta pelo anfitrião em Campanhas; a campanha é dele (`modo: 'amigos'`).
2. Amigos veem personagens, objetos, portas, luz, falas, objetivo e troca de etapa; atiram nos inimigos e apanham deles.
3. Quem caiu volta junto do anfitrião com vida, arma e munição de quando caiu. A história não espera.
4. Pessoa nova entra junto do anfitrião com o kit do ponto, limitado pelo companheiro que tem menos.
5. Em cena ou troca de mapa, a entrada espera.
6. Abates somados no fim da parte; munição e item achados valem para o grupo.
7. Anfitrião caiu: volta do último ponto salvo dele, com convite novo.

## Fica de fora
- Trocar de anfitrião sozinho; gravar a campanha também no aparelho do amigo.
- Amigo escolher diálogo, resolver enigma ou acionar objeto da história: só o anfitrião.
- Câmera de cena no amigo: ele vê as falas e fica protegido até a cena acabar.
- Desafios, sala pública, inimigos mais fortes por causa do grupo, prêmio próprio para o amigo.
- O Teste da Parte UM (cinco contra cinco): o amigo assiste e volta a jogar na etapa seguinte.

## Travas
`HIST.amigos` desligado até provar com 2 navegadores. Com ele desligado, nada muda: individual sem `Peer`, outros modos iguais. PROTO sobe se mensagem comum mudar.

## Andamento (24/12)
Escrito na branch `historia-amigos` (pasta `C:\dev\tiroteio-amigos`), só com testes no Node. **Nada disto está ligado ao jogo ainda nem foi visto em navegador.**
- [x] `js/historia/amigos.js`: quem cai, volta e entra; munição com teto no anfitrião; lugar perto dele; abates somados. 11 testes.
- [x] `js/historia/espelho.js`: painel, personagens e objetos de cena, com conferência de tudo o que chega. 7 testes. Limite: placa ou tela desenhada em canvas chega ao amigo como caixa lisa, sem o texto.
- [ ] Ligação 1: sala e entrada (`index.html`, `srvOnData` e `srvDrop`, só com `HIST.amigos`), usando a chave de reentrada que já existe.
- [ ] Ligação 2: motor do anfitrião (manda espelho, mapa e etapa; entrada espera cena; inimigos enxergam e acertam o grupo).
- [ ] Ligação 3: motor do amigo (monta o mesmo mapa, desenha o espelho, tiro dele vai ao anfitrião).
- [ ] Menu: convite em Campanhas. Fim de parte com abates somados.
- [ ] Prova com 2 ou mais navegadores: lista em `checkpoints-e-slots.md`, parte B.
Limite conhecido: quem sai e entra com outro nome é pessoa nova para o jogo, então ganha vida cheia. A munição dele continua limitada pelo grupo.
