// Joins a person's own ROM to the title and makes one 8K cartridge of them.
// Runs in the page, and in Node for the tests. It holds nothing of any game.
//
// The cartridge has two banks of 4K, or four (see below): the game, as it was but for a few
// bytes, and ours. Ours holds the title, the code that starts the game, and one small piece
// for each place where the game reads the console's switches.

import { qr, strips } from './qr.js';

const HI = (v) => v >> 8 & 255, LO = (v) => v & 255;

// --- drawing words ---
const WIDE = [
  '.###. ####. .#### ####. ##### ##### .#### #...# ### ...## #...# #.... #...# #...# .###. ####. .###. ####. .#### ##### #...# #...# #...# #...# #...# ##### .###. .#. ####. ####. #..#. ##### .###. ##### .###. .###.',
  '#...# #...# #.... #...# #.... #.... #.... #...# .#. ....# #..#. #.... ##.## ##..# #...# #...# #...# #...# #.... ..#.. #...# #...# #...# .#.#. .#.#. ...#. #..## ##. ....# ....# #..#. #.... #.... ...#. #...# #...#',
  '##### ####. #.... #...# ####. ####. #..## ##### .#. ....# ###.. #.... #.#.# #.#.# #...# ####. #...# ####. .###. ..#.. #...# #...# #.#.# ..#.. ..#.. ..#.. #.#.# .#. .###. .###. ##### ####. ####. ..#.. .###. .####',
  '#...# #...# #.... #...# #.... #.... #...# #...# .#. #...# #..#. #.... #...# #..## #...# #.... #..#. #..#. ....# ..#.. #...# .#.#. ##.## .#.#. ..#.. .#... ##..# .#. #.... ....# ...#. ....# #...# .#... #...# ....#',
  '#...# ####. .#### ####. ##### #.... .###. #...# ### .###. #...# ##### #...# #...# .###. #.... .##.# #...# ####. ..#.. .###. ..#.. #...# #...# ..#.. ##### .###. ### ##### ####. ...#. ####. .###. .#... .###. .###.'].map((l) => l.split(' '));
const THIN = {
  A: '.#. #.# ### #.# #.#', B: '##. #.# ##. #.# ##.', C: '### #.. #.. #.. ###', D: '##. #.# #.# #.# ##.', E: '### #.. ##. #.. ###', F: '### #.. ##. #.. #..', G: '### #.. #.# #.# ###', H: '#.# #.# ### #.# #.#', I: '### .#. .#. .#. ###',
  J: '..# ..# ..# #.# ###', K: '#.# #.# ##. #.# #.#', L: '#.. #.. #.. #.. ###', M: '#.# ### ### #.# #.#', N: '##. #.# #.# #.# #.#', O: '### #.# #.# #.# ###', P: '### #.# ### #.. #..', Q: '### #.# #.# ### ..#', R: '### #.# ##. #.# #.#',
  S: '### #.. ### ..# ###', T: '### .#. .#. .#. .#.', U: '#.# #.# #.# #.# ###', V: '#.# #.# #.# #.# .#.', W: '#.# #.# ### ### #.#', X: '#.# #.# .#. #.# #.#', Y: '#.# #.# .#. .#. .#.', Z: '### ..# .#. #.. ###',
  0: '### #.# #.# #.# ###', 1: '.#. ##. .#. .#. ###', 2: '### ..# ### #.. ###', 3: '### ..# ### ..# ###', 4: '#.# #.# ### ..# ..#', 5: '### #.. ### ..# ###', 6: '### #.. ### #.# ###', 7: '### ..# ..# ..# ..#', 8: '### #.# ### #.# ###', 9: '### #.# ### ..# ###',
  ' ': '... ... ... ... ...', '-': '... ... ### ... ...', '.': '... ... ... ... .#.', '!': '.#. .#. .#. ... .#.', "'": '.#. .#. ... ... ...', '/': '..# ..# .#. #.. #..', '+': '... .#. ### .#. ...', '&': '.#. #.# .#. #.# .##', '?': '### ..# .## ... .#.', ',': '... ... ... .#. #..', ':': '... .#. ... .#. ...' };
for (const c in THIN) THIN[c] = THIN[c].split(' ');
const ORDER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const BIG = Object.fromEntries([...ORDER].map((c, i) => [c, WIDE.map((r) => r[i])])); BIG[' '] = Array(5).fill('..');

