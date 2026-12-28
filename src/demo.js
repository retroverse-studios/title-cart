// A cartridge of our own for the page to show before anyone has chosen a file. It does
// nothing but start, and the walker and the robot are ours.
const rom = new Uint8Array(4096).fill(0xea); rom.set([0x78, 0xd8, 0xa2, 0xff, 0x9a, 0xa9, 0x00, 0xea, 0xea, 0xea, 0xea, 0xea, 0xea, 0xea, 0xea, 0x4c, 0x0f, 0xf0]); rom.set([0x00, 0xf0, 0x00, 0xf0], 0xffc);
const art = (t) => { const rows = t.trim().split('\n').map((r) => r.trim().split(' ')); return rows[0].map((_, f) => rows.map((r) => parseInt(r[f].replace(/X/g, '1').replace(/\./g, '0'), 2))); };
const WALKER = art(`
  ...XX... ...XX... ...XX... ...XX...
  ...XXX.. ...XXX.. ...XXX.. ...XXX..
  ...XX... ...XX... ...XX... ...XX...
  ..XX.... ..XX.... ..XX.... ..XX....
  .XXXX... .XXX.... .XXXX... .XXX....
  X.XXXXXX .XXXXXXX X.XXXXXX .XXXXXXX
  X.XX..X. X.XX..X. X.XX..X. .XXX..X.
  ..XX.... ..XX.... ..XX.... ..XX....
  ..XXX... ..XXX... ..XXX... ..XX....
  .XX.XX.. ..X.XX.. .XX.XX.. ..XXX...
  .X...XX. ..XX.X.. .X...XX. .XX.X...
  XX....X. ...XX.X. XX....X. XX..X...
  X.....XX ...X.... X.....XX ....XX..`);
const ROBOT = art(`
  ...X.... ...X....
  .XXXXXX. .XXXXXX.
  XXXX...X XXXX...X
  XXXX...X XXXX...X
  .XXXXXX. .XXXXXX.
  ...XX... ...XX...
  .XXXXXX. .XXXXXX.
  X.XXXX.X X.XXXX.X
  X.XXXX.X XXXXXXXX
  X.XXXX.X ..XXXX..
  ..X..X.. ..X..X..
  ..X..X.. .XX...X.
  .XX.XX.. .....XX.`);
const W = [0x24, 0x3c, 0x3c, 0x3c, 0xd8, 0xd8, 0xd8, 0xd8, 0x2a, 0x96, 0x96, 0x96, 0x0a], R = [0x46, 0x1a, 0x1c, 0x1c, 0x18, 0x06, 0x1c, 0x1a, 0x1a, 0x18, 0x08, 0x08, 0x0a];
const two = (v) => v.flatMap((x) => [x, x]);
export const demo = {
  help: { parts: [{ head: 'WHAT YOU DO', lines: ['CHOOSE A GAME FILE OF', 'YOUR OWN, 2K OR 4K.'] }, { head: 'WHAT IT DOES', lines: ['IT ADDS A TITLE, A MENU', 'AND A PAGE LIKE THIS ONE.'] }, { head: 'THE AIM', lines: ['PLAY WITHOUT HUNTING FOR', 'THE MANUAL.'] }] },
  rom, facts: { sites: [], entry: 0, games: 12, columns: [], times: [], touched: new Uint8Array(4096).fill(1), again: false, pal: false, stack: 0xff },
  figures: [{ frames: WALKER.map((bits) => ({ bits: two(bits), colours: two(W) })), size: 0 }, { frames: ROBOT.map((bits) => ({ bits: two(bits), colours: two(R) })), size: 0 }],
};
