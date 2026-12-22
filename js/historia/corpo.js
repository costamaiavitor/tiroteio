// Ponte entre os atores da história e os bonecos do jogo: cria, veste, anima e solta os modelos que o index.html já usa nos jogadores e zumbis.
const lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export function ponte(base) {
  const api = Object.create(base), { THREE, scene } = base, V3 = THREE.Vector3, _s = new V3(), _h = new V3();
  api.lanterna = () => !!base.CFG.lant;
  api.criaBoneco = (id, { cor, av, arma, nome }) => {
    const model = base.pmJunta(base.playerModel(cor)); scene.add(model); model.userData.pmM = []; model.traverse(o => { if (o.isMesh) model.userData.pmM.push(o); });
    if (base.CFG.gfx === 'alto') model.traverse(o => { if (o.isMesh) o.castShadow = true; });
    const rp = { id, model, pos: new V3(), last: new V3(), yaw: 0, pitch: 0, crouch: 0, alive: true, dead: false, deadT: 0, w: null, sk: {}, color: cor, avSrc: av || 'bot:' + id, tk: { aim: 0, run: 0, sw: 0 }, ck: 0, anim: Math.random() * 6, pk: 0, shotT: -9, swT: -9, tag: null };
    rp.some = model.userData.pmM.filter(o => o.visible); rp.nasc = base.now; for (const o of rp.some) o.visible = false; // espera a roupa: não aparece o boneco padrão do jogo no lugar do personagem
    if (nome) { rp.tag = base.nameSprite(nome, '#ffffff'); model.add(rp.tag); }
    if (arma) base.setRemoteGun(rp, arma); return rp;
  };
  api.armaBoneco = (rp, w) => { if (w) base.setRemoteGun(rp, w); else { const g = rp.model.userData.gh; while (g.children.length) g.remove(g.children[0]); rp.w = rp.gun = rp.gunT = rp.tp = null; } };
  api.soltaBoneco = rp => { scene.remove(rp.model); if (rp.tag) { rp.tag.material.map.dispose(); rp.tag.material.dispose(); } base.avtDespir(rp.model); const g = rp.model.userData.gh; while (g.children.length) g.remove(g.children[0]); base.disposeGroup(rp.model); };
  api.animaBoneco = (rp, o) => {
    const ud = rp.model.userData, dt = o.dt, now = base.now, K = rp.tk, f = 1 - Math.exp(-dt * 10), M = rp.model;
    if (rp.gun?.userData.esp && (rp.espT = (rp.espT || 0) - dt) <= 0) { rp.espT = .5; const w = rp.w; rp.w = null; base.setRemoteGun(rp, w); } // a arma baixada ficou pronta depois
    rp.pos.copy(o.pos); rp.yaw = o.yaw; rp.spd = o.spd; M.position.copy(o.pos); M.rotation.y = o.yaw; M.rotation.x = 0; M.visible = !o.oculto;
    rp.ck = lerp(rp.ck, o.agachado ? 1 : 0, .3); ud.inner.position.y = -.42 * rp.ck; ud.legL.scale.y = ud.legR.scale.y = 1 - .49 * rp.ck; ud.arms.rotation.x = o.pitch; ud.head.rotation.x = o.pitch * .5;
    if (o.dead) { base.tpMorto(M, (now - rp.deadT) / .45); const k = clamp((now - rp.deadT) / .45, 0, 1); M.rotation.x = -k * Math.PI / 2 * .98; M.position.y = o.pos.y + k * .15; ud.legL.rotation.x = ud.legR.rotation.x = 0; if (rp.gun) rp.gun.visible = false; if (rp.tag) rp.tag.visible = false; return; }
    if (rp.gun) rp.gun.visible = true;
    K.aim = lerp(K.aim, now - rp.shotT < .9 || o.pose === 'mira' ? 1 : 0, f); K.run = lerp(K.run, rp.spd > 3.6 && K.aim < .5 ? 1 : 0, f); K.sw = 0; K.kn = K.rl = K.th = -1;
    base.tpPose(M, rp.tp || null, o.pitch, K);
    rp.anim += dt * rp.spd * 1.7; const la = Math.sin(rp.anim) * .6 * Math.min(1, rp.spd / 3.4);
    if (!rp.tp) { const s = ud.shK || 1, P = { rende: [.3, .55, -.1], acena: [.34, .5 + Math.sin(now * 9) * .08, -.12], maos: [.1, -.12, -.36], feliz: [.24, -.4, -.2] }[o.pose], b = Math.sin(rp.anim) * .16 * Math.min(1, rp.spd / 3), D = P || [.23, -.5, -.05 + b], E = o.pose === 'acena' ? [.23, -.5, -.05 - b] : P || [.23, -.5, -.05 - b]; // sem arma: braços soltos, balançando no passo
      base.tpArm(ud.tpR, _s.set(.25 * s, 0, 0), _h.set(D[0], D[1], D[2]), null); base.tpArm(ud.tpL, _s.set(-.25 * s, 0, 0), _h.set(-E[0], E[1], E[2]), null); }
    if (o.pose === 'sentado') { ud.inner.position.y = -.44; ud.legL.rotation.x = ud.legR.rotation.x = 1.45; } else if (o.pose === 'deitado') { M.rotation.x = -Math.PI / 2; M.position.y = o.pos.y + .16; ud.legL.rotation.x = ud.legR.rotation.x = 0; } else { ud.legL.rotation.x = la; ud.legR.rotation.x = -la; }
    if (o.pose === 'feliz') ud.head.rotation.z = Math.sin(now * .8 + rp.anim) * .16; else ud.head.rotation.z = 0;
  };
  api.avatares = L => { const c = base.camera.position, P = L.filter(r => r.model.visible).sort((a, b) => a.pos.distanceToSquared(c) - b.pos.distanceToSquared(c)), f = base.CFG.gfx === 'baixo' ? [] : P.filter(r => r.pos.distanceTo(c) < 4.5).slice(0, 1); for (const r of L) { base.avtRemoto(r, f); if (r.some && (r.avE || base.AVT.falhou || base.now - r.nasc > 4)) { if (!r.avE) for (const o of r.some) o.visible = true; r.some = null; } if (r.semBanda && r.avE) for (const b of r.model.userData.av.band) b.visible = false; } }; // semBanda: só capanga usa braçadeira
  api.bocaArma = (rp, o) => rp ? base.tpMuzzle(rp, o) : o;
  api.criaZumbi = (id, kind, pos, yaw) => {
    const zid = 90001 + [...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % 60, /* a aparência sai do nome: o mesmo zumbi volta igual, e os moldes não acumulam */ model = base.zombieModel(false, kind, zid); if (base.CFG.gfx === 'alto') model.traverse(o => { if (o.isMesh && !o.userData.noShadow) o.castShadow = true; });
    const zc = { id: zid, sid: id, model, buf: [], pos: pos.clone(), last: pos.clone(), yaw, f: 0, dog: false, kind, sz: base.zSize(kind, zid), dead: false, deadT: 0, anim: Math.random() * 6, spd: 0, groanT: 99, lastSeen: base.now, atk: false, atk0: -9, fling: null, eo: new V3(), rx: 0, rz: 0, rt: 0, xt: false };
    base.zAnimInit(zc); model.position.copy(pos); model.rotation.y = yaw; return zc;
  };
  api.animaZumbi = (zc, dt) => {
    const ud = zc.model.userData; if (zc.dead) { if (!zc.sumiu && base.zAnimDead(zc, ud, dt)) { zc.sumiu = true; zc.model.visible = false; } return; }
    const atk = !!(zc.f & 4); if (atk && !zc.atk) { zc.atk0 = base.now; zc.atkN++; zc.atkFx = 0; } else if (!atk && zc.atk) zc.atkE = base.now; zc.atk = atk; zc.model.position.copy(zc.pos); zc.model.rotation.y = zc.yaw; base.zAnimHuman(zc, ud, dt);
  };
  // sons próprios da história, todos sintetizados (nada de voz gravada)
  const { SND, tn, nz: ru } = base;
  Object.assign(SND, {
    hsRisco: o => { for (let i = 0; i < 3; i++) ru(o, .07, 3800, 2400, .16, 'bandpass', 2, i * .09); }, hsPagina: o => { ru(o, .22, 1500, 4200, .16, 'bandpass', 1.2); ru(o, .1, 2600, 1200, .1, 'bandpass', 1, .14); },
    hsCarimbo: o => { tn(o, .16, 120, 46, .7); ru(o, .09, 1400, 300, .4); }, hsLetra: o => tn(o, .028, api.tomVoz || 420, (api.tomVoz || 420) * .9, .045, 'triangle'), hsRadio: o => { ru(o, .09, 2400, 1500, .1, 'bandpass', 3); tn(o, .03, 1250, 1250, .03, 'square', .07); },
    hsCai: o => { tn(o, .2, 95, 40, .5); ru(o, .25, 700, 160, .3); }, hsMiado: o => { tn(o, .16, 620, 900, .12, 'sawtooth'); tn(o, .34, 900, 480, .13, 'sawtooth', .15); }, hsLatido: o => { for (const d of [0, .22]) { tn(o, .1, 420, 210, .3, 'sawtooth', d); ru(o, .08, 1400, 600, .2, 'bandpass', 2, d); } },
    hsSino: o => { for (const [f, v, d] of [[392, .3, 2.6], [588, .16, 1.9], [787, .1, 1.3], [1180, .05, .8]]) tn(o, d, f, f * .995, v); }, hsBatida: o => { tn(o, .14, 72, 44, .6); tn(o, .12, 64, 40, .4, 'sine', .24); }, hsPista: o => { tn(o, .1, 660, 660, .1, 'triangle'); tn(o, .2, 990, 990, .1, 'triangle', .1); },
    hsErro: o => { tn(o, .14, 210, 160, .16, 'square'); tn(o, .18, 160, 120, .14, 'square', .12); }, hsTranca: o => { ru(o, .05, 2600, 900, .3, 'bandpass', 2); tn(o, .06, 340, 180, .22, 'square', .07); }, hsVento: o => ru(o, 1.8, 300, 700, .14, 'bandpass', .7), hsVidro: o => { for (let i = 0; i < 5; i++) tn(o, .12, 2200 + Math.random() * 2200, 1900, .06, 'triangle', i * .035); ru(o, .12, 5200, 3000, .2, 'highpass'); },
    hsSpray: o => ru(o, .5, 5200, 3600, .16, 'bandpass', 1.4), hsToc: o => { ru(o, .05, 900, 240, .5); tn(o, .07, 150, 80, .35); }, hsMusica: o => { [523, 659, 784, 659, 698, 587, 523].forEach((f, i) => tn(o, .26, f, f, .07, 'triangle', i * .22)); }, hsMotor: o => { tn(o, .9, 62, 74, .3, 'sawtooth'); ru(o, .9, 240, 300, .2); },
  });
  return api;
}
