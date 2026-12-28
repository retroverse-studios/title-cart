// node tools/test.mjs <folder of ROMs> [--keep <folder>]
// Gives every 2K and 4K file in the folder a title, the way the page would. A cartridge only
// comes back if it was played beside the original and began the same way, so what this
// prints is the tool's own verdict. With Stella installed, it also asks Stella what kind of
// cartridge it takes each one for.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';

if (isMainThread) {
  const dir = process.argv[2] ?? 'rom', k = process.argv.indexOf('--keep'), keep = k > 0 ? process.argv[k + 1] : fs.mkdtempSync(path.join(os.tmpdir(), 'title-cart-')), seen = new Set();
  fs.mkdirSync(keep, { recursive: true });
  const files = fs.existsSync(dir) ? fs.readdirSync(dir, { recursive: true }).map((f) => path.join(dir, f)).filter((f) => {
    if (!/\.(a26|bin)$/i.test(f) || path.basename(f).startsWith('._')) return false; const s = fs.statSync(f).size; if (s !== 2048 && s !== 4096) return false;
    const h = crypto.createHash('md5').update(fs.readFileSync(f)).digest('hex'); return !seen.has(h) && seen.add(h);
  }) : [];
  if (!files.length) { console.log(`No ROMs in ${dir}/, so nothing was tried. Put your own there.`); process.exit(0); }
  let stella = true; try { execFileSync('stella', ['-help'], { stdio: 'ignore' }); } catch { stella = false; }
  const tally = {}; let next = 0, wrong = 0; const add = (n) => { tally[n] = (tally[n] || 0) + 1; };
  await Promise.all(Array.from({ length: Math.max(1, Math.min(files.length, os.cpus().length - 2)) }, () => new Promise((done) => {
    const w = new Worker(new URL(import.meta.url), { workerData: { keep } }), go = () => { if (next < files.length) w.postMessage(files[next++]); else { w.terminate(); done(); } };
    w.on('message', (m) => {
      add(m.failed ? 'no title' : { play: 'starts from the title', ready: 'opens the game, RESET starts', plain: 'title only' }[m.way]); if (m.back) add('(SELECT goes back)'); if (m.opts?.length) add('(switches on the menu)'); if (m.figures) add('(figures found)'); if (m.help) add('(room for a page about how to play)');
      let note = ''; if (!m.failed && stella) { const t = execFileSync('stella', ['-rominfo', m.out], { encoding: 'utf8' }).match(/Bankswitch Type:\s+(\S+?)\*? /)?.[1]; if (t !== m.scheme) { note = `  STELLA SAYS ${t}`; add('(Stella mistakes the type)'); wrong++; } }
      console.log(`${m.failed ? 'NO  ' : 'ok  '} ${path.basename(m.file).slice(0, 50).padEnd(50)} ${m.failed ? m.why : `${m.way} ${m.scheme} ${m.games} games ${m.opts.join('+')}`}${note}`); go();
    }); go();
  })));
  console.log(files.length, 'files:', JSON.stringify(tally, null, 2)); process.exit(wrong ? 1 : 0);
} else {
  const lib = await import('../build/lib.mjs'), part = JSON.parse(fs.readFileSync('build/part.json', 'utf8')); part.code = new Uint8Array(Buffer.from(part.code, 'base64'));
  parentPort.on('message', async (file) => {
    let m; try { m = await lib.whole(new Uint8Array(fs.readFileSync(file)), part); } catch (e) { m = { failed: true, why: 'error: ' + e.message }; }
    const { rom, ...rest } = m; if (rom) { rest.out = path.join(workerData.keep, crypto.createHash('md5').update(file).digest('hex').slice(0, 6) + '-' + path.basename(file).replace(/\.[^.]*$/, '.' + m.ending)); fs.writeFileSync(rest.out, rom); }
    parentPort.postMessage({ ...rest, file });
  });
}
