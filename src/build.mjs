// Builds site/index.html, the whole tool in one page, and site/title-cart.html, the same
// page for people to download. Run `make`, which builds the title first.
import { build } from 'esbuild';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { GAMES } from './known.js';
import { write } from './guides.mjs';
const alias = { fs: './src/empty.js', path: './src/empty.js', crypto: './src/empty.js' };
const used = new Set();                                   // the packages that end up in the page
const bundle = async (f) => {
  const r = await build({ entryPoints: ['src/' + f], bundle: true, minify: true, format: 'iife', write: false, metafile: true, alias, legalComments: 'inline' });
  for (const i of Object.keys(r.metafile.inputs)) { const m = i.match(/^.*node_modules\/((?:@[^/]+\/)?[^/]+)/); if (m) used.add(m[0]); }
  return r.outputFiles[0].text;
};
const notices = () => [...used].sort().map((d) => {
  const p = JSON.parse(fs.readFileSync(d + '/package.json', 'utf8')), f = fs.readdirSync(d).find((n) => /^(licen[cs]e|copying)/i.test(n));
  const readme = f ? '' : (fs.readFileSync(d + '/README.md', 'utf8').match(/\n[^\n]*licen[cs]e[^\n]*\n[\s\S]*Permission is hereby[\s\S]*/i)?.[0] ?? '').trim();   // some keep it there
  if (!f && !readme) throw new Error('No licence text for ' + p.name);
  return `${p.name} ${p.version} (${typeof p.license === 'string' ? p.license : p.license?.type})\n\n${f ? fs.readFileSync(d + '/' + f, 'utf8').trim() : readme}`;
}).join('\n\n----\n\n').replace(/&/g, '&amp;').replace(/</g, '&lt;');
const pal = [...createRequire(import.meta.url)('6502.ts/lib/machine/stella/tia/palette').NTSC].slice(0, 128).map((v) => [v & 255, v >> 8 & 255, v >> 16 & 255].map((b) => b.toString(16).padStart(2, '0')).join('')).join('');
const inside = { WORKER: await bundle('worker.js'), ENGINE: await bundle('engine.js'), PLAYER: await bundle('player.js'), PART: fs.readFileSync('build/part.json', 'utf8'), PALETTE: pal, LINK: fs.readFileSync('src/link.js', 'utf8').replace(/^export /gm, '').replace('LONGEST', 'LINKMAX').replaceAll('LONGEST', 'LINKMAX'), GLYPHS: "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 -.,!\\'/+&?:" };
inside.NOTICES = notices();
let page = fs.readFileSync('page/page.html', 'utf8');
for (const [k, v] of Object.entries(inside)) page = page.replace(new RegExp(`/\\*${k}\\*/(null)?`), () => k === 'NOTICES' ? v : v.replace(/<\/(script)/gi, '<\\/$1').replace(/<!--/g, '<\\!--'));
page = page.replace('<!--RESULTS-->', fs.existsSync('docs/results.html') ? fs.readFileSync('docs/results.html', 'utf8').trim() : '');
for (const f of ['index.html', 'title-cart.html']) fs.writeFileSync('site/' + f, page);
write(GAMES);                                             // site/M/, the guides that the QR codes open
console.log('Made site/index.html,', Math.round(page.length / 1024), 'KB');
