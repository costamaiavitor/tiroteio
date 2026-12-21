# Arquitetura da história "O Caso 413"

Validada por leitura do `index.html` em `c0f6fd2` (21/12/2026); nada aqui foi rodado no jogo. Os números de linha são desse commit: se mudarem, procure pelo nome. Parte das 10 decisões de `planos/0.1-decisoes.md`; o §1 diz o que muda nelas.

## 1. As 10 decisões contra o código
| # | Decisão | Resultado |
|---|---|---|
| 1 | Dois regimes, um motor | Vale, com cuidados (1.1 a 1.3) |
| 2 | `HS` como único portão | Vale. O portão é `HS.on`, nunca `C.st.hist` (1.6) |
| 3 | API injetada | Vale. `COL`, `world`, `now`, `curMap`, `NAV` e `ZD` são trocados inteiros: só por getter |
| 4 | Atores próprios | Vale, com mais ganchos do que tiro e faca (1.4) |
| 5 | Um só caminho de dano | **Muda**: há morte que não passa por `srvDamage` nem `zHurt` (1.5) |
| 6 | `saneSt` descarta `hist` | **Hoje é falso**: `saneSt` copia tudo com `...st` (1.6) |
| 7 | Cópias de mapa em `MAPS` | **Muda**: mantém o id do mapa e troca só o objeto (1.7) |
| 8 | Dados × código | Vale. A etapa é uma função geradora (§4) |
| 9 | Grade própria com `footFree`/`segClear` | **Muda**: essas duas só enxergam o chão; usar `footFreeH`/`segClearH` (1.8) |
| 10 | Diálogo para os atores | **Muda**: tem de parar o relógio `now` inteiro (1.9) |

### 1.1 Mata-mata Treino com 1 jogador
- **Não acaba sozinho**: com `dmv:4`, `srvTick` zera `lead` e empurra `phaseEnd` (27123). Sem bots não há mira nem tiro de `botThink`.
- **Kit errado**: `srvStartMatch` (26788) chama `srvSpawnDM` (26775), que dá AK-47, Deagle, HE e colete 100, e mostra "MATA-MATA · TREINO". Contorno: logo depois, o `histComeca` troca o inventário, como o `ctComeca` faz (39300), e limpa o `#center`.
- **Imortal no começo**: `srvSpawnDM` põe `p.prot = now + 2`, e `srvSeguraCtl` (27098) estica isso até 10 s enquanto o mouse está solto. Zerar `p.prot` e `p.ctlW`.
- **Renasce sozinho**: em `dm`, quem está com `alive=false` volta por `srvSpawnDM` quando `respawnAt` vence (27116). Ver 1.5.
- **Tecla e HUD**: correr, usar, faca rápida e lanterna dependem de `ZC.on` (25439, 36392, 36395, 36415, 14691). Cada ponto ganha `|| HS.on`. A corrida da história usa também o fator ×0,8 do zumbi (7,4 m/s): sem ele seriam 9,3 m/s, perto do teto de 10 do `posPlausivel`. O `B` da loja (`openBuy`, 36272) precisa ser barrado.

### 1.2 `zTick` com `Z.phase='hist'`
- **Funciona**: `zTick` (29507) só age em `pre`, `break` e `round`. Com `hist`, seguem andando jogadores, campo de fluxo, zumbis, objetos e fotos.
- **Ordem**: `zStartGame` → `zReset` põe `pre`. Trocar para `hist` logo depois do `srvStartMatch`, na mesma tarefa.
- **Zumbi que some**: `zRecycle` (29823) tira o zumbi preso e soma em `Z.toSpawn`, contando com a rodada para repor. Em `hist` ninguém repõe: um "derrube 8" nunca fecharia. Gancho em `zRecycle`: a história renasce o mesmo zumbi.
- **Nascer**: `campZNasce` (33409) só funciona com `CAMP.on`. A história chama `zSpawnOne` com o próprio cuidado de salvar e devolver `toSpawn`, `mix`, `mixN`, `reQ`, `bossQ` e `mistaCaes`, no mesmo molde. O ponto exato entra por um gancho ao lado do `campNasce`.
- **Sala fechada não gera zumbi**: `zSpawnOne` filtra por `zActive()`, que segue as portas abertas.
- **Vida na rodada 0**: `zHp(0)` dá 50. Fixar `Z.round` por `HIST` e esconder o contador `#zround`.
- **Fim de jogo**: `S.phase='over'` faz o `zTick` recomeçar a partida. A história nunca deixa chegar lá (1.5).
- **Portas**: `zAbrePorta(id, null)` (31589) abre sem compra e já refaz a grade. Usar só em cena; a regra "só compradas" continua.
- `st.zmode='classico'` mantém a campanha desligada (`campInicio`, 31542).

