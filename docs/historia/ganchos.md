# Ganchos do modo história no `index.html`

Levantado em 21/12/2026 sobre o `index.html` da branch `modo-historia` (igual à `origin/main`, `c5757d1`). Os números de linha mudam: procure pela função e pelo trecho. Nada foi rodado nem testado.

Em cada gancho, **Atual** é cópia literal de um pedaço da linha e **Novo** é o que entra no lugar. `...` só aparece em Novo e quer dizer "o resto igual".

## Regras de leitura

- `HS` é o único estado novo consultado pelos ganchos: `{ on: false, m: null, parado: false, painel: false, trava: false, xp: false, escala: 1 }` (campos do `arquitetura.md` §3.1). `HS.on` só vira `true` **depois** de `HS.m` estar carregado, e antes do `buildMap` da história.
- "Idêntico: curto-circuito" quer dizer: com `HS.on` falso, `HS.on && ...` não chama nada e `A || (HS.on && ...)` vale `A`.
- Cinco ganchos **não** dependem de `HS.on`: botão do menu, tecla "Respirar", `hist` no perfil (e na nuvem), `saneSt` e `zHigh`. Cada um diz o que muda.

## Ganchos, na ordem do arquivo

### 1. HTML do menu (botão História) — linha 1661

Atual:
```html
<button type="button" id="btnCampo" class="ghost campo hidden"><span>Campo de Tiro</span><small>Treino sozinho, sem sala</small></button>
```
Novo (linha nova logo depois):
```html
<button type="button" id="btnHist" class="ghost campo hidden"><span>História</span><small>O Caso 413 · um jogador</small></button>
```
Por que: **muda o menu de propósito** (um botão a mais). Nasce `hidden` e reaproveita o CSS `#menu .campo`. Conferir a altura do menu em 720p.

### 2. Estado `HS`, depois de `DEBUG` — linha 1807

Atual:
```js
const DEBUG = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
```
Novo (linhas novas depois):
```js
const HS = { on: false, m: null, parado: false, painel: false, trava: false, xp: false, escala: 1 }; // modo história: todo gancho é "if (HS.on) HS.m.x()"
const LIB = { fn: null }, liberado = (modo, mapa, extra) => !LIB.fn || LIB.fn(modo, mapa, extra); // cadeado (§2.7); sem função: tudo aberto
```
Por que: só declarações. Fica no topo para o `visApply` e o `visTick` não caírem na zona morta do `const`.

### 3. `zHigh`, colisor escalável da história — linha 1833

Atual:
```js
const zHigh = b => b.maxY > ZTOP || (b.ns && b.minY < .1);
```
Novo:
```js
const zHigh = b => !b.livre && (b.maxY > ZTOP || (b.ns && b.minY < .1));
```
Por que: não depende de `HS.on`: nenhuma caixa do jogo tem `livre` (conferido por busca), então `!b.livre` é sempre `true`.

### 4. `visApply` (lanterna fora do zumbi) — linha 14685

Atual:
```js
if (M.zombie) { if (!VIS.fill.parent) camera.add(VIS.fill, VIS.lant, VIS.lant.target); VIS.fill.intensity = VIS.k.fill; }
```
Novo:
```js
if (M.zombie || (HS.on && M.lanterna)) { if (!VIS.fill.parent) camera.add(VIS.fill, VIS.lant, VIS.lant.target); VIS.fill.intensity = M.zombie ? VIS.k.fill : 0; }
```
Por que: idêntico: curto-circuito, e em mapa de zumbi a intensidade segue `VIS.k.fill`. `lanterna: true` é uma marca da cópia do mapa da história; sem a luz de preenchimento, o visual do PvP não clareia.

### 5. `visTick` — linha 14691

Atual:
```js
VIS.lant.intensity = CFG.lant && ZC.on && me.alive && !C.spec
```
Novo:
```js
VIS.lant.intensity = CFG.lant && (ZC.on || (HS.on && curMap?.lanterna)) && me.alive && !C.spec
```
Por que: idêntico: curto-circuito.

### 6. `buildMap`, mapa derivado — linha 17928

Atual:
```js
const M = MAPS[id] || MAPS.arena; curMapId = MAPS[id] ? id : 'arena';
```
Novo:
```js
const M0 = MAPS[id] || MAPS.arena, M = HS.on ? HS.m.mapa(id, M0) : M0; curMapId = MAPS[id] ? id : 'arena';
```
Por que: idêntico: `M` é `M0`. O id não muda (texturas, `ZINT_MAPA` e campanha dependem dele) e `MAPS` não é tocado. `mapa` devolve `{ ...M0, boxes, build }`.

### 7. `wxpAdd` (XP de arma) — linha 24820

Atual:
```js
if (CAMPO.on) return; /* campo de tiro: sem XP de arma */
```
Novo:
```js
if (CAMPO.on || (HS.on && !HS.xp)) return; /* campo de tiro e história: sem XP de arma */
```
Por que: idêntico: curto-circuito.

### 8. `shoot`, candidatos do tiro — linha 25259

Atual:
```js
const zmode = ZC.on, cands = zmode ? zCands() : CAMPO.on ? ctCands() : remoteCands(), ends = [], dmgBy = new Map();
```
Novo (linha nova depois):
```js
if (HS.on) cands.push(...HS.m.cands());
```
Por que: idêntico: a linha nova não roda. As três funções devolvem lista nova a cada chamada. Formato: `{ id, pos, crouch?, boxes? }`, com `id` de prefixo próprio (`hs:`) e sem a zona `fraco` (ela chama `campFracoMult`).

