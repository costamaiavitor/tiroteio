# Estilo visual do Dan Gun: "Voxel Tático"

Este documento é a referência de arte para padronizar personagens, mapas, objetos, zumbis, NPCs, luz e efeitos. Ele tem:

1. o diagnóstico do visual atual (com as capturas de referência);
2. o estilo-alvo, com regras de número que dão para conferir;
3. o plano de trabalho em pacotes independentes, com dono de cada região do código e o teste de aceite de cada um.

Os números deste documento também estão em `js/estilo.js` (só dados, importável pelo jogo, pelos Workers e pelas ferramentas). Se um número mudar, ele muda nos dois lugares.

**Ferramentas:**
- `node tools/arte/capturas.mjs --saida <pasta>` grava o conjunto padrão de vistas: menu, aba Personagem, os 10 mapas, bonecos em 3ª pessoa, cada tipo de zumbi e NPC, armas em 1ª pessoa, efeitos e o Campo de Tiro. Junto vai um `capturas.json` com draw calls e triângulos de cada vista.
- `node tools/arte/compara.mjs <antes> <depois>` monta a página lado a lado e aponta as vistas que passaram do orçamento.

Vistas padrão (nome do arquivo = `<grupo>_<cena>_<vista>.png`; câmeras fixas por mapa e `Math.random` com semente, para que o antes e o depois saiam iguais):

| Grupo | Vistas |
|---|---|
| `menu` | `menu_jogar` (palco do grupo); `personagem_NN_<preset>_corpo` e `_rosto` para os 8 presets (o 1º também `_lado`, `_costas` e `_maos`); `personagem_aleatorio_N_corpo`/`_rosto` |
| `mapas` | por mapa: `_hud` (como se joga), `_olho_0..2` (nascimento: a direção do jogo e as duas mais abertas), `_quadrante_1..4` (PvP: o ponto mais aberto de cada quadrante, olhando o centro), `_visao_a/b` (alto, de dois cantos), `_chao` (parede e chão de perto), `_item_N_<tipo>` (zumbi: bebidas, Caixa e armas de parede) |
| `bonecos` | Duna (Rodadas, dois times) e Arena (Mata-mata), com 5 bots em fila: `_frente` (com HUD e arma), `_lado`, `_costas`, `_perto` (nível fino), `_rosto`, `_longe` (12 m), `_jogando` |
| `zumbis` | `zumbis_fila_N` (7 por vez) e `zumbi_NN_<tipo>`: todos os tipos de `ZKIND` (com os da campanha e os chefes), o cão, o Cabo Nogueira e o boneco antigo (`playerModel`), numa clareira da Vila |
| `armas` | `arma_<id>_parada` (AK, M4, AWP, Nova, MP9, Deagle, Glock, faca, HE), `_mira` (AK e Deagle) e `arma_ak47_ceu` |
| `efeitos` | `efeito_tiro_clarao`, `_tiro_marcas`, `_sangue`, `_sangue_chao`, `_explosao`, `_explosao_depois`, `_fumaca_fogo` |
| `campo` | `campo_hud`, `campo_olho_0..3`, `campo_raia` |

Tempo no SwiftShader (sem placa): cerca de 1 h e 10 min para tudo, sendo 25 min só os mapas (a Vila sozinha leva uns 5 min para montar). Rode só os grupos e mapas do seu pacote (`--grupos`, `--mapas`). A ferramenta precisa do `playwright` das devDependencies, o mesmo dos testes.

`--prototipo` grava as mesmas vistas com uma prévia do alvo feita só na página (bonecos com um tamanho de voxel por nível e pouco ruído; texturas do mundo com `NearestFilter`). Ela serve para conversar sobre o alvo, não como entrega.

Cada pacote roda as capturas antes de mexer e depois de terminar. Uma seleção das capturas de 15/12/2026 está em `docs/overhaul/img/estilo/` (prefixo `antes_`).

---

## 1. Diagnóstico

### 1.1 Por que os bonecos parecem estranhos

| # | Problema | Onde está | Evidência |
|---|---|---|---|
| B1 | **Quatro tamanhos de voxel no mesmo boneco.** No nível fino, o corpo usa 6,8 mm, a cabeça 3,4 mm, a frente do rosto 2,2 mm e as mãos 4,5 mm. O cabelo e a camisa aparecem com cubos maiores que o rosto, e o pescoço vira uma "costura" entre duas grades. | `NIVEIS` em `js/avatar/avatar.js`, `gerarPartes` (corte `corta(G1/G2)` no plano do rosto) | `antes_personagem_01_operador_rosto.jpg` |
| B2 | **A troca de nível de detalhe é visível.** Do fino (6,8 mm) para o médio (20 mm) o cubo fica 3× maior. Dois bonecos lado a lado a 3 m parecem de jogos diferentes, um liso e outro de blocos. O médio também mistura tamanhos: 20, 14 e 16 mm. | `NIVEIS.m`, `AVT.FINO_D` (6 m), `FINO_MAX` (2) | `antes_bonecos_duna_perto.jpg` (o da direita está no médio) |
| B3 | **Anatomia realista em voxel muito pequeno.** O SDF esculpe lábios, arco do cupido, olheira, tenar e unhas. Em cubos de 2 a 7 mm isso vira um rosto "escaneado": de perto é ruído, de longe é borrão. Os olhos não aparecem a mais de 3 m. Resultado: rosto de cera (vale da estranheza). | `cabeca.js` (`peleRosto`, `rosto`), `mao()` em `avatar.js` | `antes_bonecos_duna_rosto.jpg` |
| B4 | **Ruído de cor por voxel alto demais** (jit 0,035, mais o `fab` e a trama do tecido). Camuflagem e xadrez viram chuvisco, e as roupas parecem sujas e granuladas em vez de terem blocos de cor. | `meshCubos({ jit })`, `tex.js` (`fab`, `malha`, `CAMOS.e`) | `antes_bonecos_duna_frente.jpg` |
| B5 | **Pose e andar esquisitos.** Andando, as pernas balançam do quadril como duas varas, sem dobrar o joelho e sem contra-movimento de tronco e braços (`la = sin(anim)·0,6` em `legL`/`legR`). Parado, a pistola fica colada no peito com os dois punhos juntos ("rezando") e os braços parecem finos para o tamanho das botas. De corpo inteiro (aba Personagem), a silhueta é de corredor: pernas compridas e finas, ombros estreitos para o colete, mãos pequenas e escuras penduradas retas. | `updateRemotes` (pernas), `TP_POSE.pistol`, `esqueleto()` | `antes_bonecos_duna_frente.jpg`, `antes_bonecos_duna_lado.jpg`, `antes_personagem_01_operador_corpo.jpg`, `antes_bonecos_andando.jpg` |
| B6 | **Peças lisas no boneco em voxel.** A braçadeira do time é um cilindro liso de 16 lados com cor saturada da paleta "Flat UI" (`COLORS`). É a única coisa lisa e brilhante no boneco. | `avtVestir` (`AVT.bandGeo`), `COLORS` | `antes_bonecos_duna_frente.jpg` |
| B7 | **Cinco linguagens de personagem no jogo:** (a) jogadores e bots em voxel fino SDF; (b) zumbis, cães e chefes em primitivas lisas (cilindro, esfera, caixa) com Lambert e olhos que brilham; (c) Cabo Nogueira, o boneco antigo de cápsulas e caixas arredondadas (`playerModel`); (d) alvos do Campo de Tiro, o mesmo boneco antigo em laranja; (e) palco do menu, em low-poly facetado. | `zBuildModel`, `zBuildDog`, `campModelo`, `vgModelo`/`fgModelo`/`drModelo`, `CAMP_NPC.cabo.monta`, `ctNovo`, `msqMonta` | `antes_zumbis_fila_*.jpg`, `antes_zumbi_nogueira.jpg`, `antes_campo_olho_0.jpg` |
| B8 | **Prévia da aba Personagem mal enquadrada e escura.** No foco do rosto, a câmera corta o boneco no peito; no corpo inteiro, ele ocupa só metade da altura do palco; a luz principal é fraca contra o fundo preto e ele gira o tempo todo. No palco do menu o boneco é pequeno, no meio de pedras low-poly e mato achatado. | `pgStage` (`alvoY`, `dist`, `dl`), `msqMonta` | `antes_personagem_01_operador_corpo.jpg`, `antes_menu_jogar.jpg` |
| B9 | **Custo:** o boneco fino tem cerca de 280 mil triângulos (operador) e o médio cerca de 22 mil. Cinco bots perto somam 4 a 5 milhões de triângulos no quadro (`capturas.json`, vistas `bonecos_*`). | `NIVEIS.f` | `capturas.json` |
| B10 | **1ª pessoa:** a pele e a manga dos braços têm relevo forte (vincos, `relevo`, jit 0,035) e parecem cesto trançado. A arma é lisa por comparação. A pele sai quase laranja na luz do dia. | `BRACO` em `braco.js`, `VXB.passo` 1,6 mm | `antes_arma_ak47_parada.jpg`, `antes_arma_knife_parada.jpg` |