### 1.3 Partida de verdade (Rodadas)
- Com bots funciona. Com 1 jogador só, fica em aquecimento para sempre (27137): o elenco entra **antes** do `srvStartMatch`.
- No fim, `srvAfterMatch` (36981) recomeça sozinho em 10 s, e `mend` (35531) abre a tela de fim com XP. A história intercepta os dois e lê o KD quando `S.phase` vira `over`.
- `S.hist` já existe: é o histórico de rodadas (26793, 26837, 27045). Nada da história pode usar esse nome.

### 1.4 Atores no caminho do tiro
- **Tiro**: `shoot` (25242) escolhe uma lista só (`zCands`, `ctCands` ou `remoteCands`). Somar `HS.m.cands()` a ela.
- **Tirar os acertos antes do envio**: no zumbi, o laço faz `+id.slice(1)` e manda `zhit`. Um id de ator ali vira `NaN` ou, pior, o número de um zumbi real. `HS.m.tiro(dmgBy, w)` remove os seus logo depois do `ctTiro` (25278). Ids com prefixo `hs:`.
- **Faca**: são dois ramos em `knifeAttack` (25298), e o do zumbi sai cedo (25304). Gancho nos dois.
- **Explosões e fogo**: `srvHE` (27018), `zExplode` (35340), `updateFires` (25920), `flashBang` (25895), `thunderBlast` e `frostBlast` não conhecem atores. Um gancho por função, só quando a parte usar a arma.
- **Bots e zumbis nativos** não enxergam atores: `botThink` olha `S.players` e o zumbi usa `z.tgt`. A facção entre eles fica nos atores próprios; não mexer nas duas IAs.

### 1.5 Dano e morte
- **Mortes por fora**: `suicide` (26696, queda abaixo de −25) chama `srvKill` direto. `zBleed` e `zCheckOver` também encerram, mas só se chega neles por `zDown`.
- **Contorno**: o gancho de morte fica em `srvKill` (26714) e `zDown` (29559), os dois funis, e não só em quem fere. O de dano (dificuldade da história) fica em `srvDamage` e `zHurt`.
- **Estado "morto na história"**: `p.alive=false`, `p.downed=false`, `p.respawnAt=Infinity`. Deixar `alive=true` com vida 0 não serve: `zTickPlayers` (29534) regenera, e os zumbis seguem batendo. Com `alive=false`, sem passar por `zCheckOver`, nada encerra a partida, e o `Infinity` impede o renascer do 1.1.
- **Em Rodadas de verdade** a morte segue o jogo normal (conta no KD). O desvio só vale nos trechos de explorar.
- **Ator atirando**: `srvDamage` com atacante fora de `S.players` funciona, mas sem a seta de direção (`ap` nulo, 26710). A função de dano dos atores manda o próprio `dmg` com `ap`.
- **Regeneração**: existe no zumbi e não existe em `dm`. A história precisa de uma regra só, em `HIST`: recomendo a do zumbi nos dois regimes.

### 1.6 `st`, `saneSt` e a rede
- `saneSt` (35359) devolve `{ ...st, … }`: um `hist` **passaria** ao lobby. Extrair antes de espalhar (`const { hist, ...r } = st`) e testar que as chaves de uma partida comum não mudaram.
- Efeito colateral: o `state` completo (1 em cada 8, ~2 s) troca `C.st` por `saneSt(S.st)` **também no host** (35391). Por isso `C.st.hist` some sozinho. Todo gancho testa `HS.on`; `st.hist` é só a marca `1`, e o progresso mora em `HS`.
- **A pausa é a porta dos fundos**: `showPause` (38363) monta o formulário do host, e "Aplicar" (38350) troca `S.st`, manda `match` e grava `lastSt` com o que estiver nele. Na história, as abas Partida e Sala somem, como já acontece com `CAMPO.on` (38372, `pzTab` 38359).
- Só `startHost` e o lobby chamam `hostOpenPeer`; `histComeca` não passa por eles.

