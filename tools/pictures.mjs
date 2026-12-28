// Takes the pictures that the README and links to the site show: the page, and the television
// after nobody has touched it for a while. Only our own figures and words are in them. node tools/pictures.mjs
import { chrome } from './chrome.mjs';
import { pathToFileURL } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';
const c = await chrome(pathToFileURL(path.resolve('site/index.html')).href, { width: 1200, height: 830 }); await c.wait(2400);
await c.js(`document.querySelector('#safeweb').hidden = document.querySelector('#getit').hidden = false; document.querySelector('#safecopy').hidden = true`); await c.wait(200);
await c.shot('site/assets/title.png');
// how to play, once the example has turned to it: the blue of its middle part is on no title
await c.until(`(() => { const p = document.querySelector('#preview'), d = p.getContext('2d').getImageData(32, 90, 96, 40).data; let n = 0; for (let i = 0; i < d.length; i += 4) n += d[i + 2] > 200 && d[i] < 170; return n > 200; })()`, 40000);
const png = await c.js(`(() => { const p = document.querySelector('#preview'), o = document.createElement('canvas'); o.width = 640; o.height = p.height * 2; const g = o.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(p, 0, 0, 640, o.height); return o.toDataURL('image/png').split(',')[1]; })()`);
fs.writeFileSync('site/assets/how-to-play.png', Buffer.from(png, 'base64')); await c.close();