### 1.2 O que quebra a unidade dos mapas e dos elementos

| # | Problema | Onde está | Evidência |
|---|---|---|---|
| M1 | **Três idiomas de superfície.** (a) Caixas com textura procedural de 256 px quase realista: manchas suaves, rachaduras vetoriais, relevo por `bumpMap`. (b) Peças low-poly lisas: árvores de cone com 8 lados, cápsulas, esferas. (c) Voxel: armas, braços e bonecos. Dentro de uma mesma textura também se misturam ruído "pixelado" (concreto) com traço vetorial liso (rachaduras). | `genTex`, `genParede`, `genSan`, árvores no `buildMap`, `zBuildModel` | `antes_mapa_arena_olho_1.jpg`, `antes_mapa_arena_quadrante_2.jpg` |
| M2 | **Densidade de texel inconsistente.** `TEXS` vai de 1,5 m (madeira) a 4 m (grama e asfalto) por ladrilho de 256 px, ou seja, de 64 a 170 px/m. Os tijolos da Duna são miúdos e repetitivos. A caixa (`crate: 0`) usa um ladrilho por face, qualquer que seja o tamanho. | `TEXS`, `boxGeo`, `paredeGeo` | `antes_bonecos_duna_frente.jpg` (tijolo) |
| M3 | **Filtro linear no mundo e cubos nítidos nos bonecos.** As paredes borram de perto, enquanto a arma e os braços têm arestas de pixel. | `tex()` / `canvasTex` (sem `magFilter`) | `antes_arma_ak47_mira.jpg` |
| M4 | **Paleta sem regra.** Toldos em arco-íris saturado (`AWN`), contêiner amarelo-ouro brilhante, reboco branco puro na Favela (`house: 0xffffff`), grama verde-limão saturada. Os acentos de jogabilidade (time, interativo) não se destacam porque o cenário também é saturado. | `MAPS.*.theme`, `AWN`, `gridProp` | `antes_mapa_favela_olho_0.jpg`, `antes_mapa_armazem_quadrante_1.jpg` |
| M5 | **Erros de tema:** pinheiro com neve na Arena de verão. O tronco das árvores sai de **concreto**, porque `B(..., 'wood')` cai no `concrete` quando o tema não tem `wood` (Arena, Deserto). | `buildMap` (`trees`), `MAPS.arena.theme` | `antes_mapa_arena_quadrante_2.jpg` |
| M6 | **Mesma luz em quase todos os mapas de dia.** Arena, Deserto, Favela, Duna, Miragem e Vilarejo usam o sol padrão (branco, 2,2, `[30, 50, 20]`) e o hemisfério padrão. Não há clima por mapa, só a cor do céu. | `buildMap` (`M.sun ?? …`, `M.hemi ?? 1.4`) | compare `antes_mapa_arena_*` com `antes_mapa_dust_*` |
| M7 | **Modelos de material misturados:** cerca de 210 `MeshLambertMaterial`, 105 `MeshPhongMaterial` (quase todos nos objetos da Vila e do Sanatório), 43 `MeshStandardMaterial` e 185 `MeshBasicMaterial`. O mesmo objeto brilha diferente conforme quem o fez. O reflexo do ambiente também varia: paredes 0,32/0,18, bonecos 0,6, braços 0,7. | todo o arquivo | `grep -c` no `index.html` |
| M8 | **Pós-processamento que briga com o pixel:** aberração cromática nas bordas (franja azul e laranja nos beirais), grão de filme e bloom em tudo no Alto (a camiseta branca de um bot brilha como lâmpada em `antes_bonecos_duna_perto.jpg`). O Médio não tem a correção de cor, então Médio e Alto ficam com cores diferentes. | `gradePass` (`ca`, `gr`), `renderScene` | `antes_arma_knife_parada.jpg` (beiral) |
| M9 | **Efeitos em outra linguagem:** clarão e fumaça são sprites redondos e macios, a explosão é uma esfera laranja lisa que cresce, o sangue no chão é um círculo de 10 lados, as cápsulas de 1ª pessoa são cilindros lisos dourados. | `fxSprite`, `puff`, `boomFx`, `bloodSplat`, `w19Capsula` | `antes_efeito_*.jpg` |
| M10 | **Interfaces sobre o 3D:** nomes dos bots grandes e com contorno pesado, em cores de time diferentes das cores das braçadeiras. | `nameSprite`, `TEAMC` x `COLORS` | `antes_bonecos_duna_frente.jpg` |
| M11 | **Neve estourada.** No Posto de Neve, o chão (`0xf4f7fa`), a exposição padrão e o bloom do Alto formam uma mancha branca que brilha no meio da tela, e cobertura e chão perdem a separação. | `MAPS.neve.theme`, `bloomPass` | `antes_mapa_neve_olho_0.jpg` |
| M12 | **Sem hierarquia de valor e com repetição visível.** No Deserto, na Duna e na Miragem, piso, parede e muro têm quase o mesmo bege, e a cobertura some no chão. As manchas verticais do reboco se repetem a cada ladrilho (2,5 m). | `genTex('plaster')`, `MAPS.dust/duna/miragem.theme` | `antes_mapa_dust_olho_1.jpg`, `antes_mapa_miragem_olho_0.jpg` |
| M13 | **Cores primárias puras na Favela:** roxo, amarelo, verde e vermelho saturados nas paredes, contra um asfalto cinza liso cheio de rachaduras vetoriais. | `MAPS.favela` (cores das casas) | `antes_mapa_favela_olho_0.jpg` |
| M14 | **Interativos sem acabamento.** A máquina de bebida, vista de lado ou de trás, é uma caixa de cor chapada e sem detalhe (azul-ciano saturado); a Caixa é um caixote preto com "?" de decalque e um feixe de cilindro liso. A peça que mais importa para o jogador é a mais pobre da cena. | `zBuildWorld`, `zBoxShow` | `antes_mapa_sanatorio_item_1_bebida.jpg`, `antes_mapa_sanatorio_item_4_caixa.jpg` |

