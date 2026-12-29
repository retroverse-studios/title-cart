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
  // writing the page about how to play brings it up on the television, and leaving it brings the title back. It fills more of the screen than a title does
  const rows = `(() => { const c = document.querySelector('#preview'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let y = 0; y < c.height; y++) for (let x = 30; x < 60; x++) { const i = (y * c.width + x) * 4; if (d[i] + d[i + 1] + d[i + 2]) { n++; break; } } return n; })()`;
  if (await c.js('!document.querySelector("#parts input").disabled')) {
    await c.send('Emulation.setFocusEmulationEnabled', { enabled: true });
    await c.js(`(() => { const i = [...document.querySelectorAll('#parts input:not(.head)')]; i.forEach((e) => { e.value = 'HOW TO PLAY THIS ONE'; }); i[0].focus(); i[0].dispatchEvent(new Event('input', { bubbles: true })); })()`);
    must(await c.until(`${rows} >= 90`, 8000), 'the television shows how to play while it is being written'); await c.js('document.querySelector("#l1").focus()'); must(await c.until(`${rows} < 90`, 8000), 'and the title again after that');
  } else console.log('      (no room in this one for the page about how to play)');
  if (await c.js('!document.querySelector("#codebox").disabled')) {   // the QR code: our guide for a game that has one, a person's own link, or none
    const foot = () => c.js('document.querySelector("#foot").value'), card = `(() => { const c = document.querySelector('#preview'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) n += d[i] > 200 && d[i + 1] > 200 && d[i + 2] > 200; return n / (c.width * c.height); })()`;
    const choose = (id) => c.js(`document.querySelector("#${id}").focus(), document.querySelector("#${id}").click()`), type = (t) => c.js(`(() => { const i = document.querySelector('#link'); i.focus(); i.value = ${JSON.stringify(t)}; i.dispatchEvent(new Event('input', { bubbles: true })); })()`), shut = 'document.querySelector("#save").disabled', note = () => c.js('document.querySelector("#linknote").textContent');
    const guide = await c.js('document.querySelector("#ours").checked'), pads = await c.js('document.querySelector("#begin").value === "RESET STARTS"'), down = pads ? 'SEE MANUAL' : 'DOWN: MANUAL';
    if (guide) { must(await foot() === down, 'our guide is chosen, and the foot of the page says how to reach it'); must(fs.existsSync('site' + new URL(await c.js('document.querySelector("#guide").href')).pathname + 'index.html'), 'the guide is on the site'); }
    else must(await c.js('document.querySelector("#nocode").checked && document.querySelector("#oursline").hidden') && await foot() === 'SEE MANUAL', 'there is no guide for this one, so there is no code to begin with');
    await choose('own'); must(await c.until(shut, 8000), 'with no address typed yet, it cannot be saved');
    await type('http://example.com/manual'); must(await c.until(shut, 8000) && /https/.test(await note()), 'an http address is refused: ' + await note());
    await type('https://atariage.com/manual_html_page.php?SoftwareID=935'); must(await c.until(`!(${shut}) && ${card} > .3`, 8000), 'an https address is taken, and the television shows its code'); must(/atariage\.com/.test(await note()) && await foot() === down, 'and it says which site that opens');
    if (process.env.SHOT) await c.shot(process.env.SHOT, true);
    if (process.env.CODE === 'none') await choose('nocode'); else if (guide && process.env.CODE !== 'own') await choose('ours'); await c.wait(500); await c.until(`!(${shut})`);
  } else console.log('      (no room in this one for a QR code)');
  { // the size: what it says has to be so
    const q = (id, k) => c.js(`document.querySelector('#${id}').${k}`), pick = async (id) => { await c.js(`document.querySelector('#${id}').click()`); await c.wait(1200); }, can = !await q('k16', 'disabled');
    console.log('      8K: ' + await q('note8', 'textContent') + '\n      16K: ' + await q('note16', 'textContent'));
    if (!can) must(/uses at least one of those itself/.test(await q('note16', 'textContent')), 'it says why this game cannot use 16K');
    const small = /^Everything/.test(await q('note8', 'textContent')); await pick('k8'); must(await q('save', 'disabled') === !small, small ? 'at 8K it can be saved' : 'at 8K it cannot be saved, and it says: ' + await say());
    if (!small) { const d = (await q('note8', 'textContent')).match(/QR code|how to play/)?.[0]; if (d === 'QR code') { const was = await c.js('document.querySelector("input[name=code]:checked").id'); await pick('nocode'); must(!await q('save', 'disabled') && /^Everything/.test(await q('note8', 'textContent')), 'without the QR code, as it says, 8K is enough'); await pick(was); } }
    if (can) { await pick('k16'); must(!await q('save', 'disabled'), 'at 16K it can be saved'); }
    if (can && small && process.env.SIZE !== '16') await pick('k8'); await c.until('!document.querySelector("#save").disabled', 5000);
  }
  if (process.env.SHOT2) await c.shot(process.env.SHOT2, true);
  await c.js('document.querySelector("#save").click()'); await c.until('/Saved/.test(document.querySelector("#msg").textContent)'); await c.wait(1000);
  const out = fs.readdirSync(c.saved).filter((f) => !f.startsWith('downloads.html'));   // (a new Chrome fetches that for itself, on a blank page too)
  const k = +await c.js('document.querySelector("input[name=size]:checked").value'); must(out.length === 1 && !/\.bin$/.test(out[0]) && fs.statSync(path.join(c.saved, out[0])).size === k * 1024, `it saves a file of ${k}K: ${out}`);
  await c.js('document.querySelector("#play").click()'); must(await c.until('!document.querySelector("#tv").hidden && /Playing/.test(document.querySelector("#msg").textContent)'), 'it plays in the page'); await c.wait(1500);
  if (process.env.KEEP) fs.copyFileSync(path.join(c.saved, out[0]), process.env.KEEP);
  const bytes = fs.readFileSync(rom); must(!page.includes(bytes.toString('base64').slice(0, 60)), 'the ROM is not in the page');
} else console.log('      (no ROM in rom/, so the page was not given one)');
must(await c.js(`fetch('http://127.0.0.1:9/', { method: 'POST', body: 'x' }).then(() => 'sent', (e) => 'stopped')`) === 'stopped' && c.errors.some((e) => /Content Security Policy/.test(e)), 'told to send something, the browser refuses');
const out = c.asked.filter((u) => !/^(file|blob|data):/.test(u) && !u.startsWith('http://127.0.0.1:9/')); must(!out.length, 'nothing was asked of the network ' + out.join(' '));
const other = c.errors.filter((e) => !/Content Security Policy|Failed to fetch/.test(e)); must(!other.length, 'no errors ' + other.join(' '));
{ // a game handed over in the link, as Binary to Atari does
  const g = new Uint8Array(4096).fill(0xea); g.set([0x78, 0xd8, 0xa2, 0xff, 0x9a, 0x4c, 0x05, 0xf0]); g.set([0x00, 0xf0, 0x00, 0xf0], 0xffc);
  const b64 = Buffer.from(g).toString('base64url');
  await c.send('Page.navigate', { url: 'about:blank' }); await c.wait(300); await c.send('Page.navigate', { url: pathToFileURL(path.resolve('site/title-cart.html')).href + '#rom=' + b64 + '&name=handed%20over.a26&link=https://bad.example/&own=https://bad.example/&code=own' }); await c.wait(1500);
  must(await c.js('!document.querySelector("#link").value && document.querySelector("#nocode").checked'), 'a link cannot bring an address for the QR code with it');
  must(await c.js('document.querySelector("#which").textContent') === 'handed over.a26' && !(await c.js('location.hash')), 'a game in the link opens, and the link is cleared: ' + await c.js('document.querySelector("#which").textContent'));
}
await c.close(); process.exit(bad ? 1 : 0);
