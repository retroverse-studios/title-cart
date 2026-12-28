// The guides a phone opens from the QR code on a cartridge: site/M/<name>/index.html, one for each
// game in known.js with a `guide`. The words are ours, from what the manual says, and each page
// links to the manual. A cartridge that somebody has saved keeps its address for good, so a page
// here may be rewritten but never moved or taken away.
import fs from 'node:fs';

const GUIDES = {
  COMBAT: {
    name: 'Combat', by: 'Atari, 1977', players: 'Two players, two joysticks. There is no computer opponent.',
    aim: 'Hit the other one more often than they hit you. A game lasts 2 minutes 16 seconds.',
    controls: [
      ['Tanks', 'Push forward to drive, left and right to turn. There is no reverse.'],
      ['Biplanes', 'Seen from the side. Back climbs and forward dives. Right flies faster, left slower.'],
      ['Jets', 'Seen from above. Left and right turn. Forward flies faster, back slower.'],
      ['The button', 'Fires. If the game has guided missiles, the stick steers yours after you fire it.'],
    ],
    switches: [['A', 'Your missiles do not go as far. In a plane, you fly slower too.'], ['B', 'Long missiles and full speed.']],
    switchnote: 'The two difficulty switches let a stronger player give the other a head start.',
    head: ['Game', 'Where', 'Missiles', ''],
    games: [
      ['Tank', [[1, 'Open field', 'Guided'], [2, 'Easy maze', 'Guided'], [3, 'Easy maze', 'Straight'], [4, 'Complex maze', 'Guided'], [5, 'Complex maze', 'Straight']]],
      ['Tank-Pong', [[6, 'Easy maze', 'Bounce, or hit directly'], [7, 'Complex maze', 'Bounce, or hit directly'], [8, 'Open field', 'Must bounce first'], [9, 'Easy maze', 'Must bounce first']], 'Missiles bounce off the walls. Hitting yourself does not count.'],
      ['Invisible Tank', [[10, 'Open field', 'Guided'], [11, 'Easy maze', 'Guided']], 'You see a tank only when it fires, is hit or bumps a wall.'],
      ['Invisible Tank-Pong', [[12, 'Easy maze', 'Bounce, or hit directly'], [13, 'Open field', 'Must bounce first'], [14, 'Easy maze', 'Must bounce first']]],
      ['Biplane', [[15, 'Clouds', 'Guided'], [16, 'Clouds', 'Straight'], [17, 'Clouds', 'Machine gun'], [18, 'Open sky', 'Machine gun'], [19, 'Open sky', 'Guided', '2 against 2'], [20, 'Open sky', 'Straight', '1 against 3']], 'A cloud hides you, and you can still be hit in it.'],
      ['Jet', [[21, 'Clouds', 'Guided'], [22, 'Clouds', 'Straight'], [23, 'Open sky', 'Guided'], [24, 'Open sky', 'Straight'], [25, 'Clouds', 'Guided', '2 against 2'], [26, 'Open sky', 'Guided', '1 against 3'], [27, 'Open sky', 'Straight', '2 against 2']]],
    ],
    manual: 'https://atariage.com/manual_html_page.php?SoftwareID=935',
  },
};

const page = (g) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>How to play ${g.name}</title>
<meta name="description" content="A short guide to ${g.name} for the Atari 2600: the controls, the switches and the list of games.">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath fill='%23161a3a' d='M1 0h14v16H1z'/%3E%3Cpath fill='%23ffb81c' d='M3 2h10v2H3z'/%3E%3Cpath fill='%23ff8a1c' d='M7 4h2v3H7z'/%3E%3Cpath fill='%23f0552b' d='M7 7h2v3H7z'/%3E%3Cpath fill='%23fff' d='M3 12h10v1H3z'/%3E%3C/svg%3E">
<style>
:root{color-scheme:light;--ink:#161a3a;--sun:#ffb81c;--sky:#e8edf9;--line:#b9c3e2;--soft:#4d5580;--blue:#2438b8}
*{box-sizing:border-box}body{margin:0;background:#fff;color:var(--ink);font:18px/1.5 "Avenir Next",Avenir,"Segoe UI",Roboto,"Helvetica Neue",sans-serif}
header,main,footer{padding:24px max(20px,calc(50vw - 340px))}header{background:var(--sun)}h1{font-size:44px;line-height:1;letter-spacing:-.02em;margin:0 0 6px}header p{margin:0;font-weight:600}
h2{font-size:24px;line-height:1.2;margin:30px 0 8px}main h2:first-child{margin-top:4px}h3{font-size:18px;margin:22px 0 2px}p{margin:0 0 12px}
dl{margin:0}dt{font-weight:700}dd{margin:0 0 10px}.note{color:var(--soft);font-size:16px;margin:0 0 4px}
table{border-collapse:collapse;width:100%;font-size:16px}td{padding:7px 10px 7px 0;border-top:1px solid var(--line);vertical-align:top}td:first-child{font-weight:700;width:2.4em}td:nth-child(2){width:36%}small{color:var(--soft);font-size:15px;display:block}
a{color:var(--blue)}.btn{display:flex;align-items:center;justify-content:center;min-height:52px;margin:28px 0 8px;border-radius:12px;background:var(--ink);color:#fff;font-weight:700;text-decoration:none}
footer{background:var(--sky);font-size:15px}
</style>
</head>
<body>
<header><h1>${g.name}</h1><p>${g.by}. How to play it on the Atari 2600.</p></header>
<main>
<h2>The aim</h2><p>${g.aim}</p><p>${g.players}</p>
<h2>What you do</h2><dl>${g.controls.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>
<h2>The switches</h2><p>${g.switchnote}</p><dl>${g.switches.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>
<h2>The games</h2>
${g.games.map(([name, list, note]) => `<h3>${name}</h3>${note ? `<p class="note">${note}</p>` : ''}<table>${list.map(([n, where, how, more]) => `<tr><td>${n}</td><td>${where}</td><td>${how}${more ? `<small>${more}</small>` : ''}</td></tr>`).join('')}</table>`).join('\n')}
<a class="btn" href="${g.manual}">Read the whole manual on AtariAge</a>
</main>
<footer><p>A short guide in our own words, for cartridges made with <a href="https://title-cart.retroverse.studio/">Title Cart</a>. It was written by generative AI models from the manual, under the direction of Michael Borck of <a href="https://retroverse.studio/">RetroVerse Studios</a>. <a href="https://github.com/retroverse-studios/title-cart/blob/main/AI-USE.md">AI-USE.md</a> has the details.</p><p>Thanks to the people who typed out the manuals for AtariAge. This page is not made or approved by Atari or any other game company, and names of games are their owners' trademarks.</p></footer>
</body>
</html>
`;
export function write(games) {
  for (const g of games.filter((k) => k.guide)) { if (!GUIDES[g.guide]) throw new Error('No guide for ' + g.guide); fs.mkdirSync('site/M/' + g.guide, { recursive: true }); fs.writeFileSync(`site/M/${g.guide}/index.html`, page(GUIDES[g.guide])); }
}