### 1.7 Mapas: mesmo id, objeto derivado
- **O que quebraria**: com uma cópia `hist_vila`, `buildMap` (17926) desliga `texZ`/`texS`, que comparam o id com `vila` e `sanatorio`. Também se perderiam `ZINT_MAPA[curMapId]` (30162), as junções de desenho (17214, 17375) e as tabelas de campanha por id.
- **Contorno, para PvP e zumbi**: em `buildMap`, `const M0 = MAPS[id] || MAPS.arena, M = HS.on ? HS.m.mapa(id, M0) : M0`. O módulo devolve `{ ...M0, boxes: () => [...M0.boxes(), ...extras], build: M => { M0.build?.(M); decora(); }, … }`. O id continua `vila`, `MAPS` não muda, e a decoração volta sozinha se o mapa for remontado.
- **Remontagem dupla**: `zStartGame` manda `zreset`, que remonta o mapa, a não ser que ele tenha acabado de ser montado **na mesma tarefa** (`MAPA_FRESCO`, 17999 e 35430). Então `buildMap` → `srvStartMatch` sem `await` no meio.
- O objeto `z` do mapa é compartilhado e o jogo escreve nele. Não é problema: sair recarrega a página.
- **Subir em lugar alto na Vila e no Sanatório**: `moveBody` (18380) trata como parede, para o jogador, tudo acima de ~1,21 m (`zHigh`, 1833). Colisor da história com `livre: 1`, posto direto em `COL` pelo `build` (o laço de `buildMap` descarta campos extras), e `zHigh` passa a testar `!b.livre`. Regra de desenho: zumbi nativo não alcança esses lugares, então só servem para cena, fuga ou furtividade.
- **Colisor que se mexe**: `colGrid` (18351) só se refaz se o tamanho ou o último item de `COL` mudar. Mudar `minX` no lugar deixa a grade velha. Mover = tirar o objeto e pôr um novo no fim. No zumbi, chamar também `zBuildWalk()`.

### 1.8 Navegação
- `footFree` (18295) bloqueia tudo entre 0,05 e 1,8 m e não sabe o que é um segundo piso. O telhado do prólogo, a laje da Favela e a passarela da Fábrica ficariam sem caminho.
- `footFreeH(x, z, r, lo, fl)` e `segClearH` (29446, 29451) recebem a altura: `fl` = piso, `lo` = piso + `STEP`. A região declara `{ x0, x1, z0, z1, piso }`, e as ligações entre pisos (escada, pulo) são pares de pontos escritos à mão.
- `buildNav` continua rodando nos mapas de PvP: lá os bots usam a `NAV` normal.

### 1.9 Relógio
- **Parar só os atores não basta**: zumbis nativos, bots, fumaça, bebidas e prazos leem `now`.
- **Contorno**: `relogio()` (38441) já congela `now` e faz `frame` pular o `tick`. `pausaSolo` passa a ser: a condição de hoje **ou** `HS.on && NET.isHost && !NET.conns.size && (pausa aberta || HS.parado)`. A de hoje exige `mode==='zombies'` (38440): sem isso, a pausa em `dm` e Rodadas não para nada.
- Com o mundo parado o `tick` não roda. `frame` e o worker (38450) chamam `HS.m.quadroParado(dt)`, que move câmera de cena, diálogo e escuta (`updateListener`), menos com a pausa aberta. `renderScene` já é chamado.
- **Prazos**: com o mundo parado, a agenda anda com `avanca(0)`. Texto letra a letra, relógio de escolha e cena leem `api.real()`; prazo de jogo soma `dt`. Assim, conversar não gasta o prazo.
- **Câmera lenta** precisa mexer em `now` **e** em `dt`: um fator em `relogio()`, somando `(1−k)·Δ` em `PSOLO.acc`, e o mesmo `k` no `dt` de `frame`. Só o `dt` deixaria cadência, recarga e golpes em velocidade normal.
- **Testes**: com `__simLock`, `frame` ignora `relogio()` (38503). O teste de diálogo chama `quadroParado` por conta própria.

