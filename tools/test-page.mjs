// node tools/test-page.mjs [a ROM]
// Opens the finished page in a Chrome with no window, as a file on disk, the way someone who
// downloaded it would. It gives the page a ROM and checks that the page plays it, saves it and
// asks the network for nothing, and that a page told to send the file anyway is stopped.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { chrome } from './chrome.mjs';
let bad = 0; const must = (ok, what) => { console.log(ok ? 'ok   ' : 'WRONG', what); if (!ok) bad++; };
const page = fs.readFileSync('site/title-cart.html', 'utf8'), rom = process.argv[2] ?? (fs.existsSync('rom') ? fs.readdirSync('rom').filter((f) => /\.(a26|bin)$/i.test(f) && !f.startsWith('.')).map((f) => 'rom/' + f)[0] : null);
must(page === fs.readFileSync('site/index.html', 'utf8'), 'the page to download is the page on the site');
must(!/<(script|link|img)[^>]+(src|href)="?https?:/i.test(page), 'the page loads nothing from anywhere else');
const c = await chrome(pathToFileURL(path.resolve('site/title-cart.html')).href); await c.wait(1500);
const lit = `(() => { const c = document.querySelector('#preview'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) n += d[i] + d[i + 1] + d[i + 2] > 0; return n; })()`;
must(await c.js(lit) > 1000, 'the example is on the television');
must(await c.js('document.documentElement.scrollWidth <= innerWidth'), 'nothing hangs over the side');
fs.writeFileSync(path.join(c.saved, '../no.bin'), Buffer.alloc(8191)); await c.choose(path.join(c.saved, '../no.bin')); await c.wait(400);
must(/8,191 bytes/.test(await c.js('document.querySelector("#which").textContent')), 'a file of the wrong size is refused, with its size');
if (rom) {
  const free = '!document.querySelector("#play").disabled || document.querySelector("#msg").classList.contains("bad")', say = () => c.js('document.querySelector("#msg").textContent');
  await c.choose(rom); await c.until('document.querySelector("#rest").disabled && document.querySelector("#file").disabled'); await c.until(`!document.querySelector("#file").disabled && (${free})`); must(/^Ready/.test(await say()), `${path.basename(rom)}: ${await say()}`);
  await c.js('document.querySelector("#save").click()'); await c.until('/Saved/.test(document.querySelector("#msg").textContent)'); await c.wait(1000);
  const out = fs.readdirSync(c.saved).filter((f) => !f.startsWith('downloads.html'));   // (a new Chrome fetches that for itself, on a blank page too)
  must(out.length === 1 && fs.statSync(path.join(c.saved, out[0])).size === 8192, 'it saves an 8K file: ' + out);
  await c.js('document.querySelector("#play").click()'); must(await c.until('!document.querySelector("#tv").hidden && /Playing/.test(document.querySelector("#msg").textContent)'), 'it plays in the page'); await c.wait(1500);
  const bytes = fs.readFileSync(rom); must(!page.includes(bytes.toString('base64').slice(0, 60)), 'the ROM is not in the page');
} else console.log('      (no ROM in rom/, so the page was not given one)');
must(await c.js(`fetch('http://127.0.0.1:9/', { method: 'POST', body: 'x' }).then(() => 'sent', (e) => 'stopped')`) === 'stopped' && c.errors.some((e) => /Content Security Policy/.test(e)), 'told to send something, the browser refuses');
const out = c.asked.filter((u) => !/^(file|blob|data):/.test(u) && !u.startsWith('http://127.0.0.1:9/')); must(!out.length, 'nothing was asked of the network ' + out.join(' '));
const other = c.errors.filter((e) => !/Content Security Policy|Failed to fetch/.test(e)); must(!other.length, 'no errors ' + other.join(' '));
{ // a game handed over in the link, as Binary to Atari does
  const g = new Uint8Array(4096).fill(0xea); g.set([0x78, 0xd8, 0xa2, 0xff, 0x9a, 0x4c, 0x05, 0xf0]); g.set([0x00, 0xf0, 0x00, 0xf0], 0xffc);
  const b64 = Buffer.from(g).toString('base64url');
  await c.send('Page.navigate', { url: 'about:blank' }); await c.wait(300); await c.send('Page.navigate', { url: pathToFileURL(path.resolve('site/title-cart.html')).href + '#rom=' + b64 + '&name=handed%20over.a26' }); await c.wait(1500);
  must(await c.js('document.querySelector("#which").textContent') === 'handed over.a26' && !(await c.js('location.hash')), 'a game in the link opens, and the link is cleared: ' + await c.js('document.querySelector("#which").textContent'));
}
await c.close(); process.exit(bad ? 1 : 0);
