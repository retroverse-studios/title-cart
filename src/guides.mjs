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
  ADVENT: {
    name: 'Adventure', by: 'Atari', players: 'One player, with a joystick in the left socket.', hush: true,
    aim: 'Find the Enchanted Chalice and carry it into the Golden Castle.',
    controls: [
      ['The stick', 'Moves you. Go off the edge of the screen through a gap to reach the next place.'],
      ['Picking up', 'Walk into a thing and you have it. You can carry one thing at a time.'],
      ['The button', 'Drops what you are carrying.'],
      ['If a dragon eats you', 'Press RESET. You are back at the Golden Castle and everything is where you left it, but any dragons you killed are alive again.'],
    ],
    switches: [['Left A', 'Dragons bite at once.'], ['Left B', 'Dragons wait a moment before they bite, so you can get away.'], ['Right A', 'Dragons run away from the sword.'], ['Right B', 'Dragons are not afraid of the sword.']],
    switchnote: 'Here the two switches do different jobs.',
    games: [
      ['Three levels', [[1, 'A small kingdom', 'No bat'], [2, 'The whole kingdom', 'Everything starts in the same place each time'], [3, 'The whole kingdom', 'Everything starts somewhere new each time']]],
      ['Things', [['Keys', 'Each opens the castle of its own colour. Touch the gate with it.'], ['Sword', 'Touch a dragon with it to kill the dragon.'], ['Bridge', 'Lay it across a wall and walk through. If you get stuck in it, press the button.'], ['Magnet', 'Pulls things to it, even out of a wall.'], ['Chalice', 'What you came for.']]],
      ['Creatures', [['Yorgle', 'The yellow dragon. Afraid of the gold key.'], ['Grundle', 'The green dragon. Mean.'], ['Rhindle', 'The red dragon, and the fastest.'], ['The bat', 'Steals what you are carrying and leaves you something else, which may be a live dragon.']]],
    ],
    manual: 'https://atariage.com/manual_html_page.php?SoftwareLabelID=1',
  },
  SUPERMAN: {
    name: 'Superman', by: 'Atari, 1979', players: 'One or two players, with joysticks. Alone, either socket will do.', hush: true,
    aim: 'Put Lex Luthor and his five crooks in jail, mend the bridge, change back into Clark Kent and get to the Daily Planet. The clock at the top is your score, so be quick. It starts when you first move.',
    controls: [
      ['The stick', 'Flies you, in any direction. Let go and you come down to land.'],
      ['On foot', 'Clark Kent can only walk. So can Superman after kryptonite.'],
      ['Carrying', 'Fly into a crook, a piece of the bridge or Lois Lane to pick them up. Land to let go.'],
      ['Jail', 'Fly through the bars with a crook. One of the marks at the top goes out.'],
      ['The button and the stick', 'X-ray vision: you see the next screen that way without going there. The satellites keep moving while you look.'],
      ['The phone booth', 'Changes Clark Kent into Superman, and back again.'],
    ],
    switches: [['Left A', 'After kryptonite, you have to go and find Lois.'], ['Left B', 'Lois comes to you.'], ['Right A', 'Crooks and satellites are twice as fast.'], ['Right B', 'Crooks and satellites are slower.']],
    switchnote: 'Here the two switches do different jobs.',
    games: [
      ['Ways to play', [['Alone', 'One stick does it all.'], ['Two players', 'You share Superman. The left player has the say over left and right, and the right player over up and down.']]],
      ['Who and what', [['Satellites', 'There are three, made of kryptonite, and they come after you. One touch and you cannot fly or carry.'], ['Lois Lane', 'Her touch gives you your powers back.'], ['Helicopter', 'Carries Lois about. It also takes things, and that may help you or not.'], ['The bridge', 'Three pieces. Put them all back in the gap.']]],
    ],
    manual: 'https://atariage.com/manual_html_page.php?SoftwareID=1380',
  },
  HAUNTED: {
    name: 'Haunted House', by: 'Atari', players: 'One player, with a joystick in the left socket.', hush: true,
    aim: 'Find the three pieces of a magic urn in a dark house with four floors, and carry the urn back to the front door. You have nine lives. The fewer matches you use and the more lives you keep, the better you did.',
    controls: [
      ['The stick', 'Moves you. In the dark, all you see of yourself is your eyes.'],
      ['The button', 'Lights a match, so you can see what is near you. You never run out. It also drops what you are carrying, if a match is already lit.'],
      ['Picking up', 'Touch a thing and you have it. You can carry one thing at a time, so touching another swaps them. Pieces of the urn join up.'],
      ['Stairs', 'Push along them. When you reach the end, push the other way to come out.'],
      ['The numbers', 'Matches used on the left, the floor you are on in the middle, lives on the right.'],
    ],
    switches: [['Left A', 'No lightning.'], ['Left B', 'Lightning shows you the room now and then.']],
    switchnote: 'The right switch does nothing in this game.',
    games: [
      ['Each harder than the last', [[1, 'You can see the walls, and there are no doors'], [2, 'It is dark, and there are doors'], [3, 'Some doors are locked, and there is a master key'], [4, 'The key is somewhere new each time'], [5, 'Two more spiders, so five creatures'], [6, 'All five follow you from room to room'], [7, 'The bat takes what you are carrying and hides it'], [8, 'Creatures are faster, and the scepter does not stop the ghost'], [9, 'A different house, where locked doors stop nobody but you']]],
      ['What is in there', [['Spiders', 'Slow.'], ['Bat', 'Fast.'], ['Ghost', 'Very fast. Walls and locked doors do not stop it.'], ['Any of them', 'One touch costs a life, and your match goes out when they come in.'], ['Scepter', 'While you carry it they cannot see you.'], ['Master key', 'Opens the locked doors while you carry it.']]],
    ],
    manual: 'https://atariage.com/manual_html_page.php?SoftwareID=1076',
  },
  YARS: {
    name: "Yars' Revenge", by: 'Atari, 1982', players: 'One player, or two taking turns, with joysticks. Alone, use the left socket.',
    aim: 'You are a Yar, a flying scout. Make a hole in the shield, then hit the Qotile behind it with your big cannon. You have four Yars.',
    controls: [
      ['The stick', 'Flies you. Go off the top and you come back at the bottom.'],
      ['The button', 'Shoots the way you are facing. Shots break the shield, but only the cannon hurts the Qotile.'],
      ['Eating', 'Push against the shield to eat it, one cell at a time.'],
      ['The cannon', 'Eat a cell or touch the Qotile and it appears at the left, level with you. Line it up, press the button and get out of its way. It kills you too.'],
      ['The glittering strip', 'The missile cannot hurt you there. You cannot shoot from it, and the Swirl can still get you.'],
      ['The next turn', 'Press the button.'],
    ],
    switches: [['A', 'The Swirl is faster, and the cannon and the missile destroy each other if they meet.'], ['B', 'The normal game.']],
    switchnote: 'The left switch is for the left player and the right switch for the right player.',
    score: [['A cell you shoot', '69'], ['A cell you eat', '169'], ['The Qotile', '1,000'], ['The Swirl before it flies', '2,000'], ['The Swirl in the air', '6,000 and another Yar']],
    gamesnote: 'The game numbers them from 0, and is set to 2 when it is switched on. The menu that Title Cart adds counts from 1 in its own order, so go by the names there: Simple, Normal, Bounce and Ultimate.',
    games: [
      ['The games', [[0, 'One player', 'Simple, with a slow missile'], [1, 'Two players', 'The same as 0'], [2, 'One player', 'Normal'], [3, 'Two players', 'The same as 2'], [4, 'One player', 'Bounce: the cannon comes back at you off the shield'], [5, 'Two players', 'The same as 4'], [6, 'One player', 'Ultimate Yars'], [7, 'Two players', 'Ultimate Yars']]],
      ['What is after you', [['Missile', 'There is always one, and it follows you.'], ['Swirl', 'The Qotile turns into it, winds up and flies at you.']]],
      ['Ultimate Yars', [['The cannon', 'You have to earn it. Collect five TRONs, then bump into the left edge of the screen.'], ['Eat a cell', '1 TRON'], ['Touch the Qotile', '2 TRONs'], ['Catch your own shot', '4 TRONs, when the cannon has bounced off the shield'], ['Counting', 'The game does not show how many you have. You lose them all when you die.']]],
    ],
    manual: 'https://atariage.com/manual_html_page.php?SoftwareID=1452',
  },
  DEFENDER: {
    name: 'Defender', by: 'Atari, 1982', players: 'One player, or two taking turns, with joysticks. Alone, use the left socket.',
    aim: 'Shoot the aliens and save the five people in the city. You have three ships and three smart bombs, and get another of each every 10,000 points.',
    controls: [
      ['The stick', 'Flies you, in any direction.'],
      ['The button', 'Fires. You never run out.'],
      ['Smart bomb', 'Fly down behind the city and press the button. It destroys every alien on the screen.'],
      ['Hyperspace', 'Fly up behind the scanner at the top and press the button. You come out somewhere else, which may be worse.'],
      ['Saving people', 'Shoot the Lander that is carrying one off, then fly into the person as they fall. While you hold somebody, no Lander can take another.'],
      ['The scanner', 'The box at the top shows what is around you, off the screen.'],
    ],
    switches: [['A', 'You climb and dive slowly.'], ['B', 'You climb and dive fast.']],
    switchnote: 'The left switch is for the left player and the right switch for the right player.',
    score: [['Lander, Mutant', '150'], ['Baiter', '200'], ['Bomber', '250'], ['Swarmer', '500'], ['Pod', '1,000'], ['You shoot a Lander and the person falls safely', '250 in all'], ['You catch them', '500 in all'], ['You catch them and take them back', '1,000 in all'], ['Each person alive when a wave ends', '100']],
    gamesnote: 'For two players, add 10. Game 1 for two is game 11, and so on up to 20.',
    games: [
      ['One player', [[1, 'Quite fast', 'From wave 1'], [2, 'Fast', 'From wave 1'], [3, 'Mutants', 'From wave 1'], [4, 'Quite fast', 'From wave 3'], [5, 'Fast', 'From wave 3'], [6, 'Mutants', 'From wave 3'], [7, 'Quite fast', 'From wave 5'], [8, 'Fast', 'From wave 5'], [9, 'Mutants', 'From wave 5'], [10, 'Slow', 'For children']], 'The Mutants games are for practice, and very fast.'],
      ['The aliens', [['Lander', 'Carries people off. If it gets away with one, they come back as a Mutant.'], ['Mutant', 'Fast, and comes straight for you.'], ['Bomber', 'Leaves mines behind it.'], ['Pod', 'Bursts into Swarmers when you hit it. A smart bomb is better.'], ['Swarmer', 'Small and fast, in fours.'], ['Baiter', 'Hunts you down.']], 'Lose all five people and the city goes, and everything is a Mutant. They and the city come back after every fifth wave.'],
    ],
    manual: 'https://atariage.com/manual_html_page.php?SoftwareID=969',
  },
  MISSILE: {
    name: 'Missile Command', by: 'Atari, 1981', players: 'One player, or two taking turns, with joysticks. Alone, use the left socket.',
    aim: 'Missiles are falling on your six cities. Burst your own in front of them. The game ends when the last city goes. Every 10,000 points gives you another city.',
    controls: [
      ['The stick', 'Moves the sight.'],
      ['The button', 'Sends a missile, which bursts where the sight was. You can have three in the air at once.'],
      ['Your missiles', 'You have 30 for each wave, and the base holds ten at a time. If the base is hit, you lose what was in it.'],
    ],
    switches: [['A', 'Your missiles are slow.'], ['B', 'Your missiles are fast.']],
    switchnote: 'The left switch is for the left player and the right switch for the right player.',
    score: [['A missile', '25'], ['A cruise missile', '125'], ['Each missile you have left', '5'], ['Each city you have left', '100'], ['Waves 3 and 4', 'All of it twice over'], ['Waves 5 and 6', '3 times'], ['Waves 7 and 8', '4 times'], ['Waves 9 and 10', '5 times'], ['Wave 11 onwards', '6 times']],
    gamesnote: 'For two players, add 17. Game 1 for two is game 18, and so on up to 34.',
    games: [
      ['From wave 1', [[1, 'Slow sight', 'Plain cruise missiles'], [2, 'Fast sight', 'Plain cruise missiles'], [3, 'Slow sight', 'Smart cruise missiles'], [4, 'Fast sight', 'Smart cruise missiles']]],
      ['The same four, further on', [['5 to 8', 'From wave 7'], ['9 to 12', 'From wave 11'], ['13 to 16', 'From wave 15']]],
      ['For children', [[17, 'Slow sight', 'Fewer missiles, and slower']]],
      ['Cruise missiles', [['When', 'After the sixth wave.'], ['Plain', 'They fly straight.'], ['Smart', 'They steer around your bursts. Put the sight right on them.']]],
    ],
    manual: 'https://atariage.com/manual_html_page.php?SoftwareID=1154',
  },
  BERZERK: {
    name: 'Berzerk', by: 'Atari, 1982', players: 'One player, with a joystick in the left socket.',
    aim: 'Shoot the robots, then get out through a gap in the wall. There is always another maze. You have three lives.',
    controls: [
      ['The stick', 'Runs, in eight directions.'],
      ['The button', 'Fires the way you last moved. Hold it down and you stand still, and the stick aims.'],
      ['What kills you', 'The walls, the robots\' shots, and Evil Otto.'],
    ],
    switchnote: 'The difficulty switches do nothing in this game.',
    score: [['Each robot, whoever destroys it', '50'], ['Every robot in the maze gone', '10 more for each']],
    games: [
      ['Another life every 1,000 points', [[1, 'No Otto'], [2, 'Otto can be shot'], [3, 'Otto cannot be hurt']]],
      ['Another life every 2,000 points', [[4, 'No Otto'], [5, 'Otto can be shot'], [6, 'Otto cannot be hurt']]],
      ['No more lives', [[7, 'No Otto'], [8, 'Otto can be shot'], [9, 'Otto cannot be hurt']]],
      ['The robots do not shoot', [[10, 'Otto cannot be hurt'], [11, 'Otto can be shot'], [12, 'No Otto', 'For children']], 'Another life every 1,000 points.'],
      ['Who is who', [['Robots', 'They only shoot straight, never from corner to corner. In the first maze they do not shoot at all.'], ['Evil Otto', 'A bouncing face. He comes in where you did, and after you. Shoot him, in the games where you can, and he is back in a few seconds.']], 'Robots destroy each other if they collide, and Otto destroys them too. Get them between you and him.'],
    ],
    manual: 'https://atariage.com/manual_html_page.php?SoftwareID=866',
  },
  CIRCUS: {
    name: 'Circus Atari', by: 'Atari, 1980', players: 'One or two players, with paddles in the left socket.',
    aim: 'Catch each clown on the seesaw to throw the other one up into the balloons. You have five clowns.',
    controls: [
      ['The knob', 'Moves the seesaw. If nothing happens, try the other paddle of the pair.'],
      ['The button', 'Sends out a clown. While one is in the air, it tips the seesaw the other way.'],
      ['Where to catch', 'On the empty end. Out at the very edge throws the other clown highest.'],
    ],
    switches: [['A', 'Clowns are fast.'], ['B', 'Clowns are slower.']],
    switchnote: 'Alone, use the left switch. The manual does not say what the right one does.',
    score: [['Red balloon, top row', '10'], ['Blue balloon, middle row', '5'], ['White balloon, bottom row', '2'], ['The whole top row', '100 and another clown'], ['The whole middle row', '50'], ['The whole bottom row', '20'], ['Each bounce', '1']],
    gamesnote: 'Games 1 to 6 are for one or two players, and SELECT on the console goes through both. Title Cart numbers them that way on its menu, from 1 to 14.',
    games: [
      ['Breakout Circus', [[1, 'Plain', '1 and 2 on the menu'], [2, 'Blocks in the way', '3 and 4']], 'Clowns bounce off the balloons. A row comes back when you have popped all of it.'],
      ['Breakthru Circus', [[3, 'Plain', '5 and 6 on the menu'], [4, 'Blocks in the way', '7 and 8']], 'Clowns go on through the balloons, which is easier.'],
      ['All three rows', [[5, 'Plain', '9 and 10 on the menu'], [6, 'Blocks in the way', '11 and 12']], 'No row comes back until every balloon is gone. Then you get 170 points and another clown.'],
      ['Two players only', [[7, 'Plain', '13 on the menu'], [8, 'Blocks in the way', '14']], 'You share one set of balloons, and each have your own score.'],
    ],
    manual: 'https://atariage.com/manual_html_page.php?SoftwareID=927',
  },
  PACMAN: {
    name: 'Pac-Man', by: 'Atari', players: 'One player, or two taking turns, with joysticks. Alone, use the left socket.',
    aim: 'Eat every wafer in the maze and keep away from the ghosts. You have four lives. Clear the maze and you get a new one, and another life.',
    controls: [
      ['The stick', 'Steers you. That is all you need.'],
      ['The openings', 'Go out at the top and you come in at the bottom, or the other way about. Ghosts can do it too.'],
      ['Power pills', 'One in each corner. Eat one and the ghosts turn blue for a few seconds, and you can eat them. They flash before they turn back.'],
    ],
    switches: [['A', 'For experts.'], ['B', 'Power pills last longer, and vitamins stay longer.']],
    switchnote: 'The left switch is for the left player and the right switch for the right player.',
    score: [['Wafer', '1'], ['Power pill', '5'], ['Vitamin, in the middle', '100'], ['Ghosts, one after another', '20, 40, 80, 160']],
    gamesnote: 'There are eight games, each for one or two players, and SELECT on the console goes through both. Title Cart numbers them that way on its menu, from 1 to 16. The odd numbers are for one player.',
    games: [
      ['Slow Pac-Man', [[1, 'Ghosts jog', '1 and 2 on the menu'], [2, 'Ghosts run', '3 and 4']]],
      ['Fast Pac-Man', [[3, 'Ghosts crawl', '5 and 6 on the menu', 'For children.'], [4, 'Ghosts walk', '7 and 8'], [5, 'Ghosts jog', '9 and 10'], [6, 'Ghosts run', '11 and 12', 'The hardest.']]],
      ['Slow Pac-Man, slow ghosts', [[7, 'Ghosts crawl', '13 and 14 on the menu', 'For children.'], [8, 'Ghosts walk', '15 and 16']]],
    ],
    manual: 'https://atariage.com/manual_html_page.php?SoftwareID=1192',
  },
  PINBALL: {
    name: 'Video Pinball', by: 'Atari, 1981', players: 'One player, or two taking turns, with joysticks. Alone, use the left socket.',
    aim: 'Keep the ball up and score as much as you can. You have three balls.',
    controls: [
      ['Serving', 'Pull the stick back as far as you like, let go of it, and press the button.'],
      ['Flippers', 'Left for the left one, right for the right one, forward for both.'],
      ['Nudging', 'Hold the button and push the stick the way you want the ball to go.'],
      ['Tilt', 'Nudge too much and the top of the screen turns red. The flippers stop and you lose the ball.'],
      ['Another ball', 'Hit the ATARI rollover four times with one ball. A big X at the bottom shows that you have it.'],
    ],
    switches: [['A', 'Two more holes at the bottom to lose the ball down.'], ['B', 'The normal table.']],
    switchnote: 'The left switch is for the left player and the right switch for the right player.',
    score: [['Spinner', '1'], ['Diamond target', '100'], ['Bumper', '100 times the number on it'], ['ATARI rollover', '100, and your bonus is multiplied by one more'], ['Left rollover', '100, and 1,000 more when you lose the ball, up to 4,000'], ['Lit target between the lower bumpers', '1,000. It is there for four seconds']],
    gamesnote: 'Knock down all the diamonds and the number on each bumper goes up.',
    games: [
      ['The bumpers keep their numbers', [[1, 'One player'], [2, 'Two players']]],
      ['The bumpers start again with each ball', [[3, 'One player'], [4, 'Two players']], 'A little harder.'],
    ],
    manual: 'https://atariage.com/manual_html_page.php?SoftwareID=1437',
  },
  BOWLING: {
    name: 'Bowling', by: 'Atari', players: 'One player, or two taking turns, with joysticks. Alone, use the left socket. The second player uses the right one.',
    aim: 'Knock down all ten pins. A game is ten frames, with two balls in each. The best score there is, 300, is a strike every time.',
    controls: [
      ['The stick', 'Before you bowl, forward and back move you across the lane.'],
      ['The button', 'Bowls.'],
      ['Bending the ball', 'In games 1 to 4, push forward or pull back while it rolls. It bends up or down the screen.'],
    ],
    switches: [['Left A', 'Strikes and spares are harder to get.'], ['Left B', 'Pins fall more easily.']],
    switchnote: 'The manual says nothing about the right switch. Alone, it does nothing.',
    score: [['An ordinary frame', 'The pins you knock down'], ['A spare, all ten with two balls', '10, and your next ball counts again'], ['A strike, all ten with one ball', '10, and your next two balls count again'], ['In the last frame', 'One more ball after a spare, two after a strike']],
    games: [
      ['Curve', [[1, 'One player'], [2, 'Two players']], 'Once the ball starts to bend, it keeps bending.'],
      ['Steer', [[3, 'One player'], [4, 'Two players']], 'Let go of the stick and the ball goes straight again.'],
      ['Straight', [[5, 'One player'], [6, 'Two players']], 'You cannot bend the ball, so where you stand is everything.'],
    ],
    manual: 'https://atariage.com/manual_html_page.php?SoftwareID=879',
  },
  DEMON: {
    name: 'Demon Attack', by: 'Imagic', players: 'One or two players, with joysticks. Alone, use the left socket.',
    aim: 'Shoot the demons, wave after wave. You start with three spare bunkers. A hit costs you one, and when they are gone the next hit ends the game. Get through a wave without being hit and you win one back. You can have six.',
    controls: [
      ['The stick', 'Moves your cannon left and right.'],
      ['The button', 'Fires. You never run out.'],
    ],
    switches: [['A', 'Demons attack harder.'], ['B', 'Demons go easier on you.']],
    switchnote: 'The left switch is for the left player and the right switch for the right player.',
    score: [['Waves 1 and 2', '10'], ['Waves 3 and 4', '15'], ['Waves 5 and 6', '20'], ['Waves 7 and 8', '25'], ['Waves 9 and 10', '30'], ['Wave 11 onwards', '35'], ['Half a demon, from wave 5', 'Twice as much'], ['Half a demon diving at you', 'Four times as much'], ['Your partner is hit, in games 9 and 10', '500']],
    games: [
      ['One player, or two taking turns', [[1, 'One player', 'Plain'], [2, 'Two players', 'Plain'], [3, 'One player', 'Tracer'], [4, 'Two players', 'Tracer'], [5, 'One player', 'Advanced'], [6, 'Two players', 'Advanced'], [7, 'One player', 'Advanced, tracer'], [8, 'Two players', 'Advanced, tracer']], 'Two players change over after each wave.'],
      ['Two players together', [[9, 'Two players', 'Plain'], [10, 'Two players', 'Advanced, tracer']], 'You share one cannon and one set of bunkers. It changes hands every four seconds, so watch its colour.'],
      ['What they mean', [['Tracer', 'You can steer your shot after you fire it.'], ['Advanced', 'The manual does not say what is different.']]],
    ],
    manual: 'https://atariage.com/manual_html_page.php?SoftwareLabelID=134',
  },
  ATLANTIS: {
    name: 'Atlantis', by: 'Imagic', players: 'One player, with a joystick in the left socket. Game 3 is for two, on the same side.',
    aim: 'Shoot down the Gorgon ships before they burn the city. They cross the sky four times, lower each time, and can only fire when they are at the lowest. The game ends when all seven parts of the city are gone.',
    controls: [
      ['The button', 'Fires the gun in the middle.'],
      ['Stick left and the button', 'Fires the gun on the left.'],
      ['Stick right and the button', 'Fires the gun on the right.'],
      ['The force field', 'The middle gun makes it. Nothing else can be hit until that gun is gone. The two side guns cannot be destroyed.'],
      ['Every 10,000 points', 'Gives you back a part of the city when the wave ends.'],
    ],
    switchnote: 'The difficulty switches do nothing in this game.',
    score: [['A big ship', '100 with the middle gun, 200 with a side gun'], ['A Bandit Bomber', '1,000 with the middle gun, 2,000 with a side gun'], ['Each part of the city left when a wave ends', '500']],
    games: [
      ['Four games', [[1, 'One player', 'All three guns, and faster every wave'], [2, 'One player', 'Side guns only'], [3, 'Two players', 'Side guns only, one each'], [4, 'One player', 'Easier, for learning']], 'In game 3 the right player can hold the button to keep firing. The left player has to press it each time.'],
      ['Bandit Bombers', [['What', 'Small and very fast. You can hear one coming, if you stop firing.'], ['Hit one', 'And every other ship in the sky goes with it.']]],
    ],
    manual: 'https://atariage.com/manual_html_page.php?SoftwareID=835',
  },
  FROGGER: {
    name: 'Frogger', by: 'Parker Brothers, 1982', players: 'One player, or two taking turns, with joysticks. Alone, use the left socket.',
    aim: 'Get your frogs across the road and the river and into the five bays at the top. You have five frogs, and 30 seconds for each. It gets harder every time you fill all five bays.',
    controls: [
      ['The stick', 'Hops you forward, back, left or right.'],
      ['The road', 'Do not touch anything.'],
      ['The river', 'You cannot swim. Ride on logs, turtles and the backs of alligators.'],
      ['The bays', 'Hop in from straight in front. The bushes at the sides knock you into the river, and a bay with a frog in it is full.'],
      ['Another frog', 'Every 1,000 points, if you have fewer than four left.'],
    ],
    switches: [['A', 'Ride off the side of the screen and you lose the frog.'], ['B', 'Ride off one side and you come back on the other.']],
    switchnote: 'The left switch is for the first player and the right switch for the second.',
    score: [['A hop forward', '1'], ['A frog home', '5'], ['Each second left', '2'], ['Eating a fly in a bay', '20'], ['Bringing the lady frog home', '20'], ['All five frogs home', '100']],
    games: [
      ['Easiest', [[1, 'One player'], [2, 'Two players']]],
      ['Harder', [[3, 'One player'], [4, 'Two players']]],
      ['Speedy', [[5, 'One player'], [6, 'Two players']], 'Hold the stick and the frog keeps hopping.'],
      ['Look out for', [['Turtles', 'Red ones are safe. Light blue ones are about to dive.'], ['Alligators', 'Keep off the jaws. If a whole head is showing in a bay, do not go in.'], ['Snakes', 'You can land on the back, but not near the mouth.'], ['Lady frog', 'A white frog on a log. Hop close and she climbs on your back.']]],
    ],
    manual: 'https://atariage.com/manual_html_page.php?SoftwareID=1033',
  },
  KONG: {
    name: 'Donkey Kong', by: 'Coleco', players: 'One player, with a joystick in the left socket.',
    aim: 'Get Mario to the top before the bonus runs out. You have three Marios. There are two screens, one after the other, and they get harder.',
    controls: [
      ['The stick', 'Left and right run. Up and down climb, when you are at a ladder. You cannot climb a broken one.'],
      ['The button', 'Jumps. It also starts each new screen.'],
      ['The hammer', 'Jump to grab it, and it smashes barrels and fireballs. It lasts a few seconds, and you cannot climb with it.'],
    ],
    switchnote: 'The manual says nothing about the difficulty switches, and they did nothing when we tried them.',
    score: [['Jumping over a barrel or a fireball', '100'], ['Smashing one with the hammer', '800'], ['Taking out a rivet', '100'], ['Reaching the top', 'What is left of the bonus, which starts at 5,000']],
    gamesnote: 'There is one game, with two screens.',
    games: [
      ['The two screens', [['Barrels', 'Climb the ramps. A barrel is easiest to jump when it is coming towards you.'], ['Rivets', 'Run or jump over every rivet to take it out. Fireballs follow you, and sometimes jump the gaps.']]],
    ],
    manual: 'https://atariage.com/manual_html_page.php?SoftwareID=990',
  },
  PITFALL: {
    name: 'Pitfall!', by: 'Activision', players: 'One player, with a joystick in the left socket.',
    aim: 'Run through the jungle and collect treasure. There are 32 pieces and you have 20 minutes. You have three lives and start with 2,000 points. The best score there is, 114,000, is for every piece and not one slip.',
    controls: [
      ['The stick', 'Left and right run. Forward and back climb ladders.'],
      ['The button', 'Jumps. Run and press it to jump over things.'],
      ['Vines', 'Jump and you catch one. Pull the stick back to let go on the far side.'],
      ['Treasure', 'Run into it.'],
      ['Underground', 'One screen down there is as far as three on top.'],
    ],
    switchnote: 'The switches do nothing in this game.',
    score: [['Money bag', '2,000'], ['Silver bar', '3,000'], ['Gold bar', '4,000'], ['Diamond ring', '5,000'], ['Falling down a hole', 'Lose 100'], ['Rolling logs', 'Lose points for as long as they touch you']],
    gamesnote: 'There is one game, and the jungle is the same each time, so a map helps.',
    games: [
      ['What costs a life', [['Crocodiles', 'You can stand on their heads while their mouths are shut.'], ['Swamps', 'Tar and quicksand too.'], ['Snakes, fires', 'Jump over them.'], ['Scorpions', 'They live underground, and are harder to jump.']]],
    ],
    manual: 'https://atariage.com/manual_html_page.php?SoftwareLabelID=360',
  },
  RIVER: {
    name: 'River Raid', by: 'Activision, 1982', players: 'One player, or two taking turns, with joysticks. Alone, use the left socket.',
    aim: 'Fly up the river, shoot what you can and do not run out of fuel. You have three spare jets, and get another every 10,000 points.',
    controls: [
      ['The stick', 'Left and right steer. Forward goes faster and back goes slower.'],
      ['The button', 'Fires. Hold it down to keep firing.'],
      ['Fuel', 'Fly over a fuel depot to fill up. The slower you go, the more you get. A siren means you are nearly out.'],
      ['What costs a jet', 'The banks, anything you fly into except a fuel depot, and an empty tank.'],
      ['Bridges', 'Each one ends a stretch of river. Lose a jet and you start again from the last bridge you destroyed.'],
    ],
    switches: [['A', 'Your shots go straight.'], ['B', 'You can steer your shots with the stick.']],
    switchnote: 'Alone, it is the left switch.',
    score: [['Tanker', '30'], ['Helicopter', '60'], ['Fuel depot', '80'], ['Jet', '100'], ['Bridge', '500']],
    gamesnote: 'You can shoot a fuel depot while you are filling up from it, and have the fuel and the points.',
    games: [['The games', [[1, 'One player'], [2, 'Two players, taking turns']]]],
    manual: 'https://atariage.com/manual_html_page.php?SoftwareLabelID=409',
  },
  KABOOM: {
    name: 'Kaboom!', by: 'Activision, 1981', players: 'One player, or two taking turns, with paddles in the left socket.',
    aim: 'Catch every bomb the Mad Bomber drops. Miss one and they all go off, and you lose a bucket. You have three buckets, one above the other.',
    controls: [
      ['The knob', 'Moves the buckets. If nothing happens, try the other paddle of the pair.'],
      ['The button', 'Starts the bombs, and starts them again after a miss.'],
      ['Another bucket', 'Every 1,000 points, if you have lost one.'],
      ['After a miss', 'You go back to the group before, and need only half as many bombs to get through it.'],
    ],
    switches: [['A', 'Buckets half the size.'], ['B', 'Full-size buckets.']],
    switchnote: 'The left switch is for the first player and the right switch for the second.',
    gamesnote: 'Bombs come in groups, each faster than the last. From group 8 on, they stay the same.',
    games: [
      ['The games', [[1, 'One player'], [2, 'Two players, taking turns']]],
      ['Groups of bombs', [['Group 1', '10 bombs, 1 point each'], ['Group 2', '20 bombs, 2 points each'], ['Group 3', '30 bombs, 3 points each'], ['Group 4', '40 bombs, 4 points each'], ['Group 5', '50 bombs, 5 points each'], ['Group 6', '75 bombs, 6 points each'], ['Group 7', '100 bombs, 7 points each'], ['Group 8', '150 bombs, 8 points each']]],
    ],
    manual: 'https://atariage.com/manual_html_page.php?SoftwareLabelID=257',
  },
  FREEWAY: {
    name: 'Freeway', by: 'Activision, 1981', players: 'One or two players, with joysticks. The left one moves the left chicken and the right one the right chicken.',
    aim: 'Get your chicken across ten lanes of traffic as many times as you can in 2 minutes 16 seconds. Each time is a point. The score flashes for the last 8 seconds.',
    controls: [
      ['The stick', 'Forward walks up the screen and back walks down. There is no left or right.'],
      ['The button', 'Does nothing.'],
    ],
    switches: [['A', 'A hit sends you all the way back to the kerb.'], ['B', 'A hit knocks you back one lane.']],
    switchnote: 'The left switch is for the left player and the right switch for the right player.',
    games: [
      ['Each lane keeps its speed', [[1, 'Chicago, 3 in the morning', 'Only cars, few and slow'], [2, 'Seattle, 6 in the morning', 'More, faster, and some trucks'], [3, 'Los Angeles, 10 in the morning', 'Fast trucks in the middle'], [4, 'San Francisco, midnight', 'All trucks']]],
      ['Speeds change as you go', [[5, 'Detroit, 9 at night'], [6, 'Washington, 6 in the evening'], [7, 'Dallas, 5 in the afternoon'], [8, 'New York, 3 in the morning']], 'About as much traffic as in games 1 to 4.'],
    ],
    manual: 'https://atariage.com/manual_html_page.php?SoftwareLabelID=192',
  },
  BOXING: {
    name: 'Boxing', by: 'Activision, 1980', players: 'One or two players, with joysticks. Alone, use the left socket. You are the boxer in white.',
    aim: 'Land more punches than the other boxer in two minutes. Get to 100 and it is a knockout.',
    controls: [
      ['The stick', 'Moves you around the ring.'],
      ['The button', 'Punches. Hold it down to keep punching.'],
      ['The ropes', 'Push the other boxer on to them, and it is hard for them to get away.'],
    ],
    switches: [['A', 'That boxer is slower.'], ['B', 'Normal speed.']],
    switchnote: 'The left switch is for the boxer in white. The right switch is for the one in black, which is the computer when you play alone.',
    score: [['A long jab', '1'], ['A punch from close up', '2']],
    games: [['The games', [[1, 'One player', 'Against the computer'], [2, 'Two players', 'Against each other']], 'The computer gets better when it is behind, and tires after the first minute.']],
    manual: 'https://atariage.com/manual_html_page.php?SoftwareID=882',
  },
  CHOPPER: {
    name: 'Chopper Command', by: 'Activision, 1982', players: 'One or two players, with joysticks. Alone, use the left socket.',
    aim: 'Shoot down the enemy helicopters and jets before they get your trucks. You have three choppers, and get another every 10,000 points, up to six.',
    controls: [
      ['The stick', 'Flies you, in any direction. You face the way you last went.'],
      ['The button', 'Fires. Hold it down to keep firing. You never run out.'],
      ['The scanner', 'At the bottom of the screen. You are the black dot. Trucks are white marks along the bottom edge, and the enemy are the ones above.'],
    ],
    switches: [['A', 'Slower fire.'], ['B', 'Fast fire.']],
    switchnote: 'Alone, it is the left switch.',
    score: [['Helicopter', '100'], ['Jet', '200'], ['The sky is clear', '100 for each truck left, times the number of the wave, up to 10']],
    gamesnote: 'Each wave is 12 enemies and 12 trucks, and each is faster than the last.',
    games: [
      ['Cadet', [[1, 'One player'], [2, 'Two players']]],
      ['Commander', [[3, 'One player'], [4, 'Two players']], 'The manual does not say what is different.'],
      ['What to dodge', [['Missiles', 'They split in two, and you cannot shoot them.'], ['The enemy', 'They will fly into you.'], ['Your trucks', 'Touch one and you lose it and your chopper.']]],
    ],
    manual: 'https://atariage.com/manual_html_page.php?SoftwareLabelID=80',
  },
  MEGA: {
    name: 'Megamania', by: 'Activision, 1982', players: 'One player, or two taking turns, with joysticks. Alone, use the left socket.',
    aim: 'Shoot everything in each wave before your energy runs out. You have three spare blasters, and get another every 10,000 points.',
    controls: [
      ['The stick', 'Moves you left and right.'],
      ['The button', 'Fires.'],
      ['The energy bar', 'It runs down all the time. Clear the wave and it fills up. If it empties, you lose a blaster.'],
      ['What costs a blaster', 'Their shots, and anything that touches you. What goes off the bottom comes back at the top.'],
    ],
    switches: [['A', 'Your shots are slow.'], ['B', 'Your shots are fast.']],
    switchnote: 'Alone, it is the left switch.',
    score: [['Hamburgers', '20'], ['Cookies', '30'], ['Bugs', '40'], ['Tyres', '50'], ['Diamonds', '60'], ['Steam irons', '70'], ['Bow ties', '80'], ['Dice', '90'], ['After all eight', '90 for anything'], ['Energy left when the wave is clear', 'The same again for each unit of it']],
    games: [
      ['Guided', [[1, 'One player'], [2, 'Two players']], 'The stick steers your shot, and you can hold the button to keep firing.'],
      ['Straight', [[3, 'One player'], [4, 'Two players']], 'Shots go straight up, one at a time.'],
    ],
    manual: 'https://atariage.com/manual_html_page.php?SoftwareLabelID=297',
  },
  ENDURO: {
    name: 'Enduro', by: 'Activision', players: 'One player, with a joystick in the left socket.',
    aim: 'Pass 200 cars on the first day and 300 on every day after that. If you have not done it by the end of the night, the race is over.',
    controls: [
      ['The stick', 'Left and right steer. Back brakes.'],
      ['The button', 'Speeds up while you hold it. Let go and you keep the speed you have.'],
      ['The numbers', 'The day, and how many cars you still have to pass. Green flags mean you have done it, and you can drive on for distance.'],
    ],
    switchnote: 'The switches do nothing in this game.',
    gamesnote: 'There is one game. The further you go, the faster the other cars are.',
    games: [
      ['Through the day', [['Snow and ice', 'The car is slow to steer. Take it easy.'], ['Night', 'All you see of other cars is their tail lights.'], ['Fog', 'You cannot see far ahead.']]],
      ['Worth knowing', [['The edge', 'Hitting the side of the road costs less time than hitting a car.'], ['A blocked road', 'Drop back, let them spread out, then go.']]],
    ],
    manual: 'https://atariage.com/manual_html_page.php?SoftwareLabelID=163',
  },
  FISHING: {
    name: 'Fishing Derby', by: 'Activision, 1980', players: 'One or two players, with joysticks. Alone, use the left socket. You are on the left pier.',
    aim: 'Be the first to land 99 pounds of fish, and do not let the shark have them.',
    controls: [
      ['The stick', 'Left and right move the rod out and in. Forward and back move the line up and down.'],
      ['A bite', 'Put the hook to a fish\'s mouth. Once it is on, it comes up slowly by itself.'],
      ['The button', 'Reels it in fast.'],
      ['Two bites at once', 'Only the player whose fish bit first can reel fast.'],
      ['The shark', 'It takes any fish that touches it on the way up. Steer the fish around it.'],
    ],
    switches: [['A', 'The hook has to be right under the fish\'s nose.'], ['B', 'Near its mouth is enough.']],
    switchnote: 'The left switch is for the left pier. The right switch is for the right pier, which is the computer when you play alone.',
    score: [['Top two rows', '2 pounds'], ['Middle two rows', '4 pounds'], ['Bottom two rows', '6 pounds']],
    games: [['The games', [[1, 'One player', 'Against the computer'], [2, 'Two players', 'Against each other']]]],
    manual: 'https://atariage.com/manual_html_page.php?SoftwareLabelID=182',
  },
  SKIING: {
    name: 'Skiing', by: 'Activision, 1980', players: 'One player, with a joystick in the left socket.',
    aim: 'Get to the bottom in the shortest time. In a slalom, go through every gate. Each one you miss adds five seconds.',
    controls: [
      ['The stick', 'Left and right turn your skis. Straight down is fastest, and straight across stops you.'],
      ['The button', 'In a downhill with the right switch at A, it jumps the bumps. In a slalom it takes you back to the top.'],
      ['Trees', 'Hit one and you get up again, but it costs you time.'],
    ],
    switches: [['Left A', 'You can ski off the run and into the woods. Best for downhill.'], ['Left B', 'You stay on the run.'], ['Right A', 'Trees in front of the gates, and you jump the bumps yourself.'], ['Right B', 'Trees to the side, and you jump the bumps without doing anything.']],
    switchnote: 'Here the two switches do different jobs.',
    games: [
      ['Slalom', [[1, '20 gates', 'Novice'], [2, '40 gates', 'Intermediate'], [3, '30 gates', 'Expert'], [4, '50 gates', 'Olympic'], [5, '30 gates', 'Expert, and a new run each time you choose it']]],
      ['Downhill', [[6, '200 metres', 'Novice'], [7, '300 metres', 'Intermediate'], [8, '500 metres', 'Expert'], [9, '900 metres', 'Olympic'], [10, '900 metres', 'Olympic, and a new hill each time you choose it']]],
    ],
    manual: 'https://atariage.com/manual_html_page.php?SoftwareLabelID=434',
  },
  BARN: {
    name: 'Barnstorming', by: 'Activision, 1982', players: 'One player, with a joystick in the left socket.',
    aim: 'Fly through all the barns in the shortest time. The number at the top left is how many you have to go. Miss one and you still have to find another.',
    controls: [
      ['The button', 'Takes off. After that, hold it to go faster and let go to slow down.'],
      ['The stick', 'Forward climbs and back dives.'],
      ['What slows you down', 'Barn roofs, weather vanes, windmills and geese.'],
    ],
    switches: [['Left A', 'Barns have less room to fly through.'], ['Left B', 'Normal barns.'], ['Right A', 'More geese.'], ['Right B', 'Fewer geese.']],
    switchnote: 'Here the two switches do different jobs.',
    games: [['The courses', [[1, 'Hedge Hopper', '10 barns'], [2, 'Crop Duster', '15 barns'], [3, 'Stunt Pilot', '15 barns, on another course'], [4, 'Flying Ace', '25 barns, and a new course each time you choose it']]]],
    manual: 'https://atariage.com/manual_html_page.php?SoftwareID=846',
  },
  KEYSTONE: {
    name: 'Keystone Kapers', by: 'Activision, 1983', players: 'One player, with a joystick in the left socket.',
    aim: 'You are Keystone Kelly, a policeman in a department store. Catch the thief before he gets off the roof or your time runs out. You have three more Kops, and get another every 10,000 points.',
    controls: [
      ['The stick', 'Left and right run. Back ducks.'],
      ['The button', 'Jumps.'],
      ['Escalators', 'Run on to one and it takes you up. They are the only way to the roof, and you cannot come back down from it.'],
      ['The lift', 'When the door is open, forward steps in and back steps out.'],
      ['The little map', 'At the bottom of the screen. You are the black dot and the thief is the white one.'],
    ],
    switchnote: 'The switches do nothing in this game.',
    score: [['The first 8 arrests', '100 for each second left'], ['The next 8', '200 for each second left'], ['After that', '300 for each second left'], ['A bag of money or a suitcase', '50']],
    gamesnote: 'There is one game. It gets harder with every arrest.',
    games: [
      ['In your way', [['Carts, radios', 'Jump over them. Each one that hits you costs nine seconds.'], ['Beach balls', 'Nine seconds too. Jump them, and duck when they bounce high.'], ['Toy planes', 'Duck. One of these costs you a Kop.']]],
    ],
    manual: 'https://atariage.com/manual_html_page.php?SoftwareLabelID=261',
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
dl{margin:0}dt{font-weight:700}dd{margin:0 0 10px}.wide td:first-child{width:6.2em}.wide td:nth-child(2){width:auto}.pair td:nth-child(2){width:auto}.pts td:first-child{width:50%;font-weight:400}.pts td:nth-child(2){width:50%;font-weight:700}.note{color:var(--soft);font-size:16px;margin:0 0 4px}
table{border-collapse:collapse;width:100%;font-size:16px}td{padding:7px 10px 7px 0;border-top:1px solid var(--line);vertical-align:top}td:first-child{font-weight:700;width:2.4em}td:nth-child(2){width:36%}small{color:var(--soft);font-size:15px;display:block}
a{color:var(--blue)}.btn{display:flex;align-items:center;justify-content:center;min-height:52px;margin:28px 0 8px;border-radius:12px;background:var(--ink);color:#fff;font-weight:700;text-decoration:none}
footer{background:var(--sky);font-size:15px}
</style>
</head>
<body>
<header><h1>${g.name}</h1><p>${g.by}. How to play it on the Atari 2600.</p></header>
<main>
<h2>The aim</h2><p>${g.aim}</p><p>${g.players}</p>${g.hush ? '<p>This page does not say where things are. The manual gives some of it away.</p>' : ''}
<h2>What you do</h2><dl>${g.controls.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>
<h2>The switches</h2><p>${g.switchnote}</p>${g.switches ? `<dl>${g.switches.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>` : ''}
${g.score ? `<h2>Points</h2><table class="pts">${g.score.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('')}</table>` : ''}
<h2>The games</h2>${g.gamesnote ? `<p>${g.gamesnote}</p>` : ''}
${g.games.map(([name, list, note]) => `<h3>${name}</h3>${note ? `<p class="note">${note}</p>` : ''}<table${typeof list.at(-1)[0] === 'string' ? ' class="wide"' : list.every((l) => !l[2]) ? ' class="pair"' : ''}>${list.map(row).join('')}</table>`).join('\n')}
<a class="btn" href="${g.manual}">Read the whole manual on AtariAge</a>
</main>
<footer><p>A short guide in our own words, for cartridges made with <a href="https://title-cart.retroverse.studio/">Title Cart</a>. It was written by generative AI models from the manual, under the direction of Michael Borck of <a href="https://retroverse.studio/">RetroVerse Studios</a>. <a href="https://github.com/retroverse-studios/title-cart/blob/main/AI-USE.md">AI-USE.md</a> has the details.</p><p>Thanks to the people who typed out the manuals for AtariAge. This page is not made or approved by Atari or any other game company, and names of games are their owners' trademarks.</p></footer>
</body>
</html>
`;
export function write(games) {
  for (const g of games.filter((k) => k.guide)) { if (!GUIDES[g.guide]) throw new Error('No guide for ' + g.guide); fs.mkdirSync('site/M/' + g.guide, { recursive: true }); fs.writeFileSync(`site/M/${g.guide}/index.html`, page(GUIDES[g.guide])); }
}
