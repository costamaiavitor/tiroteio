// zumbi-pro: ajuda dos testes das missões do mapa (sem testes próprios: pode ser importado)
// leva a partida até o começo da etapa `alvo` cumprindo as anteriores com campForca (como objetivos-rodadas)
export const ate = (T, alvo) => {
  const p = T.S.players.get('h'); p.dwEnd = 1e12;
  const rodada = () => { if (T.Z.phase !== 'round') { T.Z.phaseEnd = window.__simNow; T.sim(.05); } };
  const acaba = () => { T.Z.toSpawn = 0; T.Z.zs.clear(); T.sim(.1); };
  const pronta = () => Object.values(T.CAMP.obj).length && Object.values(T.CAMP.obj).every(O => O.st === 'feito'); // a etapa de um teste anterior já cumprida: recomeça
  if (T.CAMP_ATOS[T.CAMP.et]?.id !== alvo || pronta()) { T.S.st = { ...T.S.st, zmode: 'campanha', zdiff: 1 }; T.broadcast({ t: 'match', st: T.S.st }); T.srvStartMatch(); T.sim(.1); rodada(); }
  for (let k = 0; k < 40; k++) {
    const A = T.CAMP_ATOS[T.CAMP.et]; if (A?.id === alvo) return true;
    if (A && !A.pausa) for (const id of A.objs) if (T.CAMP.obj[id] && T.CAMP.obj[id].st !== 'feito') T.campForca(id);
    acaba(); rodada();
  }
  return false;
};

