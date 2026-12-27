// The language spoken between the game and the online server. Used by both, so it has no browser or Node code in it.
export const VERSION = 3, MAX_PLAYERS = 10, BOT = 10, HZ = 15, GRACE = 30000, START_IN = 4500;
export const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', CODE_LEN = 5;
export const LENGTHS = { short: ['Short', 0.55], normal: ['Normal', 1], long: ['Long', 1.4] };
export const TRAFFIC = { none: ['None', 0], light: ['Light', 0.4], normal: ['Normal', 0.75], heavy: ['Heavy', 1.15] };
export const TIMES = ['', 'dawn', 'day', 'sunset', 'night'], WEATHERS = ['clear', 'rain', 'flurries', 'mist', 'dust'];
export const HELMETS = ['#f2f4f4', '#141517', '#e8412a', '#f2c230', '#1fd1b8', '#3f8cff', '#9be24a', '#ff5fb0', '#ff8a1f', '#8d6bff'];
export const defaultOpts = () => ({ map: 'himalaya', length: 'normal', road: 0, time: '', weather: 'clear', traffic: 'light', bots: 0, setup: 'equal' });
export const cleanCode = v => String(v ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, CODE_LEN);
const ROUGH = ['fuck', 'shit', 'cunt', 'nigg', 'fagg', 'rape', 'bitch', 'whore', 'slut', 'nazi', 'hitler', 'chutiy', 'madarch', 'bhench', 'behench', 'bhosd', 'randi', 'gaand', 'lund', 'penis', 'pussy'];
/** A short, printable name. Letters of any script, digits and a little punctuation; no control or direction marks. */
export function cleanName(v, spare = 'Rider') {
  if (typeof v !== 'string') return spare;
  const t = [...v.slice(0, 80).normalize('NFKC').replace(/[^\p{L}\p{M}\p{N} .'_-]/gu, '').replace(/\p{M}{3,}/gu, m => [...m].slice(0, 2).join('')).replace(/\s+/g, ' ').trim()].slice(0, 14).join('').trim();
  const flat = t.toLowerCase().replace(/[01345$@7]/g, c => ({ 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', $: 's', '@': 'a', 7: 't' })[c]).replace(/[^a-z]/g, '');
  return !t || !/[\p{L}\p{N}]/u.test(t) || ROUGH.some(w => flat.includes(w)) ? spare : t;
}
/* Rider flags */
export const F = { crashed: 1, dead: 2, finished: 4, away: 8, nitro: 16, block: 32, brake: 64, air: 128, out: 256, punch: 512, kick: 1024, weapon: 2048, right: 4096, celebrate: 8192, safe: 16384 };
export const ARMS = [null, 'spanner', 'chain', 'bat', 'lathi', 'baton'];
export const REC = 27, BODY = 24;
const cl = (v, a, b) => (v > a ? (v < b ? v : b) : a); // also turns NaN into a
/** One rider in 27 bytes, or 51 while they and the bike lie in the road. t is the race clock in milliseconds. */
export function writeRider(d, o, r) {
  d.setUint8(o, r.id); d.setUint32(o + 1, cl(r.t, 0, 4e9)); d.setUint16(o + 5, r.f); d.setFloat32(o + 7, r.s); d.setInt16(o + 11, cl(r.x, -65, 65) * 500); d.setInt16(o + 13, cl(r.h, -300, 300) * 100); d.setUint16(o + 15, cl(r.v, 0, 160) * 400); d.setInt8(o + 17, cl(r.vx, -15, 15) * 8); d.setInt8(o + 18, cl(r.vy, -20, 20) * 6); d.setInt8(o + 19, cl(r.psi, -1.2, 1.2) * 100); d.setInt8(o + 20, cl(r.lean, -1.2, 1.2) * 100); d.setInt8(o + 21, cl(r.pitch, -1.2, 1.2) * 100); d.setInt8(o + 22, cl(r.steer, -1, 1) * 120); d.setUint8(o + 23, cl(r.k, 0, 1) * 255); d.setUint8(o + 24, cl(r.hp, 0, 1) * 255); d.setUint8(o + 25, cl(r.bike, 0, 1) * 255); d.setUint8(o + 26, r.arm); o += REC;
  if (r.f & F.crashed) { for (let i = 0; i < 6; i++) d.setFloat32(o + i * 4, r.body[i]); o += BODY; } return o;
}
export function readRider(d, o, r = {}) {
  r.id = d.getUint8(o); r.t = d.getUint32(o + 1); r.f = d.getUint16(o + 5); r.s = d.getFloat32(o + 7); r.x = d.getInt16(o + 11) / 500; r.h = d.getInt16(o + 13) / 100; r.v = d.getUint16(o + 15) / 400; r.vx = d.getInt8(o + 17) / 8; r.vy = d.getInt8(o + 18) / 6; r.psi = d.getInt8(o + 19) / 100; r.lean = d.getInt8(o + 20) / 100; r.pitch = d.getInt8(o + 21) / 100; r.steer = d.getInt8(o + 22) / 120; r.k = d.getUint8(o + 23) / 255; r.hp = d.getUint8(o + 24) / 255; r.bike = d.getUint8(o + 25) / 255; r.arm = d.getUint8(o + 26); r.n = REC; r.body = null;
  if (r.f & F.crashed) { r.body = [0, 1, 2, 3, 4, 5].map(i => d.getFloat32(o + REC + i * 4)); r.n += BODY; } return r;
}
