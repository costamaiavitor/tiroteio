# Diagnóstico (0.1): o §7 do prompt conferido no código

Conferido em 21/12/2026 na base `c0f6fd2` (código igual ao da `main` `c5757d1`). "Teste" quer dizer que há teste automático na branch; "código" quer dizer que foi só leitura.

| Fato do §7 | Situação | Como foi conferido e o que a história fez |
|---|---|---|
| História é botão próprio, `saneSt` só aceita rounds/dm/zombies | confirmado | código e teste (`historia-isolada`): `hist` não passa no `saneSt`; botão `#btnHist` |
| `ctComeca` é fixo e `startHost` sempre abre sala | confirmado | código; `M.monta` faz o próprio começo, sem `hostOpenPeer`. Teste com o PeerJS de verdade carregado: 0 `Peer` e 0 pedidos |
| `startHost` começa a partida do menu | **diferente** | só os testes o chamam; o menu começa por `lobbyStart` (`#lbGo`). A trava dos modos fica nos dois e no "Aplicar" da pausa |
| Bots e zumbis nunca existem juntos; `botThink` só mira em `S.players` | confirmado | código; a história tem atores próprios (`atores.js`), que não são bots nem zumbis do jogo |
| `buildNav` na Vila inteira é caro | confirmado por desenho | os atores usam navegação só na `regiao` da etapa |
| `BOT_DIFF[S.st.diff|0]`, índice −1 cai em Normal | confirmado | código; `p.dif` por bot e `HIST.botDiff` à parte; teste (`historia-partida`) da cópia igual e do −1 |
| `syncBots` nomeia e apaga; `teamPick` embaralha | confirmado | teste: nenhum "Bot …" e os nomes do elenco na partida da história |
| KD do jogo não serve (piso no servidor, aliado conta no cliente) | confirmado | contador próprio; teste com aliado, inimigo, suicídio, bomba, troca e aquecimento |
| HUD de missão só no zumbi (`campCliOn`) | confirmado | HUD próprio (`js/historia/hud.js`) |
| Teclas: Shift e F por contexto; `bindCtxJunto` | confirmado | F inspeciona em todos os contextos (`g`), não só no CS, e divide a tecla com "usar" de propósito (`BIND_PAR`) |
| Soltar o mouse pausa a partida solo | confirmado | diálogo, escolha e caderneta seguram o mundo por conta própria |
| `cleanProf` monta do zero; regras do Firestore têm lista fechada | confirmado | `hist.<uid>` local; teste: o que sobe tem as mesmas chaves, no salvar e na conta nova |
| Avatar: `CORPOS` são estilos; código até 240 caracteres; sem proporção de criança | confirmado | sexo e cores em campos próprios; o código do avatar sai das mesmas cores |
| Motor da campanha preso às rodadas, sem checkpoint | confirmado | motor de etapas próprio; no mapa de zumbi, `Z.phase = 'hist'` (teste `historia-zumbi`) |
| Colisões dos mapas de zumbi congeladas | confirmado | o que se mexe entra como colisor `livre` no `COL` |
| Arena sem bomba; Ruínas no Sanatório; Galeria 7 na Vila | confirmado | código e plantas em `docs/historia/plantas/` |
| Sem controle de toque | confirmado | a história é de computador |