### 1.3 Galeria (antes)

| | |
|---|---|
| ![bonecos lado a lado: fino e médio](img/estilo/antes_bonecos_duna_perto.jpg) | ![rosto em voxel fino](img/estilo/antes_bonecos_duna_rosto.jpg) |
| Bonecos a 2,2 m: o da esquerda está no médio (20 mm), os outros no fino (6,8 mm) | Rosto: microanatomia em cubos de 2 a 3 mm e a camiseta branca brilhando no bloom |
| ![zumbis](img/estilo/antes_zumbis_fila_1.jpg) | ![Nogueira e boneco antigo](img/estilo/antes_zumbis_fila_3.jpg) |
| Zumbis: primitivas lisas com Lambert | Chefes, cão, Nogueira e o boneco antigo de cápsulas |
| ![Arena](img/estilo/antes_mapa_arena_quadrante_2.jpg) | ![Neve](img/estilo/antes_mapa_neve_olho_0.jpg) |
| Arena: pinheiro com neve e tronco de concreto, grama saturada | Posto de Neve: o chão estoura no bloom |
| ![Favela](img/estilo/antes_mapa_favela_olho_0.jpg) | ![efeitos](img/estilo/antes_efeito_tiro_clarao.jpg) |
| Favela: cores primárias puras | 1ª pessoa: braço em "trama", cápsula lisa, clarão macio |

Prévia da grade única (só P1a, ver 2.3):

| | |
|---|---|
| ![prévia: bonecos](img/estilo/prototipo_bonecos_duna_perto.jpg) | ![prévia: Personagem](img/estilo/prototipo_personagem_01_operador_rosto.jpg) |

Nota de desempenho medida (SwiftShader): o mundo dos mapas PvP desenha cerca de 5 mil triângulos e 100 a 140 chamadas. A arma e os braços em voxel desenham de 1,5 a 2,5 milhões de triângulos, e os bonecos finos mais 4 milhões. **O peso visual e o custo estão nos voxels finos, não no cenário.** A padronização deve **baixar** triângulos nos bonecos e pode gastar um pouco nas texturas do mundo.

---

## 2. Estilo-alvo: "Voxel Tático"

**Em uma frase:** um mundo em pixel-voxel com uma só grade, de paleta terrosa e luz natural, em que os personagens são bonecos de blocos estilizados (não escaneados), e a cor forte fica reservada para o que importa no jogo (time, interativo, perigo).

Por que este estilo e não um low-poly liso: o jogo já investiu em voxel onde ele mais aparece (arma e braços em 1ª pessoa, bonecos, a loja de skins em voxel, `vxbAvatar`). Converter tudo para liso jogaria isso fora. O que falta é **uma grade comum**, **menos detalhe falso** e **o mundo falando a mesma língua**.

### 2.1 Referências (o que pegar de cada uma)

| Referência | O que levar | O que não levar |
|---|---|---|
| **Teardown** | Uma escala de voxel para o mundo inteiro, luz natural e física, materiais por cor e aspereza, AO de contato nos cubos | O voxel de 10 cm: grosso demais para arma e rosto |
| **Cube World / Veloren** | Bonecos de blocos com proporção estilizada, rosto de poucos blocos (olho = bloco escuro com brilho), roupa em campos de cor chapados | A cabeça gigante (aqui a mira precisa da altura humana) |
| **Hytale (modelos)** | Densidade de texel fixa entre cenário e personagem, nada de pixel "meio-tamanho" | Texturas pintadas à mão (aqui é procedural) |
| **Valorant** | Personagem mais saturado e mais contrastado que o fundo, cenário dessaturado e legível, efeitos com formas simples | O acabamento pintado e liso |
| **Deep Rock Galactic** | Luz por clima, poucas cores fortes por cena, efeitos de partícula com formas duras | O facetado low-poly |
| **Counter-Strike (mapas)** | Leitura tática: parede, cobertura e caminho com valores diferentes; sinalização clara | O realismo fotográfico |

### 2.2 Pilares

1. **Uma grade.** u = 1/64 m (15,6 mm). Todo voxel e todo texel do jogo mede u × 2ⁿ. Cada modelo usa **um** tamanho de cubo por nível de detalhe, e o nível seguinte é exatamente o dobro.
2. **Forma antes de textura.** A silhueta e os campos de cor contam a história. A variação por voxel é no máximo ±1,2% de luminância. Padrão (camuflagem, xadrez, listra) tem mancha de no mínimo 4 voxels de lado no L0.
3. **Estilizado, não escaneado.** Proporção heroica leve (mão, pé e antebraço um pouco maiores), rosto de poucos blocos e nada de microanatomia.
4. **Paleta curta, acento caro.** O mundo é terroso e meio dessaturado. Saturação alta só para o time, os interativos (bebidas, Caixa, Pack-a-Punch, armas de parede), o perigo e os efeitos.
5. **Uma luz por mapa, um modelo de material.** Standard no Médio e no Alto, Lambert no Baixo, com a mesma cor e o mesmo mapa. Sem Phong. O clima de cada mapa vem da luz e da névoa, não da correção de cor.
6. **Leitura de jogo primeiro.** O personagem se destaca do fundo pelo valor (claro e escuro) e pela cor do time. Nada de decoração pode esconder inimigo, porta ou interativo.

### 2.3 Grade e tamanhos (regra dura)

