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
  INVADERS: {
    name: 'Space Invaders', by: 'Atari, 1980', players: 'One or two players, with joysticks. Alone, use the left socket.',
    aim: 'Shoot all 36 invaders before they reach the ground. Then a new set starts lower down. The game ends when they land, or when you have been hit three times.',
    controls: [
      ['Left and right', 'Move your cannon.'],
      ['The button', 'Fires. You have one shot at a time, so a miss costs you the wait until it leaves the screen.'],
      ['The shields', 'They stop bombs, and they are gone once the invaders come down to them.'],
    ],
    switches: [['A', 'Your cannon is twice as wide, so it is easier to hit.'], ['B', 'The small cannon.']],
    switchnote: 'The left switch is for the left player and the right switch for the right player.',
    score: [['Rows of invaders, from the bottom up', '5, 10, 15, 20, 25, 30'], ['The ship that crosses the top', '200, or 100 in games 33 to 64'], ['The other player is hit, in games 33 to 64', '200']],
    gamesnote: 'There are 112, which is 16 kinds of attack in 7 ways to play. Find the way to play, then count along to the attack. Two players taking turns start at 17, so moving shields for them is 18.',
    games: [
      ['Ways to play', [['1 to 16', 'One player'], ['17 to 32', 'Two players, taking turns'], ['33 to 48', 'Two at once, against each other'], ['49 to 64', 'The same, but you take turns to shoot', 'Wait too long and your cannon fires by itself.'], ['65 to 80', 'Two sharing one cannon', 'One moves it left, the other right. Both can fire.'], ['81 to 96', 'Two sharing one cannon', 'Each has it for one shot, then hands it over.'], ['97 to 112', 'Two sharing one cannon', 'The left player moves, the right player fires.']]],
      ['The 16 attacks', [[1, 'Plain'], [2, 'Moving shields'], [3, 'Zigzag bombs'], [4, 'Moving shields, zigzag bombs'], [5, 'Fast bombs'], [6, 'Moving shields, fast bombs'], [7, 'Fast zigzag bombs'], [8, 'Moving shields, fast zigzag bombs'], ['9 to 16', 'The same eight again, with invisible invaders']]],
    ],
    manual: 'https://atariage.com/manual_html_page.php?SoftwareID=1306',
  },
  'AIR-SEA': {
    name: 'Air-Sea Battle', by: 'Atari, 1977', players: 'One or two players, with joysticks. Alone, you are the gun on the right, so use the right socket. The computer has the other one, and never stops firing.',
    aim: 'Score more than the other gun. A game lasts 2 minutes 16 seconds, or until somebody has 99. The score flashes for the last 16 seconds.',
    controls: [
      ['Anti-aircraft gun', 'Forward aims low, back aims straight up. Let go for the middle.'],
      ['Submarine', 'Left and right move it.'],
      ['Shooting gallery', 'Left and right move the gun. Forward and back aim it.'],
      ['Ships and bombers', 'They cross by themselves. Forward goes faster and back goes slower.'],
      ['The button', 'Fires. In a guided game the stick goes on steering the shot after that.'],
    ],
    switches: [['A', 'Small shots, a quarter of the size.'], ['B', 'Big shots.']],
    switchnote: 'The two difficulty switches let a stronger player give the other a head start.',
    score: [['Planes in games 4 to 6 and 16 to 18', 'Small jet 4, large jet 3, helicopter 2, airliner 1'], ['Ships in games 10 to 12 and 19 to 21', 'PT boat 4, aircraft carrier 3, pirate ship 2, freighter 1'], ['Shooting gallery', 'Rabbit 3, duck 2, clown 1'], ['Everything else', '1'], ['Blimps and mines', 'Nothing. They are only in the way.']],
    games: [
      ['Anti-aircraft', [[1, 'Two players', 'Straight shots'], [2, 'Two players', 'Guided'], [3, 'Alone', 'Straight shots'], [4, 'Two players', 'Straight shots, blimps'], [5, 'Two players', 'Guided, blimps'], [6, 'Alone', 'Straight shots, blimps']], 'Shoot down the planes going over.'],
      ['Torpedo', [[7, 'Two players', 'Straight shots'], [8, 'Two players', 'Guided'], [9, 'Alone', 'Straight shots'], [10, 'Two players', 'Straight shots, mines'], [11, 'Two players', 'Guided, mines'], [12, 'Alone', 'Straight shots, mines']], 'Sink the ships from your submarine.'],
      ['Shooting gallery', [[13, 'Two players', 'Straight shots'], [14, 'Two players', 'Guided'], [15, 'Alone', 'Straight shots']]],
      ['Polaris', [[16, 'Two players', 'Straight shots'], [17, 'Two players', 'Guided'], [18, 'Alone', 'Straight shots']], 'You are a ship, shooting at planes.'],
      ['Bomber', [[19, 'Two players', 'Falling bombs'], [20, 'Two players', 'Guided'], [21, 'Alone', 'Falling bombs']], 'You are a plane, bombing ships.'],
      ['Polaris against Bomber', [[22, 'Two players', 'Straight shots'], [23, 'Two players', 'Guided'], [24, 'Alone', 'Straight shots'], [25, 'Two players', 'Straight shots, mines'], [26, 'Two players', 'Guided, mines'], [27, 'Alone', 'Straight shots, mines']], 'One is the ship and one is the plane. Alone, you are the ship.'],
    ],
    manual: 'https://atariage.com/manual_html_page.php?SoftwareID=808',
  },
  BREAKOUT: {
    name: 'Breakout', by: 'Atari, 1978', players: 'One to four players, with paddles. Three or four need a second pair.',
    aim: 'Knock out the wall, and then the second wall behind it, with five balls. The best score there is, 864, is for both. Whoever clears both first wins. If nobody does, the most points win.',
    controls: [
      ['The knob', 'Moves your paddle. If nothing happens, try the other paddle of the pair.'],
      ['The button', 'Serves the ball.'],
      ['Faster', 'The ball speeds up after 12 hits in a row, or as soon as it touches one of the top three rows.'],
    ],
    switches: [['A', 'A small paddle, three quarters of the size.'], ['B', 'The big paddle.']],
    switchnote: 'When two play as a team, one switch does both their paddles.',
    score: [['Top two rows', '7 for each brick'], ['Middle two rows', '4'], ['Bottom two rows', '1']],
    gamesnote: 'There are 12 games, each for one to four players. SELECT on the console goes through all 48. Title Cart numbers them that way on its menu, so game 1 for three players is number 3 there.',
    games: [
      ['Breakout', [[1, 'Plain', '1 to 4 on the menu'], [2, 'Steer the ball', '5 to 8'], [3, 'Catch the ball', '9 to 12'], [4, 'Invisible wall', '13 to 16']]],
      ['Timed Breakout', [[5, 'Plain', '17 to 20 on the menu'], [6, 'Steer the ball', '21 to 24'], [7, 'Catch the ball', '25 to 28'], [8, 'Invisible wall', '29 to 32']], 'There is a clock and no score. The quickest wins.'],
      ['Breakthru', [[9, 'Plain', '33 to 36 on the menu'], [10, 'Steer the ball', '37 to 40'], [11, 'Catch the ball', '41 to 44'], [12, 'Invisible wall', '45 to 48']], 'The ball does not bounce off bricks. It goes on through them.'],
      ['What they mean', [['Steer', 'The knob bends the ball as it flies.'], ['Catch', 'Hold the button and the ball sticks to your paddle. Let go to send it off.'], ['Invisible', 'You see the wall only when the ball hits a brick.']]],
      ['Players', [[1, 'Alone'], [2, 'Taking turns'], [3, 'Two against one'], [4, 'Two against two', 'Two on a team have half the width each.']]],
    ],
    manual: 'https://atariage.com/manual_html_page.php?SoftwareID=889',
  },
  OUTLAW: {
    name: 'Outlaw', by: 'Atari, 1978', players: 'One or two players, with joysticks. Alone, use the left socket.',
    aim: 'With two, be the first to hit the other ten times. Alone, hit the moving target ten times inside 99 seconds.',
    controls: [
      ['The stick', 'Walks, in all four directions.'],
      ['Aim', 'Hold the button and push the stick forward or back to raise or lower your gun.'],
      ['Fire', 'Let the button go.'],
      ['Bouncing shots', 'Bullets bounce off the top and the bottom of the screen.'],
      ['After a shot', 'You stand still until your bullet hits something or leaves. Only game 2 lets you run.'],
    ],
    switches: [['A', 'If you are hit, your bullet in the air vanishes too.'], ['B', 'Your bullet flies on, and can still hit.']],
    switchnote: 'The two difficulty switches let a stronger player give the other a head start.',
    games: [
      ['Two players', [[1, 'Cactus', 'Plain'], [2, 'Cactus', 'You can run after you shoot'], [3, 'Cactus', 'Shot away'], [4, 'Cactus', 'Shot away, six bullets'], [5, 'Stagecoach', 'Plain'], [6, 'Stagecoach', 'Moves'], [7, 'Stagecoach', 'Shot away'], [8, 'Stagecoach', 'Moves, shot away'], [9, 'Stagecoach', 'Moves, shot away, six bullets'], [10, 'Wall', 'Shot away, six bullets'], [11, 'Wall', 'Moves, shot away'], [12, 'Wall', 'Moves, shot away, six bullets']]],
      ['Alone', [[13, 'Cactus', 'Plain'], [14, 'Cactus', 'Shot away'], [15, 'Stagecoach', 'Moves'], [16, 'Stagecoach', 'Moves, shot away']], 'The target moves up and down on the far side.'],
      ['What they mean', [['Shot away', 'Bullets knock pieces off whatever is in the middle, until you can shoot through it.'], ['Six bullets', 'You both get six more when both guns are empty.'], ['Moves', 'You see a wall move only once it has a hole in it.']]],
    ],
    gamesnote: 'The manual does not agree with itself about games 11, 12 and 15. What it says here is what the cartridge does.',
    manual: 'https://atariage.com/manual_html_page.php?SoftwareID=1190',
  },
  SURROUND: {
    name: 'Surround', by: 'Atari, 1977', players: 'One or two players, with joysticks. Alone, use the right socket.',
    aim: 'You never stop, and you leave a wall behind you. Make the other one run into a wall, yours or their own. That is a point, and ten points win.',
    controls: [
      ['The stick', 'Turns you. You go on that way until you turn again.'],
      ['The button', 'In games with Erase, hold it to leave no wall behind you.'],
    ],
    switches: [['A', 'You can turn straight back into your own wall, and crash.'], ['B', 'The game does not let you. Best for beginners.']],
    switchnote: 'The left switch is for the left player and the right switch for the right player. Alone, the left one sets how good the computer is: A plays well and B is a beginner.',
    games: [
      ['Two players, or alone', [[1, 'Two players', 'Plain'], [2, 'Alone', 'Plain'], [3, 'Two players', 'Speed'], [4, 'Alone', 'Speed'], [5, 'Two players', 'Diagonal'], [6, 'Two players', 'Diagonal, speed'], [7, 'Two players', 'Diagonal, speed, erase']], 'The edge of the screen is a wall too.'],
      ['Off one side and on the other', [[8, 'Two players', 'Plain'], [9, 'Two players', 'Speed'], [10, 'Two players', 'Diagonal'], [11, 'Two players', 'Diagonal, speed'], [12, 'Two players', 'Diagonal, speed, erase']], 'The edge is open. Leave on one side and you come back on the other.'],
      ['Drawing', [[13, 'One or two', 'Erase'], [14, 'One or two', 'Diagonal, erase']], 'No score and nobody wins. Hold the button to move without drawing.'],
      ['What they mean', [['Speed', 'You both get faster as you go, in five steps.'], ['Diagonal', 'You can go corner to corner too.'], ['Erase', 'Hold the button and you leave no wall.']]],
    ],
    manual: 'https://atariage.com/manual_html_page.php?SoftwareID=1383',
  },
  WARLORDS: {
    name: 'Warlords', by: 'Atari, 1981', players: 'One to four players, with paddles. Three or four need a second pair, in the right socket. The computer plays any castle that nobody has.',
    aim: 'There is a castle in each corner and a fireball loose between them. Once your walls are broken, the next hit on your warlord puts you out. The last one left wins the battle, and five battles win the war.',
    controls: [
      ['The knob', 'Moves your shield around your castle. Turn it to see which one is yours.'],
      ['The button', 'In games with Catch, hold it before the ball reaches your shield. The ball sticks. Let go to throw it back, fast.'],
      ['Ghosts', 'A warlord who is out leaves a ghost, and the ball can bounce off it.'],
    ],
    switchnote: 'The difficulty switches do nothing in this game.',
    games: [
      ['Catch', [[1, 'Four players', 'Fast ball'], [2, 'Three players', 'Fast ball'], [3, 'Two players', 'Fast ball'], [4, 'Alone', 'Fast ball'], [5, 'Doubles', 'Fast ball'], [6, 'Four players', 'Slow ball'], [7, 'Three players', 'Slow ball'], [8, 'Two players', 'Slow ball'], [9, 'Alone', 'Slow ball'], [10, 'Doubles', 'Slow ball']], 'You can hold the ball. In Doubles, two people have two castles each.'],
      ['No catching', [[11, 'Four players', 'Fast ball'], [12, 'Three players', 'Fast ball'], [13, 'Two players', 'Fast ball'], [14, 'Alone', 'Fast ball'], [15, 'Doubles', 'Fast ball'], [16, 'Four players', 'Slow ball'], [17, 'Three players', 'Slow ball'], [18, 'Two players', 'Slow ball'], [19, 'Alone', 'Slow ball'], [20, 'Doubles', 'Slow ball']], 'The ball always bounces off your shield.'],
      ['For young children', [[21, 'Four players', 'Slow ball'], [22, 'Three players', 'Slow ball'], [23, 'Two players', 'Slow ball']], 'Everything is slower, and there is no catching.'],
    ],
    manual: 'https://atariage.com/manual_html_page.php?SoftwareID=1442',
  },
};

