// Plays a cartridge with no window and writes down what the title needs to know:
// where it reads the console's switches, how many games SELECT steps through,
// what memory each one sets, which switches matter, and what the players look like.
import { rig } from './rig.js';
import { firstOf } from './known.js';

export const isSwitches = (a) => (a & 0x1280) === 0x280 && (a & 7) === 2;
const isDirection = (a) => (a & 0x1280) === 0x280 && (a & 7) === 3;
const T0 = 110;                                 // frames left alone before anything is asked of it
const TIMES = 16;                             // moments to begin from, so that no two games start alike
const ALL = [...Array(128).keys()];

function watch(s, rom, seen) {
  s.clock = () => s.board._cpuCycles; s.regs = new Uint8Array(64); s.vs = 0; s.reads = []; s.frameReads = []; s.grp = [0, 0];
  let sync = false;
  s.write = (a, v) => {
    if ((a & 0x1800) === 0x800) seen.eco = true;
    if (!(a & 0x1080)) {
      const r = a & 0x3f;
      if (r === 0) { const on = !!(v & 2); if (on && !sync) { s.vs = s.clock(); s.vh = s.tia._hctr; s.frameReads = s.reads; s.reads = []; } sync = on; }
      if (r === 0x1b || r === 0x1c) s.grp[r - 0x1b]++;
      s.regs[r] = v; if (r === 0x2b) s.regs.fill(0, 0x20, 0x25);   // HMCLR clears the five motion registers
    } else if ((a & 0x1180) === 0x180 && !(a & 0x200)) { if ((a & 0xff) < seen.stack) seen.stack = a & 0xff; } else if (a & 0x1000) { if ((a & 0xfff) >= 0xff6) seen.high = seen.hot = true; if ((a & 0xfff) < 0x100) seen.low = true; } else if (isDirection(a) && s.frame > 3) seen.direction = true;
  };
  s.read = (a, v) => {
    if ((a & 0x1800) === 0x800) seen.eco = true;
    if (a & 0x1000) { const i = a & 0xfff; seen.rom[i] = 1; if (i >= 0xff6 && i <= 0xff9) seen.high = true; if (i === 0xff8 || i === 0xff9) seen.hot = true; if (i === seen.entry && s.frame > 2 && s.cpu.executionState === 1) seen.again = true; }
    else if (isSwitches(a)) { const at = s.cpu._lastInstructionPointer; seen.sites.add(at); s.reads.push(at); s.onSwitches?.(at); }
  };
}
// Where the five sprites are, as the dots that the title's own Place puts them at: the two
// players, the two missiles and the ball. Some games place one at power on and never again.
function places(tia) {
  const gone = tia._hstate ? tia._hctr - 68 : tia._extendedHblank ? 8 : 0;
  return [tia._player0, tia._player1, tia._missile0, tia._missile1, tia._ball].map((o) => (5 - o._counter + gone + 320) % 160);
}
// what the machine holds at the moment it reads the switches
function state(s, at) {
  const c = s.cpu.state, t = s.pia, since = (s.clock() - s.vs) + s.vh / 3;
  return { at, ram: t.ram.slice(), regs: s.regs.slice(), places: places(s.tia), a: c.a, x: c.x, y: c.y, s: c.s, p: c.flags, line: Math.floor(since / 76), cycle: Math.round(since % 76), timer: { v: t._timerValue, d: t._timerDivide, sub: t._subTimer, over: t._timerWrapped } };
}
function frameState(s, n = 0) { let got = null, i = 0; s.onSwitches = (at) => { if (i++ === n) got = state(s, at); }; s.step(); s.onSwitches = null; return got; }

export function random(seed) { return (n) => { seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff; return (seed >> 8) % n; }; }
const MOVES = ['U', 'D', 'L', 'R', 'UF', 'DF', 'LF', 'RF', 'F', '', 'R', 'L', 'UR', 'DL'];
export function fiddle(s, rnd, i) {              // push everything about, as a person who has not read the manual
  if (i % 14 === 0) { s.stick(0, MOVES[rnd(MOVES.length)]); s.stick(1, MOVES[rnd(MOVES.length)]); for (let k = 0; k < 4; k++) s.paddle(k, rnd(100) / 100); }
}

