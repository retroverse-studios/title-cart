// Takes the picture of the page that the README and links to the site show. Only our own
// figures are in it. node tools/pictures.mjs
import { chrome } from './chrome.mjs';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
const c = await chrome(pathToFileURL(path.resolve('site/index.html')).href, { width: 1200, height: 830 }); await c.wait(2400);
await c.js(`document.querySelector('#safeweb').hidden = document.querySelector('#getit').hidden = false; document.querySelector('#safecopy').hidden = true`); await c.wait(200);
await c.shot('site/assets/title.png'); await c.close();