### 1.10 Mouse e pausa
- `pointerlockchange` (36485) chama `showPause` sempre que o mouse solta, menos com loja, painel do campo ou chat. O diálogo **não** solta o mouse: usa 1/2/3 e a tecla de usar, e Esc pausa como sempre.
- Caderneta, Quadro, ficha e escolha com mouse entram na exceção como `HS.painel`. Ao fechar: `requestLock()`; se o navegador recusar, volta o `#click`, como em `closeBuy` (36273).
- O `keydown` geral (36356) sai cedo com o mouse solto. O gancho da história vem antes dele, depois do chat.

### 1.11 Teleporte e `posPlausivel`
- Mexer só em `me.pos` faz o host recusar: acima do balde de 15 m (21 m no zumbi), `pos:veloc` até `distância ÷ 10` segundos. Os inimigos perseguem o ponto antigo e, com 5 recusas, aparece um aviso de anti-trapaça para o próprio jogador (26481).
- `srvSpawn` (26769) resolve a posição, mas põe vida 100 e reinicia estado. Serve ao checkpoint, não à cena.
- **Contorno**: `teleporta(x, y, z, yaw)` no `index.html`: `p.pos`, `p.sq++`, `p.posTs=0`, `p.posAt=now`, `p.pb=null`, `p.ph=[]`, `p.arT=0`, `p.dentroN=0`, e no cliente `me.pos`, `me.vel=0`, `me.sq=p.sq`. O número novo descarta os `pos` atrasados.
- **Veículo, corda, trenó, helicóptero**: mais de 1 s sem chão dá `pos:voo`, e no zumbi sair da grade dá `pos:fora`. Em `srvHandle 'pos'` (26561), com `HS.on`, pular `posPlausivel`: não há a quem trapacear.

### 1.12 XP
`kill`, `zdie`, `zrend`, `mend` e `zover` chamam `grantXP`, `stat` e `wxpAdd`. Gancho no topo das três, onde o campo de tiro já sai cedo (37230, 36891, 24820): `if (HS.on && !HS.xp) return`. A recompensa da parte entra por `paga()` de `estado.js`, com `HS.xp` ligado só naquela chamada.

## 2. Módulos
`js/historia/`, carregados por `import()` ao entrar. Os três primeiros já existem na pasta de trabalho.

| Arquivo | Responsabilidade | Conhece o jogo? |
|---|---|---|
| `estado.js` | `hist` do perfil, limpeza do que vem salvo, checkpoint, recompensa, recomeçar | não |
| `roteiro.js` | esperas, tarefas e agenda (geradores) | não |
| `texto.js` | variáveis, gênero, teclas, regras do cânone | não |
| `motor.js` | objeto `HS.m`: ciclo de vida, etapa atual, mundo parado, morte, ganchos | só pela API |
| `gatilhos.js` | as 14 esperas de jogo do §4 | só pela API |
| `atores.js` | NPC, capanga, sonâmbulo, zumbi, gato: corpo, IA, visão, acerto | só pela API |
| `nav.js` | grade por região e caminho | só pela API |
| `mapa.js` | objeto derivado do mapa, caixas, decoração, colisor móvel | só pela API |
| `dialogo.js` | caixa, legendas, escolha, interrogar, contradizer | API e DOM |
| `cena.js` | câmera por pontos, faixas, pular, aberturas | API e DOM |
| `hud.js` | objetivo, avisos, som com direção, morte, checkpoint | API e DOM |
| `caderneta.js` | ficha, caderneta, Quadro, Esconderijo, conforto | API e DOM |
| `partes/pNN.js`, `textos/pNN.js` | etapas e textos de cada parte | só o contexto da etapa |

Dependências num sentido só: parte → gatilhos, atores, diálogo e cena → API. Módulo sem jogo é testado em Node puro. `partes/pNN.js` entra por `import()` quando a parte começa. Os números ficam em `historia_config.js`.

## 3. Contratos
### 3.1 `HS` (no `index.html`)
| Campo | Uso |
|---|---|
| `on` | portão de todos os ganchos |
| `m` | o motor; `null` fora da história |
| `parado` | mundo congelado (diálogo, escolha, cena) |
| `painel` | tela com mouse solto; `pointerlockchange` não pausa |
| `trava` | jogador sem andar, com o mundo andando; entra em `frozen` do `updateMe` |
| `xp` | libera `grantXP`/`stat`/`wxpAdd` |
| `escala` | câmera lenta, 1 = normal |

