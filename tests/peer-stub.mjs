// Servidor de pareamento do PeerJS mínimo para os testes de rede (sem depender do 0.peerjs.com).
// Liga no mesmo servidor http dos testes (mesma origem: o CSP do jogo aceita 'self'). Implementa só o que o cliente PeerJS 1.5 usa:
//   GET  /peerjs/id          -> id aleatório
//   WS   /peerjs?key&id&token -> OPEN / ID-TAKEN; repassa OFFER/ANSWER/CANDIDATE/LEAVE ao 'dst' com 'src'; destino que não existe -> EXPIRE
// O WebSocket é feito à mão (só quadros de texto, ping e close): o projeto não tem dependências além do Playwright.
// O jogo usa este servidor quando a página tem window.__peerSrv (ganchos de teste, só em localhost).
import crypto from 'node:crypto';

export function ligarPeerStub(srv) {
  const peers = new Map(); // id -> socket
  const st = { peers, msgs: 0, derrubar() { for (const s of peers.values()) s.destroy(); peers.clear(); }, fora: false };
  const envia = (sock, obj) => {
    if (sock.destroyed) return;
    const p = Buffer.from(JSON.stringify(obj)); let h;
    if (p.length < 126) h = Buffer.from([0x81, p.length]);
    else if (p.length < 65536) { h = Buffer.alloc(4); h[0] = 0x81; h[1] = 126; h.writeUInt16BE(p.length, 2); }
    else { h = Buffer.alloc(10); h[0] = 0x81; h[1] = 127; h.writeBigUInt64BE(BigInt(p.length), 2); }
    try { sock.write(Buffer.concat([h, p])); } catch { }
  };
  const orig = srv.listeners('request');
  srv.removeAllListeners('request'); // o servidor estático responderia 404 para /peerjs/id: este ouvinte vem antes dele
  srv.on('request', (req, res) => {
    const u = new URL(req.url, 'http://x');
    if (u.pathname === '/peerjs/id') {
      if (st.fora) { res.writeHead(503); return res.end(); }
      res.writeHead(200, { 'content-type': 'text/plain', 'access-control-allow-origin': '*' }); return res.end(crypto.randomUUID());
    }
    for (const f of orig) f.call(srv, req, res);
  });
  srv.on('upgrade', (req, sock) => {
    const u = new URL(req.url, 'http://x');
    if (u.pathname !== '/peerjs' || st.fora) { sock.destroy(); return; }
    const key = req.headers['sec-websocket-key'];
    const acc = crypto.createHash('sha1').update(key + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64');
    sock.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ' + acc + '\r\n\r\n');
    const id = u.searchParams.get('id');
    if (!id || peers.has(id)) { envia(sock, { type: 'ID-TAKEN', payload: { msg: 'ID is taken' } }); setTimeout(() => sock.destroy(), 50); return; }
    peers.set(id, sock); envia(sock, { type: 'OPEN' });
    let buf = Buffer.alloc(0);
    sock.on('data', d => {
      buf = Buffer.concat([buf, d]);
      while (buf.length >= 2) {
        const op = buf[0] & 15, mask = buf[1] & 128; let len = buf[1] & 127, o = 2;
        if (len === 126) { if (buf.length < 4) return; len = buf.readUInt16BE(2); o = 4; }
        else if (len === 127) { if (buf.length < 10) return; len = Number(buf.readBigUInt64BE(2)); o = 10; }
        const mk = mask ? buf.subarray(o, o + 4) : null; if (mask) o += 4;
        if (buf.length < o + len) return;
        const p = Buffer.from(buf.subarray(o, o + len)); buf = buf.subarray(o + len);
        if (mk) for (let i = 0; i < p.length; i++) p[i] ^= mk[i & 3];
        if (op === 8) { sock.destroy(); return; }
        if (op === 9) { try { sock.write(Buffer.concat([Buffer.from([0x8a, p.length]), p])); } catch { } continue; }
        if (op !== 1) continue;
        let m; try { m = JSON.parse(p.toString()); } catch { continue; }
        if (!m || m.type === 'HEARTBEAT' || !m.dst) continue;
        st.msgs++;
        const alvo = peers.get(m.dst);
        if (alvo) envia(alvo, { ...m, src: id });
        else if (m.type === 'OFFER') envia(sock, { type: 'EXPIRE', src: m.dst });
      }
    });
    const sai = () => { if (peers.get(id) === sock) peers.delete(id); };
    sock.on('close', sai); sock.on('error', sai);
  });
  return st;
}