const join = (text, font) => [0, 1, 2, 3, 4].map((r) => [...text].map((c) => font[c][r]).join('.'));
// the title as sixteen rows of forty blocks, from the top; or { error }
export function word(text) {
  const lines = text.toUpperCase().split('\n').map((l) => l.trim()).filter(Boolean);
  if (!lines.length) return { error: 'Type a name for the title.' };
  if (lines.length > 2) return { error: 'The title has room for two lines.' };
  const out = Array(16).fill('.'.repeat(40)), one = lines.length === 1;
  const fits = (font) => lines.every((l) => [...l].every((c) => font[c])) && Math.max(...lines.map((l) => join(l, font)[0].length)) <= 39;   // ten thin letters
  for (const l of lines) for (const c of l) if (!THIN[c]) return { error: `The title can't draw ${c}. It has letters, numbers and - . , ! ' / + & ? :` };
  const font = fits(BIG) ? BIG : THIN;
  if (!fits(font)) return { error: 'Too long: ten letters to a line at most.' };
  lines.forEach((l, i) => { const pic = join(l, font), left = Math.floor((40 - pic[0].length) / 2), pad = (r) => ('.'.repeat(left) + r).padEnd(40, '.');
    if (one && font === BIG) pic.forEach((r, k) => { out[3 + k * 2] = out[4 + k * 2] = pad(r); }); else if (one) pic.forEach((r, k) => { out[3 + k * 2] = out[4 + k * 2] = pad(r); }); else pic.forEach((r, k) => { out[2 + i * 7 + k] = pad(r); }); });
  return { rows: out };
}
const columns = (rows) => { const up = [...rows].reverse(), out = [];
  for (const half of [0, 20]) for (const [from, n, bit] of [[0, 4, (i) => 4 + i], [4, 8, (i) => 7 - i], [12, 8, (i) => i]]) out.push(up.map((r) => { let v = 0; for (let i = 0; i < n; i++) if (r[half + from + i] === '#') v |= 1 << bit(i); return v; }));
  return out; };
