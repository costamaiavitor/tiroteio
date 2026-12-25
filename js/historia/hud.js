// HUD do modo história: objetivo, legendas, aviso de tecla, diálogo, escolha, nota, relógio, barras e os cartões animados do §10.4.
// Só desenha e guarda o que está na tela. Quem decide é o motor. O tempo vem do tick (relógio do jogo).
import { HIST } from '../../historia_config.js';
import { tempoLegenda } from './texto.js';
import { retrato } from './retratos.js';

const CSS = `
#hud.hist:not(.histR) :is(#top,#feed,#money,#zround,#zpts,#zteam,#zinfo,#zobj,#zrem,#zstreak,#zperks,#zpw,#msum,#drep){display:none!important}#hud.hist #room,#hud.histC :is(#hp,#hpbar,#slots,#ammo,#xhair),#hs.cena :is(#hsObj,#hsRel,#hsBar,#hsUso,#hsMira){display:none!important}#hud.histV :is(#slots,#ammo,#xhair){display:none!important}body:has(#pause:not(.hidden)) #hsObj{visibility:hidden}
body:has(#pause:not(.hidden)) #hs :is(#hsEsc,#hsDlg,#hsNota){visibility:hidden}
#hs{position:fixed;inset:0;z-index:30;pointer-events:none;font-family:var(--ds-f-ui);color:var(--ds-tx);text-shadow:var(--ds-sh-txt);--k:1;--hsc:var(--ds-acc)}
#hs *{box-sizing:border-box}#hsVoz{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}#hs.dalt{--ds-bad:#4fb3ff;--ds-bad-hi:#9ad3ff;--ds-warn:#ffd84d;--ds-ok:#ffd84d}body.hsFl #flashov{background:#30343a!important;transition:opacity .6s}body:is(.hsFl,.hsRz) #lowhp.on{animation:none}#hs .hsh{display:none!important}
#hs.z{--hsc:#ff8a7c}#hs.z :is(#hsObj,#hsRel,#hsUso){background:rgba(7,8,10,.88)}#hs.lilas{--hsc:#c9a7ff}
.hs-ch{clip-path:polygon(var(--ds-chamfer) 0,100% 0,100% calc(100% - var(--ds-chamfer)),calc(100% - var(--ds-chamfer)) 100%,0 100%,0 var(--ds-chamfer))}
#hsObj{position:absolute;left:24px;top:22px;max-width:min(380px,40vw);padding:10px 16px 11px 14px;background:var(--ds-glass);border-left:3px solid var(--hsc)}
#hsObj small{display:block;font-size:calc(15px*var(--e,1));font-weight:700;letter-spacing:.16em;color:var(--hsc)}#hsObj p{margin:2px 0 0;font-size:calc(17px*var(--e,1));line-height:1.25;font-weight:600}
#hsObj .lug{color:var(--ds-tx2);font-size:calc(15px*var(--e,1));font-weight:600}#hsObj ul{margin:6px 0 0;padding:0;list-style:none;font-size:calc(15px*var(--e,1));color:var(--ds-tx2)}#hsObj li.ok{color:var(--ds-ok)}#hsObj li.ok::before{content:'✓ '}#hsObj li:not(.ok)::before{content:'– '}
#hsObj.novo{animation:hsIn .45s var(--ds-ease-out)}@keyframes hsIn{from{transform:translateX(-26px);opacity:0}}
#hsRel{position:absolute;left:50%;top:18px;transform:translateX(-50%);text-align:center;padding:4px 18px 2px;background:var(--ds-glass);font-family:var(--ds-f-display);font-size:calc(38px*var(--e,1));line-height:1;letter-spacing:.04em}
#hsRel small{display:block;font:700 calc(15px*var(--e,1)) var(--ds-f-ui);letter-spacing:.14em;color:var(--ds-tx2)}#hsRel.fim{color:var(--ds-bad-hi);background:rgba(7,8,10,.9);box-shadow:inset 0 -3px 0 var(--ds-bad-hi)}
#hsBar{position:absolute;left:50%;top:92px;transform:translateX(-50%);display:flex;flex-direction:column;gap:8px;align-items:center}
.hsb{width:min(340px,60vw);padding:4px 10px;background:rgba(7,8,10,.72)}.hsb b{display:flex;justify-content:space-between;font-size:calc(15px*var(--e,1));letter-spacing:.08em}.hsb i{display:block;height:8px;background:rgba(0,0,0,.6);box-shadow:inset 0 0 0 1px var(--ds-line-hi)}.hsb i u{display:block;height:100%;background:var(--c,var(--hsc));transform-origin:0 50%;transform:scaleX(var(--f,1))}
#hsUso{position:absolute;left:50%;top:54%;transform:translateX(-50%);padding:7px 16px 6px;background:var(--ds-glass-hi);font-size:calc(18px*var(--e,1));font-weight:700;white-space:nowrap}
#hsUso .kc,.hsk{display:inline-flex;align-items:center;justify-content:center;min-width:1.7em;height:1.7em;padding:0 .45em;margin-right:.35em;border-radius:4px;background:#eef0f2;color:#101215;text-shadow:none;font-weight:700}
#hsUso i{display:block;height:4px;margin-top:5px;background:var(--hsc);transform-origin:0 50%;transform:scaleX(var(--f,0))}
#hsLeg{position:absolute;left:50%;bottom:150px;transform:translateX(-50%);width:min(760px,86vw);text-align:center;font-size:calc(20px*var(--k)*var(--e,1));line-height:1.3;font-weight:600}
#hsLeg span{display:inline-block;padding:6px 16px 7px;background:rgba(4,5,7,.78)}#hsLeg b{color:var(--c,var(--hsc));letter-spacing:.05em}
#hsSom{position:absolute;right:24px;bottom:190px;display:flex;flex-direction:column;gap:5px;align-items:flex-end;font-size:calc(16px*var(--k)*var(--e,1));font-weight:600}
#hsSom span{padding:3px 11px;background:rgba(4,5,7,.74);color:#dfe5ea}
#hsMira{position:absolute;left:50%;top:44%;width:0;height:0}#hsMira i{position:absolute;left:-13px;top:-34px;width:26px;height:26px;border:2px solid #fff;transform:rotate(45deg);overflow:hidden;background:rgba(0,0,0,.35)}#hsMira i::after{content:'';position:absolute;left:0;right:0;bottom:0;height:calc(var(--f,0)*100%);background:var(--ds-warn)}#hsMira.v i{border-color:var(--ds-bad)}#hsMira.v i::after{background:var(--ds-bad)}
#hsMira b{position:absolute;top:0;left:-90px;width:180px;text-align:center;font-size:calc(15px*var(--e,1));letter-spacing:.1em}
#hsDlg{position:absolute;left:50%;bottom:34px;transform:translateX(-50%);width:min(820px,calc(100vw - 40px));min-height:142px;display:flex;gap:18px;padding:16px 22px 14px 16px;background:var(--ds-glass-hi);border-top:2px solid var(--c,var(--hsc));pointer-events:auto}
#hsDlg canvas{flex:none;width:108px;height:108px;image-rendering:pixelated;background:#15181c}
#hsDlg .n{font-family:var(--ds-f-display);font-size:calc(26px*var(--e,1));line-height:1;letter-spacing:.06em;color:var(--c,var(--hsc));text-transform:uppercase}#hsDlg .t{margin:5px 0 0;font-size:calc(21px*var(--k)*var(--e,1));line-height:1.3;font-weight:600;min-height:2.6em}
#hsDlg .av{position:absolute;right:16px;bottom:8px;font-size:calc(15px*var(--e,1));color:var(--ds-tx2)}
#hsEsc{position:absolute;left:50%;bottom:196px;transform:translateX(-50%);width:min(720px,calc(100vw - 40px));display:flex;flex-direction:column;gap:7px;pointer-events:auto}
#hsEsc p{margin:0 0 3px;font-size:calc(19px*var(--e,1));font-weight:700}#hsEsc button{display:flex;align-items:center;text-align:left;padding:9px 14px;border:0;background:var(--ds-glass-hi);color:var(--ds-tx);font:600 calc(18px*var(--k)*var(--e,1)) var(--ds-f-ui);box-shadow:inset 3px 0 0 transparent;cursor:pointer}
#hsEsc .rd{align-self:flex-end;margin:0;padding:3px 12px;background:var(--ds-glass-hi);font-size:calc(15px*var(--e,1))}#hsEsc button[aria-checked=true]{background:#2a2414;box-shadow:inset 3px 0 0 var(--hsc),inset 0 0 0 1px var(--hsc)}#hsEsc button .hsk{flex:none}#hsEsc .rl{height:4px;background:var(--hsc);transform-origin:0 50%;transform:scaleX(var(--f,1))}
#hsNota{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) rotate(-.6deg);width:min(520px,calc(100vw - 40px));max-height:76vh;overflow:auto;padding:26px 30px 20px;background:#e9dcbf;color:#2b2117;text-shadow:none;box-shadow:var(--ds-sh-2);font-size:calc(20px*var(--k)*var(--e,1));line-height:1.4;font-weight:600;pointer-events:auto;white-space:pre-line}
#hsNota small{display:block;margin-bottom:8px;font-weight:700;letter-spacing:.14em;color:#7a5a24}#hsNota footer{margin-top:14px;font-size:calc(15px*var(--e,1));color:#6b5a40}
#hsCart{position:absolute;right:24px;top:120px;display:flex;flex-direction:column;gap:8px;align-items:flex-end}
.hsc{position:relative;max-width:330px;padding:10px 16px;background:#e9dcbf;color:#2b2117;text-shadow:none;font-weight:600;font-size:calc(16px*var(--e,1));line-height:1.25;box-shadow:var(--ds-sh-1);animation:hsPag .5s var(--ds-ease-out)}.hsc small{display:block;font-size:calc(15px*var(--e,1));letter-spacing:.14em;font-weight:700;color:#7a4c06}
.hsc.salvo{padding:4px 11px;background:rgba(7,8,10,.6);opacity:.85}.hsc.salvo small{color:#d8c9a4;letter-spacing:.08em}.hsc.salvo b{display:none}
.hsc.pista b{background:linear-gradient(#96600a,#96600a) no-repeat 0 100%/0 2px;animation:hsRisca 1.2s .2s forwards}@keyframes hsRisca{to{background-size:100% 2px}}@keyframes hsPag{from{transform:perspective(500px) rotateY(-80deg);transform-origin:100% 50%;opacity:0}}
#hsFx{position:absolute;inset:0;background:radial-gradient(ellipse at center,transparent 32%,var(--v,#000) 118%);opacity:var(--o,0)}#hsPreto{position:absolute;inset:0;background:#000;opacity:0}
.hsfx{position:absolute;left:0;right:0;height:11vh;background:#000;transition:transform .45s var(--ds-ease-io)}.hsfx.a{top:0;transform:translateY(-101%)}.hsfx.b{bottom:0;transform:translateY(101%)}#hs.cena .hsfx{transform:none}
#hsPula{position:absolute;right:26px;bottom:calc(11vh + 16px);display:flex;align-items:center;gap:9px;font-size:calc(15px*var(--e,1));font-weight:700}#hsPula svg{width:30px;height:30px;transform:rotate(-90deg)}#hsPula circle{fill:none;stroke-width:4;stroke:rgba(255,255,255,.25)}#hsPula circle+circle{stroke:var(--hsc);stroke-dasharray:75.4;stroke-dashoffset:calc(75.4*(1 - var(--f,0)))}
#hsMeio{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 30px}
#hsMeio h1{margin:0;font:600 clamp(40px,8vw,92px)/.95 var(--ds-f-display);letter-spacing:.05em;text-transform:uppercase;color:var(--c,var(--hsc))}#hsMeio h2{margin:0;font:500 clamp(22px,3.4vw,40px)/1 var(--ds-f-display);letter-spacing:.24em}#hsMeio p{margin:10px 0 0;font-size:calc(20px*var(--e,1));font-weight:600}
#hsMeio.morte{background:rgba(58,40,18,.72)}#hsMeio.morte .fl{position:absolute;inset:0;background:#cdb88a;opacity:.5;clip-path:polygon(0 0,52% 0,47% 22%,54% 44%,46% 68%,51% 100%,0 100%);animation:hsRas .5s var(--ds-ease-io) forwards}#hsMeio.morte .fl+.fl{clip-path:polygon(52% 0,100% 0,100% 100%,51% 100%,46% 68%,54% 44%,47% 22%);animation-name:hsRas2}@keyframes hsRas{to{transform:translateX(-5%) rotate(-2deg)}}@keyframes hsRas2{to{transform:translateX(5%) rotate(2deg)}}#hsMeio.morte>:not(.fl){position:relative;color:#fff3d8}
.hscar{display:inline-block;padding:10px 30px 2px;border:7px double var(--hsc);color:var(--hsc);font:600 clamp(34px,6vw,76px)/1 var(--ds-f-display);letter-spacing:.06em;transform:rotate(-7deg);background:rgba(7,8,10,.72);animation:hsCar .32s var(--ds-ease-in)}@keyframes hsCar{from{transform:rotate(-14deg) scale(2.6);opacity:0}}
#hsPen{position:absolute;left:24px;bottom:150px;font-size:calc(15px*var(--e,1));font-weight:700}
#hsMar span{position:absolute;left:0;top:0;padding:1px 8px;background:rgba(7,8,10,.72);font-size:calc(15px*var(--e,1));font-weight:700;white-space:nowrap}#hsMar span::before{content:'';display:inline-block;width:10px;height:10px;margin-right:7px;background:var(--ds-acc);transform:rotate(45deg)}
#hs.calmo *{animation:none!important;transition:none!important}
@media(prefers-reduced-motion:reduce){#hs *{animation-duration:.01s!important;transition-duration:.01s!important}}
@media(max-width:700px){#hsDlg canvas{width:72px;height:72px}#hsObj{max-width:62vw}}
`;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export { esc };

