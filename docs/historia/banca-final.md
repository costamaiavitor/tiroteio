# Banca final

## Resultado (24/12/2026, 22h34 a 22h45, 4 revisores só de leitura, sobre `dd2683f`)
Áreas: regressão no jogo no ar, segurança do convite e da rede, desempenho e celular, regras do repositório. Nenhum crítico. O chefe conferiu cada alto e médio no código.

| Gravidade | Achado | Situação |
|---|---|---|
| Alto | Conta antiga que nunca terminou partida perderia os modos | corrigido: toda conta criada antes da publicação fica com tudo aberto |
| Alto | Quem já jogava sem conta perderia os modos ao criar uma | corrigido: `histAntes` marca o navegador na primeira abertura e a conta nasce livre |
| Médio | Nuvem que não responde fechava os modos | corrigido: sem leitura da conta, nada fecha |
| Médio | `lancamento` anterior à publicação | corrigido: 26/12, 0h de Brasília. **Se a publicação passar disso, mudar** |
| Médio | Formulário ficava com cadeado velho depois do login | corrigido: `histRefaz` |
| Médio | Convidado usava loja, largar arma, granada, renascer e portas do multiplayer comum contra a história do anfitrião | corrigido: `HIST_REDE`, só 8 mensagens passam |
| Médio | Anfitrião sem como expulsar | corrigido: botão na pausa; enxurrada de `hsx` agora derruba |
| Médio | Hélice girando reenviava o cenário inteiro por segundo | corrigido: mensagem `mexe`, só a peça que se moveu |
| Médio | Relógio e barras iam pela rede a cada quadro | corrigido: só quando mudam na tela |
| Médio | No celular a História começava sem saída | corrigido: avisa que precisa de teclado e mouse |
| Baixo | Convite que não abre deixava o menu surdo | corrigido em `sairSala` |
| Baixo | Quinta pessoa na sala, sem chave de volta | corrigido em `recusa` |
| Médio | Releitura: modos liberados sumiam em outro navegador, outra aba ou login antigo sem documento | corrigido: `histAntes`, `apagaCampanha` e a data da conta |
| Médio | Releitura: tiro do convidado explodia barril perto do anfitrião | corrigido: na história só o tiro do anfitrião mexe em barril; `historia-amigos-barril` |
| Médio | Releitura: convidado feria em cena filmada, em etapa sem arma, sem bala, e multiplicava o dano da escopeta | corrigido em `sala.js`; `historia-amigos-sala` |
| Médio | Memória subia ~30 MB por volta: cópias das armas em voxel | corrigido em `vxzAquece`; `historia-vazamento` |
| Médio | Com amigo na sala, moldes velhos da arma na mão do outro ficavam na placa a cada mapa (medido: ~0,5 MB em 16 mapas) | corrigido só na história: `rgSolta`; `historia-vazamento` |
| Baixo | Munição infinita de convidado com programa alterado | corrigido: cada disparo que acerta desconta bala |
| Baixo | Anfitrião mal-intencionado pode travar a aba do convidado com cenário pesado | **aberto**: recarregar resolve; nada é gravado |
| Baixo | Sem versão no endereço dos módulos: nas próximas atualizações, recarregar pode ser preciso | **aberto** |

Já existia no jogo no ar: link de música escolhido por um jogador é aberto por todos; a ligação direta mostra o endereço de rede entre os jogadores.

# Roteiros usados (individual)

Escritos em 24/12/2026. Condições: até 3 agentes, limite de 5 horas abaixo de 80% e aviso da orquestração. O chefe confere cada crítico e alto antes de aceitar.

**Alvo comum:** `C:\dev\tiroteio-historia`, branch `modo-historia`, `git diff c5757d1...HEAD -- js index.html historia_config.js`. Dividir por área; o diff inteiro não cabe numa leitura. Só leitura: não editar, não commitar, não abrir sala. Navegador só pela fila `node docs/historia/suites/t.mjs <arquivo>`. Regras do projeto: `ESTADO.md`, `ganchos.md` e §2 do pedido original. Partes já revistas em duas ondas (`1.md` a `12.md`): não repetir achado de lá.
**Saída:** `[CRÍTICO|ALTO|MÉDIO|BAIXO] arquivo:linha: problema`, prova concreta e correção em uma frase. Sem prova, não entra.

## 1. Hacker e saves
Foco: `js/historia/estado.js`, `motor.js` (`carrega` a `recibos`), ganchos do `index.html`.
- Save editado à mão, gigante, com `__proto__`, NaN, HTML no nome ou no lugar salvo: algo quebra o menu ou vira código na página?
- Prêmio pago duas vezes: duas campanhas, duas abas ao mesmo tempo, convidado copiado, apagar e refazer, Nova História+.
- `hist` ou nome da campanha vaza para sala, lobby ou nuvem com `HIST_NUVEM` falso?
- Trocar de conta com a história aberta grava na conta errada?

## 2. Usuário confuso
Foco: menu, campanhas, pausa, pontos salvos, partes UM e ONZE.
- Clicar duas vezes em Começar, Apagar e Copiar; fechar a aba durante o salvamento; cinco campanhas cheias; armazenamento do navegador cheio (hoje `save` falha calado: a pessoa fica sabendo?).
- 320 e 375 px, só teclado, leitor de tela, movimento reduzido.
- Voltar em cada ponto novo da UM (`prologo`, `aquece`, `dia48`) e no ramal errado da `galeria` da ONZE.

## 3. Sênior e testador
Foco: ganchos do `index.html`, `motor.js`, `contexto.js`, testes novos.
- Algum outro modo muda com a história desligada? O código da história carrega sem entrar nela?
- Código morto, duplicado, número fora do `HIST`, comentário que mente.
- Teste que passa sem provar nada (robô pulando o que deveria provar, limite frouxo).
- Escrever no temporário, fora do repositório, um teste que quebre algo, e mostrar a saída.
