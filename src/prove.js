// Plays a finished cartridge beside the original and says whether it may be handed over.
import { rig } from './rig.js';
import { fiddle, random } from './study.js';
import { make } from './make.js';

const ALL = [...Array(128).keys()], HELP = 0x2e;     // where title.asm keeps whether that page is showing

// A picture as its upright edges: where a dot differs from the one to its left. Colours that
// cycle make no difference to it, and a sprite in the wrong place does.
function edges(s) { const px = s.img, e = new Uint8Array(px.length); for (let i = 1; i < px.length; i++) e[i] = i % 160 && px[i] !== px[i - 1] ? 1 : 0; return e; }
// How far apart two of those are, from 0 to 1. The emulator may put a game higher or lower
// on its screen than it did last time, so they are lined up first, by how busy each line is.
function apart(p, q) {
  const high = p.length / 160, busy = (e) => Array.from({ length: high }, (_, y) => { let n = 0; for (let x = 0; x < 160; x++) n += e[y * 160 + x]; return n; }), P = busy(p), Q = busy(q), ups = [];
  for (let up = -24; up <= 24; up++) { let d = 0; for (let y = 0; y < high; y++) d += Math.abs((P[y] ?? 0) - (Q[y - up] ?? 0)); ups.push([d, up]); }
  let best = 1; for (const [, up] of ups.sort((x, y) => x[0] - y[0]).slice(0, 4)) { let both = 0, one = 0; for (let i = Math.max(0, up * 160), n = p.length + Math.min(0, up * 160); i < n; i++) { const u = p[i], v = q[i - up * 160]; both += u & v; one += u | v; } best = Math.min(best, one ? 1 - both / one : 0); }
  return best;
}
// The original, opened at game g the way a person would, with its memory after n frames
async function original(rom, facts, g, wait, n, way) {
  const s = await rig(rom, { pal: facts.pal }); if (way === 'plain') { s.run(n + wait); return s; } s.run(110 + wait);
  for (const c of facts.columns) s.pia.ram[c.at] = c.v[g];
  if (way === 'play') { s.reset(true); s.run(facts.press); s.reset(false); s.run(n - facts.press); } else s.run(n);
  return s;
}
export async function prove(rom, facts, made) {
  const out = { problems: [] }, want = facts.pal ? 312 : 262, bad = (t) => { out.problems.push(t); return out; };
  const START = made.way === 'plain' ? 100 : 48;  // frames into the game when the two are compared. The emulator shows nothing for a while after power on
  const n = made.games, games = [...new Set([0, 1, n >> 1, n - 1])].filter((g) => g < n);
  for (const g of games) {
    const s = await rig(made.rom, { pal: facts.pal, scheme: made.scheme }); s.run(6 + g);
    for (let i = 0; i < 30; i++) { s.step(); if (s.last !== want || s.crashed) return bad(`the title has ${s.last} lines`); }
    if (g === games[0] && (made.help || made.code)) {             // the page about how to play, and the code behind it, there and back
      for (const [n, what] of [made.code && [3, 'QR code'], made.help && [1, 'page about how to play']].filter(Boolean)) { s.pia.ram[HELP] = n; for (let i = 0; i < 12; i++) { s.step(); if (s.last !== want || s.crashed) return bad(`the ${what} has ${s.last} lines`); } }
      s.stick(0, 'U'); s.run(3); s.stick(0, ''); s.run(3); if (s.pia.ram[HELP] || s.last !== want) return bad(`the ${made.help ? 'page about how to play' : 'QR code'} does not go back`);
    }
    s.pia.ram[0] = g; s.run(2); s.stick(0, 'F'); s.run(3); s.stick(0, '');
    const a = await original(rom, facts, g, 0, START, made.way), b = await original(rom, facts, g, 23, START, made.way);
    // ours began a frame or so earlier or later, so find the moment that matches best
    const ram = a.pia.ram.slice(), b0 = b.pia.ram.slice(), shots = [a, b].map((o) => [edges(o)]);
    for (const [i, o] of [a, b].entries()) for (let k = 0; k < 3; k++) { o.step(); shots[i].push(edges(o)); }
    const own = Math.min(...shots[1].map((q) => apart(shots[0][1], q))); let pic = 1;
    const still = ALL.filter((i) => ram[i] === b0[i]); let off = still; s.run(START - 8);
    for (let k = 0; k < 18 && off.length; k++) { const d = still.filter((i) => s.pia.ram[i] !== ram[i]); if (d.length < off.length) off = d; if (k % 2 === 0 && pic > 0.05) { const e = edges(s); for (const q of shots.flat()) pic = Math.min(pic, apart(e, q)); } s.step(); }
    out.pic = Math.max(out.pic ?? 0, pic); out.own = Math.max(out.own ?? 0, own);
    if (s.crashed) return bad(`game ${g + 1} stops`);
    out.off = Math.max(out.off ?? 0, off.length / Math.max(1, still.length)); (out.bytes ??= {})[g + 1] = off.map((i) => (i + 128).toString(16)).join(' ');
    if (pic > 0.5 && pic > own + 0.25) return bad(`game ${g + 1} looks different`);   // own: how far two runs of the original are apart
    if (off.length > Math.max(3, still.length * 0.12)) return bad(`game ${g + 1} begins differently`);
    const tally = async (q) => { const t = {}, rnd = random(5); for (let i = 0; i < 240 && !q.crashed; i++) { fiddle(q, rnd, i); q.step(); t[q.last] = (t[q.last] ?? 0) + 1; } return { t, dark: q.img.every((p) => p === q.img[0]) }; };
    const p = await tally(s), q = await tally(a); if (s.crashed && !a.crashed) return bad(`game ${g + 1} stops`);
    const main = (t) => Object.entries(t).sort((x, y) => y[1] - x[1])[0][0]; if (Math.abs(main(p.t) - main(q.t)) > 1) return bad(`game ${g + 1} has ${main(p.t)} lines, not ${main(q.t)}`);
    if (p.dark && !q.dark) return bad(`game ${g + 1} is dark`);
    if (g === games[0] && made.back) { s.stick(0, ''); s.select(true); s.run(8); s.select(false); s.run(8); out.back = s.last === want && s.pia.ram[7] === 1; if (!out.back) return bad('SELECT does not come back to the title'); }
  }
  return out;
}
// the best cartridge that passes
export async function best(rom, facts, want, part, progress = () => {}) {
  const tried = [], ways = facts.resume ? (facts.starts ? ['play', 'ready', 'plain'] : ['ready', 'plain']) : ['plain']; let i = 0;
  for (const way of ways) for (const select of want.select === false ? [false] : [true, false]) for (const rows of want.rows?.length ? [want.rows, []] : [[]]) {
    progress(++i); let m; try { m = make(rom, facts, { ...want, way, select, rows }, part); } catch (e) { tried.push([way, select, rows.length, e.message]); continue; }
    const p = await prove(rom, facts, m); if (!p.problems.length) return { ...m, proof: p, tried }; tried.push([way, select, rows.length, p.problems[0]]);
  }
  return { tried, failed: true };
}