### 3.2 O que o motor oferece aos ganchos
| Função de `HS.m` | Gancho |
|---|---|
| `mapa(id, M0)` | `buildMap` |
| `tick(dt)` | `tick`, depois do `srvTick` |
| `camera(dt)` | `tick`, ao lado do `dsIntroTick` (38640) |
| `quadroParado(dt)` | `frame` e worker, quando `relogio()` devolve parado por causa da história |
| `hud(dt)` | fim do `updateHud` |
| `cands()`, `tiro(dmgBy, w)`, `faca(res, forte)`, `explode(pos, tipo)` | §1.4 |
| `dano(p, n, de)` → n | `srvDamage`, `zHurt`, só para o jogador |
| `morreu(p, como)` → bool | topo de `srvKill` e `zDown`; `true` = a história assumiu |
| `zMorreu(z)`, `zSumiu(z)`, `zNasce(z, cands)` | `zKill`, `zRecycle`, junto do `campNasce` |
| `tecla(code)` → bool | `keydown` geral; `true` = consumida |
| `usar()` → bool | `actDown('use')` |
| `fimPartida(win)` → bool | `srvAfterMatch` e `mend` |

### 3.3 API injetada: `histApi()`
Os nomes são os reais do `index.html`, menos os da última linha.

| Grupo | Itens |
|---|---|
| Lidos por getter (são reatribuídos) | `now`, `COL`, `world`, `curMap`, `curMapId`, `NAV`, `ZD`, `WARM`, `inGame` |
| Objetos fixos | `me`, `G`, `C`, `S`, `Z`, `ZC`, `R`, `NET`, `CFG`, `W`, `PROF`, `BIND`, `FF`, `MAPS`, `THREE`, `scene`, `camera`, `renderer`, `vmScene`, `keys` |
| Lista reatribuída a cada mapa | `MAP_ANIM` (só `push`, dentro do `build`) |
| Constantes | `PR`, `STEP`, `H_STAND`, `EYE_STAND`, `EYE_CROUCH`, `ZTOP`, `RUN` |
| Colisão e visão | `moveBody`, `blockedAt`, `colQuery`, `rayCOL`, `trace`, `losClear`, `footFreeH`, `segClearH` |
| Mapa | `buildMap`, `B`, `worldMat`, `canvasTex`, `mergeGeos`, `disposeGroup` |
| Modelos | `playerModel`, `pmJunta`, `zombieModel`, `gunModel`, `nameSprite`, `zBoxes` |
| Efeitos e som | `puff`, `tracer`, `impact`, `bloodSplat`, `showHitmarker`, `play`, `audioInit`, `updateListener` |
| Partida | `srvStartMatch`, `srvAddPlayer`, `srvSpawn`, `srvState`, `srvInvSync`, `equip`, `enterGame`, `skEnvio`, `clearFx`, `leaveGame` |
| Zumbi | `zSpawnOne`, `zAbrePorta`, `campEnergia`, `zBuildWalk`, `zActive`, `zRoomAt`, `zClearDynamic` |
| Tela e teclas | `toast`, `centerMsg`, `setHTML`, `esc`, `kN`, `bindIs`, `bHeld`, `requestLock`, `releaseInput`, `locked`, `uiConfirm`, `warmMsg` |
| Guardar | `save`, `load`, `profSave`, `grantXP` |
| Novas, escritas no `index.html` | `teleporta` (1.11), `histDano` (1.5), `histNasce` (1.2), `histTroca` (§6), `real` (`performance.now()/1000`) |

Para ligar a energia, `campEnergia` (31588) liga no host e avisa; `zPowerOn` é só a parte visual. Um teste percorre a API e falha se algum item for `undefined`.

## 4. Formato de parte e etapa
```js
// js/historia/partes/p01.js
export default {
  n: 1,
  mapas: { bairro: { base: 'arena', regime: 'explora', extras, decora, ceu } },
  etapas: [
    { id: 'p01.lanterna', ato: 'prologo', mapa: 'bairro', cp: true,
      objetivo: 'obj.gato', pensar: 'pensar.gato',
      *roda(h) {
        yield h.chegar('casa2', 3);
        const i = yield h.escolher('gato.como', ['subir', 'chamar']);
        yield [h.usar('gato'), h.fala('gato.oi')]; // lista = todas
        return 'p01.telhado';                      // id da próxima; sem retorno = a seguinte
      } } ],
};
```

