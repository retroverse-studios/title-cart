// The page's own worker: studies a cartridge, makes the new one, tries it out, and draws
// the title for the page's television. It is given bytes and gives bytes back.
import * as palette from '6502.ts/lib/machine/stella/tia/palette';
import { rig, hooks } from './rig.js';
import { study } from './study.js';
import { make, grows, tight, word, okSmall, INKS } from './make.js';
import { known, guideAt, HEADS, FULL } from './known.js';
import { prove, best } from './prove.js';
import { ending } from './ending.js';
import { demo } from './demo.js';
import { ownLink, LONGEST } from './link.js';

let part = null, rom = null, facts = null, plan = null, proven = new Set(), screen = null, timer = null;
const NTSC = palette.NTSC, PAL = palette.PAL;
const near = new Map(), away = (a, b) => [0, 8, 16].reduce((n, s) => n + ((a >> s & 255) - (b >> s & 255)) ** 2, 0);
// a colour of the American console, as the nearest the European one has
const euro = (c) => { if (!near.has(c)) { let k = 0; for (let i = 0; i < 128; i++) if (away(PAL[i], NTSC[c >> 1]) < away(PAL[k], NTSC[c >> 1])) k = i; near.set(c, k << 1); } return near.get(c); };
const dress = (want) => { const c = [0x0e, 0x98, 0x2a]; return { ...want, ramp: facts?.pal ? want.ramp.map(euro) : want.ramp, colours: facts?.pal ? c.map(euro) : c, inks: facts?.pal ? INKS.map(euro) : INKS }; };
const picture = (s) => postMessage({ picture: s.img.slice(), high: s.H });

const HELP = 0x2e;                               // where title.asm keeps whether that page is showing

async function show(made, pal, page) {
  clearTimeout(timer); const s = await rig(made.rom, { pal, scheme: made.scheme }); screen = s; s.run(2); if (page === 'help' && made.help) s.pia.ram[HELP] = 1; if (page === 'code' && made.code) s.pia.ram[HELP] = 3;
  let at = performance.now();
  const go = () => { if (screen !== s) return; const now = performance.now(); let n = Math.min(3, Math.floor((now - at) / (pal ? 20 : 16.64))); if (n) { at = n === 3 ? now : at + n * (pal ? 20 : 16.64); while (n--) s.step(); picture(s); } timer = setTimeout(go, 12); };
  go();
}
const stop = () => { screen = null; clearTimeout(timer); };
// the address for the QR code: one of our guides, or a person's own, looked at again here
const address = (l) => { if (!l || l.own === undefined) return l ? guideAt(l.guide) : null; const o = ownLink(l.own); if (o.error) throw new Error(o.error); return o.url; };
const WORST = 'https://example.com/'.padEnd(LONGEST, 'a');
const build = (want, size = want.size, tries) => make(rom, facts, { ...dress(want), way: plan.way, select: want.select && plan.back, help: plan.help ? want.help : null, link: plan.code ? address(want.link) : null, rows: want.rows.filter((k) => plan.rows.includes(k)), size, tries }, part);
const attempt = (...a) => { try { return build(...a); } catch (e) { if (tight(e)) return null; throw e; } };
// what would have to go for the rest to fit in 8K: one thing if that is enough, or two
function spare(want) {
  const can = { code: want.link && ((w) => ({ ...w, link: null })), help: want.help && ((w) => ({ ...w, help: null })), names: want.names?.some(Boolean) && ((w) => ({ ...w, names: [] })), figure: want.figures.length > 1 && ((w) => ({ ...w, figures: w.figures.slice(0, 1) })) };
  for (const k of want.rows) can[k] = (w) => ({ ...w, rows: w.rows.filter((r) => r !== k) });
  const keys = Object.keys(can).filter((k) => can[k]), fits = (l) => attempt(l.reduce((w, k) => can[k](w), want), 8, [1]), one = keys.filter((k) => fits([k]));
  if (one.length) return one.map((k) => [k]); for (const [i, a] of keys.entries()) for (const b of keys.slice(i + 1)) if (fits([a, b])) return [[a, b]]; return [];
}
const name = (m) => [m.scheme, m.way, m.back, m.help, m.code, m.opts.join()].join();

const JOBS = {
  async begin(o) { part = { ...o.part, code: Uint8Array.from(atob(o.part.code), (c) => c.charCodeAt(0)) }; },
  // before there is a file: our own little cartridge
  async demo({ want }) { stop(); const m = make(demo.rom, demo.facts, { ...dress(want), help: demo.help, figures: demo.figures, way: 'plain', rows: [], select: false, showGames: 12 }, part); await show(m, false); },
  // is it one we have words for? Asked first, so that they are there while the rest goes on
  async know({ bytes }) { const g = known(bytes); return g && { ...g, md5: undefined, help: { parts: g.help.map((lines, i) => ({ head: HEADS[i], lines })) } }; },
  async study({ bytes, rows }) {
    stop(); rom = bytes; facts = null; plan = null; proven = new Set();
    let last = 0; hooks.frame = (s) => { const t = performance.now(); if (t - last > 90) { last = t; picture(s); } };
    try {
      const f = await study(rom, { progress: (p) => postMessage({ progress: p * 0.8 }) }); facts = f;
      const all = ['left', 'right', 'tv'];
      const first = { text: 'TITLE', ramp: Array(16).fill(0x1c), figures: f.figures.slice(0, 2), select: true };
      const used = all.filter((k) => f.uses[k] && rows.includes(k)); let tries = 0;
      const go = (help, link) => best(rom, f, { ...first, help, link, rows: used.length ? used : ['left', 'right'] }, part, () => postMessage({ progress: Math.min(0.98, 0.82 + 0.05 * tries++) }));
      let b = await go(FULL);                      // with a page about how to play, unless the cartridge does better without one
      if (b.failed || b.tried.length) { const c = await go(null); if (!c.failed && (b.failed || c.tried.length < b.tried.length)) b = c; }
      if (b.failed) return { ok: false, why: b.tried[0]?.[3] ?? '' };
      // no room for that page may still leave room for the code alone
      let code = b.help; if (!code) { const c = await go(null, WORST); code = !c.failed && c.tried.length <= b.tried.length; }
      plan = { code, way: b.way, back: b.back, rows: b.opts.length ? all : [], help: b.help }; proven.add(name(b));
      return { ok: true, way: b.way, back: b.back, rows: plan.rows, help: plan.help, code: plan.code, can16: grows(f), uses: f.uses, games: b.way === 'plain' ? 1 : f.games, figures: f.figures, pal: f.pal, scheme: b.scheme };
    } finally { hooks.frame = null; }
  },
  // draws it, and says what it comes to in each size of cartridge
  async look({ want, page }) {
    const small = attempt(want, 8), big = grows(facts) ? attempt(want, 16) : null, m = want.size === 8 ? small : want.size === 16 ? big : small ?? big;
    if (m) await show(m, facts.pal, page);
    return { size: m?.size ?? 0, fits: !!small, fits16: !!big, can16: grows(facts), starts: small?.starts ?? 0, starts16: big?.starts ?? 0, spare: small ? [] : spare(want) };
  },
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
