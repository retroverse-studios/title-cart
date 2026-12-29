// node tools/test-help.mjs
// Needs no ROM. Checks the words kept for the games the page knows: that they fit, that no game is
// listed twice, and that the page about how to play, drawn by the title's own code, is those words
// dot for dot, in both kinds of television. The same for the QR codes, square by
// square: each guide's, and people's own links in each size. Then it tries the ways in and out of
// both, and which addresses are taken and which refused.
import crypto from 'node:crypto';
import fs from 'node:fs';
import { GAMES, HEADS, md5, make, helpPage, dots, word, okSmall, demo, rig, qr, guideAt, ownLink } from '../build/lib.mjs';
const part = JSON.parse(fs.readFileSync('build/part.json', 'utf8')); part.code = new Uint8Array(Buffer.from(part.code, 'base64'));
let bad = 0; const must = (ok, what) => { if (!ok) { bad++; console.log('WRONG', what); } }, HELP = 0x2e, GO = 0x08;
for (const n of [0, 1, 55, 56, 63, 64, 2048, 4096]) { const b = crypto.randomBytes(n); must(md5(b) === crypto.createHash('md5').update(b).digest('hex'), `MD5 of ${n} bytes`); }
const all = GAMES.flatMap((g) => g.md5); must(new Set(all).size === all.length, 'a file is listed twice');