| Uso | Voxel / texel | Hoje | Observação |
|---|---|---|---|
| Arma em 1ª pessoa | u/8 = 1,95 mm | 2,2 mm (`VX.passo`, `VX2.p1`) | tolerância até 2,2 mm (não refazer só por isso) |
| Braços em 1ª pessoa | u/8 = 1,95 mm | 1,6 mm (`VXB.passo`) | igualar à arma (pacote P1e) |
| Arma de terceiros, até 6 m | u/4 = 3,9 mm | 4,5 mm (`VX2.p3`) | |
| Arma de terceiros, além de 6 m e no Baixo | u/2 = 7,8 mm | 6,5 mm (`p3baixo`) | |
| Personagem L0 (lobby, Personagem, até 6 m) | u/2 = 7,8 mm, **cabeça, rosto e mãos iguais** | 6,8 / 3,4 / 2,2 / 4,5 mm | |
| Personagem L1 (6 a 18 m) | u = 15,6 mm | 20 / 14 / 16 mm | |
| Personagem L2 (além de 18 m) | 2u = 31 mm | 32 / 24 / 26 mm | |
| Zumbis, cães, chefes, NPCs, alvos do Campo | os mesmos L0, L1 e L2 dos personagens | primitivas lisas | |
| Pickups, power-ups, ícones 3D | u/4 | variado | |
| Props pequenos do cenário (até ~1 m) | u/2, ou caixas com medidas múltiplas de u/2 | primitivas | |
| Texturas do mundo | 1 texel = u, ou seja 64 px/m (256 px = ladrilho de 4 m) | de 64 a 170 px/m | |
| Partículas (cubos) | de u/2 a 2u | sprites | |

Orçamento de triângulos por boneco: L0 ≤ 150 mil, L1 ≤ 36 mil, L2 ≤ 9 mil. Medido com a grade nova (operador): 139 mil, 34 mil e 8 mil. Hoje: 280 mil, 22 mil e 8 mil. O L1 fica ~50% mais caro. Para compensar, o L0 cai pela metade e `LOD_M` pode baixar o L1 para 6 a 14 m se a medição pedir.

**Prévia** (`docs/overhaul/img/estilo/prototipo_*.jpg`, feita com `capturas.mjs --prototipo`): é só a grade do P1a (um voxel de u/2 no boneco inteiro, ruído de 1,2%) sobre o rosto, as proporções e as poses de hoje, mais o `NearestFilter` nas texturas atuais. O boneco já fica de uma peça só e com metade dos triângulos, mas o rosto ainda mostra a microanatomia esculpida e as pernas continuam no passo congelado. Por isso o P1a não sai sem o P1b e o P1c. No mapa, o filtro sozinho não basta: sem redesenhar as texturas na grade (P2a) elas só ficam serrilhadas.

**Texturas do mundo:** `magFilter = NearestFilter` (o pixel aparece de perto, como na arma), `minFilter = LinearMipmapLinearFilter` (sem cintilação de longe) e anisotropia 4 no Médio e 8 no Alto. O desenho é feito numa grade de 64 px/m: tijolo de 22 × 7 cm = 14 × 4 px com junta de 1 px; tábua de 15 cm = 10 px; ladrilho de 30 cm = 19 px (arredondar para 20). Rachadura, mancha e escrita também são desenhadas em pixel de 1 u. Nada de traço vetorial antialiasado. Manchas grandes (≥ 16 px) variam no máximo 6% de luminância. Cada material usa uma rampa de 4 a 6 tons.

### 2.4 Proporções dos personagens (metros, sem chapéu e sem sola)

| Medida | Alvo | Em voxels L0 (7,8 mm) | Em voxels L1 (15,6 mm) |
|---|---|---|---|
| Altura total | 1,80 | 230 | 115 |
| Cabeça (queixo ao topo) × largura × fundo | 0,255 × 0,19 × 0,22 | 33 × 24 × 28 | 16 × 12 × 14 |
| Pescoço (largura) | 0,12 | 15 | 8 |
| Ombros (por fora do deltoide) | 0,50 | 64 | 32 |
| Peito / cintura / quadril (largura) | 0,36 / 0,30 / 0,34 | | |
| Entreperna (altura) | 0,86 | | |
| Braço / antebraço | 0,30 / 0,27 | | |
| Mão (pulso à ponta × largura) | 0,20 × 0,10 (+10% sobre o real) | 26 × 13 | 13 × 6 |
| Articulação do quadril (altura) / coxa / canela / tornozelo ao chão | 0,92 / 0,43 / 0,41 / 0,08 | | |
| Pé ou bota (comprimento × largura × altura) | 0,29 × 0,11 × 0,10 | 37 × 14 × 13 | |
| Antebraço (grossura máxima) | 0,10 (+10%) | | |

**Rosto no L0:** olho de 2 × 3 voxels (íris escura com 1 voxel de brilho claro na diagonal de cima), sobrancelha numa barra de 1 voxel de altura, nariz saindo 2 voxels, boca numa linha de 1 voxel com cor 15% mais escura que a pele. Sem lábio esculpido, sem olheira, sem arco do cupido, sem unha. A barba e o cabelo são massas com borda em degrau (sem fio solto). Os formatos de rosto (`FORMATOS`) continuam, porque mudam o volume e não o detalhe.

**Pele:** cada valor de `PELES` vira uma rampa de 3 tons: base, sombra (× 0,82, puxada para o vermelho) e luz (× 1,08). O ruído na pele é no máximo ±0,8%.

**Poses:**
- **Parado:** tornozelos a 0,30 m um do outro, pés paralelos com no máximo 10° para fora, joelhos dobrados 8°, peso no centro.
- **Andando:** passo de 0,7 m a 4 m/s, joelho dobrando até 45° na fase de recuo, tronco girando ±6° e o braço livre em oposição à perna. Nunca a perna reta balançando do quadril.
- **Fuzil:** pronto-baixo, coronha no ombro, cano 20° para baixo, mão de apoio no guarda-mão.
- **Pistola:** as duas mãos 0,35 m à frente do peito, com os braços 60% esticados e o cano 15° para baixo. Nunca colada no peito.
- **Faca:** lâmina na altura do quadril, braço solto.
- **Lobby e aba Personagem:** de pé, braços a 15° do corpo, mãos semifechadas, cabeça reta e olhando para a câmera.

**Cor do time:** braçadeira **em voxel** nos dois braços (6 cm de altura, que dá 4 voxels no L1), uma faixa no topo do ombro ou no capacete, e o nome. A cor sai de `TIME` (Ataque `#E0A030`, Defesa `#4A90E2`, com sombra `#A8741C` e `#2F64A8`). No Mata-mata, as 8 cores de `MATA_MATA` têm a mesma luminosidade e saturação ~0,6 e substituem `COLORS`. **Nada mais no boneco é saturado.** Roupas lisas seguem a família `tecido` da paleta; as camuflagens (`CAMOS`) ficam, com manchas de no mínimo 4 voxels L0 e saturação ≤ 0,45.

### 2.5 Paleta

