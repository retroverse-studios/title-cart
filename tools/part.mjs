// Assembles the title and writes build/part.json: its bytes, its pieces, and which bytes
// are the high half of an address and have to change when a piece moves.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const at = (base) => {
  const out = 'build/title-' + base.toString(16);
  execFileSync('dasm', ['src/title.asm', '-f3', '-DBASE=' + base, `-o${out}.bin`, `-l${out}.lst`, `-s${out}.sym`], { stdio: 'pipe' });
  return { code: fs.readFileSync(out + '.bin'), sym: Object.fromEntries(fs.readFileSync(out + '.sym', 'utf8').split('\n').map((l) => l.match(/^(\w+)\s+([0-9a-f]{4})/)).filter(Boolean).map((m) => [m[1], parseInt(m[2], 16)])) };
};
const a = at(0xf000), b = at(0xf100), moves = [];
a.code.forEach((v, i) => { if (v !== b.code[i]) { if (b.code[i] !== v + 1) throw new Error('Byte ' + i + ' is not a high half.'); moves.push(i); } });
const want = /^(PF[012][LR]|NameCol|Most|Kind|Frames|Size[AB]|Apart|FarEnd|Turns[AB]|Start|Top|Bottom|Extra|Bright|Dull|Hint|Shape[AB]|WordLo|WordHi|Title|Help|Code|Low|Exit|ColA|ColA2|ColB|NameLo|NameHi|Place|HasHelp|Shows|Home|QAbove|QRows|QHigh|QLeft|Hinted|Ink|H_\d+|Q_\d)$/;
const starts = Object.keys(a.sym).filter((n) => /^Piece\d$/.test(n)).sort().map((n) => a.sym[n] - 0xf000);
const pieces = starts.map((s, i) => { return [s, (a.sym['Before' + (i + 1)] - 0xf000 || a.code.length) - s]; });
fs.writeFileSync('build/part.json', JSON.stringify({ code: a.code.toString('base64'), pieces, moves, sym: Object.fromEntries(Object.entries(a.sym).filter(([n]) => want.test(n)).map(([n, v]) => [n, v - 0xf000])) }));
console.log('The title is', pieces.reduce((n, p) => n + p[1], 0), 'bytes, in pieces of', pieces.map((p) => p[1]).join(', ') + '.');