const cart = async (g, pal, more = {}) => { const m = make(demo.rom, { ...demo.facts, pal }, { text: g.title.join('\n'), ramp: Array(16).fill(0x1c), figures: demo.figures, way: 'plain', rows: [], select: false, showGames: 12, help: { parts: g.help.map((lines, i) => ({ head: HEADS[i], lines })) }, ...more }, part); return rig(m.rom, { scheme: m.scheme, pal }); };
for (const t of demo.help.parts.flatMap((p) => p.lines)) must(dots(t) <= 96, `the example: "${t}" is ${dots(t)} dots wide, and 96 fit`);
for (const g of GAMES) {
  const name = g.title.join(' '); must(!word(g.title.join('\n')).error, `${name}: the title does not fit`);
  for (const t of g.help.flat()) must(dots(t) <= 96, `${name}: "${t}" is ${dots(t)} dots wide, and 96 fit`);
  for (const t of [...(g.left ?? []), ...(g.right ?? []), ...(g.names ?? [])]) must(okSmall(t), `${name}: "${t}" does not fit the menu`);
  if (bad) continue;
  const rows = Array.from({ length: 50 }, (_, r) => helpPage({ parts: g.help.map((lines, i) => ({ head: HEADS[i], lines })) }).strips.map((c) => c[49 - r].toString(2).padStart(8, '0')).join(''));
  for (const pal of [false, true]) {
    const s = await cart(g, pal), high = new Set(); s.run(3); s.pia.ram[HELP] = 1; s.run(2); for (let i = 0; i < 3; i++) { s.step(); high.add(s.last); }
    must([...high].join() === (pal ? '312' : '262'), `${name}: ${[...high]} TV lines`);
    // each row of dots is two TV lines: the first has the even strips and the second the odd ones
    const lit = (x, y) => s.img[y * 160 + x] !== s.img[0]; let y = 0, wrong = 0; while (y < s.H && ![...Array(160).keys()].some((x) => lit(x, y))) y++;
    for (let l = 0; l < 10; l++) { y += [0, 5, 5, 13, 5, 5, 13, 5, 5, 14][l]; for (let k = 0; k < 5; k++, y += 2) for (let x = 0; x < 160; x++) { const c = x - 32, odd = c >> 3 & 1, on = rows[l * 5 + k][c] === '1'; if (lit(x, y + odd) !== on || lit(x, y + 1 - odd)) wrong++; } }
    must(!wrong, `${name}: ${wrong} dots are not where the words are`);
  }
}
const guides = GAMES.filter((k) => k.guide); for (const g of guides) must(fs.existsSync(`site/M/${g.guide}/index.html`), `${g.guide}: no guide on the site`);
const own = ['https://example.com/a', 'https://atariage.com/manual_html_page.php?SoftwareID=935', 'https://example.com/'.padEnd(78, 'x')];      // each size and level
for (const [name, link, g] of [...guides.map((g) => [g.guide, guideAt(g.guide), g]), ...own.map((l) => [l, l, GAMES[0]])]) for (const pal of [false, true]) for (const alone of [false, true]) {
  const s = await cart(g, pal, { link, ...(alone ? { help: null } : {}) }), want = qr(link), N = want.length, big = N > 25, high = big ? 5 : 6, edge = big ? 2 : 3, from = big ? 4 : 7;
  s.run(3); s.pia.ram[HELP] = 3; s.run(2); s.step(); must(s.last === (pal ? 312 : 262), `${name}: the code has ${s.last} TV lines`);
  const light = (x, y) => (s.img[y * 160 + x] & 255) > 128; let top = 0, wrong = 0; while (top < s.H && !light(80, top)) top++;
  for (let y = 0; y < (N + 2 * edge) * high; y++) for (let x = 0; x < 160; x++) { const c = (x >> 2) - from, r = Math.floor(y / high) - edge, card = big || (x >= 12 && x < 144); if (light(x, top + y) !== (card && !(want[r]?.[c]))) wrong++; }
  must(!wrong && !light(80, top - 1) && !light(80, top + (N + 2 * edge) * high), `${name}: ${wrong} dots of the code are wrong`);
}
for (const [t, url] of [['https://example.com/a', 'https://example.com/a'], ['  example.com/A?b=1 ', 'https://example.com/A?b=1'], ['HTTPS://Example.com', 'https://example.com/'], ['https://b\u00fccher.example/', 'https://xn--bcher-kva.example/'], ['https://example.com/'.padEnd(78, 'x'), 'https://example.com/'.padEnd(78, 'x')]]) must(ownLink(t).url === url, `"${t}" should be taken as ${url}, not ${ownLink(t).url}`);
for (const t of ['', 'http://example.com/', 'HTTP://example.com/', 'ftp://example.com/', 'javascript:alert(1)', 'javascript://example.com/%0aalert(1)', 'data:text/html,hello', 'file:///etc/hosts', 'mailto:a@example.com', 'https://atariage.com@bad.example/', 'https://localhost/', 'https://192.168.0.1/', 'https://', 'tel:123', 'https://exa mple.com/', 'https://example.com/'.padEnd(79, 'x')]) must(ownLink(t).error, `"${t}" should be refused`);
{ // in and out of the code, and all three taking turns
  const s = await cart(GAMES[0], false, { link: guideAt('COMBAT') }), R = s.pia.ram, press = (k) => { s.stick(0, k); s.run(3); s.stick(0, ''); s.run(3); return R[HELP]; }; s.run(10);
  must([press('D'), press('D'), press('F'), press('F')].join() === '1,3,1,0' && !R[GO], 'down, down, fire, fire: the page, the code, the page, the title');
  const seen = [0]; for (let i = 0; i < 4000 && seen.length < 4; i++) { s.step(); if (R[HELP] !== seen.at(-1)) seen.push(R[HELP]); } must(seen.join() === '0,2,4,0', `left alone, the screens go ${seen}`);
}
{ // the code with no page in front of it
  const s = await cart(GAMES[0], false, { link: own[1], help: null }), R = s.pia.ram, press = (k) => { s.stick(0, k); s.run(3); s.stick(0, ''); s.run(3); return R[HELP]; }; s.run(10);
  must([press('D'), press('F'), press('D'), press('D')].join() === '3,0,3,0' && !R[GO], 'the code alone: down opens it, and any press goes back to the title'); press('D'); s.run(2500); must(R[HELP] === 3, 'the code goes by itself though somebody asked for it'); press('F');
  const seen = [0]; for (let i = 0; i < 4000 && seen.length < 4; i++) { s.step(); if (R[HELP] !== seen.at(-1)) seen.push(R[HELP]); } must(seen.join() === '0,4,0,4', `the code alone, left alone: ${seen}`);
}
{ // in and out of the page
  const s = await cart(GAMES[0], false), R = s.pia.ram, press = (k, n = 3) => { s.stick(0, k); s.run(n); s.stick(0, ''); s.run(3); }; s.run(10);
  press('D'); must(R[HELP] === 1, 'down, past the last line, does not open it'); press('F'); must(!R[HELP] && !R[GO], 'the button does not go back, or it starts the game');
  press('D', 150); must(R[HELP] === 1, 'holding down opens and shuts it'); s.select(true); s.run(3); s.select(false); s.run(3); must(!R[HELP], 'SELECT does not go back');
  let n = 0; while (!R[HELP] && n < 1100) { s.step(); n++; } must(R[HELP] === 2 && n > 700, `left alone, it comes after ${n} frames`);
  n = 0; while (R[HELP] && n < 1100) { s.step(); n++; } must(n > 900 && n < 1100, `and goes after ${n}`);
  press('D'); s.run(2500); must(R[HELP] === 1, 'it goes by itself though somebody asked for it');
  const none = await cart(GAMES[0], false, { help: null }); none.run(10); none.stick(0, 'D'); none.run(4); none.stick(0, ''); none.run(1200); must(!none.pia.ram[HELP] && none.last === 262, 'a cartridge without the page goes to it');
}
console.log(bad ? `${bad} wrong` : `ok    ${GAMES.length} known games, ${all.length} files, and the page about how to play`); process.exit(bad ? 1 : 0);
