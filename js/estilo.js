// Fichas do estilo visual do Dan Gun ("Voxel Tático"): a fonte única dos números de docs/overhaul/estilo-visual.md.
// Só dados, sem dependência nenhuma: pode ser importado pelo index.html, pelos Workers (js/avatar/*) e pelas ferramentas (node).
// Quem mudar um número aqui muda o estilo do jogo inteiro: mude o documento junto e rode tools/arte/capturas.mjs antes e depois.
// Cores em sRGB (0xRRGGBB), como o resto do jogo.

// ---------- 1. a grade ----------
// u = 1/64 m. Todo voxel e todo texel do jogo é u vezes uma potência de 2 (tabela VOXEL). Um modelo usa UM tamanho por nível de detalhe.
export const U = 1 / 64;
export const VOXEL = {
  arma1p: U / 8,       // arma na mão, primeira pessoa (hoje VX.passo / VX2.p1 = 2,2 mm)
  braco1p: U / 8,      // braços da primeira pessoa (hoje VXB.passo = 1,6 mm; ver o pacote P1e)
  arma3pPerto: U / 4,  // arma na mão dos outros até 6 m (hoje VX2.p3 = 4,5 mm)
  arma3pLonge: U / 2,  // arma na mão dos outros além de 6 m / gráfico Baixo
  pickup: U / 4,       // itens no chão, power-ups, ícones 3D
  boneco: [U / 2, U, 2 * U], // jogadores, bots, NPCs, zumbis e cães: L0 (lobby e até 6 m), L1 (6 a 18 m), L2 (além de 18 m)
  prop: U / 2,         // objetos de cenário pequenos (até ~1 m): rádio, garrafa, máquina, placa
  particula: [U / 2, 2 * U], // menor e maior cubo de partícula
};
export const LOD_M = [6, 18];               // distâncias (m) de troca L0 -> L1 -> L2 (hoje AVT.FINO_D e AVT.MEIO_D)
export const TRI_BONECO = [150000, 36000, 9000]; // teto de triângulos por boneco em cada nível (medido: operador 139k / 34k / 8k na grade nova)

// texturas do mundo: 64 px por metro (1 texel = u), 256 px = 4 m de ladrilho; ampliação Nearest (o pixel aparece), redução com mipmap
export const TEXEL_POR_M = 64;
export const LADRILHO_M = 256 / TEXEL_POR_M;  // 4 m (hoje TEXS varia de 1,5 a 4 m)

// ---------- 2. ruído e AO ----------
export const RUIDO = {
  jitVoxel: .012,      // variação de luminância por voxel (±), roupa e pele (hoje NIVEIS.f.jit = .035, BRACO.jit = .035)
  jitPele: .008,
  manchaMinVox: 4,     // camuflagem, xadrez e manchas: a menor mancha tem 4 voxels do nível L0 de lado
  aoVoxel: .6,         // força da oclusão por vértice (meshCubos aoK) para TODO modelo em voxel
  texRampa: [4, 6],    // tons por material numa textura do mundo (mínimo, máximo)
  texVarGrande: .06,   // variação de luminância das manchas grandes (>= 16 px) numa textura do mundo
};

// ---------- 3. proporções do boneco (metros, sem chapéu nem sola) ----------
export const CORPO = {
  altura: 1.80, cabecaAlt: .255, cabecaLarg: .19, cabecaFundo: .22, pescocoLarg: .12,
  ombros: .50, peito: .36, cintura: .30, quadril: .34, entreperna: .86,
  braco: .30, antebraco: .27, maoComp: .20, maoLarg: .10, // mão 10% maior que a real: lê na distância e segura a arma em voxel
  quadrilArt: .92, coxa: .43, canela: .41, tornozelo: .08, // altura da articulação do quadril = coxa + canela + tornozelo peComp: .29, peLarg: .11, peAlt: .10,
  pesDistancia: .30, pesAbertura: .17, // entre os tornozelos parado (m) e giro máximo da ponta do pé para fora (rad, ~10°)
  olhoVox: [2, 3],     // olho em L0: 2 x 3 voxels (largura x altura), com 1 voxel de brilho; sobrancelha 1 voxel de altura
};

