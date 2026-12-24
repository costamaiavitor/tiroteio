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
Escrito na branch `historia-amigos` (pasta `C:\dev\tiroteio-amigos`), com testes no Node e, desde 24/12 à tarde, em navegador de verdade. O jogo já chama a sala, mas `HIST.amigos` está desligado.
- [x] `js/historia/amigos.js`: quem cai, volta e entra; munição com teto no anfitrião; lugar perto dele; abates somados. 11 testes.
- [x] `js/historia/espelho.js`: painel, personagens e objetos de cena, com conferência de tudo o que chega. 7 testes. Limite: placa ou tela desenhada em canvas chega ao amigo como caixa lisa, sem o texto.
- [x] Ligação 1: sala e entrada (`index.html`, `srvOnData` e `srvDrop`, só com `HIST.amigos`), usando a chave de reentrada que já existe.
- [x] Ligação 2: `js/historia/sala.js` no motor do anfitrião, 12 testes com rede de mentira (manda espelho, mapa e etapa; entrada espera cena; inimigos enxergam e acertam o grupo).
- [x] Ligação 3: `js/historia/visita.js`, 6 testes sem navegador: motor do amigo (monta o mesmo mapa, desenha o espelho, tiro dele vai ao anfitrião).
- [x] Menu: botão "Jogar com amigos" na capa, convite na pausa, código e quantos são. convite em Campanhas. Fim de parte com abates somados.
- [x] Prova com 2 ou mais navegadores (24/12): `tests/historia-amigos-rede.test.mjs` 7 de 7 (parte de teste: convite, tiro, queda e volta, pessoa nova, cena, troca de mapa, saída do anfitrião) e `tests/historia-amigos-partes.test.mjs` (todos os mapas das 12 partes: mesmas paredes e mesmos personagens; andar; anfitrião cai e retoma do ponto salvo; vagão da DOIS). Prova a entrada em cada mapa, não uma parte jogada inteira a dois.
- Defeitos que só o navegador mostrou, corrigidos: porta criada antes de abrir a sala; arma recebida ficava guardada; personagens que não são inimigos não iam ao amigo (tipo `gente`); nascer do lado de fora de mureta; aviso de rodada que não existe.
- [x] Caminho pelo menu em navegador, só com cliques: `tests/historia-amigos-menu.test.mjs` (capa, convite copiado na pausa, amigo entra pelo link, 2 de 4 no grupo). Na cena filmada o amigo segue a câmera da cena, com os controles presos; se o anfitrião some, solta em 3 s.
Quem volta com outro nome é reconhecido pela chave de reentrada guardada no navegador (vale 10 min): não ganha vida nem munição. Limite conhecido: quem apaga os dados do navegador, troca de aparelho ou passa de 10 min é pessoa nova.
Falta conferir no navegador: a chave é por navegador, então duas abas do mesmo navegador contam como a mesma pessoa e a segunda derruba a primeira. A prova usa contextos separados.
**O que o cenário manda ao convidado (24/12, noite):** peças soltas, peças iguais em grupo (janelas, nuvem, árvores) e objetos fundidos (`junta: true`, uma vez só, depois só o lugar). Vai em pedaços de 9 mil letras, porque o PeerJS joga fora em silêncio o que passa de 16 KB. Peça escondida e chuva (`userData.soAqui`) não vão. Limites: o cenário que se mexe anda aos saltos de 1 s para o convidado (descida da SEIS); objeto fundido com parte que gira por dentro chega parado; cartaz desenhado chega liso.