Limites conferíveis (HSL do sRGB):
- **Mundo:** saturação ≤ 0,45 e luminosidade entre 0,18 e 0,80. A neve vai até 0,92. Nada mais escuro que `#1A1A1C`, a não ser buraco ou sombra.
- **Acentos de jogabilidade** (time, interativos, perigo): saturação entre 0,55 e 0,80.
- **Emissivos** (lâmpadas, telas, olhos de zumbi, Pack-a-Punch): só eles podem passar do limiar do bloom.

Famílias de material (bases; a rampa é sombra × 0,78 puxada 4° para o frio e luz × 1,10 puxada para o quente):

| Família | Cores base |
|---|---|
| Reboco / pintura de parede | creme `#D9C49A`, branco-sujo `#D2CCBE`, ocre `#C4A272`, terracota `#B8714E`, verde-água `#8FB3A0`, azul-colonial `#6F8FA8`, rosa `#C98A86` |
| Concreto | claro `#A8A49A`, escuro `#7E7B73` |
| Tijolo | base `#A05A44`, escuro `#74402F`, junta `#C9B8A0` |
| Pedra / rocha | clara `#8E8A80`, escura `#6E6A62` |
| Madeira | clara `#A67C52`, média `#7A5536`, escura `#4E3424` |
| Metal pintado | oliva `#56603E`, cinza `#6E767E`, azul `#3F6A8E`, vermelho `#8E4A3E`; acento de sinalização: alerta `#D9A52A` |
| Metal nu | aço `#8A9096`, ferrugem `#84523A`, latão `#A88A4E` |
| Terreno | grama `#6E8A45`, grama seca `#8F8E52`, terra `#8A6F4E`, areia `#D2B88A`, asfalto `#5E5E5C`, neve `#E2E8EC`, lama `#5A4A36` |
| Folhagem | verde `#4E6E36`, escura `#3A5A2C`, seca `#84693A` |
| Tecido (roupas) | oliva `#5A5F3E`, cáqui `#A08F68`, marinho `#2A3448`, preto tático `#2E3033`, cinza `#5D6066`, jeans `#3E5470`, vinho `#7E3A32` |
| Zumbi | pele `#8A9A78` `#7C8A6C` `#9A9484` `#6F7A62`; sangue `#5A1810`; roupa `#4E4034` `#3F4A55` `#5A5A4C` `#5C3F3A` |
| Sangue (vivo) | fresco `#7A0E0E`, seco `#4A0606` |
| Fogo / fumaça / tóxico | fogo `#FFD27A` → `#FF8A2A` → `#B8401A`; fumaça `#8A8A86` → `#5A5A58`; tóxico `#7AFF3A` |
| Emissivos | lâmpada `#FFC870`, luar `#A9B8DC`, tela `#7FD0FF`, perigo `#FF4A2A` |

Os toldos coloridos (`AWN`), o contêiner e as portas da Favela continuam coloridos, mas dentro do limite do mundo (S ≤ 0,45): `#A0543F`, `#4E7090`, `#5A7A48`, `#A88A48`, `#6E4E6E`.

### 2.6 Materiais

- **Médio e Alto:** `MeshStandardMaterial`. **Baixo:** `MeshLambertMaterial` com a mesma cor e o mesmo mapa (como `worldMat` já faz). **Proibido** `MeshPhongMaterial` e `MeshToonMaterial`. `MeshBasicMaterial` só para céu, efeito aditivo, decalque, nome, ícone e emissor.
- **Aspereza:** pele 0,8; tecido 0,9; couro 0,7; madeira 0,8; reboco 0,95; concreto 0,9; tijolo 0,9; pedra 0,92; terreno 0,96; metal pintado 0,55; metal nu 0,4 (metálico 0,6); latão 0,4 (metálico 0,7); plástico 0,5; vidro 0,1; borracha 0,85. O resto tem metálico 0.
- **Reflexo do ambiente** (`envMapIntensity`): 0,35 de dia e 0,15 à noite, **igual para mundo e bonecos**. Os braços e a arma de 1ª pessoa seguem a `VMLUZ`/`VM_ENV`, que já acompanha o mapa.
- **Voxel:** cor por vértice, AO por vértice com força 0,6 em todo modelo voxel (`aoK`), normais de face e nenhum mapa.
- **Contorno:** não. O degrau do voxel e a AO já desenham a aresta, e um contorno custaria um passe a mais.
- **Relevo (`bumpMap`) no mundo:** só onde a textura tem junta (tijolo, tábua, ladrilho, pedra), com `bumpScale` ≤ 1. Reboco, concreto e terreno ficam sem relevo, porque a forma vem da caixa e o pixel da cor.

### 2.7 Luz por clima

Cada mapa escolhe um clima (`CLIMA_MAPA` em `js/estilo.js`) e pode ajustar ±10%. O sol fica sempre alto o bastante para fazer sombra de contato debaixo dos bonecos (elevação ≥ 35°).

| Clima | Mapas | Sol (cor, intensidade) | Hemisfério (céu, chão, intensidade) | Exposição | Névoa (m) |
|---|---|---|---|---|---|
| Dia claro | Arena, Favela, Campo de Tiro | `#FFF1D6` 2,4 | `#CFE3FF` / `#6B5A45` 1,2 | 1,0 | 60 a 170 |
| Árido | Deserto, Duna, Miragem, Vilarejo | `#FFE3B8` 2,6 | `#D8E4F0` / `#9A7A52` 1,1 | 0,95 | 70 a 210 |
| Nublado / interno | Armazém | `#E8EEF5` 1,6 | `#C8D0DA` / `#5A5E62` 1,6 | 1,05 | 30 a 100 |
| Neve | Posto de Neve | `#F4F8FF` 1,8 | `#D8E6F4` / `#B8C4D0` 1,3 | 0,9 | 40 a 170 |
| Noite de luar | Vila | `#A9B8DC` 0,9 | `#8090B8` / `#2A2A30` 0,9 | 1,05 | 20 a 125 |
| Noite de terror | Sanatório | `#9FB4FF` 0,5 | `#8090B8` / `#2A2A30` 0,6 | 1,3 | 8 a 52 |

Regras:
- **Contraste do personagem:** a luminância média do boneco na vista `bonecos_*_frente` difere da luminância do fundo atrás dele em pelo menos 0,15 (em 0 a 1).
- **Neve não estoura:** o albedo da neve é ≤ `#E2E8EC`.
- **Mapas zumbi:** o `VIS.k` continua valendo (luz de preenchimento na câmera e a lanterna), sem luz nova por quadro. O limite de 5 a 8 luzes reais da `biblia_terror.md` continua.

### 2.8 Pós-processamento