// --- the figures: what the two players draw, line by line ---
class Figures {
  constructor(H) { this.H = H; this.shapes = new Map(); this.last = [[], []]; this.lines = [[], []]; this.opening = true; }
  line(s) {
    const t = s.tia, y = s.line - s.began;
    for (let p = 0; p < 2; p++) {
      const o = p ? t._player1 : t._player0, busy = s.grp[p] > 2; s.grp[p] = 0;
      let v = t._frameManager.vblank || busy ? 0 : o._delaying ? o._patternOld : o._patternNew;
      if (v && o._reflected) v = flip(v);
      this.lines[p][y] = v ? { v, c: s.regs[6 + p], x: (t._hctr - o._counter + 320) % 160, n: s.regs[4 + p] & 7 } : null;
    }
  }
  frame() {
    for (let p = 0; p < 2; p++) {
      const L = this.lines[p], now = [];
      for (let y = 0; y < L.length; y++) {
        if (!L[y]) continue;
        let e = y; while (e + 1 < L.length && (L[e + 1] || (L[e + 2] && e + 2 < L.length)) && (!L[e + 1] || L[e + 1].x === L[y].x)) e++;
        const rows = []; for (let k = y; k <= e; k++) rows.push(L[k]);
        const wide = new Set(rows.filter(Boolean).map((r) => r.v)).size;
        if (rows.length >= 4 && rows.length <= 64 && wide > 1) now.push(this.add(rows, y, p));
        y = e;
      }
      for (const a of now) { a.hit = null; for (const b of this.last[p]) if (Math.abs(a.y - b.y) <= 4 && Math.abs(a.x - b.x) <= 8) { a.hit = b; break; } if (a.hit) { if (a.hit.x !== a.x || a.hit.y !== a.y) a.shape.moved++; if (a.hit.shape !== a.shape) { const m = a.hit.shape.next; m.set(a.shape, (m.get(a.shape) ?? 0) + 1); } } }
      this.last[p] = now; this.lines[p] = [];
    }
  }
  add(rows, y, p) {
    let r = rows; if (r.length > 32) r = r.filter((_, i) => i % 2 === 0);
    const bits = r.map((q) => (q ? q.v : 0)), key = bits.join(), other = bits.map(flip).join();
    let shape = this.shapes.get(key) ?? this.shapes.get(other);
    if (!shape) { shape = { bits, colours: r.map((q, i) => (q ?? r.slice(0, i).findLast(Boolean) ?? rows[0]).c), size: rows[0].n === 5 ? 5 : rows[0].n === 7 ? 7 : 0, seen: 0, home: 0, moved: 0, next: new Map() }; this.shapes.set(key, shape); }
    shape.seen++; if (this.opening) shape.home++;
    return { shape, y, x: rows[0].x };
  }
  // the best of them, each with the frames of its walk
  list(max = 14) {
    const all = [...this.shapes.values()].filter((s) => s.seen >= 6 && s.bits.filter(Boolean).length >= 4), used = new Set(), out = [];
    const runs = all.map((s) => [s.bits, s.bits.map(flip)].map((b) => `,${b.join().replace(/^(0,)+|(,0)+$/g, '')},`));
    all.forEach((s, i) => { s.piece = all.some((t, j) => t.bits.length >= s.bits.length + 2 && t.seen * 10 >= s.seen && runs[j].some((b) => b !== runs[i][0] && b.includes(runs[i][0]))); });
    all.sort((a, b) => score(b) - score(a));
    for (const s of all) {
      if (used.has(s)) continue;
      const walk = [s]; let at = s;
      while (walk.length < 4) {
        const go = [...at.next].filter(([t, n]) => !walk.includes(t) && !used.has(t) && n >= 3 && n >= at.seen * 0.02 && Math.abs(t.bits.length - s.bits.length) <= 6).sort((a, b) => b[1] - a[1])[0];
        if (!go || ![...go[0].next].some(([t, n]) => n >= 3 && (walk.includes(t) || walk.length < 3))) break;
        walk.push(go[0]); at = go[0];
      }
      if (walk.length === 3) walk.push(walk[1]);
      for (const w of walk) used.add(w);
      out.push({ frames: walk.map((w) => ({ bits: w.bits, colours: w.colours })), size: s.size, seen: s.seen, moved: s.moved });
      if (out.length === max) break;
    }
    return out;
  }
}
const flip = (v) => { let r = 0; for (let i = 0; i < 8; i++) if (v >> i & 1) r |= 128 >> i; return r; };
// whole pictures from the game the title opens with come first, then the ones that move most
const score = (s) => (Math.min(s.moved, 400) * 4 + Math.min(s.seen, 300) + (s.bits.length >= 7 ? 200 : 0) + (s.home >= 30 && s.moved >= 10 ? 1600 : 0)) * (s.piece ? 0.2 : 1);

