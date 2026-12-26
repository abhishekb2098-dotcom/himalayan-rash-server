// Rooms, joining, races and relaying. Nothing a phone sends is trusted: every message is checked and rebuilt before it goes to anyone else.
import { randomBytes, randomInt } from 'node:crypto';
import { MAPS, mapById } from '../src/maps/biomes.js';
import { BIKES, PAINTS } from '../src/vehicles/bikes.js';
import { VERSION, MAX_PLAYERS, BOT, GRACE, START_IN, CODE_CHARS, CODE_LEN, LENGTHS, TRAFFIC, TIMES, WEATHERS, HELMETS, defaultOpts, cleanCode, cleanName, F, ARMS, REC, BODY, readRider } from '../src/net/protocol.js';
export const LIMITS = { rooms: 200, sockets: 1200, perAddress: 24, roomsPerAddress: 6, wrongCodes: 20, joinIn: 25000, silent: 25000, ping: 8000, emptyRoom: 5000, idleLobby: 30 * 60e3, raceMax: 25 * 60e3, loading: 60000, afterFirst: 90000, hostGrace: 4000, log: 600 };
const START_S = 320, num = (v, a, b, d = a) => (typeof v === 'number' && v >= a && v <= b ? v : d), int = (v, a, b, d) => (Number.isInteger(v) && v >= a && v <= b ? v : d), has = (o, k) => typeof k === 'string' && Object.hasOwn(o, k), isObj = v => !!v && typeof v === 'object' && !Array.isArray(v);
const look = m => { m = isObj(m) ? m : {}; return { name: cleanName(m.name), bike: BIKES.some(b => b.id === m.bike) ? m.bike : BIKES[0].id, paint: int(m.paint, 0, PAINTS.length - 1, 0), helmet: int(m.helmet, 0, HELMETS.length - 1, 0) }; };
const options = (o, was) => { o = isObj(o) ? { ...was, ...o } : was; return { map: MAPS.some(m => m.id === o.map) ? o.map : was.map, length: has(LENGTHS, o.length) ? o.length : was.length, road: int(o.road, 0, 4, was.road), time: TIMES.includes(o.time) ? o.time : was.time, weather: WEATHERS.includes(o.weather) ? o.weather : was.weather, traffic: has(TRAFFIC, o.traffic) ? o.traffic : was.traffic, bots: int(o.bots, 0, 9, was.bots), setup: o.setup === 'own' ? 'own' : 'equal' }; };

