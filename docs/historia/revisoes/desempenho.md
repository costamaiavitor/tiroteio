# Desempenho: motor da história e Partes UM, OITO, DEZ, ONZE e DOZE

22/12/2026. As linhas são as da árvore de trabalho desta manhã. As medições são de 21/12, entre 23:04 e 23:13, com gráficos no Baixo, 320×180 e placa simulada (SwiftShader).
**[medido]** saiu de uma execução; **[contado]** saiu de uma conta em Node sobre a decoração; **[lido]** é só leitura do código, sem execução que mostre o efeito.

## Atualização de 22/12, 09:38 (vale sobre o texto abaixo)

- **Achado 1 resolvido e rebaixado para baixo.** O jogo puro, sem história, deixa as mesmas 32 texturas por `buildMap('arena')`: 21 `DataTexture` de 8×8 e 11 de 12×12, cerca de 0,02 MB por troca. Pelo formato, são texturas de ossos; o esqueleto que as cria não foi rastreado. Não é defeito da história. As placas aparecem como criadas a cada montagem, mas são soltas depois.
- **Teste de memória: 2 aprovados.** O teste atual não conta essas 32 texturas do jogo de base. Descontadas elas, texturas (123), programas e objetos na cena ficaram iguais nas 5 voltas. Tick com 12 atores: média de 0,12 a 0,18 ms.
- **Já aplicados por outra pessoa, conferidos no código:** achados 2, 3, 4, 6 e 7.
- **Achado 14 sobe para médio:** o tick longo da OITO `dupla` se repetiu (48,6 ms e agora 54,6 ms, uns 3 quadros a 60 FPS). A causa segue desconhecida; falta perfilar essa etapa. Outro pico: ONZE `pregador` 17,4 ms, visto uma vez.
- **Chamadas de desenho, agora medidas** (Baixo, um quadro no começo da etapa, cena toda e não só a decoração): maiores em ONZE `predio` 259, `jardim` 220, UM `teste` 210 e DEZ `passeio` 202. Adereços que mais pesam: ONZE `fonte` 67, `altar` 42, UM `envelope` 37.
- **Programa novo durante a etapa:** 2 na OITO `volta` e 2 na ONZE `galeria`; nenhum nas outras. Origem não investigada.
- Etapas reais: tick médio de até 0,293 ms (ONZE `tuneis`). `percurso`, `kombi` e `julgamento` continuam sem medida de tick. FPS real e comparação com a main continuam sem medição.

## Resultado

- **Tick do motor: dentro do limite.** Com 12 atores lutando, a média ficou entre 0,09 e 0,22 ms em quatro medidas de 10 s (limite 1,5). Nas etapas reais, entre 0,013 e 0,181 ms.
- **Memória: reprovada.** Cada montagem de mapa deixa cerca de 32 texturas na placa. A origem ainda não foi achada.
- **60 FPS e "no máximo 10% pior que a main": não medidos.** Exigem `tools/bench/bench.mjs` numa placa de verdade.
- **Luz criada no meio do jogo:** nenhuma `PointLight` ou `SpotLight` nas cinco partes.
- **Atores vistos:** até 6 na Vila e no Sanatório e até 9 nos outros mapas, só nos primeiros segundos de cada etapa.

O teste `tests/historia-memoria.test.mjs` deu 1 aprovado (tick) e 1 reprovado (memória) às 23:04 de 21/12. **Ele mudou depois disso e a versão atual ainda não rodou**: agora desenha um quadro por etapa e inclui dois zumbis e uma placa dentro de adereço. Pode reprovar também pelos achados 2 e 3.

## Alto

> **Atualização de 22/12, medida:** o achado 1 cai para **baixo**. As 32 texturas são de ossos (8x8 e 12x12), somam cerca de 0,02 MB por troca, e o jogo sem a história deixa as mesmas 32 a cada `buildMap`. É da base, não da história; fica como sugestão para o Vitor. Os achados 2, 3, 4, 6 e 9 foram corrigidos no motor.

