// what the tests use
export { study } from './study.js';
export { make, grows, tight, helpPage, dots, word, okSmall } from './make.js';
export { GAMES, HEADS, md5, known, guideAt } from './known.js';
export { qr, strips } from './qr.js';
export { ownLink } from './link.js';
export { demo } from './demo.js';
export { rig } from './rig.js';
export { best, prove } from './prove.js';
import { FULL } from './known.js';
import { study } from './study.js';
import { best } from './prove.js';
import { ending } from './ending.js';
// what the page does with a file and nothing else chosen
export async function whole(rom, part) {
  const f = await study(rom), ramp = [66, 66, 68, 68, 70, 70, 54, 56, 40, 40, 42, 42, 26, 26, 28, 30];
  const used = ['left', 'right'].filter((k) => f.uses[k]);
  // with the page about how to play, and without it if that does better, as engine.js does
  const go = (help) => best(rom, f, { text: 'TITLE', ramp, figures: f.figures.slice(0, 2), help, rows: used.length ? used : ['left', 'right'], select: true }, part);
  let m = await go(FULL); if (m.failed || m.tried.length) { const c = await go(null); if (!c.failed && (m.failed || c.tried.length < m.tried.length)) m = c; }
  return { rom: m.rom, ending: m.rom && ending(m.rom, m.scheme), failed: m.failed, why: m.tried?.[0]?.[3], way: m.way, scheme: m.scheme, starts: m.starts, games: f.games, back: m.back, help: m.help, free: m.free, pic: m.proof?.pic, own: m.proof?.own, opts: m.opts, uses: f.uses, figures: f.figures.length, pal: f.pal, lines: f.lines };
}
export { ending };