### 9. `shoot`, cada bala — linha 25264

Atual:
```js
if (CAMPO.on) ctPelota(res, w, dmgBy); /* campo de tiro: impactos, respingo e o raio da Wunderwaffe nos alvos */
```
Novo (linha nova depois):
```js
if (HS.on) HS.m.pelota(res, w, dmgBy); // respingo de explosivo e barulho do tiro para os atores
```
Por que: idêntico: curto-circuito.

### 10. `shoot`, fim das balas — linha 25278

Atual:
```js
if (CAMPO.on) ctTiro(dmgBy, w); /* campo de tiro: acertos nos alvos do campo (saem do dmgBy) */
```
Novo (linha nova depois):
```js
if (HS.on) HS.m.tiro(dmgBy, w); // tira os 'hs:' do dmgBy, aplica o dano e mostra o marcador
```
Por que: idêntico: curto-circuito. Tem de vir **antes** do `for (const [id, h] of dmgBy)`, senão um `hs:` vira `zhit` ou `hit` para o host.

### 11. `knifeAttack`, mapa de zumbi — linhas 25305 e 25307

Atual (25305):
```js
const res = trace(o, d, 3.4, zCands());
```
Novo:
```js
const res = trace(o, d, 3.4, HS.on ? zCands().concat(HS.m.cands()) : zCands());
```
Atual (25307):
```js
if (res.id) { sendToHost({ t: 'zhit',
```
Novo (linha nova **antes** desta):
```js
if (HS.on && res.id && HS.m.faca(res, heavy)) return; // true só para 'hs:'
```
Por que: idêntico: o ternário devolve `zCands()` e a linha nova não faz nada. O bote (linha 25306) vale também para o ator, como para o zumbi.

### 12. `knifeAttack`, mapa de PvP — linhas 25312 e 25313

Atual (25312):
```js
const res = trace(o, d, w.range, CAMPO.on ? ctCands() : remoteCands());
```
Novo:
```js
const res = trace(o, d, w.range, CAMPO.on ? ctCands() : HS.on ? remoteCands().concat(HS.m.cands()) : remoteCands());
```
Atual (25313):
```js
if (CAMPO.on && res.id && ctFaca(res, heavy)) return; /* campo de tiro */
```
Novo (linha nova depois):
```js
if (HS.on && res.id && HS.m.faca(res, heavy)) return;
```
Por que: idêntico: curto-circuito.

### 13. `updateWeapon` (sem tiro em diálogo e cena) — linha 25394

Atual:
```js
C.phase === 'freeze' || dsIntroLock()) { G.trigger = G.trigger2 = false; G.pin = null; return; }
```
Novo:
```js
C.phase === 'freeze' || dsIntroLock() || (HS.on && (HS.trava || HS.parado))) { G.trigger = G.trigger2 = false; G.pin = null; return; }
```
Por que: idêntico: curto-circuito.

### 14. `updateMe`, travado — linha 25428

Atual:
```js
const frozen = C.phase === 'freeze' || dsIntroLock(); /* DS: abertura da partida */
```
Novo:
```js
const frozen = C.phase === 'freeze' || dsIntroLock() || (HS.on && (HS.trava || HS.parado)); /* DS: abertura da partida */
```
Por que: idêntico: curto-circuito. `frozen` já zera o andar e o pulo.

### 15. `updateMe`, correr — linhas 25439 e 25442

Atual (25439):
```js
const w = W[G.cur] || W.knife, shift = ZC.on ? bHeld('sprint') : bHeld('walk');
```
Novo:
```js
const w = W[G.cur] || W.knife, corre = ZC.on || HS.on, shift = corre ? bHeld('sprint') : bHeld('walk');
```
Atual (25442):
```js
const zmode = ZC.on, stamMax = zPerk('stam') ? 8 : 4;
```
Novo:
```js
const zmode = corre, stamMax = zPerk('stam') ? 8 : 4;
```
Por que: idêntico: `corre` vale `ZC.on`. **Decisão:** na história o movimento é o do zumbi inteiro em qualquer mapa (andar a 0,8, correr com fôlego, sem a lentidão ao levar tiro). O deslize (linha 25434) continua só com `ZC.on`.

### 16. `explodeMonkey`, em mapa de PvP — linha 25877

Atual:
```js
if (CAMPO.on) ctExplosao(p, 'monkey'); /* campo de tiro */
```
Novo (linha nova depois):
```js
if (HS.on && !Z.on) HS.m.explode(p, 'monkey', n.owner); // com Z.on já passa pelo zExplode
```
Por que: idêntico: curto-circuito.

### 17. `flashBang` — linha 25895

Atual:
```js
if (CAMPO.on) ctFlash(blind); /* cp2: campo de tiro: os bonecos e zumbis de treino também ficam cegos */
```
Novo (linha nova depois):
```js
if (HS.on) HS.m.cega(blind);
```
Por que: idêntico: curto-circuito.

### 18. `updateFires` (fogo nos atores) — linha 25918

Atual:
```js
if (NET.isHost && !Z.on && now < f.end && (f.tick -= dt) <= 0) {
```
Novo (linha nova **antes** desta):
```js
if (HS.on && now < f.end) HS.m.fogo(f, dt); // tem o relógio próprio: o bloco abaixo não roda com Z.on
```
Por que: idêntico: curto-circuito. Não mexe no `f.tick` do jogo.

### 19. `srvHandle`, posição sem anti-trapaça — linha 26568