export async function study(rom, { progress = () => {} } = {}) {
  const seen = { rom: new Uint8Array(4096), sites: new Set(), high: false, hot: false, low: false, eco: false, direction: false, again: false, stack: 0xff, entry: (rom[rom.length - 4] | rom[rom.length - 3] << 8) & 0xfff };
  const r = { size: rom.length, games: 1, columns: [], times: [], figures: [], uses: {}, pal: false };
  const fresh = async () => { const s = await rig(rom, { pal: r.pal }); watch(s, rom, seen); return s; };
  let one = null, back = null, zero = null;
  const start = async (n = T0) => {              // n frames after power on
    if (!one) { one = await fresh(); zero = one.save(); one.run(T0); back = one.save(); }
    back(); one.stick(0, ''); one.stick(1, ''); one.onSwitches = null; one.run(n - T0); return one;
  };
  const finish = () => Object.assign(r, { sites: [...seen.sites], high: seen.high, hot: seen.hot, low: seen.low, eco: seen.eco, direction: seen.direction, again: seen.again, stack: seen.stack, touched: seen.rom });

  let s = await fresh(); s.run(60); r.lines = s.last; r.pal = s.last > 287; progress(0.03);
  if (s.crashed) { r.broken = true; return finish(); }

  // Left alone: what moves by itself, and where in each frame it reads the switches
  s = await start(); r.lines = s.last;
  const looks = [];
  for (let i = 0; i < 40; i++) { const got = []; s.onSwitches = (at) => { if (got.length < 8) got.push(state(s, at)); }; s.step(); s.onSwitches = null; looks.push(got); s.run(i % 3); }
  const spots = [...new Set(looks.flatMap((g) => g.map((x) => x.at)))], steady = [];
  for (const at of spots) {                     // for each place it reads them: the moments when all but the memory is alike
    const all = looks.map((g) => g.find((x) => x.at === at)).filter(Boolean), kinds = new Map();
    for (const g of all) { const k = [g.s, g.line, g.timer.d, g.timer.over ? 0 : g.timer.v].join(); kinds.set(k, [...(kinds.get(k) ?? []), g]); }
    const top = [...kinds.values()].sort((x, y) => y.length - x.length)[0]; let n = TIMES; while (n > top.length) n /= 2;
    if (top.length >= 3) steady.push(Array.from({ length: n }, (_, i) => top[Math.floor(i * top.length / n)]));
  }
  steady.sort((x, y) => looks.findIndex((g) => g.some((v) => v.at === x[0].at)) - looks.findIndex((g) => g.some((v) => v.at === y[0].at)));
  r.perFrame = Math.max(...looks.map((g) => g.length));
  progress(0.1);

  // RESET as a person presses it, at two moments: the bytes that agree are what starting means
  const moves = new Uint8Array(128); if (steady.length) for (const g of steady[0]) for (const i of ALL) if (g.ram[i] !== steady[0][0].ram[i]) moves[i] = 1;
  let after = [], started = [];
  for (const h of [1, 2, 6, 20]) {               // the shortest press that does it
    after = [];
    for (const wait of [0, 17]) { s = await start(T0 + wait); s.reset(true); s.run(h); s.reset(false); s.run(31 - h); after.push(s.pia.ram.slice()); }
    s = await start(T0 + 31); const left = [s.pia.ram.slice()]; s.run(17); left.push(s.pia.ram.slice());
    started = ALL.filter((i) => !moves[i] && left[0][i] === left[1][i] && after[0][i] === after[1][i] && after[0][i] !== left[0][i]);
    r.press = h; if (started.length > 1) break;
  }
  progress(0.16);

  // Is one look at the switches with RESET down enough to start it? Which look?
  let best = -1, most = 0;
  for (let k = 0; k < steady.length && started.length; k++) {
    s = await start(); let done = false; const real = s.pia.read; const spot = steady[k][0].at;
    s.pia.read = (a) => { const v = real.call(s.pia, a); if (!done && isSwitches(a) && s.cpu._lastInstructionPointer === spot) { done = true; return v & 0xfe; } return v; };
    s.run(31); s.pia.read = real; const hit = started.filter((j) => s.pia.ram[j] === after[0][j]).length;
    if (hit > most) { most = hit; best = k; }
    if (hit > started.length * 0.95) break;
  }
  r.hit = [most, started.length, steady.length];
  r.starts = best >= 0 && most >= Math.max(1, started.length * 0.6);
  const from = steady[r.starts ? best : 0];
  progress(0.24);
  if (from) {
    r.resume = from[0];
    for (const i of ALL) if (from.some((g) => g.ram[i] !== from[0].ram[i])) r.times.push({ at: i, v: from.map((g) => g.ram[i]) });
  }

  // SELECT, over and over, until the first game comes round again
  let by = [];
  if (from) {
    s = await start(); s.run(60);
    const quiet = new Uint8Array(128).fill(1), ram0 = s.pia.ram.slice(); for (let i = 0; i < 40; i++) { s.step(); for (const k of ALL) if (s.pia.ram[k] !== ram0[k]) quiet[k] = 0; }
    const here = s.save(); let K = ALL.filter((k) => quiet[k]), hold = 0;
    for (const h of [3, 8, 20, 40]) {            // how long must it be held?
      here(); s.run(h + 8); const idle = s.pia.ram.slice(); here(); s.select(true); s.run(h); s.select(false); s.run(8);
      if (K.some((k) => s.pia.ram[k] !== idle[k] && idle[k] === ram0[k])) { hold = h; break; }
    }
    here(); const short = hold;
    if (hold) {
      // uneven rests, so that a clock does not look like something that counts presses
      let REST = [12, 15, 11, 19, 13, 16, 14], states = [], round = 0, more = 0, missed = 0, counter = -1, first = null;
      const press = () => { s.select(true); if (hold) s.run(hold); else { const was = s.pia.ram.slice(); for (let i = 0; i < 48 && K.every((k) => s.pia.ram[k] === was[k]); i++) s.step(); } s.select(false); s.run(REST[states.length % REST.length] + more); states.push(s.pia.ram.slice()); };
      const next = (a, b) => b === ((a + 1) & 255) || ((a & 15) === 9 && b === ((a + 7) & 255));
      const counts = (k) => { let up = 0; for (let i = states.length - 1; i > 0 && next(states[i - 1][k], states[i][k]); i--) up++; return up; };
      const fresh = (slow) => { here(); states = []; round = 0; more = slow; missed = 0; counter = -1; by = []; }, kept = () => ({ K, hold, REST, states, round, more, by, back: s.save() });
      const go = () => {
      while (states.length < 140 && missed < 12 && !s.crashed) {
        press(); progress(0.24 + 0.3 * (1 - Math.exp(-states.length / 25)));
        if (counter < 0 && states.length >= 6 && states.length <= 16) counter = K.find((k) => counts(k) >= 4) ?? -1;
        if (counter >= 0) {                     // a byte that goes up by one at each press: wait for it to come round
          const v = states.map((m) => m[counter]), last = v.length - 1;
          if (v[last] === v[last - 1]) { states.pop(); missed++; more += 5; continue; }     // a press it did not notice
          const was = v.lastIndexOf(v[last], last - 1);
          if (was >= 0 && v[last] !== v[last - 1] + 1 || was >= 0 && was < last - 1) { round = last - was; by = [counter]; break; }
        } else if (states.length === 16) {       // few games: the commonest of the short patterns that repeat
          const per = (k) => { for (let p = 1; p <= 6; p++) { let ok = true; for (let i = 3; i + p < states.length; i++) if (states[i][k] !== states[i + p][k]) { ok = false; break; } if (ok) return p; } return 0; };
          const gcd = (x, y) => (y ? gcd(y, x % y) : x), all = K.map((k) => [k, per(k)]).filter((p) => p[1] > 1), n = (p) => all.filter((q) => q[1] === p).length;
          if (all.length) { const most = [...all].sort((x, y) => n(y[1]) - n(x[1]) || y[1] - x[1])[0][1]; round = all.map((p) => p[1]).filter((p) => p % most === 0).reduce((x, y) => x * y / gcd(x, y), most); if (round > 12) round = most; by = all.filter((p) => round % p[1] === 0).map((p) => p[0]); break; }
        }
      }
      if (!round) {                              // it watched something that goes up at every press and never comes round. So: the longest pattern that repeats
        const per = (k) => { for (let p = 2; 2 * p + 3 <= states.length; p++) { let ok = true; for (let i = 3; i + p < states.length && ok; i++) ok = states[i][k] === states[i + p][k]; if (ok) return p; } return 0; };
        const all = K.filter((k) => states.length > 6 && states.some((m, i) => i > 3 && m[k] !== states[3][k])).map((k) => [k, per(k)]).filter((p) => p[1]);
        round = Math.max(0, ...all.map((p) => p[1])); by = all.filter((p) => p[1] === round).map((p) => p[0]);
      }
      };
      go(); if (round === 2) { first = kept(); fresh(24); go(); }      // twice if it looks like two games: some take no notice of a press that comes soon after another
      // two games are two at any speed: a byte that told them apart still goes back and forth
      const still = first?.by.some((k) => { const v = states.slice(3).map((m) => m[k]); return v.length > 3 && v[0] !== v[1] && v.every((x, i) => x === v[i % 2]); });
      if (first && (still || round <= first.round || round > 130)) { first.back(); ({ states, round, more, by } = first); }      // no better: as it was
      // the seven rests come round too, so a count in sevens may be the rests and not the games. Some games look at SELECT
      // only every few pictures and miss a short press, and some have a clock that starts again at each press. So count
      // again, holding SELECT until the game takes notice, with even rests, at two speeds, and without what moves by itself
      if (round && round % 7 === 0) {
        const as = kept(), moves = new Set(); here();
        for (let i = 0; i < 2; i++) { s.select(true); s.run(Math.max(hold, 8)); s.select(false); s.run(12); const was = s.pia.ram.slice(); for (let j = 0; j < 40; j++) { s.step(); for (const k of K) if (s.pia.ram[k] !== was[k]) moves.add(k); } }
        K = K.filter((k) => !moves.has(k));
        const even = [24, 41].map((rest) => { hold = 0; REST = [rest]; fresh(0); go(); return kept(); });
        const use = even[0].round === even[1].round ? even[1] : as; use.back(); ({ K, hold, REST, states, round, more, by } = use);
      }
      if (round > 1 && round <= 130) {
        // where in the round the game it opens with comes
        const n = states.length; let j = -1; for (let i = n - 1; i >= Math.max(0, n - round); i--) if (by.every((k) => states[i][k] === ram0[k])) { j = i; break; }
        const own = j >= 0; if (!own) j = n - 1;
        while (states.length < j + round + 2) press();
        // what belongs to the choice comes round with it; what does not is a clock
        const again = (k) => { for (let i = Math.max(Math.min(3, j), 0); i + round < states.length; i++) if (states[i][k] !== states[i + round][k]) return false; return true; };
        const order = [own ? from[0].ram : states[j], ...states.slice(j + 1, j + round)];
        r.games = round;
        for (const k of K) if (again(k) && order.some((m) => m[k] !== order[0][k])) r.columns.push({ at: k, v: order.map((m) => m[k]) });
        if (!r.columns.length) r.games = 1;
      }
      r.hold = short;
    }
  }
  // Starting sets most of those bytes again from one or two of them. Find the few that are enough.
  if (r.games > 1 && r.starts) {
    const tests = [...new Set([1, 2, 5, Math.floor(r.games / 3), Math.floor(r.games / 2), Math.floor(r.games * 0.7), r.games - 1])].filter((g) => g < r.games), spot = r.resume.at;
    const begin = async (g, list) => {
      const q = await start(); for (const c of list) q.pia.ram[c.at] = c.v[g];
      let done = false; const real = q.pia.read; q.pia.read = (a) => { const v = real.call(q.pia, a); if (!done && isSwitches(a) && q.cpu._lastInstructionPointer === spot) { done = true; return v & 0xfe; } return v; };
      q.run(40); q.pia.read = real; return q.pia.ram.join();
    };
    const truth = []; for (const g of tests) truth.push(await begin(g, r.columns));
    const enough = async (list) => { for (const [i, g] of tests.entries()) if (await begin(g, list) !== truth[i]) return false; return true; };
    const drop = async (some) => { if (!some.length) return; const rest = r.columns.filter((c) => !some.includes(c)); if (rest.length && await enough(rest)) { r.columns = rest; return; } if (some.length > 1) { const h = some.length >> 1; await drop(some.slice(0, h)); await drop(some.slice(h)); } };
    const first = r.columns.filter((c) => by.includes(c.at)); if (first.length && await enough(first)) r.columns = first; else await drop([...r.columns]);
  }
  progress(0.6);

  // Play a little of several of them, to see the figures and which switches matter
  const figures = new Figures(s.H), tries = r.games > 1 ? [...new Set([0, 1, Math.floor(r.games / 4), Math.floor(r.games / 2), Math.floor(r.games * 3 / 4), r.games - 1])] : [0];
  const play = async (game, frames, set, draw) => {
    const q = await start(T0), rnd = random(7 + game), trail = []; q.left(false); q.right(false); q.mono(false); set?.(q); q.run(4);
    for (const c of r.columns) q.pia.ram[c.at] = c.v[game];
    q.reset(true); q.run(Math.max(4, r.press)); q.reset(false);
    const plain = q.tickLine; if (draw) { q.tickLine = () => { plain(); figures.line(q); }; q.grp = [0, 0]; }
    for (let i = 0; i < frames && !q.crashed; i++) { fiddle(q, rnd, i); q.step(); if (draw) figures.frame(); if (i % 4 === 0) { let h = 0; for (let k = 0; k < q.img.length; k += 3) h = Math.imul(h ^ q.img[k], 16777619); trail.push([h, q.pia.ram.slice()]); } }
    q.tickLine = plain; q.left(false); q.right(false); q.mono(false); return trail;
  };
  const SWITCH = { left: (q) => q.left(true), right: (q) => q.right(true), tv: (q) => q.mono(true) };
  const bits = { left: 0x40, right: 0x80, tv: 0x08 };
  for (const [i, g] of tries.entries()) {
    figures.opening = !i; const base = await play(g, i ? 260 : 700, null, true); progress(0.6 + 0.2 * (i + 1) / tries.length);
    if (i < 3) for (const k of Object.keys(SWITCH)) if (!r.uses[k]) {
      const other = await play(g, i ? 260 : 500, SWITCH[k]);
      r.uses[k] = other.some(([h, m], j) => base[j] && (k === 'tv' ? h !== base[j][0] : ALL.filter((b) => m[b] !== base[j][1][b] && (m[b] ^ base[j][1][b]) !== bits[k]).length > 1));
      progress(0.8 + 0.06 * (i + 1));
    }
  }
  r.figures = figures.list();
  const first = firstOf(rom); if (first) for (const c of r.columns) c.v = [...c.v.slice(first), ...c.v.slice(0, first)];
  return finish();
}