// ---------- 4. paleta ----------
// Limites (HSL do sRGB): mundo com saturação <= .45 e luminosidade .18-.80; acentos de jogabilidade (time, interativo, perigo) .55-.80 de
// saturação; neve até .92 de luminosidade; nada mais escuro que 0x1a1a1c fora de buraco/sombra.
export const LIMITES = { mundoSat: .45, mundoL: [.18, .80], acentoSat: [.55, .80], neveL: .92, minimo: 0x1a1a1c };
// rampa de um material: sombra = base x .78 puxada 4° para o frio; luz = base x 1.10 puxada para o quente; realce só em metal/vidro
export const RAMPA = { sombra: .78, luz: 1.10, giroFrio: 4 };
export const PALETA = {
  reboco: { creme: 0xd9c49a, branco: 0xd2ccbe, ocre: 0xc4a272, terracota: 0xb8714e, verdeAgua: 0x8fb3a0, azulColonial: 0x6f8fa8, rosa: 0xc98a86 },
  concreto: { claro: 0xa8a49a, escuro: 0x7e7b73 },
  tijolo: { base: 0xa05a44, escuro: 0x74402f, junta: 0xc9b8a0 },
  pedra: { clara: 0x8e8a80, escura: 0x6e6a62 },
  madeira: { clara: 0xa67c52, media: 0x7a5536, escura: 0x4e3424 },
  metalPintado: { oliva: 0x56603e, cinza: 0x6e767e, azul: 0x3f6a8e, vermelho: 0x8e4a3e },
  metalNu: { aco: 0x8a9096, ferrugem: 0x84523a, latao: 0xa88a4e },
  terreno: { grama: 0x6e8a45, gramaSeca: 0x8f8e52, terra: 0x8a6f4e, areia: 0xd2b88a, asfalto: 0x5e5e5c, neve: 0xe2e8ec, lama: 0x5a4a36 },
  folha: { verde: 0x4e6e36, escura: 0x3a5a2c, seca: 0x84693a },
  tecido: { oliva: 0x5a5f3e, caqui: 0xa08f68, marinho: 0x2a3448, preto: 0x2e3033, cinza: 0x5d6066, jeans: 0x3e5470, vinho: 0x7e3a32 },
  acento: { alerta: 0xd9a52a, toldo: [0xa0543f, 0x4e7090, 0x5a7a48, 0xa88a48, 0x6e4e6e] }, // alerta: faixa de perigo/sinalização (acento); toldo: os 5 toldos (AWN) já dentro do limite do mundo
  zumbi: { pele: [0x8a9a78, 0x7c8a6c, 0x9a9484, 0x6f7a62], sangue: 0x5a1810, roupa: [0x4e4034, 0x3f4a55, 0x5a5a4c, 0x5c3f3a] },
  sangue: { fresco: 0x7a0e0e, seco: 0x4a0606 },
  fogo: [0xffd27a, 0xff8a2a, 0xb8401a], fumaca: [0x8a8a86, 0x5a5a58], toxico: 0x7aff3a,
  emissivo: { lampada: 0xffc870, luar: 0xa9b8dc, tela: 0x7fd0ff, perigo: 0xff4a2a },
};
// times: a cor do time vai na braçadeira em voxel dos dois braços, numa faixa no ombro/capacete e no nome; nada mais no boneco é saturado
export const TIME = { t: { base: 0xe0a030, sombra: 0xa8741c, nome: 'Ataque' }, ct: { base: 0x4a90e2, sombra: 0x2f64a8, nome: 'Defesa' } };
export const MATA_MATA = [0xd44535, 0x3985d0, 0x34b253, 0xdaaf2f, 0x974acf, 0xdd762c, 0x2bab9a, 0xd85a99]; // mesma luminosidade, saturação ~.6 (hoje COLORS)

// ---------- 5. materiais ----------
// Um modelo de luz: MeshStandardMaterial no Médio/Alto e MeshLambertMaterial no Baixo, com a mesma cor e o mesmo mapa. Sem Phong, sem Toon.
// MeshBasic só para céu, efeito aditivo, decalque, nome/ícone e emissor.
export const ASPEREZA = { pele: .8, tecido: .9, couro: .7, madeira: .8, reboco: .95, concreto: .9, tijolo: .9, pedra: .92, terreno: .96,
  metalPintado: .55, metalNu: .4, plastico: .5, vidro: .1, borracha: .85 };
export const METALICO = { metalNu: .6, latao: .7 }; // o resto é 0
export const REFLEXO = { dia: .35, noite: .15 }; // envMapIntensity do mundo E dos bonecos (hoje avatar .6, paredes .32/.18)

// ---------- 6. luz por clima ----------
// sol: cor, intensidade; ceu/chao: hemisfério; exp: exposição (ACES); nevoa: [início, fim] em m. Os mapas escolhem um clima e ajustam ±10%.
export const CLIMA = {
  diaClaro: { sol: [0xfff1d6, 2.4], ceu: [0xcfe3ff, 1.2], chao: 0x6b5a45, exp: 1.0, nevoa: [60, 170] },
  arido: { sol: [0xffe3b8, 2.6], ceu: [0xd8e4f0, 1.1], chao: 0x9a7a52, exp: .95, nevoa: [70, 210] },
  nublado: { sol: [0xe8eef5, 1.6], ceu: [0xc8d0da, 1.6], chao: 0x5a5e62, exp: 1.05, nevoa: [30, 100] },
  neve: { sol: [0xf4f8ff, 1.8], ceu: [0xd8e6f4, 1.3], chao: 0xb8c4d0, exp: .9, nevoa: [40, 170] },
  noiteLuar: { sol: [0xa9b8dc, .9], ceu: [0x8090b8, .9], chao: 0x2a2a30, exp: 1.05, nevoa: [20, 125] },
  noiteTerror: { sol: [0x9fb4ff, .5], ceu: [0x8090b8, .6], chao: 0x2a2a30, exp: 1.3, nevoa: [8, 52] },
};
export const CLIMA_MAPA = { arena: 'diaClaro', favela: 'diaClaro', campo: 'diaClaro', dust: 'arido', duna: 'arido', miragem: 'arido', vilarejo: 'arido',
  armazem: 'nublado', neve: 'neve', vila: 'noiteLuar', sanatorio: 'noiteTerror' };

// ---------- 7. pós ----------
// PvP: sem aberração cromática e grão quase zero (borram o pixel); o clima vem da luz e da névoa, não da correção de cor.
export const POS = { pvp: { ca: 0, gr: .006, vig: .12, sat: 1, sc: .2 }, zumbi: { ca: .01, gr: .02, vig: .25 }, bloomLimiar: .9 };

// ---------- 8. orçamento ----------
export const ORCAMENTO = { quadro: 1.10, drawCalls: 1.10, programasNovosNaPartida: 0 }; // em relação ao "antes" de cada pacote