- `cp: true` guarda o checkpoint **ao entrar**. `ato` marca onde "Voltar ao início do ato" cai.
- `regime`: `explora` (`dm` ou `zombies`, conforme o mapa) ou `rodadas`.
- Etapa é repetível: tudo que ela cria (atores, luzes, tarefas) entra pelo contexto `h` e sai quando ela acaba ou é cancelada.
- Minutos, atividade e novidade ficam em `HIST.duracao`. O teste cruza os ids com as etapas.

| Gatilho | Termina quando | Devolve |
|---|---|---|
| `chegar(alvo, raio, piso?)` | jogador no raio e na altura certa | posição |
| `usar(alvo, { segura })` | tecla de usar, dentro de alcance e cone | alvo |
| `ler(id)` | nota fechada | nada |
| `escolher(id, opções, { relogio })` | opção marcada ou tempo real esgotado | índice |
| `escoltar(npcs, destino)` | todos no destino; preso há 4 s é reposicionado | quantos |
| `segurar(area, s)` | tempo somado dentro da área | `true` |
| `derrubar(grupo, n)` | n caídos; zumbi reciclado não conta | n |
| `fugir(de, para)` | chegou, ou foi alcançado | `true`/`false` |
| `respirar(ate)` | ponto alcançado; sem ar, dano | nada |
| `furtividade(guardas, ate)` | chegou sem encher o cone | visto? |
| `interrogar(quem, perguntas)` | respostas necessárias obtidas | lista |
| `contradizer(fala, pistas)` | pista certa apresentada | erros |
| `cameras(lista, npc)` | ordem certa dada ao NPC | nada |
| `quadro(pistas)` | 3 ligadas | tentativas |

Esperas compostas (`todas`, `qualquer`) vêm de `roteiro.js`.

## 5. Checkpoint (§2.5 do roteiro)
**Guarda**, no objeto que `cpLimpa` valida: parte, etapa, posição, giro, vida, colete, capacete, armas (pente e reserva), arma na mão, granadas, pontos, itens pegos, prazo restante e `vars`. Tempo é sempre **quanto falta**, nunca um `now`: ele recomeça a cada página.

**Falta em `estado.js`**:
- `mortes`: mortes seguidas neste checkpoint. Sem salvar, um F5 zera a conta.
- `hist.ato`: um segundo checkpoint, o do início do ato, com o inventário daquele momento.
- Convenção em `vars`: `portas` (lista), `energia`, `npc` (`{ id: [x, y, z] }`) e os prazos além do principal. Já passam pela limpeza.
- `vida` é limitada a 100. Com Juggernog, guardar a bebida em `vars` e reaplicar.

**Restaura**, sem `srvStartMatch` (ele remontaria o mapa):
1. Cancela a agenda da etapa; saem atores, zumbis (`Z.zs.clear()` e `zClearDynamic()`), projéteis e fogo (`clearFx()`).
2. `cpRestaura(cp, mortes, pente)`.
3. `srvSpawn(p, pos, false, yaw)` e **depois** vida, colete, dinheiro e `G.ammo`: `srvSpawn` põe vida 100, e `applyInv` enche a arma que ainda não tem munição registrada.
4. `p.prot=0`, `p.ctlW=0`, `srvState()` na hora, para o HUD não mostrar 100 por até 0,25 s.
5. NPC em `vars.npc`; itens pegos não voltam.
6. Entra na etapa do começo.

**Portas**: fechar de novo exigiria remontar o mapa. Comprar uma porta grava no checkpoint a porta **e** o desconto nos pontos guardados: ela fica aberta e paga depois da morte.

| Mortes seguidas | O que volta |
|---|---|
| 1ª | exatamente o guardado |
| 2ª em diante | no mínimo 60 de vida, 50 de colete, um pente cheio e 45 s |
| 3ª em diante | o mesmo, e a tela oferece "Voltar ao início do ato" |

A conta zera quando um checkpoint novo é gravado. O checkpoint guardado nunca recebe os mínimos. O checkpoint só grava com o jogador vivo e no chão.