Atual:
```js
const motivo = posPlausivel(p, m.p);
```
Novo:
```js
const motivo = !HS.on && posPlausivel(p, m.p);
```
Por que: idêntico: `true && posPlausivel(...)`. Cena, veículo e corda não viram `pos:veloc` ou `pos:voo`. Sala fechada: não há a quem trapacear.

### 20. `srvDamage`, dano na história — linha 26701

Atual:
```js
const v = S.players.get(vid); if (!v || !v.alive) return;
```
Novo (linha nova depois):
```js
if (HS.on && !((raw = HS.m.dano(v, raw, aid)) > 0)) return; // dificuldade e invulnerável; para bots devolve raw
```
Por que: idêntico: curto-circuito.

### 21. `srvKill`, morte na história — linha 26715

Atual:
```js
v.alive = false; v.hp = 0; v.deaths++;
```
Novo (linha nova **antes** desta):
```js
if (HS.on && HS.m.morreu(v, w)) return;
```
Por que: idêntico: curto-circuito. Funil de `srvDamage` e do `suicide` (26696, queda abaixo de −25). `true` só ao explorar: o motor põe `alive=false`, `respawnAt=Infinity` e, ao voltar, zera `me.suicided`. Em partida de verdade devolve `false`.

### 22. `srvKill`, KD da história — linha 26729

Atual:
```js
broadcast({ t: 'kill', k: a ? a.id : null, v: v.id, w, hs: !!hs, as: as?.id, tk: tk ? 1 : 0,
```
Novo (linha nova depois):
```js
if (HS.on) HS.m.abate(v, a); // contador próprio, sem piso: inimigos − mortes − aliados
```
Por que: idêntico: curto-circuito.

### 23. `syncBots`, elenco fixo — linha 26782

Atual:
```js
function syncBots() {
```
Novo (primeira linha do corpo):
```js
if (HS.on && HS.m.elenco()) return; // cria nome, time e dificuldade de HIST.elenco
```
Por que: idêntico: curto-circuito. O `srvAddPlayer` chama o `teamPick` (linha 26379) e o `elenco()` chama `setTeam` por cima; `srvStartMatch` preserva o time já posto (linha 26794). Por isso `teamPick` e `setTeam` não mudam.

### 24. `srvStartMatch`, aviso do Mata-mata — linha 26798

Atual:
```js
broadcast({ t: 'msg', txt: dmv() ? 'MATA-MATA · '
```
Novo:
```js
if (!HS.on) broadcast({ t: 'msg', txt: dmv() ? 'MATA-MATA · '
```
Por que: idêntico: `!false` envia como antes.

### 25. `botBuy` — linha 27005

Atual:
```js
function botBuy(p) {
```
Novo (primeira linha do corpo):
```js
if (HS.on && HS.m.botBuy(p)) return; // "só pistola"
```
Por que: idêntico: curto-circuito.

### 26. `srvHE`, granada em mapa de PvP — linha 27020

Atual:
```js
if (S.st.mode === 'zombies') { if (Z.on) type === 'semtex' ?
```
Novo (linha nova **depois** desta):
```js
if (HS.on) HS.m.explode(pos, type, ownerId); // sem return: jogadores e bots levam o dano normal
```
Por que: idêntico: curto-circuito. No zumbi a linha nem é alcançada (o gancho 37 cobre).

### 27. `botThink`, dificuldade por bot — linha 27164

Atual:
```js
D = BOT_DIFF[S.st.diff | 0] || BOT_DIFF[1];
```
Novo:
```js
D = (HS.on && p.dif) || BOT_DIFF[S.st.diff | 0] || BOT_DIFF[1];
```
Por que: idêntico: curto-circuito. `p.dif` é o **objeto** `{ react, turn, err, headP, strafe }` tirado de `HIST.botDiff`, não um índice: assim o −1 não vira Normal. A tabela `BOT_DIFF` não muda.

### 28. `thunderBlast` — linha 29072

Atual:
```js
if (CAMPO.on) n += ctCone(o, f, range, cosA); /* campo de tiro */
```
Novo (linha nova depois):
```js
if (HS.on) n += HS.m.cone(o, f, range, cosA);
```
Por que: idêntico: curto-circuito.

### 29. `frostBlast` — linha 29092

Atual:
```js
if (CAMPO.on && ctGelo(o, f, w)) { showHitmarker(false); play('hit'); } /* campo de tiro */
```
Novo (linha nova depois):
```js
if (HS.on && HS.m.gelo(o, f, w)) { showHitmarker(false); play('hit'); }
```
Por que: idêntico: curto-circuito.

### 30. `zStartGame`, aviso "SOBREVIVA" — linha 29476

Atual:
```js
broadcast({ t: 'msg', txt: 'SOBREVIVA', sub:
```
Novo:
```js
if (!HS.on) broadcast({ t: 'msg', txt: 'SOBREVIVA', sub:
```
Por que: idêntico: `!false`.

### 31. `zHurt`, dano na história — linha 29545

Atual:
```js
if (!p.alive || p.downed || S.phase === 'over' || !(dmg > 0) || p.dwEnd > now) return;
```
Novo (linha nova depois):
```js
if (HS.on && !((dmg = HS.m.dano(p, dmg, from)) > 0)) return;
```
Por que: idêntico: curto-circuito.

### 32. `zDown`, morte no zumbi — linha 29560