export const okSmall = (t) => t.length <= 12 && [...t.toUpperCase()].every((c) => THIN[c]);
// a line of the menu, up to twelve letters: thirty bytes, a column at a time from the bottom
export function small(text) {
  const t = text.toUpperCase().slice(0, 12), pic = t ? join(t, THIN) : Array(5).fill(''), left = Math.max(0, Math.floor((48 - pic[0].length) / 2)), out = [];
  for (let c = 0; c < 6; c++) for (let r = 4; r >= 0; r--) { const b = ('.'.repeat(left) + pic[r]).padEnd(48, '.').slice(c * 8, c * 8 + 8); out.push(parseInt(b.replace(/#/g, '1').replace(/\./g, '0'), 2)); }
  return out;
}

// --- how to play: ten lines of words, 96 dots across ---
// The same small letters, less the empty dots beside the thin ones, so a line holds 24 or a few more
const TRIM = Object.fromEntries(Object.entries(THIN).map(([c, rows]) => { if (!/[.,!':]/.test(c)) return [c, c === ' ' ? Array(5).fill('..') : rows]; const lit = [0, 1, 2].filter((i) => rows.some((r) => r[i] === '#')); return [c, rows.map((r) => r.slice(lit[0], lit.at(-1) + 1))]; }));
export const HELP_WIDE = 96, INKS = [0x1a, 0x1e, 0x9a, 0x9e, 0xca, 0xce, 0x0a];      // yellow, blue and green, each a heading and its two lines, and the line at the foot
export const dots = (t) => (t ? join(t.toUpperCase(), TRIM)[0].length : 0);
// help: { parts: [{ head, lines: [a, b] } three times], foot: [left, right] }. Twelve strips of fifty bytes, from the bottom, and ten colours
export function helpPage(help, inks = INKS) {
  const lines = [...[0, 1, 2].flatMap((i) => { const p = help.parts[i] ?? {}; return [p.head, p.lines?.[0], p.lines?.[1]].map((t) => [t ?? '', '']); }), [help.foot?.[0] ?? 'FIRE: BACK', help.foot?.[1] ?? 'SEE MANUAL']], rows = [];
  for (const [a, b] of lines) {
    if (dots(a) > HELP_WIDE || (b && dots(a) + dots(b) + 4 > HELP_WIDE)) throw new Error(`"${a}${b && ' '}${b}" is too long for a line of the how to play page.`);
    const l = a ? join(a.toUpperCase(), TRIM) : Array(5).fill(''), r = b ? join(b.toUpperCase(), TRIM) : Array(5).fill('');
    for (let k = 0; k < 5; k++) rows.push(l[k].padEnd(HELP_WIDE - r[k].length, '.') + r[k]);
  }
  rows.reverse();
  return { strips: Array.from({ length: 12 }, (_, c) => rows.map((r) => parseInt(r.slice(c * 8, c * 8 + 8).replace(/#/g, '1').replace(/\./g, '0'), 2))), ink: [0, 1, 1, 2, 3, 3, 4, 5, 5, 6].map((i) => inks[i]).reverse() };
}

// --- a very small assembler: bytes, labels and nothing else ---
class Code {
  constructor() { this.b = []; this.fix = []; this.names = {}; this.n = 0; }
  put(...v) { this.b.push(...v); return this; }
  abs(op, a) { if (typeof a === 'string') { this.fix.push([this.b.length + 1, a, 'abs']); a = 0; } return this.put(op, LO(a), HI(a)); }
  rel(op, name) { this.fix.push([this.b.length + 1, name, 'rel']); return this.put(op, 0); }
  at(name) { this.names[name] = this.b.length; return this; }
  fresh() { return 'l' + this.n++; }
  done(org) {
    const b = this.b.slice();
    for (const [i, name, how] of this.fix) { const t = this.names[name]; if (how === 'abs') { b[i] = LO(org + t); b[i + 1] = HI(org + t); } else { const d = t - i - 1; if (d < -128 || d > 127) throw new Error('A branch is too long.'); b[i] = d & 255; } }
    return b;
  }
}
// exactly n cycles, spoiling only X and the flags
function delay(c, n) {
  if (n === 1 || n < 0) throw new Error('No such delay.');
  while (n > 20) { const k = Math.min(255, Math.floor((n - 4) / 5)); c.put(0xa2, k, 0xca, 0xd0, 0xfd); n -= 5 * k + 1; }
  if (n % 2) { c.put(0x24, 0x80); n -= 3; }
  for (; n > 0; n -= 2) c.put(0xea);
}

const IMMEDIATE = { 0xad: 0xa9, 0x2d: 0x29, 0x4d: 0x49, 0x0d: 0x09, 0xcd: 0xc9, 0xae: 0xa2, 0xac: 0xa0, 0xcc: 0xc0, 0xec: 0xe0 };
export const OPTIONS = { left: { ddr: 0x04, bit: 0x40 }, right: { ddr: 0x10, bit: 0x80 }, tv: { ddr: 0x20, bit: 0x08 } };

// The places to change: those seen being used, and any other instruction that plainly reads the switches.
export function places(rom, facts) {
  const op = (at) => rom[at % rom.length], plain = (at) => { const a = op(at + 1) | op(at + 2) << 8; return (op(at) in IMMEDIATE || op(at) === 0x2c) && (a & 0x1280) === 0x280 && (a & 7) === 2 && !(a & 0xe000); };
  const list = new Map(), odd = [];
  for (const full of facts.sites) { const at = full & 0xfff; if (at < 0xff0 && plain(at)) list.set(at, full); else odd.push(at); }
  const top = facts.sites[0] ?? 0xf000;
  for (let i = 0; i < rom.length - 2; i++) if (op(i + 1) === 0x82 && op(i + 2) === 0x02 && plain(i)) { const at = rom.length === 2048 ? i | (top & 0x800) : i; if (![...list.keys()].some((k) => Math.abs(k - at) < 3) && at < 0xff0) list.set(at, at | (top & 0xf000)); }
  return { list: [...list].sort((a, b) => a[0] - b[0]), odd };
}

/*
  want: { text, ramp (16 colours from the bottom), figures: [{ frames, size, turns, mirror }], rows: ['left','right','tv'],
          names: [...], words: { start, help, left: [B, A], ... }, select: go back to the title, menu: bool, colours: [bright, dull, hint], begin: {},
          help: the page about how to play (see helpPage), or nothing, inks: its colours, link: an address for the QR code behind that page, or in its place,
          size: 8 or 16 (K), or nothing for 8 if it all fits and 16 if not }
  Returns { rom, scheme, way } or throws.
*/
export function make(rom, facts, want, part) {
  let why; const sizes = want.size ? [want.size] : grows(facts) ? [8, 16] : [8];
  for (const size of sizes) for (const moments of want.tries ?? [16, 8, 4, 2, 1]) try { return build(rom, facts, { ...want, size, moments }, part); } catch (e) { why = e; if (e.message === 'full') continue; if (tight(e)) break; throw e; }
  throw why;
}
// too much for the cartridge, as against something wrong with the game or the words
export const tight = (e) => e.message === 'full' || e.message === 'crowded';
// 16K has four banks and four addresses to change them, $FFF6 to $FFF9. A game that uses any of those itself would change banks by accident
export const grows = (facts) => !facts.high && !facts.low;
// one bank of ours, and what is where in it
function bank(part) {
  const bytes = new Uint8Array(4096).fill(0xff), used = new Uint8Array(4096), went = new Map(), tables = new Map(); used.fill(1, 0xff4);      // went: page of the title -> page of the bank
  const claim = (at, list) => { for (let i = 0; i < list.length; i++) { if (at + i >= 0xff4 || used[at + i]) throw new Error('crowded'); } list.forEach((v, i) => { bytes[at + i] = v; used[at + i] = 1; }); };
  const room = (at, n) => { for (let i = 0; i < n; i++) if (at + i >= 0xff4 || used[at + i]) return false; return true; };
  // the first place with room. With `one`, all of it in one page
  const find = (n, one) => { for (let at = 0; at + n <= 0xff4; at++) { if (one && (at & 255) + n > 256) continue; if (room(at, n)) return at; } throw new Error('full'); };
  const store = (list, one) => { const key = list.join() + !!one; if (!tables.has(key)) { const at = find(list.length, one); claim(at, list); tables.set(key, 0xf000 | at); } return tables.get(key); };
  // pieces of title.asm, by number, each on any page with room
  const put = (which) => {
    for (const [from, len] of which.map((i) => part.pieces[i]).sort((x, y) => y[1] - x[1])) {
      let p = 0; while (p < 16 && !room(p << 8, len)) p++; if (p === 16) throw new Error('crowded');
      for (let k = 0; k << 8 < len; k++) went.set((from >> 8) + k, p + k);
      claim(p << 8, [...part.code.subarray(from, from + len)]);
    }
    for (const i of part.moves) if (went.has(i >> 8)) bytes[went.get(i >> 8) << 8 | (i & 255)] = 0xf0 | (went.get(part.code[i] - 0xf0) ?? 0);
  };
  const S = (n) => went.get(part.sym[n] >> 8) << 8 | (part.sym[n] & 255);
  const set = (n, v) => [v].flat().forEach((x, i) => { bytes[S(n) + i] = x; }), point = (n, a, off = 1) => { bytes[S(n) + off] = LO(a); bytes[S(n) + off + 1] = HI(a); };
  // every jump to a label goes to this address instead
  const aim = (n, a) => { for (const i of part.moves) if (went.has(i >> 8) && part.code[i - 2] === 0x4c && part.code[i - 1] === (part.sym[n] & 255) && part.code[i] === (0xf0 | part.sym[n] >> 8)) { const at = went.get(i >> 8) << 8 | (i & 255); bytes[at - 1] = LO(a); bytes[at] = HI(a); } };
  return { bytes, used, claim, room, find, store, put, S, set, point, aim };
}
function build(rom, facts, want, part) {
  // F8 if the game keeps clear of its addresses, 0840 if not, and if it uses those too then F8 again unless it touched the very two
  const big = want.size === 16; if (big && !grows(facts)) throw new Error('no16');
  const eco = want.scheme ? want.scheme === '0840' : (facts.high || facts.low) && !(facts.eco && !facts.hot && !facts.low);
  if (eco && facts.eco) throw new Error('clash');
  const toGame = eco ? [0x0c, 0x40, 0x08] : [0x8d, 0xf8, 0xff], toOurs = eco ? [0x0c, 0x00, 0x08] : [0x8d, 0xf9, 0xff];
  const game = new Uint8Array(4096); for (let i = 0; i < 4096; i++) game[i] = rom[i % rom.length];
  const way = want.way ?? (facts.resume ? (facts.starts ? 'play' : 'ready') : 'plain');
  const games = want.showGames ?? (way === 'plain' || want.menu === false ? 1 : facts.games);
  const spots = places(rom, facts), opts = facts.direction ? [] : (want.rows ?? []).filter((k) => OPTIONS[k]);
  const back = want.select !== false && spots.list.length > 0, touch = opts.length > 0 || back;
  const main = bank(part), { bytes: ours, used, claim, room, find, store, S, set, point } = main;

  // 1. the holes: where the game steps into our bank, and back
  const sites = touch ? spots.list.filter(([at]) => room(at, 6) && (claim(at, [...toGame, 0x4c, 0, 0]), true)) : [];
  const alone = !sites.length && way !== 'plain', look = alone ? (facts.resume.at & 0xfff) - (way === 'play' ? 0 : 3) : 0;   // no changes to the game: step in just the once
  if (alone) { if (look < 0) throw new Error('blocked'); claim(look, toGame); }
  let hook = null;
  if (!facts.again) { const e = facts.entry; if (e < 0xff0 && ![...sites.map(([a]) => a)].some((a) => Math.abs(a - e) < 6) && room(e + 3, 3)) { claim(e + 3, [0x4c, 0, 0]); hook = e; } }
  if (hook === null) for (let i = 0; i < 0xff0 && hook === null; i++) {      // some empty bytes the game never looks at
    let n = 0; while (n < 8 && i + n < 0xff4 && game[i + n] === game[i] && (game[i] === 0 || game[i] === 255) && !facts.touched[i + n]) n++;
    if (n === 8 && room(i + 3, 3)) { claim(i + 3, [0x4c, 0, 0]); hook = i; hook = { at: i }; }
  }
  const filler = hook !== null && typeof hook === 'object'; if (filler) hook = hook.at;
  // going in by the front door: do its first few instructions here, and step across after them
  let door = null;
  if (way === 'plain') {
    const full = rom[rom.length - 4] | rom[rom.length - 3] << 8; let e = full & 0xfff, hi = full & 0xf000; const first = [];
    if (game[e] === 0x4c) { hi = game[e + 2] << 8 & 0xf000; e = (game[e + 2] << 8 | game[e + 1]) & 0xfff; }
    const size = { 0x78: 1, 0xd8: 1, 0x9a: 1, 0xaa: 1, 0x8a: 1, 0xa8: 1, 0x98: 1, 0xea: 1, 0xe8: 1, 0xca: 1, 0xc8: 1, 0x88: 1, 0x18: 1, 0x38: 1, 0xa2: 2, 0xa9: 2, 0xa0: 2, 0x85: 2, 0x86: 2, 0x84: 2, 0x95: 2, 0x8d: 3 };
    let k = 0; while (!(e + k - 3 >= 0 && room(e + k - 3, 3) && (filler || e !== hook || k >= 3)) || (k < 3 && e + k - 3 < 0)) { const n = size[game[e + k]]; if (!n) throw new Error('door'); for (let i = 0; i < n; i++) first.push(game[e + k + i]); k += n; }
    claim(e + k - 3, toGame); door = { first, to: hi | (e + k - 3) };
  }

  // 2. the title, in the first of its places that keeps clear of those
  // the last two pieces draw the page about how to play and the QR code, and stay out if there is none
  const help = want.help ? helpPage(want.help, want.inks) : null, code = want.link ? strips(qr(want.link)) : null;
  // in 16K those two have a bank of their own, with a copy of the seventh piece, which they call
  const last = [help && 8, code && 9].filter(Boolean), pages = big ? bank(part) : main;
  main.put([0, 1, 2, 3, 4, 5, 6, 7, ...(big ? [] : last)]);
  const title = 0xf000 | S('Title');
  if (big) {
    // a way across: change banks here, and the other bank has the jump at the very next address
    const cross = (a, b, hot) => { let at = 0; while (at < 0xff4 && !(a.room(at, 6) && b.room(at, 6))) at++; if (at === 0xff4) throw new Error('full'); a.claim(at, [0x8d, hot, 0xff, 0, 0, 0]); b.claim(at, [0, 0, 0, 0x4c, 0, 0]); return { from: 0xf000 | at, to: (v) => { b.bytes[at + 4] = LO(v); b.bytes[at + 5] = HI(v); } }; };
    const there = last.map((i) => [i === 8 ? 'Help' : 'Code', cross(main, pages, 0xf7)]), low = cross(pages, main, 0xf9), start = cross(pages, main, 0xf9);
    pages.put([7, ...last]); for (const [n, w] of there) { main.aim(n, w.from); w.to(0xf000 | pages.S(n)); }
    pages.aim('Low', low.from); low.to(0xf000 | S('Low')); start.to(title);          // the picture done, back to the title's bank for the rest of the frame
    pages.bytes[0xffc] = pages.bytes[0xffe] = LO(start.from); pages.bytes[0xffd] = pages.bytes[0xfff] = HI(start.from);
  }
  ours[0xffc] = LO(title); ours[0xffd] = HI(title); ours[0xffe] = LO(title); ours[0xfff] = HI(title);
  if (hook !== null) { ours[hook + 4] = LO(title); ours[hook + 5] = HI(title); toOurs.forEach((v, i) => { game[hook + i] = v; }); if (filler) { game[0xffc] = LO(hook); game[0xffd] = 0xf0 | hook >> 8; } }

  const pic = word(want.text); if (pic.error) throw new Error(pic.error);
  columns(pic.rows).forEach((c, i) => set(['PF0L', 'PF1L', 'PF2L', 'PF0R', 'PF1R', 'PF2R'][i], c));
  set('NameCol', want.ramp);

  // 3. the figures
  const figs = (want.figures ?? []).filter(Boolean).slice(0, 2), nothing = store(Array(32).fill(0), true);
  const frames = figs.some((f) => f.frames.length > 2) ? 4 : figs.some((f) => f.frames.length > 1) ? 2 : 1;
  const stand = (v) => [...[...v].slice(0, 32).reverse(), ...Array(32).fill(0)].slice(0, 32), wide = (f) => !f ? 0 : f.size === 7 ? 32 : f.size === 5 ? 16 : 8;
  for (const [i, n] of ['ShapeA', 'ShapeB'].entries()) {
    const f = figs[i], at = []; let paint = nothing;
    if (f) { const mine = f.frames.map((x) => store(stand(f.mirror ? x.bits.map(flip) : x.bits), true)); for (let k = 0; k < 4; k++) at.push(mine[k % mine.length]);
      const col = f.frames[0].colours.slice(0, 32).map((v) => ((v & 15) < 4 ? (v & 0xf0) | 4 : v)).reverse(); /* the title is black, so nothing too dark */ paint = store(stand2(col), true); } else for (let k = 0; k < 4; k++) at.push(nothing);
    set(n, at.flatMap((a) => [LO(a), HI(a)])); point(i ? 'ColB' : 'ColA', paint); if (!i) point('ColA2', paint);
    set(i ? 'SizeB' : 'SizeA', f ? f.size : 0); set(i ? 'TurnsB' : 'TurnsA', f && f.turns !== false ? 8 : 0);
  }
  const gap = figs.length > 1 ? Math.max(24, wide(figs[1]) + 16) : 0;
  set('Frames', frames - 1); set('Apart', gap); set('FarEnd', Math.max(2, 158 - gap - wide(figs[0])));

  // 4. the menu
  const W = { start: 'FIRE STARTS', help: 'DOWN: HELP', left: ['LEFT B', 'LEFT A'], right: ['RIGHT B', 'RIGHT A'], tv: ['B-W', 'COLOR'], ...want.words };
  const lines = [W.start, ...(opts.includes('left') ? W.left : ['', '']), ...(opts.includes('right') ? W.right : ['', '']), ...(opts.includes('tv') ? W.tv : ['', '']), '', help || code ? W.help : ''];
  const kept = new Map(), text = (t) => { if (!kept.has(t)) kept.set(t, store(small(t), true)); return kept.get(t); };
  const placed = lines.map(text); set('WordLo', placed.map(LO)); set('WordHi', placed.map(HI));
  const named = games > 1 && (want.names ?? []).some(Boolean);
  if (named) { const a = Array.from({ length: games }, (_, i) => text(want.names[i] ?? '')); point('NameHi', store(a.map(HI))); point('NameLo', store(a.map(LO))); }
  const kinds = [...(games > 1 ? [1] : []), ...(named ? [2] : []), ...(opts.includes('left') ? [3] : []), ...(opts.includes('right') ? [4] : []), ...(opts.includes('tv') ? [5] : []), 6];
  while (kinds.length < 6) kinds.length < 5 && kinds.length % 2 ? kinds.unshift(0) : kinds.push(0);
  set('Kind', kinds.slice(0, 6));
  set('Most', [games, opts.includes('left') ? 2 : 0, opts.includes('right') ? 2 : 0, opts.includes('tv') ? 2 : 0]);
  set('Start', [Math.min(want.begin?.game ?? 0, games - 1), want.begin?.left ?? 255, want.begin?.right ?? 255, want.begin?.tv ?? 255]);
  set('Bright', want.colours?.[0] ?? 0x0e); set('Dull', want.colours?.[1] ?? 0x98); set('Hint', want.colours?.[2] ?? 0x2a);
  set('HasHelp', help ? 1 : code ? 3 : 0); set('Shows', code ? 3 : 2); set('Home', help ? 1 : 0); set('Hinted', (help || code) && W.help ? 1 : 0);
  if (help) { pages.set('Ink', help.ink); help.strips.forEach((b, i) => pages.point('H_' + i, pages.store(b, true))); }
  if (code) {
    code.strips.forEach((b, i) => pages.point('Q_' + i, pages.store(b, true))); if (code.strips.length > 4) pages.bytes[pages.S('Q_4')] = 0xbd;    // lda Par,x
    for (const [n, v] of [['QAbove', code.above], ['QRows', code.rows - 1], ['QHigh', code.high], ['QLeft', code.left]]) pages.bytes[pages.S(n) + 1] = v;
  }
  // TV lines: 262 for NTSC, 312 for PAL
  set('Top', facts.pal ? 69 : 43); set('Bottom', facts.pal ? 35 : 36); set('Extra', facts.pal ? 2 : 1);

  // 5. a piece of code for each read of the switches
  const merge = (c, ret, starting) => {          // LDA: A holds the switches, as the menu set them
    if (back && !starting) { const ok = c.fresh(); c.put(0xad, 0x82, 0x02, 0x29, 0x02).rel(0xd0, ok).abs(0x4c, title).at(ok); }
    const tree = (i, on, off) => {
      if (i === opts.length) { c.put(0xad, 0x82, 0x02); if (on) c.put(0x09, on); c.put(0x29, 255 & ~off & (starting ? 0xfe : 0xff)).abs(0x4c, ret); return; }
      const o = OPTIONS[opts[i]], no = c.fresh(); c.put(0xad, 0x83, 0x02, 0x29, o.ddr).rel(0xf0, no); tree(i + 1, on | o.bit, off); c.at(no); tree(i + 1, on, off | o.bit); };
    tree(0, 0, 0);
  };
  const consts = new Map(), constant = (v) => { if (!consts.has(v)) consts.set(v, store([v])); return consts.get(v); };
  const each = (c, op, ret, starting) => {        // any other instruction: work out the whole byte first, then do it with that
    c.put(0x48);
    const ask = [[0x82, 0x01, 0x01], ...(back ? [] : [[0x82, 0x02, 0x02]]), ...(opts.includes('tv') ? [] : [[0x82, 0x08, 0x08]]), ...(opts.includes('left') ? [] : [[0x82, 0x40, 0x40]]), ...(opts.includes('right') ? [] : [[0x82, 0x80, 0x80]]), ...opts.map((k) => [0x83, OPTIONS[k].ddr, OPTIONS[k].bit])].slice(starting ? 1 : 0);
    if (back && !starting) { const ok = c.fresh(); c.put(0xad, 0x82, 0x02, 0x29, 0x02).rel(0xd0, ok).abs(0x4c, title).at(ok); }
    const tree = (i, v) => {
      if (i === ask.length) { c.put(0x68); if (op === 0x2c) c.abs(0x2c, constant(v)); else c.put(IMMEDIATE[op], v); c.abs(0x4c, ret); return; }
      const [reg, mask, bit] = ask[i], no = c.fresh(); c.put(0xad, reg, 0x02, 0x29, mask).rel(0xd0, no).abs(0x4c, no + 'z').at(no); tree(i + 1, v | bit); c.at(no + 'z'); tree(i + 1, v); };
    tree(0, 0x34 | (back ? 2 : 0));
  };
  // One copy for all the places that use the same instruction, if the game leaves room on its stack for a visit.
  const shared = new Map(), share = (facts.stack & 0x7f) < ((facts.resume?.s ?? 0xff) & 0x7f) - 2 && sites.length > 1;
  const handler = (op, ret, starting) => {
    if (share && !starting) {
      if (!shared.has(op)) { const c = new Code(); if (op === 0xad) merge(c, 'end', false); else each(c, op, 'end', false); c.at('end').put(0x60); const a = 0xf000 | find(c.b.length); claim(a & 0xfff, c.done(a)); shared.set(op, a); }
      const c = new Code().abs(0x20, shared.get(op)).abs(0x4c, ret), a = 0xf000 | find(6); claim(a & 0xfff, c.done(a)); return a;
    }
    const c = new Code(); if (op === 0xad) merge(c, ret, starting); else each(c, op, ret, starting); const a = 0xf000 | find(c.b.length); claim(a & 0xfff, c.done(a)); return a; };
  let changed = 0;
  for (const [spot, full] of sites) {
    let h; try { h = handler(game[spot], full); } catch (e) { if (e.message !== 'full') throw e; if (opts.length) throw e; continue; }
    ours[spot + 4] = LO(h); ours[spot + 5] = HI(h); toOurs.forEach((v, i) => { game[spot + i] = v; }); changed++;
  }

  // 6. the code that starts the game
  const c = new Code(), ddr = () => { c.put(0x8d, 0x83, 0x02, 0xa9, 0xff, 0x8d, 0x82, 0x02); };
  let exit, starts = 1;
  if (way === 'plain') {
    if (opts.length) ddr();
    c.put(0xa2, 0x00, 0x8a).at('z').put(0x95, 0x00, 0xe8).rel(0xd0, 'z');
    c.put(...door.first).abs(0x4c, door.to);
    exit = store(c.done(0xf000 | find(c.b.length)));
  } else {
    const R = facts.resume, J = facts.times.length ? Math.min(want.moments, facts.times[0].v.length) : 1, times = J > 1 ? facts.times.map((k) => ({ at: k.at, v: k.v.slice(0, J) })) : [], total = facts.pal ? 312 : 262; starts = J;
    const img = store([...R.ram]), regs = store([...R.regs].slice(0, 0x2b));
    const cols = games > 1 ? facts.columns.map((k) => [k.at, store(k.v)]) : [];
    const moving = times.map((k) => [k.at, store(k.v)]);
    if (opts.length) ddr();
    c.put(0xa9, 0x02, 0x85, 0x02, 0x85, 0x00, 0x85, 0x02, 0x85, 0x02, 0x85, 0x02, 0xa9, 0x00, 0x85, 0x00);
    const wait = want.wait ?? [255, 40];
    c.put(0xa9, wait[0], 0x8d, 0x96, 0x02);
    c.put(0xa2, 0x04).at('p').abs(0xbd, store(R.places)).abs(0x20, 0xf000 | S('Place')).put(0xca).rel(0x10, 'p').put(0x85, 0x02, 0x85, 0x2a);   // its sprites
    c.put(0xa5, 0x84, 0x29, J - 1, 0xaa, 0x9a);                                            // which moment to begin from, kept in S
    c.put(0xa2, 0x00).at('r').abs(0xbd, img).put(0x95, 0x80, 0xe8).rel(0x10, 'r');           // its memory
    c.put(0xba); for (const [z, t] of moving) c.abs(0xbd, t).put(0x85, 0x80 | z);
    for (const [z, t] of cols) c.abs(0xb9, t).put(0x85, 0x80 | z);
    c.put(0x85, 0x2b, 0xa2, 0x29).at('t').abs(0xbd, regs).put(0x95, 0x00, 0xca, 0xe0, 0x14).rel(0xd0, 't');   // the picture and sound chip, all but the strobes
    c.put(0xa2, 0x0f).at('u').abs(0xbd, regs).put(0x95, 0x00, 0xca, 0xe0, 0x03).rel(0xd0, 'u').put(0x85, 0x2c);
    c.at('w').put(0xad, 0x84, 0x02).rel(0xd0, 'w').put(0xa2, wait[1]).at('x').put(0x85, 0x02, 0xca).rel(0xd0, 'x');
    // line 0 of the game's own frame begins here
    const t = R.timer, goal = R.line * 76 + R.cycle, sets = [0xa9, R.regs[1], 0x85, 0x01, 0xa2, R.s, 0x9a, 0xa2, R.x, 0xa0, R.y, R.p & 1 ? 0x38 : 0x18, R.p & 8 ? 0xf8 : 0xd8, 0xa9, R.a], tail = 2 + 3 + 2 + 2 + 2 + 2 + 2 + 2 + 2 + 3;
    const div = t.over ? 1 : t.d; let m = tail; if (div > 1 && div < 1024) while (m % div !== t.sub || m - tail === 1) m++;
    const value = t.over ? (t.v + m) & 255 : Math.min(255, t.v + 1 + Math.floor((m - 1) / div)), reg = { 1: 0x94, 8: 0x95, 64: 0x96, 1024: 0x97 }[div];
    const write = (n) => c.put(0xa9, n, 0x8d, reg, 0x02), begin = goal - m - 6, lines = Math.floor(begin / 76), rest = begin - lines * 76;
    c.put(0xa9, 0x02, 0x85, 0x02, 0x85, 0x00);                                              // VSYNC on
    if (lines >= 4) {
      c.put(0x85, 0x02, 0x85, 0x02, 0x85, 0x02, 0xa9, R.regs[0], 0x85, 0x00);
      const skip = lines - (rest < 8 ? 1 : 0) - 3, over = rest < 8 ? rest + 76 : rest;      // three lines are gone already
      if (skip > 0) c.put(0xa2, skip).at('y').put(0x85, 0x02, 0xca).rel(0xd0, 'y');
      delay(c, Math.max(2, over - (skip > 0 ? 4 : 5)));
      write(value); if (m > tail) delay(c, m - tail);
      c.put(...sets);
    } else {                                    // it looks at them straight after the sync, or during it
      const soon = Math.max(goal - tail - 11, 8), n = Math.floor(soon / 76);
      for (let i = 0; i < n; i++) c.put(0x85, 0x02);
      const left = soon - n * 76 - (n ? 0 : 3); if (left >= 2) delay(c, left);
      write(t.over ? (t.v + tail + 5) & 255 : Math.min(255, t.v + 1)); c.put(0xa9, R.regs[0], 0x85, 0x00, ...sets);
    }
    // and in at the place where it reads the switches, with RESET down for this one look
    const here = sites.find(([k]) => k === (R.at & 0xfff)), op = game0(rom, R.at & 0xfff);
    if (here || way === 'play') c.abs(0x4c, handler(op, R.at & 0xffff, way === 'play')); else c.abs(0x4c, (R.at - 3) & 0xffff);
    exit = 0xf000 | find(c.b.length, c.b.length < 256); claim(exit & 0xfff, c.done(exit)); void total;
  }
  point('Exit', exit);
  const out = new Uint8Array(big ? 16384 : 8192);
  // emulators and cartridges know this scheme by these bytes, twice, and Stella needs the gap
  // 16K: the title, its pages, the game, and the title again. Consoles and emulators start in different banks, and all but the game's go straight to the title
  if (big) [ours, pages.bytes, game, ours].forEach((b, i) => out.set(b, i * 4096));
  else if (eco) { const at = find(9); claim(at, [0x0c, 0x00, 0x08, 0x4c, 0xea, 0x0c, 0x00, 0x08, 0x4c]); out.set(ours); out.set(game, 4096); } else { out.set(game); out.set(ours, 4096); }
  return { rom: out, scheme: big ? 'F6' : eco ? '0840' : 'F8', size: big ? 16 : 8, starts, way, games, opts, back: back && changed > 0, help: !!help, code: !!code, moments: want.moments, changed, free: used.reduce((n, v) => n + !v, 0) };
}
const stand2 = (col) => { const v = [...col]; while (v.length < 32) v.push(0); return v; };
const game0 = (rom, at) => rom[at % rom.length];
export const flip = (v) => { let r = 0; for (let i = 0; i < 8; i++) if (v >> i & 1) r |= 128 >> i; return r; };