// a game's number, what it is and what is different about it. A line with no number is a heading for something, and has one wide column after it
const row = ([n, where, how, more], _, list) => typeof list.at(-1)[0] === 'string' ? `<tr><td>${n}</td><td>${where}${how ? `<small>${how}</small>` : ''}</td></tr>` : `<tr><td>${n}</td><td${how ? '' : ' colspan="2"'}>${where}</td>${how ? `<td>${how}${more ? `<small>${more}</small>` : ''}</td>` : ''}</tr>`;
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
dl{margin:0}dt{font-weight:700}dd{margin:0 0 10px}.wide td:first-child{width:6.2em}.wide td:nth-child(2){width:auto}.pts td:first-child{width:50%;font-weight:400}.pts td:nth-child(2){width:50%;font-weight:700}.note{color:var(--soft);font-size:16px;margin:0 0 4px}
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
<h2>The switches</h2><p>${g.switchnote}</p>${g.switches ? `<dl>${g.switches.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>` : ''}
${g.score ? `<h2>Points</h2><table class="pts">${g.score.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('')}</table>` : ''}
<h2>The games</h2>${g.gamesnote ? `<p>${g.gamesnote}</p>` : ''}
${g.games.map(([name, list, note]) => `<h3>${name}</h3>${note ? `<p class="note">${note}</p>` : ''}<table${typeof list.at(-1)[0] === 'string' ? ' class="wide"' : ''}>${list.map(row).join('')}</table>`).join('\n')}
<a class="btn" href="${g.manual}">Read the whole manual on AtariAge</a>
</main>
<footer><p>A short guide in our own words, for cartridges made with <a href="https://title-cart.retroverse.studio/">Title Cart</a>. It was written by generative AI models from the manual, under the direction of Michael Borck of <a href="https://retroverse.studio/">RetroVerse Studios</a>. <a href="https://github.com/retroverse-studios/title-cart/blob/main/AI-USE.md">AI-USE.md</a> has the details.</p><p>Thanks to the people who typed out the manuals for AtariAge. This page is not made or approved by Atari or any other game company, and names of games are their owners' trademarks.</p></footer>
</body>
</html>
`;
export function write(games) {
  for (const g of games.filter((k) => k.guide)) { if (!GUIDES[g.guide]) throw new Error('No guide for ' + g.guide); fs.mkdirSync('site/M/' + g.guide, { recursive: true }); fs.writeFileSync(`site/M/${g.guide}/index.html`, page(GUIDES[g.guide])); }
}