Atual:
```js
const qr = p.perks.includes('qr'); p.qrQueda = qr;
```
Novo (linha nova **antes** desta):
```js
if (HS.on && HS.m.morreu(p, 'zumbi')) return;
```
Por que: idêntico: curto-circuito. Sem sangramento, `zCheckOver` nem fim de jogo.

### 33. `zSpawnOne`, ponto de nascimento — linha 29619

Atual:
```js
if (campNasce(z, cands)) return false;
```
Novo:
```js
if (HS.on ? HS.m.zNasce(z, cands) : campNasce(z, cands)) return false;
```
Por que: idêntico: o ternário chama `campNasce`. Mesma regra: `true` = sem ponto agora.

### 34. `zRecycle`, zumbi preso — linha 29823

Atual:
```js
function zRecycle(z) { Z.zs.delete(z.id);
```
Novo:
```js
function zRecycle(z) { if (HS.on) HS.m.zSumiu(z); Z.zs.delete(z.id);
```
Por que: idêntico: curto-circuito. Em `Z.phase='hist'` ninguém repõe o zumbi reciclado.

### 35. `zKill` — linha 29855

Atual:
```js
function zKill(z, p, zone, w, splash, nuke, dono) {
```
Novo (primeira linha do corpo):
```js
if (HS.on) HS.m.zMorreu(z);
```
Por que: idêntico: curto-circuito. É o que o gatilho `derrubar` conta.

### 36. `zTickClays` (Claymore dispara em ator) — linha 29904

Atual:
```js
if (!hit) continue;
```
Novo (dentro do `for` de `zTickClays`):
```js
if (!hit && !(HS.on && HS.m.perto(c, ZCLAY.r))) continue;
```
Por que: idêntico: `!hit && !(false)` é `!hit`. `if (!hit) continue;` pode não ser único no arquivo: editar pelo contexto de `zTickClays`.

### 37. `zExplode` — linha 35341

Atual:
```js
if (S.phase === 'over') return;
  const p = S.players.get(owner);
```
Novo (entre as duas linhas):
```js
if (HS.on) HS.m.explode(pos, w, owner, r);
```
Por que: idêntico: curto-circuito. Um só ponto para HE, Semtex, macaco, Claymore, barril e PhD em mapa de zumbi.

### 38. `saneSt` — linha 35359

Atual:
```js
return { ...st, map: Object.hasOwn(MAPS, st.map) ? st.map : 'arena',
```
Novo:
```js
const { hist, ...r } = st; return { ...r, map: Object.hasOwn(MAPS, st.map) ? st.map : 'arena',
```
Por que: não depende de `HS.on`. Sem a chave `hist` (toda partida comum), o resultado tem as mesmas chaves e valores. A história não chama `saneSt` no próprio `C.st` (não há `match` nem `start`).

### 39. `onMsgInner`, `zover` — linha 35516

Atual:
```js
case 'zover': { const r = clamp(m.r | 0, 0, 200);
```
Novo:
```js
case 'zover': { if (HS.on) break; const r = clamp(m.r | 0, 0, 200);
```
Por que: idêntico: curto-circuito. Só defesa: com o gancho 32 o `zover` não deve acontecer.

### 40. `onMsgInner`, `mend` (fim de partida) — linha 35531

Atual:
```js
case 'mend': grantXP(m.w === C.myId ? 150 : 40);
```
Novo:
```js
case 'mend': if (HS.on) { HS.m.fimPartida(m.w === C.myId); break; } grantXP(m.w === C.myId ? 150 : 40);
```
Por que: idêntico: curto-circuito. Pula XP, estatística, patente (`fimPartida` mexe em `elo`) e a tela de fim.

### 41. `dsIntroStart` automático — linha 35775

Atual:
```js
if (!force && C.st.mode === 'dm') return false;
```
Novo (linha nova **antes** desta):
```js
if (!force && HS.on) return false;
```
Por que: idêntico: curto-circuito. O `dsIntroTick` (linha 35806) já marcou `DS.introDone`.

### 42. Bomba com a tecla de usar (Rodadas na história) — linhas 36063, 36064, 36065 e 36067

