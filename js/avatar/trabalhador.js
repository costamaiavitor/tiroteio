// Worker dos avatares: recebe { id, cod, nivel } (código compacto, já validado no jogo) e devolve as peças assadas
// (arrays transferidos, sem cópia). O index.html cria este Worker por um blob (a CSP só aceita worker-src blob:) que importa
// este arquivo com import() e guarda em self.__q os pedidos que chegam antes de o módulo carregar.
// { id, tipo: 'braco', cod, vx, bones, bm, pose }: braços da primeira pessoa com o boneco (braco.js): devolve um arquivo 'VXB3'.
import { gerarPartes, decodificar } from './avatar.js';
import { gerarBraco } from './braco.js';
function tratar(d) {
  const { id, cod, nivel } = d;
  if (d.tipo === 'braco') {
    try { const r = gerarBraco(decodificar(cod), { vx: d.vx, bones: d.bones, bm: d.bm, pose: d.pose }); postMessage({ id, r }, [r.buf]); }
    catch (err) { postMessage({ id, err: String(err && err.stack || err) }); }
    return;
  }
  try { const r = gerarPartes(decodificar(cod), nivel); postMessage({ id, r }, r.tr); }
  catch (err) { postMessage({ id, err: String(err && err.stack || err) }); }
}
onmessage = e => tratar(e.data);
for (const d of self.__q || []) tratar(d);
self.__q = null;
postMessage({ pronto: true });
