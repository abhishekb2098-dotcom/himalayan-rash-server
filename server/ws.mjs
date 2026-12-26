// WebSocket (RFC 6455), server side, on Node's own http and crypto. Only what the game needs: small text and binary messages, ping and close.
// Written by hand so the server runs with nothing to install; every malformed frame closes the connection.
import { createHash } from 'node:crypto';
const GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11', utf8 = new TextDecoder('utf-8', { fatal: true });
const frame = (op, data) => { const n = data.length, h = n < 126 ? Buffer.alloc(2) : Buffer.alloc(4); h[0] = 0x80 | op; if (n < 126) h[1] = n; else { h[1] = 126; h.writeUInt16BE(n, 2); } return Buffer.concat([h, data]); };
/** True when the request is a proper WebSocket handshake. */
export const isUpgrade = q => q.method === 'GET' && /^websocket$/i.test(q.headers.upgrade || '') && /\bupgrade\b/i.test(q.headers.connection || '') && q.headers['sec-websocket-version'] === '13' && /^[A-Za-z0-9+/]{22}==$/.test(q.headers['sec-websocket-key'] || '');
export class Socket {
  /** max: largest message accepted, in bytes. */
  constructor(req, sock, head, { max = 2048 } = {}) {
    this.s = sock; this.max = max; this.open = true; this.buf = Buffer.alloc(0); this.parts = null; this.size = 0; this.kind = 0; this.seen = Date.now(); this.onmessage = this.onclose = this.onbytes = null;
    const key = createHash('sha1').update(req.headers['sec-websocket-key'] + GUID).digest('base64'); sock.setNoDelay(true); sock.setTimeout(0);
    sock.write(`HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ${key}\r\n\r\n`);
    sock.on('data', b => this.#data(b)); sock.on('error', () => this.#gone()); sock.on('close', () => this.#gone()); sock.on('end', () => sock.end()); if (head?.length) setImmediate(() => this.#data(head));
  }
  get waiting() { return this.s.writableLength; }
  #gone() { if (this.dead) return; this.dead = true; this.open = false; this.buf = null; this.onclose?.(); }
  #raw(op, data) { if (!this.open || this.dead) return; if (this.s.writableLength > 262144) { this.kill(); return; } this.s.write(frame(op, data)); }
  send(v) { typeof v === 'string' ? this.#raw(1, Buffer.from(v)) : this.#raw(2, v); }
  ping() { this.#raw(9, Buffer.alloc(0)); }
  close(code = 1000, why = '') { if (!this.open) return; const b = Buffer.alloc(2 + Buffer.byteLength(why)); b.writeUInt16BE(code, 0); b.write(why, 2); this.#raw(8, b); this.open = false; this.s.end(); setTimeout(() => this.s.destroy(), 1500).unref(); }
  kill() { this.open = false; this.s.destroy(); }
  #data(b) {
    if (!this.open || !this.buf) return; this.seen = Date.now(); if (this.onbytes && !this.onbytes(b.length)) return; this.buf = this.buf.length ? Buffer.concat([this.buf, b]) : b; let d = this.buf;
    while (this.open && d.length >= 2) {
      const fin = d[0] & 0x80, op = d[0] & 15; let n = d[1] & 127, o = 2; if (d[0] & 0x70 || !(d[1] & 0x80)) return this.close(1002, 'bad frame'); if (n === 127) return this.close(1009, 'too big');
      if (n === 126) { if (d.length < 4) break; n = d.readUInt16BE(2); o = 4; if (n < 126) return this.close(1002, 'bad length'); } if (op > 7 ? n > 125 || !fin || op > 10 : op > 2) return this.close(1002, 'bad frame'); if (n + this.size > this.max) return this.close(1009, 'too big');
      if (d.length < o + 4 + n) break; const p = Buffer.allocUnsafe(n); for (let i = 0; i < n; i++) p[i] = d[o + 4 + i] ^ d[o + (i & 3)]; d = d.subarray(o + 4 + n);
      if (op === 8) return this.close(1000); if (op === 9) { this.#raw(10, p); continue; } if (op === 10) continue; if (op ? this.parts : !this.parts) return this.close(1002, 'bad order'); if (op) { this.parts = []; this.kind = op; } if (this.parts.length > 64) return this.close(1009, 'too many parts'); this.parts.push(p); this.size += n; if (!fin) continue;
      const m = this.parts.length > 1 ? Buffer.concat(this.parts) : this.parts[0]; this.parts = null; this.size = 0; if (this.kind === 2) this.onmessage?.(m, true); else { let t; try { t = utf8.decode(m); } catch { return this.close(1007, 'bad text'); } this.onmessage?.(t, false); }
    }
    if (this.buf) this.buf = d.length ? Buffer.from(d) : Buffer.alloc(0);
  }
}