Atual (36063):
```js
tip = site ? `Segure <b>${esc(kN('pick'))}</b> para plantar no bomb ${site}`
```
Atual (36064):
```js
tip = `Segure <b>${esc(kN('pick'))}</b> para desarmar
```
Atual (36065):
```js
if (bHeld('pick') && tip && C.actEnd <= now && now > (C.eT || 0))
```
Atual (36067):
```js
const acting = !!(B && me.alive && bHeld('pick') && /Segure/.test(tip)) || C.actEnd > now;
```
Novo: nas quatro, trocar `'pick'` por `HS.on ? 'use' : 'pick'`.

Por que: idêntico: o ternário vale `'pick'`. Cumpre o esquema único (F usa também nas Rodadas).

### 43. `openBuy` (sem loja explorando) — linha 36272

Atual:
```js
function openBuy() { if (!me.alive || ZC.on) return;
```
Novo:
```js
function openBuy() { if (!me.alive || ZC.on || (HS.on && !HS.m.loja())) return;
```
Por que: idêntico: curto-circuito. Sem isto, B no mapa de PvP abre a loja do Mata-mata (armas de graça).

### 44. `BIND_DEF`, ação "Respirar" — linha 36303

Atual:
```js
['team', 'Trocar de time (Rodadas)', 'r', ['KeyK']]]],
```
Novo:
```js
['team', 'Trocar de time (Rodadas)', 'r', ['KeyK']], ['respirar', 'Respirar (História)', 'hist', ['KeyX']]]],
```
Por que: **muda a aba Controles** (uma linha a mais). Não depende de `HS.on`. `actDown` não tem `case` para ela: o módulo lê por `acao()` e `bHeld('respirar')`. `KeyX` não é padrão de nenhuma ação; quem já pôs X em outra terá as duas na mesma tecla (o `bindLoad` não confere conflito).

### 45. `bindCtxJunto` — linha 36312

Atual:
```js
(b === 'cs' && (a === 'r' || a === 'campo'));
```
Novo:
```js
(b === 'cs' && (a === 'r' || a === 'campo')) || (a === 'z' && b === 'hist') || (a === 'hist' && b === 'z');
```
Por que: os dois termos novos só valem quando um lado é `hist`; para os contextos antigos o resultado é o mesmo. `g` e `hist` já contam pelos primeiros termos. Pede teste de conflito.

### 46. `keydown` do jogo (diálogo, escolha, pular cena) — linha 36365

Atual:
```js
if (e.code === 'Tab') e.preventDefault(); /* o Tab nunca troca o foco no jogo */
```
Novo (linha nova **antes** desta, depois do bloco do chat):
```js
if (HS.on && HS.m.tecla(code)) { e.preventDefault(); return; } // 1/2/3, avançar, pular
```
Por que: idêntico: curto-circuito. `tecla(code)` devolve `false` para Esc (a pausa segue normal). O `keyup` não muda.

### 47. `actDown`, ações da história — linha 36389

Atual:
```js
switch (a) {
    case 'fire': btnDown(0); break;
```
Novo (linha nova antes do `switch`):
```js
if (HS.on && HS.m.acao(a, code)) return;
```
Por que: idêntico: curto-circuito. O módulo consome: tudo quando travado; `use` quando há algo da história perto, ou em Rodadas (manda `{ t: 'pick' }`); `pick` e `team` sempre. Caso contrário devolve `false` e o `use` do zumbi segue.

### 48. `actDown`, F não inspeciona com algo perto — linha 36393

Atual:
```js
case 'inspect': if (!(ZC.on && ZC.act && bindIs(code, 'use'))) armaInspect(); break;
```
Novo:
```js
case 'inspect': if (!(((ZC.on && ZC.act) || (HS.on && HS.m.temUso())) && bindIs(code, 'use'))) armaInspect(); break;
```
Por que: idêntico: a condição volta a ser `ZC.on && ZC.act && ...`. `inspect` é processado antes de `use` na mesma tecla (ordem do `BIND_DEF`).

### 49. `actDown`, faca no V — linha 36395

Atual:
```js
case 'melee': if (ZC.on && me.alive && !me.sprinting
```
Novo:
```js
case 'melee': if ((ZC.on || HS.on) && me.alive && !me.sprinting
```
Por que: idêntico: curto-circuito.

### 50. `actDown`, lanterna no L — linha 36415

Atual:
```js
case 'flashlight': if (ZC.on) { CFG.lant = !CFG.lant;
```
Novo:
```js
case 'flashlight': if (ZC.on || HS.on) { CFG.lant = !CFG.lant;
```
Por que: idêntico: curto-circuito.

### 51. `actUp`, soltar a bomba — linha 36421

Atual:
```js
else if (a === 'pick' && C.st?.mode === 'rounds') sendToHost({ t: 'bomb', on: 0 });
```
Novo:
```js
else if (a === (HS.on ? 'use' : 'pick') && C.st?.mode === 'rounds') sendToHost({ t: 'bomb', on: 0 });
```
Por que: idêntico: o ternário vale `'pick'`. Par do gancho 42.

### 52. `pointerlockchange` — linha 36488

Atual:
```js
else if (C.buyOpen || CAMPO.painel) {
```
Novo:
```js
else if (C.buyOpen || CAMPO.painel || (HS.on && HS.painel)) {
```
Por que: idêntico: curto-circuito. Diálogo ou Quadro com o mouse solto não abre a pausa.

### 53. `matchForm`, cadeado dos modos e mapas — linhas 36575 e 36576

Atual (36575):
```js
<button type="button" data-mode="${k}"${st.mode === k ? ' class="on"' : ''}>
```
Novo:
```js
<button type="button" data-mode="${k}"${st.mode === k ? ' class="on"' : ''}${liberado(k) ? '' : ' data-trava'}>
```
Atual (36576):
```js
<button type="button" data-map="${k}" title="${esc(m.desc || '')}"
```
Novo:
```js
<button type="button" data-map="${k}"${liberado(st.mode, k) ? '' : ' data-trava'} title="${esc(m.desc || '')}"
```
Por que: com `LIB.fn` nulo, `liberado` é sempre `true` e o HTML sai igual. O texto "Desbloqueia na PARTE SETE" e o estilo de `[data-trava]` entram na 0.4; o bloqueio de verdade é nos ganchos 65, 68 e 81.

### 54. `ctxT`, rótulo do contexto — linha 36634

Atual:
```js
const ctxT = { cs: 'CS', z: 'Zumbis', r: 'Rodadas', campo: 'Campo' };
```
Novo:
```js
const ctxT = { cs: 'CS', z: 'Zumbis', r: 'Rodadas', campo: 'Campo', hist: 'História' };
```
Por que: só é lido por ações do contexto `hist`.

### 55. `cleanProf`, juntar o `hist` — linha 36771

Atual:
```js
  return p;
}
const profKey = () => 'prof.' + (PROF.uid || 'guest');
```
Novo (antes do `return p;`):
```js
const h = load('hist.' + (PROF.uid || 'guest'), null); if (h && typeof h === 'object') p.hist = h;
```
Por que: não depende de `HS.on`. Sem a chave `hist.*` no aparelho, `p` sai igual. Entra cru: quem usa passa por `histLimpa` (`js/historia/estado.js`). Perfil novo (`newProfile`) não passa por aqui: o módulo lê a chave direto.

### 56. Bandeira da nuvem — linha 36776

Atual:
```js
const AV_NUVEM = false;
```
Novo (linha nova depois):
```js
const HIST_NUVEM = false; // o hist só sobe depois de publicar o firestore.rules com ele
```
Por que: só declaração.

### 57. `profSave` — linha 36783

Atual:
```js
const { av, txp, ...dados } = PROF.data; if (AV_NUVEM) dados.av = av;
```
Novo:
```js
const { av, txp, hist, ...dados } = PROF.data; if (HIST_NUVEM && hist) dados.hist = hist; if (AV_NUVEM) dados.av = av;
```
Por que: não depende de `HS.on`. Sem `hist` em `PROF.data`, `dados` é igual; com ele, é retirado.

### 58. `profOnUser`, conta nova — linhas 36818 e 36819

Atual (36818):
```js
PROF.data = guest ? cleanProf(guest) : newProfile();
```
Novo (linha nova **antes** desta):
```js
const hg = load('hist.guest', null); if (hg && !load('hist.' + u.uid, null)) { save('hist.' + u.uid, hg); save('hist.guest', null); } // o progresso do convidado vai junto
```
Atual (36819):
```js
const { txp, ...ini } = PROF.data; await FB.F.setDoc(ref, { ...ini,
```
Novo:
```js
const { txp, hist, ...ini } = PROF.data; await FB.F.setDoc(ref, { ...ini, ...(HIST_NUVEM && hist ? { hist } : {}),
```
Por que: não depende de `HS.on`. Sem `hist.guest`, nada é gravado; sem `hist`, `ini` é igual. São os dois únicos `setDoc` que sobem o perfil inteiro (36783 e 36819); os outros (36870, 36896) mandam campos fixos.

### 59. `stat` — linha 36891

Atual:
```js
function stat(k, v = 1) { const d = PROF.data; if (!d || CAMPO.on) return;
```
Novo:
```js
function stat(k, v = 1) { const d = PROF.data; if (!d || CAMPO.on || (HS.on && !HS.xp)) return;
```
Por que: idêntico: curto-circuito. Cobre abates, mortes, headshots, vitórias, partidas, zumbis e recorde de rodada.

### 60. `srvAfterMatch` — linha 36981

Atual:
```js
function srvAfterMatch() { if (S.fromLobby) backToLobby(); else srvStartMatch(); }
```
Novo:
```js
function srvAfterMatch() { if (HS.on && HS.m.fimPartida()) return; if (S.fromLobby) backToLobby(); else srvStartMatch(); }
```
Por que: idêntico: curto-circuito. Impede a partida da história de recomeçar sozinha.

### 61. `lobbyUI`, botão visível — linha 37173

Atual:
```js
$('#btnCampo').classList.toggle('hidden', on || typeof window.abrirCampoTiro !== 'function');
```
Novo (depois, na mesma linha):
```js
$('#btnHist').classList.toggle('hidden', on);
```
Por que: não depende de `HS.on`; só mexe no botão novo. Some com sala aberta.

### 62. `grantXP` — linha 37230

Atual:
```js
if (CAMPO.on) return; /* campo de tiro: sem XP nem caixas */
```
Novo:
```js
if (CAMPO.on || (HS.on && !HS.xp)) return; /* campo de tiro: sem XP nem caixas; história: só a recompensa de parte */
```
Por que: idêntico: curto-circuito. `HS.xp` é ligado só em volta do `grantXP` de `HIST.pago` (uma vez por parte); sem ele a própria recompensa seria engolida.

### 63. `mnModos`, cadeado — linha 37691

Atual:
```js
title="${d}"${k === md ? ' class="on"' : ''}>
```
Novo:
```js
title="${d}"${k === md ? ' class="on"' : ''}${liberado(k) ? '' : ' data-trava'}>
```
Por que: como no gancho 53. O clique daqui passa pelo botão do formulário (linha 38260).

### 64. Volta ao menu depois de sair — linha 38244

Atual:
```js
try { const av = sessionStorage.getItem('tiroteio.aviso');
```
Novo (linha nova **antes** desta):
```js
if (sessionStorage.getItem('tiroteio.hist')) setTimeout(() => histAbre(), 0); // reabre a caderneta
```
Por que: a chave só existe se a história a gravou em `sair()`; sem ela, nada roda. O `setTimeout` espera o resto do módulo ser avaliado.

### 65. `#lbGo`, não iniciar modo travado — linha 38265

Atual:
```js
$('#lbGo').onclick = () => { mfClose(); lobbyStartAviso(); };
```
Novo:
```js
$('#lbGo').onclick = () => { mfClose(); const s = LB.getForm(); if (!liberado(s.mode, s.map, s)) return toast('Modo ainda bloqueado', 3); lobbyStartAviso(); };
```
Por que: com `LIB.fn` nulo não retorna; `getForm` só lê o formulário. Entrar na sala de outra pessoa não é barrado.

### 66. Clique no botão História — linha 38267

Atual:
```js
$('#btnCampo').onclick = () => { audioInit(); window.abrirCampoTiro?.(); };
```
Novo (linhas novas depois):
```js
$('#btnHist').onclick = () => { audioInit(); histAbre(); };
const histAbre = () => import('./js/historia/motor.js').then(m => { HS.m = m; m.abre(histApi()); }, e => { console.warn('história', e); toast('Não consegui abrir a História', 3); });
```
Por que: só roda no clique (ou no gancho 64). `motor.js` ainda não existe.

### 67. `btnLeave`, texto da confirmação — linha 38344

Atual:
```js
NET.isHost ? 'Você é o host: a sala fecha e todos voltam para o menu.' :
```
Novo:
```js
HS.on ? 'Você volta ao menu. O progresso fica no último checkpoint.' : NET.isHost ? 'Você é o host: a sala fecha e todos voltam para o menu.' :
```
Por que: idêntico: o ternário cai no texto antigo.

### 68. `#btnApply` da pausa, cadeado — linha 38352

Atual:
```js
const st = getPauseForm(); save('lastSt', st);
```
Novo:
```js
const st = getPauseForm(); if (HS.on || !liberado(st.mode, st.map, st)) return; save('lastSt', st);
```
Por que: com `HS.on` falso e `LIB.fn` nulo não retorna. Na história, "Aplicar" recomeçaria a partida por cima.

### 69. `pzTab` — linha 38359

Atual:
```js
if (CAMPO.on && t !== 'cfg') t = 'cfg'; else {
```
Novo:
```js
if ((CAMPO.on || HS.on) && t !== 'cfg') t = 'cfg'; else {
```
Por que: idêntico: curto-circuito.

### 70. `showPause` — linha 38373

Atual:
```js
updateRoomInfo(); pzTab(PZ.tab); ctPausa(); /* campo de tiro */
```
Novo (linha nova depois):
```js
if (HS.on) HS.m.pausa(); // esconde host, sala, "Partida" e música da sala
```
Por que: idêntico: curto-circuito. O que o `pausa()` esconder não precisa voltar: sair recarrega a página.

### 71. `ckDicas` — linha 38400

Atual:
```js
L.push([k('board'), 'placar'], ['Esc', 'pausa']);
```
Novo (linha nova depois):
```js
if (HS.on) HS.m.dicas(L); // troca a lista no lugar: correr, usar, faca, lanterna; sem loja nem placar
```
Por que: idêntico: curto-circuito.

### 72. `leaveGame` — linha 38427

Atual:
```js
window.onbeforeunload = null; if (typeof aviso === 'string' && aviso) try {
```
Novo:
```js
if (HS.on) HS.m.sair(); window.onbeforeunload = null; if (typeof aviso === 'string' && aviso) try {
```
Por que: idêntico: curto-circuito. `sair()` é síncrono: grava o `hist` e a chave do gancho 64. A página recarrega, então `HS` volta a falso.

### 73. `pausaSolo` — linha 38440

Atual:
```js
S.st?.mode === 'zombies' && Z.on && !$('#pause').classList.contains('hidden');
```
Novo:
```js
(HS.on ? HS.parado || !$('#pause').classList.contains('hidden') : S.st?.mode === 'zombies' && Z.on && !$('#pause').classList.contains('hidden'));
```
Por que: idêntico: o ternário cai na condição antiga. Com `HS.parado` (diálogo, escolha, cena) o `now` congela e o `tick` não roda: param zumbis, bots, fumaça e prazos.

### 74. `relogio`, câmera lenta — linha 38444

Atual:
```js
now = (PSOLO.t0 || pn) - PSOLO.acc; return ps;
```
Novo (linha nova **antes** desta):
```js
if (HS.on) { if (!ps && HS.escala !== 1) PSOLO.acc += (1 - HS.escala) * Math.min(pn - (PSOLO.u ?? pn), .1); PSOLO.u = pn; }
```
Por que: idêntico: curto-circuito. Par do gancho 76.

### 75. `worker` de aba escondida — linha 38451

Atual:
```js
bgLast = t; if (!relogio(t)) tick(dt);
```
Novo:
```js
bgLast = t; if (!relogio(t)) tick(dt); else if (HS.on && $('#pause').classList.contains('hidden')) HS.m.quadroParado(dt);
```
Por que: idêntico: o `else` não faz nada.

### 76. `frame`, passo lento — linha 38499

Atual:
```js
const dt = Math.min(clock.getDelta(), .05);
```
Novo:
```js
const dt = Math.min(clock.getDelta(), .05) * (HS.on ? HS.escala : 1);
```
Por que: idêntico: multiplica por 1.

### 77. `frame`, mundo parado — linha 38503

Atual:
```js
else if (!parado) tick(dt);
```
Novo (linha nova depois desta):
```js
if (HS.on && parado && $('#pause').classList.contains('hidden')) HS.m.quadroParado(dt);
```
Por que: idêntico: curto-circuito. Move câmera de cena, diálogo e escuta com o `now` parado.

### 78. `tick`, motor da história — linha 38591

Atual:
```js
if (NET.isHost) { R1.q = []; R1.rq = []; srvTick(dt); }
```
Novo:
```js
if (NET.isHost) { R1.q = []; R1.rq = []; srvTick(dt); if (HS.on) HS.m.tick(dt); }
```
Por que: idêntico: curto-circuito. Dentro do bloco, para o dano dos atores sair no mesmo pacote. Não roda na pausa solo.

### 79. `tick`, câmera de cena — linha 38640

Atual:
```js
dsIntroTick(); /* DS: câmera da abertura por cima da do jogador */
```
Novo (linha nova depois):
```js
if (HS.on) HS.m.camera();
```
Por que: idêntico: curto-circuito. O `updateListener` vem depois, então o som acompanha a cena.

### 80. `tick`, HUD da história — linha 38644

Atual:
```js
updateHud(dt);
}
```
Novo (linha nova depois de `updateHud(dt);`):
```js
if (HS.on) HS.m.hud(dt);
```
Por que: idêntico: curto-circuito. Vem depois do `updateHud` e do `zHud`: o módulo cobre `#top`, `#zround`, `#zteam` e `#zinfo` por classe no `#hud` (com `!important` no `#top`, que leva estilo inline todo quadro). Nenhum gancho dentro dessas funções.

### 81. `abrirCampoTiro`, cadeado — linha 39281

Atual:
```js
if (inGame || LB.on || CAMPO.indo) return false;
```
Novo:
```js
if (inGame || LB.on || CAMPO.indo || !liberado('campo')) return false;
```
Por que: com `LIB.fn` nulo nada muda.

### 82. API injetada e ganchos de teste — linha 39399

Atual:
```js
if (DEBUG) window.__T = { get NOW() { return now; },
```
Novo (linhas novas **depois** deste bloco `__T`):
```js
function histApi() { return { HS, THREE, V3, me, C, S, G, W, R, NET, CFG, MAPS, ZC, Z, BIND, camera, scene, get now() { return now; }, get COL() { return COL; }, get curMap() { return curMap; }, get inGame() { return inGame; }, buildMap, srvAddPlayer, srvSpawn, srvStartMatch, srvDamage, srvState, zHurt, zSpawnOne, teleporta, real: () => performance.now() / 1000, setTeam, enterGame, grantXP, trace, losClear, footFree, segClear, bHeld, kN, bindIs, play, toast, centerMsg, requestLock, leaveGame, load, save, esc }; }
function teleporta(x, y, z, yaw) { const p = S.players.get(C.myId); p.pos = [x, y, z]; p.sq = (p.sq | 0) + 1; p.posTs = 0; p.posAt = now; p.pb = null; p.ph = []; p.arT = 0; p.dentroN = 0; me.pos.set(x, y, z); me.vel.set(0, 0, 0); me.yaw = yaw; me.sq = p.sq; }
if (DEBUG) Object.assign(window.__T, { HS, histApi });
```
Por que: a função só roda ao abrir a História; a segunda linha só em localhost. A lista é o mínimo; a completa está no `arquitetura.md` §3.3. `histDano`, `histNasce` e `histTroca`, que ele também prevê no `index.html`, **não estão escritos aqui**.

## Itens sem gancho (conferidos)

| Item | Por que não precisa |
|---|---|
| Dano de queda | Não existe: só o som `land` (linha 25467). A única morte por queda é `y < -25`, que chega ao `srvKill` (gancho 21; bots, linha 27219). |
| Renascimento | O módulo chama `srvSpawn` no checkpoint. `srvSpawnDM` (27116) e o renascer do `zStartRound` (29494) não alcançam um jogador que não morreu. |
| Rodadas congeladas | Depois do `srvStartMatch`, o módulo põe `Z.phase = 'hist'`. O `zTick` (29510 e 29511) só age em `pre`, `break` e `round`. Zumbis, objetos e armadilhas seguem vivos. |
| `hostOpenPeer` | O início da história fica no módulo, no molde do `ctComeca` (39286), e nunca chama `startHost` nem `openLobby`. |
| Objetivos do zumbi | `campInicio` (31542) desliga a campanha quando `st.zmode` não vem. |
| `teamPick`, `setTeam` | Cobertos pelo gancho 23. |
| `updateHud`, `zHud` | Cobertos pelo gancho 80. |
| Conquistas | Não achei sistema de conquistas. As "medalhas" do DS (`dsKill`) são só visuais. |
| `frPing` | Sobe `PROF.data.st`, que a história não altera (gancho 59), e sala vazia. |

## Contrato de `HS.m`

Como no `arquitetura.md` §3.2: `mapa`, `tick`, `camera`, `quadroParado`, `hud`, `cands`, `tiro`, `faca`, `explode`, `dano` (devolve o número), `morreu`, `zMorreu`, `zSumiu`, `zNasce`, `tecla`, `fimPartida`.

Acrescentados por este levantamento: `abre`, `pelota`, `cone`, `gelo`, `cega`, `fogo`, `perto`, `abate`, `elenco`, `botBuy`, `acao` (cobre o `usar()` de lá e mais a troca de E por F), `temUso`, `loja`, `pausa`, `dicas`, `sair`.

Uma exceção em `tick`, `hud` ou `camera` derruba o resto do quadro: o módulo trata os próprios erros.

## Pendências e limites

- Os zumbis nativos só miram em `S.players`: não atacam NPC nem ator da história. As facções em mapa de zumbi ficam com atores próprios; se o zumbi nativo tiver de atacar um NPC, falta gancho (ver `campDanoAlvo`, linha 29544).
- `historia_config.js` tem `HIST.nuvem`, e o gancho 56 cria `HIST_NUVEM`. Ficar com uma fonte só (o `index.html` não importa o config).
- `LIB.fn` não é preenchida por ninguém ainda: com `HIST.bloqueio` desligado até a Fase 13, falta decidir como ela carrega no início da página.
- Não conferido em execução: recompilação de shader ao pôr a lanterna em mapa de PvP; tela do `updateRoomInfo` sem sala na história (o Campo de Tiro passa pelo mesmo caminho); se algum teste compara o fonte das linhas alteradas.