### 1. Cerca de 32 texturas ficam na placa a cada montagem de mapa [medido; causa em aberto]
- **Prova:** no teste, 5 idas e voltas entre dois mapas levaram de 343 a 663 texturas (+32 por troca, em linha reta). Geometrias (189 para 177), programas (68) e objetos na cena (169) não cresceram. Nas partes reais foi de 131 a 1322 (UM, OITO e DOZE) e de 138 a 1175 (DEZ e ONZE), quase sempre +31 a +37 por entrada.
- **O que a pessoa vê:** a memória de vídeo só cresce enquanto ela joga. O tamanho em MB não foi medido.
- **O que já se sabe:** não são as placas de texto. O conserto delas (`own` em mapa.js:9 e `tmp` em mapa.js:25) já estava no arquivo às 22:41, antes da medição. O aumento é quase igual em mapas com muita e com pouca decoração, o que aponta para algo fixo de cada `buildMap` ou do aquecimento, talvez do próprio jogo. Isso é hipótese.
- **Correção:** ainda não há uma exata. O roteiro `diag.mjs` (fim do relatório) lista quem criou cada textura que sobra e compara com `buildMap('arena')` fora da história. Se o jogo puro também cresce, o conserto é no `index.html` e vale para todos os modos.

## Médio

### 2. Zumbi retirado não solta o esqueleto e descarta a malha compartilhada [lido]
- **Onde:** atores.js:46, `if (a.tipo === 'gato' || a.tipo === 'zumbi') api.disposeGroup(a.g)`.
- **Causa:** a malha do zumbi é um molde comum a todos (`keep`, index.html:28205). `disposeGroup` (index.html:16467) ignora o `keep`, e a malha sobe de novo no próximo desenho. A textura de ossos de cada zumbi desenhado nunca é solta. O jogo faz certo em `zRemoveClient` (index.html:28689).
- **Correção:**
```js
if (a.tipo === 'gato') api.disposeGroup(a.g);
else if (a.tipo === 'zumbi') { a.g.userData.skel?.dispose(); a.g.traverse(o => { if (!o.geometry?.userData.keep) o.geometry?.dispose(); }); }
```

### 3. Placa desenhada dentro de `h.adereco` não solta a textura [lido]
- **Onde:** p03.js:244 e 253, p04.js:44, p07.js:110 e 162 (fora das cinco partes, mas a causa é do motor). `disposeGroup` só solta textura com `userData.tmp`, e essas não têm.
- **Correção:** em contexto.js:76, na função que marca `own`:
```js
if (o.isMesh) { o.userData.own = true; if (o.material.map?.isCanvasTexture) o.material.map.userData.tmp = true; }
```

### 4. Peças com brilho não são juntadas [contado]
- **Onde:** mapa.js:9. `mergeParts` só junta material liso; cada peça com `brilho` vira uma chamada de desenho.
- **Prova:** chamadas da decoração com tudo à vista, hoje e juntando as de brilho por material. A meta é 40 no PvP e 20 no zumbi.

| Mapa | Hoje | Depois |
|---|---|---|
| DOZE `cobertura` | **84** | 7 |
| UM `bairro` e `noite`, DOZE `bairro` | **59** | 14 |
| OITO `ruina` | 40 | 15 |
| OITO `barraco` | 38 | 5 |
| DOZE `saguao` / `escritorio` / `quadros` | 33 / 32 / 31 | 15 / 13 / 6 |

- **Correção:** incluir `mergeMeshes` na lista de `histApi()` (index.html) e, em mapa.js:9, antes de `api.mergeParts(d.g)`:
```js
const G = new Map(); for (const m of d.g.children) if (m.isMesh && !m.material.map && m.material.emissive?.getHex()) { const k = m.material.id + '|' + m.castShadow + m.receiveShadow; (G.get(k) || G.set(k, []).get(k)).push(m); }
for (const L of G.values()) if (L.length > 1) { for (const m of L) m.updateMatrix(); const n = new api.THREE.Mesh(api.mergeMeshes(L, L.map(m => m.matrix), false, true), L[0].material); n.castShadow = L[0].castShadow; n.receiveShadow = L[0].receiveShadow; for (const m of L) { d.g.remove(m); m.geometry.dispose(); } d.g.add(n); }
```
Peça que a parte guarda para mexer depois precisa ficar de fora (`userData.dyn`).

### 5. Adereços feitos de muitas malhas soltas, todas com sombra [medido: malhas; lido: causa]
- **Onde:** contexto.js:76 (`adereco` e `malha`). Cada `malha` tem geometria e material próprios e `castShadow = true`; no Alto conta de novo na sombra.
- **Prova:** malhas soltas por etapa: ONZE `refugio`, `altar` e `fonte` 71 a 76; UM `envelope` 64; OITO 43 a 59 em seis das oito etapas; DEZ `menino` 39. O `envelope` mudou depois: a `janela` (p01.js:75) tem 46 gotas de chuva, cada uma uma malha.
- **Correção:** `adereco(faz, { junta: true })` para o que não se mexe, chamando `api.mergeParts(g)` **depois** de marcar `own` (ver achado 6), e `castShadow = !brilho` em `malha`. Nas gotas, uma `InstancedMesh` só.