export class Hub {
  constructor(limits = {}) { this.L = { ...LIMITS, ...limits }; this.rooms = new Map(); this.socks = new Set(); this.addr = new Map(); this.tick = setInterval(() => { for (const r of this.rooms.values()) r.relay(); }, 33); this.slow = setInterval(() => this.#care(), 500); }
  #ip(ip) { let a = this.addr.get(ip); if (!a) this.addr.set(ip, (a = { n: 0, wrong: 0, made: 0, t: Date.now() })); return a; }
  /** Room for another connection? Checked before the handshake is answered. */
  admit(ip) { return this.socks.size < this.L.sockets && this.#ip(ip).n < this.L.perAddress; }
  connect(ws, ip) {
    const a = this.#ip(ip), c = { ws, a, room: null, me: null, born: Date.now(), msgs: 90, bytes: 65536, at: Date.now() }; a.n++; this.socks.add(c);
    const refill = () => { const n = Date.now(), d = (n - c.at) / 1000; c.at = n; c.msgs = Math.min(90, c.msgs + d * 45); c.bytes = Math.min(65536, c.bytes + d * 20000); };
    ws.onbytes = n => { refill(); if ((c.bytes -= n) < 0) { ws.close(1008, 'too much data'); return false; } return true; };
    ws.onmessage = (m, bin) => { if (--c.msgs < 0) return ws.close(1008, 'too many messages'); try { this.#message(c, m, bin); } catch { ws.close(1008, 'bad message'); } };
    ws.onclose = () => { a.n--; this.socks.delete(c); c.room?.lost(c); };
  }
  #message(c, m, bin) {
    if (bin) return c.room?.states(c.me, m); let d; try { d = JSON.parse(m); } catch { return c.ws.close(1008, 'bad message'); } if (!isObj(d) || typeof d.t !== 'string') return c.ws.close(1008, 'bad message');
    if (c.room) return c.room.message(c.me, d); const no = why => c.ws.send(JSON.stringify({ t: 'no', why })); if (!['make', 'join', 'back'].includes(d.t)) return; if (d.v !== VERSION) return no('version'); const a = c.a;
    if (d.t === 'make') { if (this.rooms.size >= this.L.rooms) return no('busy'); if ([...this.rooms.values()].filter(r => r.by === a).length >= this.L.roomsPerAddress) return no('slow'); let code; do code = Array.from({ length: CODE_LEN }, () => CODE_CHARS[randomInt(CODE_CHARS.length)]).join(''); while (this.rooms.has(code)); const r = new Room(this, code, a); this.rooms.set(code, r); r.join(c, d.me); return; }
    if (a.wrong >= this.L.wrongCodes) return no('slow'); const r = this.rooms.get(cleanCode(d.code)); if (!r) { a.wrong++; return no(d.t === 'back' ? 'gone' : 'code'); } if (d.t === 'back') { if (!r.back(c, d.token)) { a.wrong++; no('gone'); } } else if (r.players.size >= MAX_PLAYERS) no('full'); else r.join(c, d.me);
  }
  #care() {
    const n = Date.now(); for (const c of this.socks) { if (n - c.ws.seen > this.L.silent) c.ws.kill(); else if (!c.me && n - c.born > this.L.joinIn) c.ws.close(1000, 'idle'); else if (n - (c.pinged || c.born) > this.L.ping) { c.pinged = n; c.ws.ping(); } }
    for (const r of this.rooms.values()) r.care(n); for (const [k, a] of this.addr) { if (n - a.t > 300e3) { a.t = n; a.wrong = 0; } if (!a.n && !a.wrong && ![...this.rooms.values()].some(r => r.by === a)) this.addr.delete(k); }
  }
  stop() { clearInterval(this.tick); clearInterval(this.slow); for (const c of this.socks) { c.ws.send('{"t":"bye"}'); c.ws.close(1001, 'restarting'); } }
}

class Room {
  constructor(hub, code, by) { Object.assign(this, { hub, code, by, players: new Map(), host: -1, state: 'lobby', opts: defaultOpts(), born: performance.now(), race: null, used: Date.now(), n: 0, emptyAt: 0 }); }
  get now() { return Math.round(performance.now() - this.born); }
  to(p, m) { if (p.ws?.open) p.ws.send(typeof m === 'string' ? m : JSON.stringify(m)); }
  all(m, not) { m = JSON.stringify(m); for (const p of this.players.values()) if (p !== not) this.to(p, m); }
  view() { return { t: 'room', code: this.code, host: this.host, state: this.state, opts: this.opts, players: [...this.players.values()].map(({ id, name, bike, paint, helmet, ready, ws, away }) => ({ id, name, bike, paint, helmet, ready, on: !!ws, away })) }; }
  tell() { this.all(this.view()); }
  #unique(p, name) { const used = new Set([...this.players.values()].filter(q => q !== p).map(q => q.name.toLowerCase())); let n = name; for (let i = 2; used.has(n.toLowerCase()); i++) n = [...name].slice(0, 12).join('') + ' ' + i; return n; }
  join(c, me) { let id = 0; while (this.players.has(id)) id++; const p = { id, ...look(me), ready: false, ws: c.ws, away: false, token: randomBytes(16).toString('hex'), off: 0, hitT: {} }; p.name = this.#unique(p, p.name); this.players.set(id, p); c.room = this; c.me = p; this.used = Date.now(); if (this.host < 0) this.host = id; this.to(p, { t: 'in', id, token: p.token, code: this.code, now: this.now }); this.tell(); }
  back(c, token) {
    const p = typeof token === 'string' && token.length === 32 && [...this.players.values()].find(q => q.token === token); if (!p) return false; const old = p.ws; p.ws = c.ws; p.off = 0; p.away = false; c.room = this; c.me = p; old?.kill(); this.to(p, { t: 'in', id: p.id, token, code: this.code, now: this.now, back: true }); this.tell(); const R = this.race;
    if (R && R.roster.some(q => q.id === p.id)) { this.to(p, { t: 'go', ...this.#brief(), log: [...R.log.values()], at: R.at, s: R.seen.get(p.id)?.s || 0, fin: R.fin.get(p.id) || 0, gone: [...R.gone] }); if (R.fin.size) this.to(p, this.standings(false)); } return true;
  }
  lost(c) { const p = c.me; if (p.ws !== c.ws) return; p.ws = null; p.off = Date.now(); p.ready = false; if (this.players.get(p.id) === p) this.tell(); }
  remove(p) { if (this.players.get(p.id) !== p) return; this.players.delete(p.id); const R = this.race; if (R && R.roster.some(q => q.id === p.id)) { R.gone.add(p.id); this.all({ t: 'gone', id: p.id }); } if (this.host === p.id) this.#pickHost(); this.tell(); this.check(); }
  #pickHost() { const L = [...this.players.values()].sort((a, b) => a.id - b.id), p = L.find(q => q.ws && !q.away) || L.find(q => q.ws) || L[0]; this.host = p ? p.id : -1; }
  care(n) {
    for (const p of [...this.players.values()]) if (!p.ws && n - p.off > GRACE) this.remove(p); if (!this.players.size) { this.emptyAt ||= n; if (n - this.emptyAt > this.hub.L.emptyRoom || this.by === null) this.hub.rooms.delete(this.code); return; } this.emptyAt = 0;
    const h = this.players.get(this.host), miss = h && (!h.ws ? n - h.off : h.away ? n - h.away : 0); if (miss > (this.race ? 1500 : this.hub.L.hostGrace) && [...this.players.values()].some(q => q !== h && q.ws && !q.away)) { this.#pickHost(); this.tell(); }
    const R = this.race; if (R) { if (R.at === null && (n - R.t0 > this.hub.L.loading || this.#here().every(p => R.loaded.has(p.id)))) { R.at = this.now + START_IN; this.all({ t: 'at', at: R.at }); } this.check(); } else if (n - this.used > this.hub.L.idleLobby) { this.all({ t: 'out', why: 'idle' }); for (const p of this.players.values()) p.ws?.close(1000, 'idle'); this.players.clear(); this.hub.rooms.delete(this.code); }
  }
  #here() { const R = this.race; return [...this.players.values()].filter(p => p.ws && R.roster.some(q => q.id === p.id)); }
  #brief() { const R = this.race; return { id: R.id, opts: R.opts, roster: R.roster, bots: R.bots }; }
  message(p, d) {
    this.used = d.t === 'p' ? this.used : Date.now(); const host = this.host === p.id, R = this.race, on = R && R.at !== null && this.now >= R.at - 50, mine = id => R && (id === p.id ? R.roster.some(q => q.id === id) : host && Number.isInteger(id) && id >= BOT && id < BOT + R.bots), known = id => R && (R.roster.some(q => q.id === id) || (Number.isInteger(id) && id >= BOT && id < BOT + R.bots)), t = R && R.at !== null ? this.now - R.at : 0, when = v => Math.round(Math.min(t + 200, Math.max(t - 2500, num(v, 0, 4e9, t))));
    switch (d.t) {
      case 'p': this.to(p, { t: 'P', c: num(d.c, 0, 1e13, 0), s: this.now }); break;
      case 'me': if (!R || !R.roster.some(q => q.id === p.id)) { Object.assign(p, look(d.me)); p.name = this.#unique(p, p.name); this.tell(); } break;
      case 'ready': p.ready = d.on === true; this.tell(); break;
      case 'opts': if (host && this.state === 'lobby') { this.opts = options(d.o, this.opts); this.tell(); } break;
      case 'away': p.away = d.on === true ? Date.now() : false; this.tell(); break;
      case 'kick': { const q = host && !R && d.id !== p.id && this.players.get(d.id); if (q) { this.to(q, { t: 'out', why: 'kick' }); q.ws?.close(1000, 'removed'); this.remove(q); } break; }
      case 'leave': { const w = p.ws; p.ws = null; this.remove(p); w?.close(1000, 'bye'); break; }
      case 'start': if (host && this.state === 'lobby' && [...this.players.values()].every(q => q === p || !q.ws || q.ready)) this.start(); break;
      case 'ok': if (R && d.id === R.id) { R.loaded.add(p.id); if (R.at !== null) this.to(p, { t: 'at', at: R.at }); else if (this.#here().every(q => R.loaded.has(q.id))) { R.at = this.now + START_IN; this.all({ t: 'at', at: R.at }); } } break;
      case 'w': if (on && Array.isArray(d.e) && d.e.length <= 24 && R.roster.some(q => q.id === p.id)) { const out = []; for (const e of d.e) { if (!Array.isArray(e) || !['c', 'a', 'o'].includes(e[0])) continue; const id = int(e[1], 0, 1e6, -1), m = int(e[2], -40, 80, 0), k = e[0] + id + (e[0] === 'a' ? (m ? 'b' + Math.abs(m) : 'g') : ''); if (id < 0 || R.log.has(k) || R.log.size >= this.hub.L.log) continue; const v = [e[0], id, m, when(e[3])]; R.log.set(k, v); out.push(v); } if (out.length) this.all({ t: 'w', e: out }, p); } break;
      case 'h': { if (!on || !mine(d.from) || !known(d.to) || d.to === d.from || mine(d.to)) return; const a = R.seen.get(d.from), b = R.seen.get(d.to), last = R.hitT.get(d.from) || -999; if (!a || !b || Math.abs(a.s - b.s) > 45 || t - last < 180) return; R.hitT.set(d.from, t); const o = this.players.get(d.to >= BOT ? this.host : d.to); if (o) this.to(o, { t: 'h', from: d.from, to: d.to, k: ['punch', 'kick', 'weapon'].includes(d.k) ? d.k : 'punch', side: d.side === -1 ? -1 : 1, dmg: num(d.dmg, 0, 70, 5), push: num(d.push, 0, 9, 1) }); break; }
      case 'r': if (on && mine(d.by) && known(d.to)) this.all({ t: 'r', by: d.by, to: d.to, o: ['hit', 'ko', 'block', 'steal'].includes(d.o) ? d.o : 'hit', k: ['punch', 'kick', 'weapon'].includes(d.k) ? d.k : 'punch', arm: int(d.arm, 0, ARMS.length - 1, 0) }, p); break;
      case 'x': if (on && mine(d.id)) this.all({ t: 'x', id: d.id, t0: when(d.t0), s: num(d.s, 0, 5e4), x: num(d.x, -70, 70, 0), v: num(d.v, 0, 160), psi: num(d.psi, -1.3, 1.3, 0), lean: num(d.lean, -1.6, 1.6, 0), k: num(d.k, 0, 200, 10), how: ['front', 'slide', 'knock', 'fall'].includes(d.how) ? d.how : 'front', push: num(d.push, -2, 2, 0) }, p); break;
      case 'f': if (on && mine(d.id) && !R.fin.has(d.id)) { const q = R.seen.get(d.id), ms = when(d.at); if (!q || q.s < START_S + R.len - 120 || ms < R.len / 100 * 1000) return; R.fin.set(d.id, ms); if (d.id < BOT) R.first ||= this.now; this.check(true); } break;
    }
  }
  start() {
    const o = { ...this.opts }, humans = [...this.players.values()].filter(p => p.ws).sort((a, b) => a.id - b.id), len = Math.round(mapById(o.map).len * LENGTHS[o.length][1]);
    this.race = { id: ++this.n, opts: o, len, total: START_S + len + 1100, roster: humans.map(({ id, name, bike, paint, helmet }) => ({ id, name, bike, paint, helmet })), bots: Math.min(o.bots, MAX_PLAYERS - humans.length), loaded: new Set(), at: null, t0: Date.now(), seen: new Map(), fresh: new Map(), fin: new Map(), gone: new Set(), log: new Map(), hitT: new Map(), first: 0 }; this.state = 'race'; for (const p of humans) p.away = false; this.all({ t: 'go', ...this.#brief() }); this.tell();
  }
  /** Rider positions, straight from each phone at about 15 a second. */
  states(p, b) {
    const R = this.race; if (!R || R.at === null || b.length < 2 || b[0] !== 1) return; const t = this.now - R.at, d = new DataView(b.buffer, b.byteOffset, b.byteLength); let o = 2;
    for (let i = 0; i < b[1] && i < MAX_PLAYERS; i++) {
      if (o + REC > b.length || (d.getUint16(o + 5) & F.crashed && o + REC + BODY > b.length)) return; const r = readRider(d, o), raw = b.subarray(o, o + r.n); o += r.n; if (!(r.id === p.id ? R.roster.some(q => q.id === r.id) : this.host === p.id && r.id >= BOT && r.id < BOT + R.bots)) continue;
      const q = R.seen.get(r.id); if (!(r.s >= 0 && r.s <= R.total) || r.arm >= ARMS.length || r.t > t + 400 || r.t < t - 4000 || (q && r.t <= q.t) || (r.body && r.body.some(v => !(Math.abs(v) < 1e5)))) continue; if (q && r.s - q.s > 60 + (r.t - q.t) * 0.12) continue; R.seen.set(r.id, { s: r.s, t: r.t }); R.fresh.set(r.id, Buffer.from(raw));
    }
  }
  relay() {
    const R = this.race; if (!R || !R.fresh.size) return; for (const p of this.players.values()) { if (!p.ws || p.away || p.ws.waiting > 32768 || !R.roster.some(q => q.id === p.id)) continue; const L = [Buffer.from([2, 0])]; for (const [id, b] of R.fresh) if (id !== p.id && !(id >= BOT && this.host === p.id)) L.push(b); if (L.length < 2) continue; L[0][1] = L.length - 1; p.ws.send(Buffer.concat(L)); } R.fresh.clear();
  }
  standings(final) {
    const R = this.race, rows = [...R.roster.map(q => ({ id: q.id, name: q.name })), ...Array.from({ length: R.bots }, (_, i) => ({ id: BOT + i }))].map(q => ({ ...q, time: R.fin.get(q.id) || 0, s: Math.round(R.seen.get(q.id)?.s || 0), left: R.gone.has(q.id) })); rows.sort((a, b) => (a.time && b.time ? a.time - b.time || a.id - b.id : a.time ? -1 : b.time ? 1 : a.left !== b.left ? (a.left ? 1 : -1) : b.s - a.s || a.id - b.id)); return { t: 'res', race: R.id, rows, final, ends: final ? 0 : R.first ? R.first + this.hub.L.afterFirst : 0 };
  }
  /** End the race when every player still here has finished, or time has run out. */
  check(news) { const R = this.race; if (!R) return; const left = R.roster.filter(q => !R.gone.has(q.id) && !R.fin.has(q.id)), over = !left.length || (R.first && this.now - R.first > this.hub.L.afterFirst) || Date.now() - R.t0 > this.hub.L.raceMax; if (!over) { if (news) this.all(this.standings(false)); return; } this.all(this.standings(true)); this.race = null; this.state = 'lobby'; for (const p of this.players.values()) p.ready = false; this.used = Date.now(); this.tell(); }
}