## 6. Ciclo de vida
**Entrar** (`histComeca(st)`)
1. Trava de entrada, como `CAMPO.indo`; recusa com partida ou lobby abertos.
2. `await import()` do motor e da parte. Se falhar: aviso, e o menu continua como estava.
3. A partir daqui, **sem `await`**: `HS.m`, `HS.on=true`; `NET.isHost`, `C.myId`, `S.*` como no `ctComeca`, com `S.fromLobby=false`; `buildMap`; `srvAddPlayer`; elenco; `enterGame`; `DS.introDone=true`; `srvStartMatch`; `Z.phase='hist'` se for zumbi; inventário; `srvState`.
4. A primeira etapa espera `!WARM` **e** o mouse travado. Sem isso a abertura corre atrás do "Clique para jogar".

**Trocar de mapa** (`histTroca(st)`): grava checkpoint, cancela a agenda, `me.alive=false`, põe o mesmo `st` novo em `S.st` e `C.st` e repete o passo 3 sem `enterGame`. Trocar só `S.st` faria o próximo `state` completo montar o mapa uma segunda vez (35391). `buildMap` já solta o mapa anterior (`o3SoltaMapa`).

**Sair**: `leaveGame` (38427) recarrega a página, e isso é bom: não há o que desmontar. Antes dele, gravar o `hist`. Não gravar checkpoint novo na saída: valeria como salvar no meio do tiroteio.

**Recarregar ou fechar**: volta pela caderneta ao último checkpoint. `localStorage` é escrito na hora do checkpoint, nunca em `beforeunload`.

**Erro no módulo**: `tick`, `quadroParado` e os geradores rodam com `try/catch`. Erro solta `HS.parado`, volta ao checkpoint uma vez e, se repetir, sai para o menu com aviso. Sem isso, um erro com o mundo parado congela o jogo.

## 7. Orçamento de desempenho
Limites da regra 13: Vila com carga, média e 1% low até 10% piores que a main; 60 FPS (16,6 ms) nos mapas de PvP. Os valores abaixo são **metas de projeto**, a conferir com `tools/bench/bench.mjs`.

| Item | Meta |
|---|---|
| Fora da história | um teste de booleano por gancho, nenhum download |
| `HS.m.tick`, tudo | até 1,5 ms |
| Atores em cena | 12 no PvP; na Vila e no Sanatório, 6, descontados do máximo de zumbis |
| IA | visão a 5 Hz e caminho a 2 Hz, escalonados entre atores; corpo todo quadro |
| Grade de navegação | até 40 × 40 m por região, montada na carga ou em fatias de 2 ms |
| Decoração | até 40 chamadas de desenho a mais no PvP e 20 no zumbi, juntas por material |
| Luz dinâmica nova | nenhuma criada no meio: muda os programas e trava; ligar por intensidade |

Modelos e materiais de ator precisam existir na cena **antes** do `warmUp` (fim do `buildMap`), senão compilam no primeiro quadro em que aparecem.

## 8. Riscos
| Risco | Sinal | Alternativa mais barata |
|---|---|---|
| Ganchos mudam partida comum | teste de `st`, suíte ou bench piora | cada gancho em commit próprio, fácil de reverter |
| Trocar de mapa no meio (P11) trava ou vaza | memória não volta, carga acima da main | gravar checkpoint e recarregar a página direto na etapa; custa um clique |
| Facções entre bot, zumbi nativo e ator | IA nativa ignora o ator | só atores próprios brigam entre si; nativos só contra o jogador |
| Navegação em altura | NPC cai ou para na escada | trilha de pontos escrita à mão, sem grade |
| Colisor móvel | jogador atravessa ou fica preso | cena com corte e colisor novo já no lugar |
| Câmera lenta em `now` | recarga ou prazo errado | só som, vinheta e campo de visão, sem mexer no tempo |
| Mundo parado sem saída | tela congelada | limite de tempo real por espera de interface e volta ao checkpoint |
| Parte escrita como código vira código solto | `partes/` passa a tocar em `S` ou `me` | teste que proíbe acesso fora do contexto `h` |

## 9. Ordem da 0.2
(1) `HS`, `histApi`, `histComeca` e o teste "partida comum igual, nenhum `Peer`"; (2) relógio, pausa e teclas; (3) mapa derivado e `teleporta`; (4) morte e checkpoint; (5) gatilhos com NPC e capanga; (6) regime de zumbi e `zRecycle`.

**Saberemos que estava certo se**: a fatia vertical do prólogo sair sem gancho novo no `index.html` além dos listados no §3.2, e as Partes DOIS e TRÊS só acrescentarem arquivos em `js/historia/`.
