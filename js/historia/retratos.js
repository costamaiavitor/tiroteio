// Retratos em blocos (24×24) da caixa de diálogo, desenhados por código a partir de uma descrição curta de cada personagem.
export const CARAS = {
  Dan: { pele: '#c98a62', cab: '#2e1f17', estilo: 'curto', roupa: '#d08a22', bone: '#1f2a3a' }, Daniela: { pele: '#c98a62', cab: '#2e1f17', estilo: 'longo', roupa: '#d08a22', bone: '#1f2a3a' },
  Célia: { pele: '#e3b898', cab: '#cfd2d8', estilo: 'coque', roupa: '#c9a7ff', velha: 1, cor: '#c9a7ff' }, 'Dona Zuleide': { pele: '#a8714e', cab: '#8d8d92', estilo: 'coque', roupa: '#b8504a', velha: 1, cor: '#ff9d86' },
  Rocha: { pele: '#8f5b3e', cab: '#1d1a1a', estilo: 'curto', roupa: '#39434a', bone: '#22292e', cicatriz: 1, cor: '#9fc3d6' }, 'Seu Galdino': { pele: '#bb8258', cab: '#6c6660', estilo: 'calvo', roupa: '#2f4a6a', bigode: 1, velha: 1, cor: '#8fb8e8' },
  Coruja: { pele: '#d2a07c', cab: '#d8d2c4', estilo: 'curto', roupa: '#4a5562', cor: '#bcd3e6' }, Marreta: { pele: '#7a4a31', cab: '#141212', estilo: 'calvo', roupa: '#7a3127', barba: 1, cor: '#ff8d75' }, Vespa: { pele: '#c68d63', cab: '#1c1a16', estilo: 'longo', roupa: '#b99a1c', cor: '#f0d34a' }, Faísca: { pele: '#b57a54', cab: '#a8431e', estilo: 'espetado', roupa: '#8a4a1c', cor: '#ffad5e' },
  Pardal: { pele: '#d9ab86', cab: '#7b5634', estilo: 'espetado', roupa: '#5d7a4c', cor: '#a9d48d' }, Boto: { pele: '#8a5a3c', cab: '#1a1716', estilo: 'curto', roupa: '#37698c', largo: 1, cor: '#79bfe8' },
  Abenhata: { pele: '#ecd9c6', cab: '#f0ead2', estilo: 'curto', roupa: '#e8dfc8', fixo: 1, cor: '#f3e6b0' }, 'Madame Vidro': { pele: '#dbb79c', cab: '#4a2a4a', estilo: 'coque', roupa: '#e6e6ea', oculos: 1, cor: '#d5a3dd' }, Prata: { pele: '#b98964', cab: '#26262a', estilo: 'calvo', roupa: '#b8c0c8', cor: '#d3dbe2' }, Pratinha: { pele: '#b98964', cab: '#26262a', estilo: 'calvo', roupa: '#98a2ac', cor: '#d3dbe2' },
  Dentinho: { pele: '#a86f48', cab: '#231a14', estilo: 'curto', roupa: '#5b2d3b', dente: 1, cor: '#ffcf6b' }, Lia: { pele: '#b77d57', cab: '#3b241a', estilo: 'maria', roupa: '#e0a83a', nariz: 1, cor: '#ffc9b0' }, 'Seu Tonico': { pele: '#b98058', cab: '#cfcac2', estilo: 'curto', roupa: '#f0ece2', bigode: 1, velha: 1, cor: '#eadfc4' },
  'Mãe Joana': { pele: '#6b4229', cab: '#e8a33d', estilo: 'turbante', roupa: '#2f8a6a', velha: 1, cor: '#7fd6b5' }, 'Dona Graça': { pele: '#8c5a3a', cab: '#2a1c16', estilo: 'coque', roupa: '#e9eef0', cor: '#bfe3ea' }, Pipoca: { pele: '#925f3e', cab: '#1f1713', estilo: 'espetado', roupa: '#d9502e', cor: '#ff9c78' }, Bia: { pele: '#a8714e', cab: '#5a2f8a', estilo: 'longo', roupa: '#33333b', cor: '#c59cff' },
  Juninho: { pele: '#c48a60', cab: '#3a2718', estilo: 'curto', roupa: '#3a8ac0', cor: '#8fd0f2' }, Ferrugem: { pele: '#e0b08c', cab: '#b8552a', estilo: 'espetado', roupa: '#3a3a40', cor: '#ffa679' }, Lisandra: { pele: '#e6c4a8', cab: '#b9bcc4', estilo: 'longo', roupa: '#17181c', velha: 1, cor: '#dadde4' }, Nogueira: { pele: '#b98a64', cab: '#2c2620', estilo: 'curto', roupa: '#56603c', cor: '#b9c48f' },
  Agente: { pele: '#a8714e', cab: '#1d1a1a', estilo: 'curto', roupa: '#2b2b30', cor: '#c3cbd3' }, Caíque: { pele: '#c48a60', cab: '#3a2718', estilo: 'espetado', roupa: '#5b7a3a', cor: '#b4dc8e' }, 'Seu Tonhão': { pele: '#b98058', cab: '#4a3626', estilo: 'calvo', roupa: '#7b6a4a', barba: 1, largo: 1, cor: '#d9c39a' }, Léo: { pele: '#7a4a31', cab: '#17120f', estilo: 'curto', roupa: '#d9702e', cor: '#ffb487' },
  Capanga: { pele: '#b07b55', cab: '#1d1917', estilo: 'curto', roupa: '#2b2b30', cor: '#e0c27a' }, 'Homem de terno': { pele: '#c79a78', cab: '#3a322c', estilo: 'curto', roupa: '#23252b', oculos: 1, cor: '#b5bcc6' }, Morador: { pele: '#b98058', cab: '#4a3626', estilo: 'curto', roupa: '#7b6a4a', cor: '#d8c9a4' },
};
let eu = null; export function minhaCara(c) { eu = c; } // cores escolhidas na ficha
export const corDe = q => CARAS[q]?.cor || '';
export function retrato(cv, quem) {
  const c = (quem === 'Dan' || quem === 'Daniela' || quem === eu?.nome) && eu ? { ...CARAS.Dan, ...eu } : CARAS[quem] || CARAS[quem.replace(/^(Senhora|Sr\.|Agente) /, '')] || null, g = cv.getContext('2d'), R = (cor, x, y, w, h) => { g.fillStyle = cor; g.fillRect(x, y, w, h); };
  g.clearRect(0, 0, 24, 24); R('#1b1f25', 0, 0, 24, 24); R('#232830', 0, 0, 24, 5);
  if (!c) { R('#3a414b', 6, 8, 12, 3); for (let i = 0; i < 5; i++) R('#ffb020', 6 + i * 3, 14 - (i % 3) * 2, 2, 4 + (i % 3) * 3); return; } // rádio ou voz sem rosto
  const L = c.largo ? 2 : 0; R(c.roupa, 4 - L, 18, 16 + 2 * L, 6); R('rgba(0,0,0,.22)', 4 - L, 18, 3, 6); R(c.pele, 10, 16, 4, 3); R('rgba(0,0,0,.2)', 10, 17, 4, 1);
  if (['longo', 'maria'].includes(c.estilo)) { R(c.cab, 5, 6, 14, 12); if (c.estilo === 'maria') { R(c.cab, 2, 8, 3, 6); R(c.cab, 19, 8, 3, 6); } }
  R(c.pele, 7 - L / 2, 6, 10 + L, 11); R('rgba(0,0,0,.12)', 7 - L / 2, 6, 2, 11);
  if (c.estilo !== 'calvo') { R(c.cab, 6, 4, 12, 4); R(c.cab, 6, 7, 1, 4); R(c.cab, 17, 7, 1, 4); }
  if (c.estilo === 'coque') R(c.cab, 9, 1, 6, 3); if (c.estilo === 'espetado') for (const x of [6, 9, 12, 15]) R(c.cab, x, 2, 2, 3); if (c.estilo === 'turbante') { R(c.cab, 5, 2, 14, 6); R('#d0502e', 5, 4, 14, 1); }
  if (c.bone) { R(c.bone, 6, 3, 12, 4); R(c.bone, 4, 6, 10, 1); }
  R('#f6f2ea', 9, 10, 2, 2); R('#f6f2ea', 13, 10, 2, 2); R(c.olho || '#1c1512', c.fixo ? 9 : 10, 10, c.fixo ? 2 : 1, 2); R(c.olho || '#1c1512', c.fixo ? 13 : 13, 10, c.fixo ? 2 : 1, 2); if (c.fixo) { R('#fff', 9, 10, 1, 1); R('#fff', 13, 10, 1, 1); }
  R('rgba(0,0,0,.18)', 11, 12, 2, 2); R('#7a3b32', 10, 15, 4, 1); if (c.dente) R('#ffcf3a', 12, 15, 1, 1); if (c.nariz) R('#d8483a', 11, 12, 2, 2);
  if (c.velha) { R('rgba(0,0,0,.16)', 8, 13, 1, 2); R('rgba(0,0,0,.16)', 15, 13, 1, 2); } if (c.bigode) R(c.cab === '#cfcac2' ? '#cfcac2' : '#4a4038', 9, 14, 6, 1); if (c.barba) { R(c.cab, 7, 14, 10, 3); R('#7a3b32', 10, 15, 4, 1); }
  if (c.oculos) { R('#20242a', 8, 9, 4, 4); R('#20242a', 12, 9, 4, 4); R('#bfe3ea', 9, 10, 2, 2); R('#bfe3ea', 13, 10, 2, 2); } if (c.cicatriz) R('#5e3422', 14, 15, 1, 2);
}