- **ACES** fica (o jogo e as telas de prévia já usam).
- **PvP:** aberração cromática 0, grão ≤ 0,006, vinheta ≤ 0,12, saturação 1. Médio e Alto ficam com a mesma cor: a diferença média por canal entre `mapa_*_olho_0` no Médio e no Alto é ≤ 3%.
- **Zumbi:** aberração ≤ 0,01, grão ≤ 0,02, vinheta ≤ 0,25, e o `SAN_PIORA` continua por área no Sanatório.
- **Bloom:** limiar ≥ 0,9. Só emissivo e clarão passam.

### 2.9 Efeitos

- **Faíscas, lascas, terra, sangue em gota e pedaços de explosão:** cubos de u/2 a 2u, num `InstancedMesh` por família e com a pool criada no aquecimento (nenhum programa novo no meio da partida). Gravidade, giro e fim por escala, nunca por transparência (o cubo encolhe até sumir).
- **Fumaça, fogo e clarão:** cartões voltados para a câmera com textura de 16 × 16 px em pixel (`NearestFilter`) e alfa em 4 degraus. Nada de gradiente radial macio.
- **Explosão:** clarão (luz `flashLight` + cartão em pixel de 0,15 s), anel de 24 cubos de fogo que esfriam pela rampa `fogo`, e fumaça. **Não usar** a esfera laranja lisa.
- **Sangue:** no ar, cubos `sangue.fresco`; no chão, decalque em pixel de 1 u (borda em degrau, 3 formatos) em vez do círculo de 10 lados. Sangue de zumbi em `zumbi.sangue`.
- **Marca de tiro:** decalque 8 × 8 px nearest (buraco escuro com borda clara de 1 px).
- **Cápsula (1ª pessoa):** voxel de u/8 (latão ou plástico vermelho da escopeta), com a mesma pool de hoje.

### 2.10 Interface sobre o 3D

- **Nome de jogador:** fonte da interface (Rajdhani 600), 14 px de altura a 10 m, com escala por distância limitada entre 0,6× e 1,4×, cor do time (`TIME` ou `MATA_MATA`), sombra de 1 px e sem contorno grosso.
- **Marcadores e avisos no mundo** (interativos, bombs, objetivos): ícone do conjunto de `HUD` (emblema), com no máximo um brilho, cor de acento e sem sprite de halo.
- **Números de dano** (Campo de Tiro) e outros textos 3D usam a mesma fonte e a mesma sombra.
- Nada de interface 3D com saturação de mundo, nem cor de mundo em interface.

---

## 3. Plano de trabalho

Tudo está num arquivo só (`index.html`, cerca de 39 mil linhas). Por isso a posse é por **região de código** (funções e blocos), como em `mapa_projeto.md` §3. Cada pacote edita **só** as regiões dele. Para usar uma constante nova, cada pacote importa `js/estilo.js` e não copia número. Tabela compartilhada (`ROUGH`, `TEXS`, `COLORS`, `TEAMC`, `VMLUZ`) não se edita no lugar por dois pacotes: o dono troca a tabela e os outros leem dela.

**P0 (feito neste commit):** `js/estilo.js` (fichas) com o teste `tests/estilo-fichas.test.mjs` (as fichas respeitam as próprias regras: grade em potência de 2, paleta do mundo dentro dos limites, acentos saturados, proporções que fecham), `tools/arte/capturas.mjs` e `tools/arte/compara.mjs`, este documento e as capturas de referência.

**Ordem e dependências:** P1, P2, P3 e P4 podem rodar em paralelo. P3a (zumbis em voxel) usa o assador do P1a (`bake` + `meshCubos` com a grade nova) só pela interface pública de `js/avatar/nucleo.js`, sem editar o arquivo. Se o P1a mudar a assinatura, avisa o P3. A integração final é a de sempre: um diff por pacote, juntado pelo coordenador.

### Aceite comum a todos os pacotes

1. `node tools/arte/capturas.mjs --saida antes_<pacote>` antes de começar e `--saida depois_<pacote>` no fim. Use o mesmo `--gfx` (padrão `alto`) e rode também uma vez com `--gfx medio --grupos mapas --mapas arena,vila`.
2. `node tools/arte/compara.mjs antes_<pacote> depois_<pacote>` sem nenhuma vista com mais de 10% de draw calls e sem vista faltando de um dos lados (código de saída 0; com só alguns grupos, use `--filtro <prefixo>`). Triângulos podem subir só onde a tabela 2.3 permite.
3. Tempo de quadro: `node tools/bench/bench.mjs --gfx medio` (e `--gfx alto` nos pacotes de luz e pós) no máximo 10% acima da base, em todos os mapas.
4. Nenhum programa novo no meio da partida: `node --test --test-concurrency=1 tests/carga-acoes.test.mjs tests/carga-partida.test.mjs tests/carga-inicio.test.mjs`. O teto de programas na Arena (90) não sobe.
5. Os testes da área do pacote (listados em cada um) passam.
6. A página do `compara.mjs` vai para a revisão do diretor de arte com as vistas pedidas no pacote.

### P1: Personagens (jogadores, bots, lobby, 1ª pessoa)

**Regiões:** `js/avatar/*.js` (todos), e no `index.html`: bloco `AVT` (de `const AVT` até `// ===== fim dos avatares`), `TP_POSE`/`tpPose`/`tpArm`/`tpTorce`/`tpRecargaL`/`tpMorto`, `TP_MAO`, aba Personagem (`AVE`, `pg*`), palco do menu (`MSQ`, `msq*`), bloco `avb*`/`AVB`/`VXB`/`vxbAvatar`/`vxbRegiao` (braços de 1ª pessoa), `COLORS` e `TEAMC` (só os valores).

