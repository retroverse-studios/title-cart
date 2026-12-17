// The page's own worker: studies a cartridge, makes the new one, tries it out, and draws
// the title for the page's television. It is given bytes and gives bytes back.
import * as palette from '6502.ts/lib/machine/stella/tia/palette';
import { rig, hooks } from './rig.js';
import { study } from './study.js';
import { make, word, okSmall } from './make.js';
import { prove, best } from './prove.js';
import { ending } from './ending.js';
import { demo } from './demo.js';

let part = null, rom = null, facts = null, plan = null, proven = new Set(), screen = null, timer = null;
const NTSC = palette.NTSC, PAL = palette.PAL;
const near = new Map(), away = (a, b) => [0, 8, 16].reduce((n, s) => n + ((a >> s & 255) - (b >> s & 255)) ** 2, 0);
// a colour of the American console, as the nearest the European one has
const euro = (c) => { if (!near.has(c)) { let k = 0; for (let i = 0; i < 128; i++) if (away(PAL[i], NTSC[c >> 1]) < away(PAL[k], NTSC[c >> 1])) k = i; near.set(c, k << 1); } return near.get(c); };
const dress = (want) => { const c = [0x0e, 0x98, 0x2a]; return { ...want, ramp: facts?.pal ? want.ramp.map(euro) : want.ramp, colours: facts?.pal ? c.map(euro) : c }; };
const picture = (s) => postMessage({ picture: s.img.slice(), high: s.H });

async function show(made, pal) {
  clearTimeout(timer); const s = await rig(made.rom, { pal, scheme: made.scheme }); screen = s; s.run(2);
  let at = performance.now();
  const go = () => { if (screen !== s) return; const now = performance.now(); let n = Math.min(3, Math.floor((now - at) / (pal ? 20 : 16.64))); if (n) { at = n === 3 ? now : at + n * (pal ? 20 : 16.64); while (n--) s.step(); picture(s); } timer = setTimeout(go, 12); };
  go();
}
const stop = () => { screen = null; clearTimeout(timer); };
const build = (want) => make(rom, facts, { ...dress(want), way: plan.way, select: want.select && plan.back, rows: want.rows.filter((k) => plan.rows.includes(k)) }, part);
const name = (m) => [m.way, m.back, m.opts.join()].join();

const JOBS = {
  async begin(o) { part = { ...o.part, code: Uint8Array.from(atob(o.part.code), (c) => c.charCodeAt(0)) }; },
  // before there is a file: our own little cartridge
  async demo({ want }) { stop(); const m = make(demo.rom, demo.facts, { ...dress(want), figures: demo.figures, way: 'plain', rows: [], select: false, showGames: 12 }, part); await show(m, false); },
  async study({ bytes, rows }) {
    stop(); rom = bytes; facts = null; plan = null; proven = new Set();
    let last = 0; hooks.frame = (s) => { const t = performance.now(); if (t - last > 90) { last = t; picture(s); } };
    try {
      const f = await study(rom, { progress: (p) => postMessage({ progress: p * 0.8 }) }); facts = f;
      const all = ['left', 'right', 'tv'];
      const first = { text: 'TITLE', ramp: Array(16).fill(0x1c), figures: f.figures.slice(0, 2), select: true };
      const used = all.filter((k) => f.uses[k] && rows.includes(k)); let tries = 0;
      const b = await best(rom, f, { ...first, rows: used.length ? used : ['left', 'right'] }, part, () => postMessage({ progress: Math.min(0.98, 0.82 + 0.05 * tries++) }));
      if (b.failed) return { ok: false, why: b.tried[0]?.[3] ?? '' };
      plan = { way: b.way, back: b.back, rows: b.opts.length ? all : [] }; proven.add(name(b));
      return { ok: true, way: b.way, back: b.back, rows: plan.rows, uses: f.uses, games: b.way === 'plain' ? 1 : f.games, figures: f.figures, pal: f.pal, scheme: b.scheme };
    } finally { hooks.frame = null; }
  },
  async look({ want }) { const m = build(want); await show(m, facts.pal); return { free: m.free }; },
  // the cartridge itself, tried against the original first if this mix of choices has not been
  async finish({ want }) {
    stop(); const m = build(want);
    if (!proven.has(name(m))) { const p = await prove(rom, facts, m); if (p.problems.length) return { ok: false, why: p.problems[0] }; proven.add(name(m)); }
    return { ok: true, rom: m.rom, scheme: m.scheme, pal: facts.pal, ending: ending(m.rom, m.scheme) };
  },
  async stop() { stop(); },
};
let queue = Promise.resolve();
self.onmessage = ({ data }) => { queue = queue.then(async () => { try { postMessage({ id: data.id, done: await JOBS[data.job](data) }); } catch (e) { hooks.frame = null; postMessage({ id: data.id, error: e.message }); } }); };
export { word, okSmall };
