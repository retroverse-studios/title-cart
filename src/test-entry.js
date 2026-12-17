// what the tests use
export { study } from './study.js';
export { make } from './make.js';
export { rig } from './rig.js';
export { best, prove } from './prove.js';
import { study } from './study.js';
import { best } from './prove.js';
import { ending } from './ending.js';
// what the page does with a file and nothing else chosen
export async function whole(rom, part) {
  const f = await study(rom), ramp = [66, 66, 68, 68, 70, 70, 54, 56, 40, 40, 42, 42, 26, 26, 28, 30];
  const used = ['left', 'right'].filter((k) => f.uses[k]);
  const m = await best(rom, f, { text: 'TITLE', ramp, figures: f.figures.slice(0, 2), rows: used.length ? used : ['left', 'right'], select: true }, part);
  return { rom: m.rom, ending: m.rom && ending(m.rom, m.scheme), failed: m.failed, why: m.tried?.[0]?.[3], way: m.way, scheme: m.scheme, games: f.games, back: m.back, pic: m.proof?.pic, own: m.proof?.own, opts: m.opts, uses: f.uses, figures: f.figures.length, pal: f.pal, lines: f.lines };
}