| Sub | Trabalho | Aceite específico |
|---|---|---|
| **P1a** Grade do avatar | `NIVEIS` em u/2, u e 2u com **um** tamanho por nível (tira `cab`, `mao` e `rosto` diferentes, e tira o corte `corta()` do rosto); `jit` igual a `RUIDO.jitVoxel`; AO `aoK` 0,6; `tex.js`: camuflagens com mancha ≥ 4 voxels L0, e `fab`/`malha`/`denim` com trama só acima de 2 voxels. Versão nova no código compacto/cache (`avbFonte`/`AVB_VER`/IndexedDB `dangun-bracos` e cache `AVT`) para invalidar os assados velhos | teste novo `tests/estilo-avatar.test.mjs` (node, sem navegador): para os 8 presets e 5 aleatórios, a menor aresta de cubo de todas as partes de cada nível é igual a `VOXEL.boneco[n]` (±1%) e os triângulos ficam ≤ `TRI_BONECO[n]` |
| **P1b** Rosto e mãos estilizados | `cabeca.js`: rosto da regra 2.4 (olho 2 × 3, boca em linha, sem microanatomia), cabelo e barba em massas; `mao()` com +10% e dedos em blocos de 2 voxels L0 | vistas `personagem_*_rosto` e `bonecos_*_rosto`: olhos legíveis a 3 m (vista `bonecos_*_perto`) |
| **P1c** Proporções, poses e andar | `esqueleto()` com as medidas da 2.4 (tabela `CORPO`); pés paralelos; `TP_POSE` com a pose parada, de fuzil e de pistola da 2.4; `pgPose` e a pose do palco do menu; andar com joelho: a perna do avatar sai do `gerarPartes` em duas peças (coxa e canela+pé, hoje é uma só, `legL`/`legR`), e o `updateRemotes` dobra o joelho na fase de recuo e balança tronco e braço livre em oposição | vistas `bonecos_*_frente/lado/costas`: pistola a 0,35 m do peito; `bonecos_*_jogando`: joelho dobrando ao andar; `tests/recarga-3p.test.mjs`, `tests/pistola-maos.test.mjs`, `tests/mira-pistolas.test.mjs` |
| **P1d** Braçadeira e cor de time | Braçadeira em voxel feita no avatar (região `'uarm'`, cor por time aplicada como no `vxbRegiao`, sem cilindro liso); faixa no ombro ou no capacete; `COLORS` = `MATA_MATA`; `TEAMC` = `TIME` | vista `bonecos_duna_longe`: time identificável a 25 m nas duas cores |
| **P1e** 1ª pessoa | `BRACO.relevo`/`vinco`/`jit` reduzidos à regra 2.2 (pele lisa por bloco); `VXB.passo` = u/8; rampa de pele da 2.4 | `arma_*_parada`: pele sem "trama"; `tests/braco-avatar.test.mjs`, `tests/pistola-maos.test.mjs`, `tests/carga-acoes.test.mjs` (os braços chegam do Worker no meio da troca sem programa novo) |
| **P1f** Lobby e Personagem | `pgStage`: enquadramento de corpo inteiro com 10% de margem no `foco` 0, luz de três pontos (chave 45° de 2,6, preenchimento 0,9, contorno atrás 1,6) e chão com sombra de contato; o giro automático só depois de 8 s parado; `msqMonta`: chão e pedras do palco como caixas com textura em pixel e folhas como cartões em pixel (sem low-poly facetado) | vistas `personagem_*_corpo` com o boneco inteiro; `menu_jogar`; `tests/telas-menu.test.mjs`, `tests/menu-abertura.test.mjs`, `tests/menu-arma-real.test.mjs`, `tests/rodadas-lobby-times.test.mjs` |

Testes da área: `braco-avatar`, `pistola-maos`, `mira-pistolas`, `recarga-3p`, `loja-miniaturas`, `skins-catalogo`, `qa-loja`, `menu-arma-real`, `partida-arma-real`, `telas-menu`, `menu-abertura`, `rodadas-lobby-times`, `carga-acoes`.

### P2: Mapas e ambientes

**Regiões:** texturas (`genTex`, `genParede`, `genSan`, `tex`, `texKey`, `TEXS`, `BUMP`, `ROUGH`, `ROUGH_Z`, `PAREDE`, `boxGeo`, `paredeGeo`, `worldMat`), `MAPS.*` (só `theme` e as cores das peças dentro de `boxes`; **não** mexer na geometria de colisão, `spawns`, `sites` e `z`; as chaves de luz `sky*`, `cloudC`, `fog*`, `sun*`, `hemi*` e `exposure` são do P4a), `gridFachada`/`AWN`/`DECOR_TH`/`gridProp` (cores), árvores do `buildMap` (só o bloco `trees`/`copas`), `buildSky`/`skyMat`/nuvens, `ctMapa`/`ctCaixas`/`ctParede` (cenário do Campo de Tiro), blocos de atmosfera da Vila (`@@ATMOS_AREAS@@`) e do Sanatório (`@@ATMOS_SAN@@`) **só nas cores e materiais**.

| Sub | Trabalho | Aceite específico |
|---|---|---|
| **P2a** Texturas em pixel | `genTex`/`genParede`/`genSan` desenham na grade de 64 px/m com rampa de 4 a 6 tons, rachadura e mancha em pixel; `TEXS` = 4 para todos (`crate` passa a ser 64 px/m por face); `magFilter` Nearest, mipmap e anisotropia 4/8; `bumpMap` só onde a 2.6 manda | `mapa_*_chao` e `mapa_*_olho_0`: o pixel da parede tem o mesmo tamanho na tela que o voxel L1 do boneco ao lado (conferir em `bonecos_*_perto`); sem moiré nas vistas altas |
| **P2b** Paleta por mapa | `theme` de cada mapa nas famílias da 2.5 (a luz por clima da 2.7 é do P4a); corrigir o tronco de concreto (`wood` nos temas) e trocar o pinheiro com neve da Arena por uma árvore de folha; `AWN` dentro do limite | `mapa_*_visao_a/b` e `mapa_*_olho_*` de todos os mapas; teste novo `tests/estilo-paleta.test.mjs`: todas as cores de `MAPS.*.theme`, `AWN` e `DECOR_TH` respeitam `LIMITES` (acentos listados como exceção) |
| **P2c** Vegetação e céu | Árvore em voxel (tronco de caixas e copa em blocos de 2u a 4u, 3 modelos instanciados por mapa); capim e arbustos como cartões em pixel; nuvens como manchas chapadas de 2 a 3 tons (podem ficar lisas: o céu é a única coisa lisa do jogo) | `mapa_arena_quadrante_*`, `mapa_vila_*`; draw calls dentro de +10% (usar instâncias, como o `VJ` faz) |
| **P2d** Ambientes zumbi | Materiais Phong da Vila e do Sanatório viram Standard/Lambert pela `worldMat`/`propMat`; cores na paleta (a rampa noturna é responsabilidade da luz, não da cor) | `mapa_vila_*`, `mapa_sanatorio_*`; `tests/onda5-vila.test.mjs`, `tests/bordas-vila.test.mjs`, `tests/bordas-sanatorio.test.mjs`, `tests/sombra-zumbi.test.mjs` |

Testes da área: `mapas-pvp`, `mapas-armas`, `favela-borda`, `bordas-pvp`, `bordas-vila`, `bordas-sanatorio`, `onda5-vila`, `campo-tiro`, `planta-rotulos`, `carga-partida`.

### P3: Zumbis, NPCs, props e pickups

**Regiões:** `zombieModel`, `zBuildModel`, `zBuildDog`, `zSkinGeo`, `ZTPL`, `ZSKIN`/`ZCLOTH`/`ZPANTS`, `zLook`, `campModelo`, `CAMP_ZKF.modelo`, `vgModelo`/`fgModelo`/`drModelo`, `teddyModel`, `CAMP_NPC.cabo.monta` e `CAMP_CABO_VIS`, alvos do Campo (`ctNovo`, `ctZumbiModelo`), visuais das máquinas e itens dos mapas zumbi em `zBuildWorld`/`zBoxShow` (bebidas, Caixa, Pack-a-Punch, armas de parede, barricadas, armadilhas), `DROPM`/power-ups, `propMat`/`PROP` (props de metal, vidro e cerâmica da 3A-6).