## Baixo

6. **`own` também cai no material compartilhado do jogo** [lido], mapa.js:9. A marca é posta depois do `mergeParts`, e a malha juntada usa o `VC` comum a todo o jogo (index.html:16907 e 16970). Na troca ele é descartado e remontado. O jogo evita isso em index.html:17186. Correção: fazer o `d.g.traverse(...)` **antes** do `api.mergeParts(d.g)`.
7. **Defesa da DOZE pode passar de 12 atores** [lido], p12.js:273. `Math.max(3, …)` libera 3 inimigos mesmo com 10 aliados vivos. A medição viu 9, só no começo. Correção: `Math.max(1, …)`, que garante o limite até 11 aliados e não trava a onda.
8. **Radar percorre todos os colisores a cada quadro** [lido], contexto.js:89, criando listas por caixa. Usado em UM, CINCO, DOZE e nos desafios. Correção: redesenhar a 20 Hz e buscar só em volta do jogador com `api.colQuery`.
9. **Abertura refaz o canvas a cada quadro** [lido], aberturas.js:37. Atribuir `c.width` e `c.height` realoca até 1280 px de largura. Correção: só atribuir quando o tamanho mudar; senão, `q.setTransform(1,0,0,1,0,0); q.globalAlpha = 1; q.clearRect(0,0,w,h)`.
10. **Visão todo quadro e rotas acima da meta** [lido], atores.js:94 a 104 (`visao`, `escolheAlvo`) e atores.js:82 (`anda`). A meta é 5 Hz e 2 Hz. O tick está folgado, então só vale mexer se o bench pedir. Correção: `losClear` a cada 0,2 s escalonado por ator, mínimo de 0,5 s entre rotas e vetores reaproveitados.
11. **Regiões de até 90×91 m na DEZ** (meta 40×40) [medido em Node, com obstáculos inventados]: montar custa 1,2 ms em geral e 7,2 ms na primeira vez; uma rota custa até 1,1 ms no p99, e as primeiras, a frio, 23 a 28 ms. Correção: dividir a região por cena.
12. **`barra` procura os `span` a cada chamada** [lido], hud.js:84. Correção: guardar `b.a` e `b.c` na criação.
13. **Foto da feira desenha a cena inteira mais uma vez** [lido], p10.js:124. É pontual; aceitar.
14. **Um tick de 48,6 ms na OITO `dupla`** [medido uma vez], sem causa investigada. Os outros piores: UM `teste` 10,1; DOZE `chefe` 8,0; ONZE `torre` 7,6; DEZ `casa` 7,5. A máquina estava dividida com outros testes. Repetir antes de mexer.

## Já consertado por outra pessoa

Descarte das placas do mapa (mapa.js:9 e 25), dos materiais de adereço (contexto.js:76) e da etiqueta de nome (corpo.js:15).

## Não conferido

- FPS em placa de verdade, comparação com a main e FPS das aberturas.
- Chamadas de desenho medidas: a primeira medição falhou (gravou zero). A tabela do achado 4 é conta, não medida.
- Programa compilado no meio do jogo: a medição de 21/12 não desenhava os quadros, então o "0 programas novos" não prova nada.
- UM `percurso`, OITO `kombi` e DOZE `julgamento` (nenhum tick rodou), e o resto de cada etapa depois dos primeiros 10 s.
- Sombra e memória no Médio e no Alto; sair e voltar para a história.
- `menu.js`, `retratos.js` e o custo de `vestir.js`, que entrou depois das medições.

## Medições na fila

Postas às 08:07 de 22/12, atrás de muitas outras. A saída vai para `saida2.txt`, na pasta `C:\Users\FOFOLINDO\AppData\Local\Temp\claude\s\044566200633\scratchpad\desemp`. Se o arquivo continuar vazio, rode de novo pela fila, nesta ordem: `diag.mjs` (dessa pasta; decide o achado 1), `tests/historia-memoria.test.mjs`, `a.mjs` e `b.mjs` (dessa pasta; chamadas de desenho por etapa).