// legenda dos sons na lateral: sozinha só no Fácil; quem precisa ouvir por texto liga em Conforto, em qualquer dificuldade
export const comSons = h => h.conforto.legSons === 'sempre' || h.conforto.legSons !== 'nunca' && h.dificuldade === 0;
export function criaHud({ kN, toca, conf, sons }) {
  let st = document.getElementById('hsCss'); if (!st) { st = document.createElement('style'); st.id = 'hsCss'; st.textContent = CSS; document.head.append(st); }
  document.getElementById('hs')?.remove();
  const raiz = document.createElement('div'); raiz.id = 'hs';
  raiz.innerHTML = `<div id="hsVoz" aria-live="assertive"></div><div id="hsFx"></div><div id="hsMira" class="hsh"><i></i><b></b></div><div id="hsMar" aria-hidden="true"></div><div id="hsObj" class="hs-ch hsh" role="status"></div><div id="hsRel" class="hs-ch hsh"></div><div id="hsBar"></div><div id="hsUso" class="hs-ch hsh"></div>
  <div id="hsLeg" class="hsh" role="log"></div><div id="hsSom" aria-live="polite"></div><div id="hsCart" role="status"></div><div id="hsPreto"></div><div class="hsfx a"></div><div class="hsfx b"></div><div id="hsMeio" class="hsh"></div><div id="hsPula" class="hsh"></div>
  <div id="hsNota" class="hsh" role="dialog" aria-label="Nota"></div><div id="hsEsc" class="hsh" role="radiogroup"></div><div id="hsDlg" class="hs-ch hsh" role="dialog"><canvas width="24" height="24" aria-hidden="true"></canvas><div><div class="n"></div><p class="t"></p></div><div class="av"></div></div>`;
  document.body.append(raiz);
  const $ = id => raiz.querySelector('#' + id), mostra = (el, s) => el.classList.toggle('hsh', !s);
  const O = $('hsObj'), REL = $('hsRel'), USO = $('hsUso'), LEG = $('hsLeg'), SOM = $('hsSom'), DLG = $('hsDlg'), ESC = $('hsEsc'), NOTA = $('hsNota'), CART = $('hsCart'), FX = $('hsFx'), PRETO = $('hsPreto'), MEIO = $('hsMeio'), PULA = $('hsPula'), MIRA = $('hsMira'), BAR = $('hsBar');
  const barras = new Map(), timers = []; let fila = [], leg = null, dlg = null, escH = null, html = {};
  const poe = (el, k, h) => { if (html[k] !== h) { html[k] = h; el.innerHTML = h; } };
  const H = {
    raiz, conf,
    conforto() { const c = conf(); raiz.style.setProperty('--k', c.legenda); raiz.style.setProperty('--e', Math.max(1, Math.min(1.6, innerHeight / 860)).toFixed(3)); raiz.classList.toggle('calmo', !!c.reduzir); raiz.classList.toggle('dalt', !!c.daltonico); document.body.classList.toggle('hsFl', !!c.flashes); document.body.classList.toggle('hsRz', !!c.reduzir); },
    voz(t) { const v = $('hsVoz'); if (v.textContent !== t) v.textContent = t; }, // o leitor de tela recebe a frase inteira de uma vez (as letras do diálogo entram uma a uma)
    pal: c => conf().daltonico && /^#ff5a4d$/i.test(c || '') ? '#4fb3ff' : c, // vermelho de perigo vira azul no modo daltônico
    cor(c) { raiz.classList.toggle('z', c === 'z'); raiz.classList.toggle('lilas', c === 'lilas'); },
    // objetivo da caderneta: texto, lugar e itens [[txt, feito]]
    obj(txt, lugar = '', itens = []) {
      mostra(O, !!txt); if (!txt) { html.obj = ''; return; }
      const h = `<small>CASO EM ABERTO</small><p>${esc(txt)}</p>${lugar ? `<div class="lug">${esc(lugar)}</div>` : ''}${itens.length ? `<ul>${itens.map(([t, ok]) => `<li class="${ok ? 'ok' : ''}">${esc(t)}</li>`).join('')}</ul>` : ''}`;
      if (html.obj !== h) { const novo = html.objT !== txt; html.objT = txt; poe(O, 'obj', h); if (novo) { O.classList.remove('novo'); void O.offsetWidth; O.classList.add('novo'); toca('uiTick'); } }
    },
    relogio(s, rot = '', sobe = false) { mostra(REL, s != null); if (s == null) return; const v = Math.max(0, Math.ceil(s - 1e-6)); poe(REL, 'rel', `${rot ? `<small>${esc(rot)}</small>` : ''}${v >= 60 ? (v / 60 | 0) + ':' + String(v % 60).padStart(2, '0') : v}`); REL.classList.toggle('fim', !sobe && v <= 10); },
    barra(id, rot, f, dir = '', cor = '') { let b = barras.get(id); if (f == null) { b?.remove(); barras.delete(id); return; } if (!b) { b = document.createElement('div'); b.className = 'hsb'; b.setAttribute('role', 'progressbar'); b.innerHTML = '<b><span></span><span></span></b><i><u></u></i>'; BAR.append(b); barras.set(id, b); }
      const [a, c] = b.querySelectorAll('span'); if (a.textContent !== rot) a.textContent = rot; if (c.textContent !== dir) c.textContent = dir; b.style.setProperty('--f', Math.max(0, Math.min(1, f)).toFixed(3)); const pc = Math.round(Math.max(0, Math.min(1, f)) * 20) * 5; if (b.pc !== pc) { b.pc = pc; b.setAttribute('aria-valuenow', pc); b.setAttribute('aria-label', rot); } if (cor) b.style.setProperty('--c', H.pal(cor)); },
    // aviso de tecla: acao = ação do BIND; f = progresso de segurar
    uso(acao, txt, f = 0) { mostra(USO, !!txt); if (!txt) return; poe(USO, 'uso', `<span class="kc">${esc(kN(acao))}</span>${esc(txt)}<i></i>`); USO.style.setProperty('--f', f.toFixed(2)); },
    legenda(quem, txt, dur, cor) { const L = { quem, txt, dur: dur ?? tempoLegenda(txt) * (conf().semPressa ? HIST.semPressa : 1), cor, t: 0, fim: false }; fila.push(L); return L; }, // fala solta (rádio): entra na fila
    legLimpa() { for (const l of fila) l.fim = true; if (leg) leg.fim = true; fila = []; leg = null; mostra(LEG, false); },
    som(txt, dir = '', k = 0) { /* k 1: não há áudio, só o texto conta (some apenas com "nunca"); 2: o texto é o enigma */ if (!(k === 2 || sons() || k && conf().legSons !== 'nunca')) return; const s = document.createElement('span'); s.textContent = `[${txt}${dir ? ', ' + dir : ''}]`; for (const o of [...SOM.children]) if (o.textContent === s.textContent) o.remove(); SOM.append(s); while (SOM.children.length > 3) SOM.firstChild.remove(); timers.push({ t: 3.2, f: () => s.remove() }); },
    mira(f, visto, txt = '') { mostra(MIRA, f > .01 || visto); MIRA.style.setProperty('--f', Math.min(1, f).toFixed(2)); MIRA.classList.toggle('v', !!visto); const b = MIRA.querySelector('b'), t = visto ? 'VISTO' : txt; if (b.textContent !== t) b.textContent = t; },
    dialogo(d) { // d: { quem, txt, cor, seg } ou null
      dlg = d && { ...d, n: conf().texto === 'inteiro' || conf().reduzir ? d.txt.length : 0, ult: 0 }; mostra(DLG, !!d); if (!d) return;
      DLG.style.setProperty('--c', d.cor || ''); DLG.querySelector('.n').textContent = d.quem; DLG.querySelector('.t').textContent = d.txt.slice(0, dlg.n); DLG.setAttribute('aria-label', d.quem + ': ' + d.txt); H.voz(d.quem + ': ' + d.txt); retrato(DLG.querySelector('canvas'), d.quem);
      DLG.querySelector('.av').innerHTML = `<span class="hsk">${esc(kN('jump'))}</span>continuar`;
    },
    dlgCompleto: () => !dlg || dlg.n >= dlg.txt.length, dlgCompleta() { if (dlg) { dlg.n = dlg.txt.length; DLG.querySelector('.t').textContent = dlg.txt; } },
    escolha(e) { // e: { pergunta, itens: [txt], sel, f (relógio 0..1 ou null), clica(i) }
      mostra(ESC, !!e); if (!e) { escH = null; html.esc = ''; return; }
      const h = `${e.pergunta ? `<p>${esc(e.pergunta)}</p>` : ''}${e.itens.map((t, i) => `<button type="button" role="radio" aria-checked="${i === e.sel}" data-i="${i}" class="hs-ch"><span class="hsk">${i + 1}</span><span>${esc(t)}</span></button>`).join('')}${e.f != null ? '<div class="rl"></div>' : ''}${e.rodape ? `<p class="rd">${esc(e.rodape)}</p>` : ''}`; if (!escH) { ESC.setAttribute('aria-label', e.pergunta || 'Escolha'); H.voz(`${e.pergunta || 'Escolha'}. ${e.itens.map((t, i) => `${i + 1}: ${t}`).join('. ')}`); } else if (escH.sel !== e.sel && e.sel >= 0) H.voz(`${e.sel + 1}: ${e.itens[e.sel]}`);
      escH = e; if (html.esc !== h) { poe(ESC, 'esc', h); for (const b of ESC.querySelectorAll('button')) b.onclick = () => escH?.clica(+b.dataset.i); } if (e.f != null) ESC.style.setProperty('--f', e.f.toFixed(3));
    },
    nota(n) { mostra(NOTA, !!n); if (n) { H.voz(n.txt); NOTA.innerHTML = `<small>${esc(n.tit || 'ESCRITO')}</small>${esc(n.txt)}<footer><span class="hsk">${esc(kN('use'))}</span>guardar</footer>`; toca('uiWhoosh'); } },
    cartao(tipo, tit, txt, dur = 4) { const c = document.createElement('div'); c.className = 'hsc ' + tipo; c.innerHTML = `<small>${esc(tit)}</small><b>${esc(txt)}</b>`; CART.append(c); while (CART.children.length > 4) CART.firstChild.remove(); timers.push({ t: dur * (conf().semPressa ? HIST.semPressa : 1), f: () => c.remove() }); toca(tipo === 'pista' ? 'hsRisco' : 'hsPagina'); },
    vinheta(cor, o) { FX.style.setProperty('--v', H.pal(cor)); FX.style.setProperty('--o', o); }, preto(o) { PRETO.style.opacity = o; },
    marcas(L) { const B = $('hsMar'); while (B.children.length > L.length) B.lastChild.remove(); L.forEach(([x, y, d], i) => { const s = B.children[i] || B.appendChild(document.createElement('span')), t = Math.round(d) + ' m'; if (s.textContent !== t) s.textContent = t; s.style.transform = `translate(${((x + 1) / 2 * innerWidth).toFixed(0)}px,${((1 - y) / 2 * innerHeight).toFixed(0)}px) translate(-50%,-50%)`; }); },
    cinema(s) { raiz.classList.toggle('cena', !!s); document.getElementById('hud').classList.toggle('histC', !!s); }, pula(f, txt) { mostra(PULA, f != null); if (f == null) return; poe(PULA, 'pula', `<svg viewBox="0 0 30 30" aria-hidden="true"><circle cx="15" cy="15" r="12"/><circle cx="15" cy="15" r="12"/></svg><span>${esc(txt)}</span>`); PULA.style.setProperty('--f', f.toFixed(2)); },
    meio(cls, h, cor = '') { mostra(MEIO, !!h); MEIO.className = (h ? '' : 'hsh ') + (cls || ''); MEIO.style.setProperty('--c', cor); if (h && html.meio !== h) H.voz(String(h).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()); poe(MEIO, 'meio', h || ''); },
    carimbo(txt, sub = '') { H.meio('', `<div class="hscar">${esc(txt)}</div>${sub ? `<p>${esc(sub)}</p>` : ''}`); toca('hsCarimbo'); },
    tick(dt) {
      for (let i = timers.length; i--;) if ((timers[i].t -= dt) <= 0) timers.splice(i, 1)[0].f();
      if (dlg && dlg.n < dlg.txt.length) { const v = conf().texto === 'rapido' ? HIST.texto.rapido : HIST.texto.cps; dlg.n = Math.min(dlg.txt.length, dlg.n + dt * v); DLG.querySelector('.t').textContent = dlg.txt.slice(0, dlg.n | 0); if (dlg.n - dlg.ult > 3) { dlg.ult = dlg.n; toca('hsLetra', dlg.quem); } }
      if (!leg && fila.length) { leg = fila.shift(); poe(LEG, 'leg', `<span><b>${esc(leg.quem)}:</b> ${esc(leg.txt)}</span>`); LEG.style.setProperty('--c', leg.cor || ''); mostra(LEG, true); toca('hsRadio'); }
      if (leg && (leg.t += dt) >= leg.dur) { leg.fim = true; leg = null; if (!fila.length) mostra(LEG, false); }
    },
    limpa() { H.legLimpa(); H.obj(''); H.relogio(null); H.uso(); H.dialogo(null); H.escolha(null); H.nota(null); H.mira(0); H.vinheta('#000', 0); H.preto(0); H.cinema(false); H.pula(null); H.meio(); for (const k of [...barras.keys()]) H.barra(k, '', null); for (const t of timers.splice(0)) t.f(); },
    visivel(s) { raiz.style.display = s ? '' : 'none'; }, tira() { this.cinema(false); raiz.remove(); },
  };
  addEventListener('resize', () => H.conforto()); H.conforto(); return H;
}