| Sub | Trabalho | Aceite específico |
|---|---|---|
| **P3a** Zumbis em voxel | Cada molde (tipo + `zLook`) vira um SDF no formato do `js/avatar` (corpo, roupa rasgada, feridas, costelas como peças) assado em L1 (u) e L2 (2u); L0 (u/2) só para o chefe perto. Cada voxel pertence a um osso (como as partes do avatar), e o `SkinnedMesh` e o `ZTPL` continuam: a animação `zAnim*` não muda. Olhos continuam emissivos (2 × 2 voxels). Assado no Worker do avatar, com cache por chave do molde | vistas `zumbi_*` e `zumbis_fila_*`; triângulos por zumbi ≤ L1 do boneco; nenhum programa novo no meio da rodada (`tests/sombra-zumbi.test.mjs`, `tests/tipos-zumbi.test.mjs`, `tests/zumbi-v2.test.mjs`, `tests/campanha-zumbis-vila.test.mjs`, `tests/campanha-zumbis-sanatorio.test.mjs`); bench do modo zumbi (`tools/bench/bench.mjs`, Vila, rodada 10) ≤ +10% |
| **P3b** Cães e chefes | `zBuildDog` e os chefes (Vigia, Foguista, Diretor, Carniceiro, Tanque) no mesmo pipeline | `zumbi_14..18`; `tests/campanha-vigia.test.mjs`, `tests/campanha-foguista.test.mjs`, `tests/campanha-chefes-base.test.mjs` |
| **P3c** Nogueira e alvos do Campo | `CAMP_NPC.cabo.monta` passa a ser um avatar (preset fixo "farda da 3ª Cia", código compacto constante) vestido no `playerModel` como os bots (`avtVestir`), sem o boneco de cápsulas; alvos do Campo idem (preset "alvo" em laranja de segurança) | `zumbi_nogueira`, `campo_olho_0`; `tests/escolta-vila.test.mjs`, `tests/campo-tiro.test.mjs` |
| **P3d** Interativos e pickups | Máquinas, Caixa, Pack-a-Punch e power-ups em voxel u/4 ou caixas múltiplas de u/2 com textura em pixel; o emissivo de cada interativo vem da paleta de acento | `mapa_vila_item_*`, `mapa_sanatorio_item_*`; `tests/interativos-zumbi.test.mjs`, `tests/interativos-maquinas.test.mjs`, `tests/terminais-zumbi.test.mjs` e `tools/itens/auditoria.mjs` sem erro novo |

Depende do P1a só pela interface (`bake`, `meshCubos`, `rng` de `js/avatar/nucleo.js`). O P3 não edita `nucleo.js`. Se precisar de algo novo lá, pede ao P1.

### P4: Luz, pós-processamento e efeitos

**Regiões:** `applyQuality`, as linhas de luz do `buildMap` (de `scene.background` até `visMap(M)`), as chaves de luz de `MAPS.*` (`sky`, `skyTop`, `cloudC`, `fog`, `fogC`, `sun`, `sunI`, `sunC`, `hemi`, `hemiC`, `exposure`), `visMap`/`visApply`/`visFogC`/`VIS`, `VMLUZ`/`VM_ENV`, luzes globais (`hemi`, `sun`, `flashLight`), `composer`/`gradePass`/`bloomPass`/`BLOOM0`/`g01*`/`posLeve`/`gradeMedio`, `renderScene` (só a parte do pós), e efeitos: `fxSprite`, `addFx`, `puff`, `sparks`, `impact`, `decals`, `bloodSplat`/`bloods`, `muzzleFlash`/`MFLASH_C`/`vmFlash`, `boomFx`, `zBoomFx`, `explodeHE` (visual), `startSmoke`/`startFire` (visual), `w19Capsula`, `ctImpacto`, `nameSprite` (interface 3D).

| Sub | Trabalho | Aceite específico |
|---|---|---|
| **P4a** Luz por clima | `buildMap`/`visMap` leem o clima de `CLIMA_MAPA` e os ajustes de ±10% ficam nas chaves de luz de cada `MAPS.*`; `envMapIntensity` único por `REFLEXO`; `VMLUZ` derivada do clima do mapa | `bonecos_*_frente` com o contraste da 2.7 (luminância média de um retângulo no tronco de cada boneco contra a de um retângulo do fundo logo ao lado, medida na imagem); `mapa_*_hud` |
| **P4b** Pós | `gradePass` com `POS.pvp` e `POS.zumbi`; Médio com a mesma cor do Alto (a mesma conta de cor no `gradeMedio` barato ou nos materiais); bloom só acima de 0,9 | par Médio × Alto de `mapa_arena_olho_0` e `mapa_vila_olho_0` com diferença média ≤ 3%; `tests/carga-acoes.test.mjs` (nenhum programa novo); bench Alto ≤ +10% |
| **P4c** Efeitos em voxel | Pool de cubos instanciados por família (faísca, lasca, sangue, fogo da explosão), cartões em pixel para fumaça, fogo e clarão, decalques em pixel (marca de tiro e sangue), explosão sem esfera; tudo criado no aquecimento (`warmUp`) | vistas `efeito_*`; `tests/carga-acoes.test.mjs` (o tiro, a faca e a granada que explode não compilam nada depois do aquecimento); draw calls dos efeitos ≤ hoje |
| **P4d** Interface 3D | `nameSprite` e marcadores pela 2.10 | `bonecos_*` e `campo_*`; `tests/espectador-hud.test.mjs`, `tests/telas-placar.test.mjs`, `tests/teclas-dicas.test.mjs` |

### Prioridade

1. **P1a + P1b + P1c** (é o que o jogador chama de "estranho").
2. **P3a + P3c** (zumbis e NPC na mesma língua dos bonecos).
3. **P2a + P2b** (mundo em pixel na mesma grade e com a paleta).
4. **P4a + P4b** (clima por mapa e pós que segura a paleta).
5. **P1d, P1e, P1f, P2c, P2d, P3b, P3d, P4c, P4d** (acabamento).

### Como conferir as regras de paleta e de grade

- **Paleta:** `tests/estilo-paleta.test.mjs` (P2b) lê `MAPS` pela página (`window.__T.MAPS`) e as tabelas de cor e confere os `LIMITES` de `js/estilo.js`. Acentos de jogabilidade ficam numa lista de exceção dentro do teste, com o motivo.
- **Grade:** `tests/estilo-avatar.test.mjs` (P1a) roda `gerarPartes` em node e mede a menor aresta de cubo por parte. O P3a acrescenta o mesmo teste para os moldes de zumbi.
- **Material:** `grep -c MeshPhongMaterial index.html` termina em 0 (P2d e P3).
- **Visual:** `compara.mjs`, com o diretor de arte olhando as vistas listadas em cada pacote.
