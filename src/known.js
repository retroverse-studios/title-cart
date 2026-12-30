// Old games the page knows when it is given one, so that it can fill in the words. A game is known
// by its MD5, a number worked out from the whole file, which is how Stella knows them too: the
// numbers here are from Stella's own list. Nothing of the games is here. The words are ours, written
// from what each manual says, and a switch keeps its plain name where the manual was not clear.
//
// To add a game: its MD5 (`md5 file.bin`), the title, what the switches do as [at A, at B], the names of
// its games in order, and three pairs of lines of about 24 letters. `make test` checks that they fit.
// `guide` is the page a phone opens, site/M/<name>/, eight letters at the most. written from src/guides.mjs.
// `first` is for a game that is not at its own game 1 when it is switched on: how many times SELECT is
// pressed to get there, for every version of it or by MD5. The menu then starts at game 1.
const GAMES = [
  { // https://atariage.com/manual_html_page.php?SoftwareID=935
    md5: ['4c8832ed387bbafc055320c05205bc08', 'ac05c0e53a5e7009ddd75ed4b99949fc', 'be35d8b37bbc03848a5f020662a99909', 'e8aa36e3d49e9bfa654c25dcc19c74e6'],
    title: ['COMBAT'], guide: 'COMBAT', left: ['LEFT SHORT', 'LEFT LONG'], right: ['RIGHT SHORT', 'RIGHT LONG'], names: many('TANK', 5, 'TANK-PONG', 4, 'HIDDEN TANK', 2, 'HIDDEN PONG', 3, 'BIPLANES', 6, 'JETS', 7),
    help: [['STEER WITH THE STICK AND', 'PRESS FIRE TO SHOOT.'], ['YOU NEED TWO PLAYERS, IN', 'TANKS OR IN PLANES.'], ['HIT THE OTHER ONE MOST', 'BEFORE TIME RUNS OUT.']] },
  { // https://atariage.com/manual_html_page.php?SoftwareID=808
    md5: ['0c7926d660f903a2d6910c254660c32c', '16cb43492987d2f32b423817cdaaf7c4', '1d1d2603ec139867c1d1f5ddf83093f1'],
    title: ['AIR-SEA', 'BATTLE'], guide: 'AIR-SEA', left: ['LEFT SMALL', 'LEFT BIG'], right: ['RIGHT SMALL', 'RIGHT BIG'], names: many('ANTI-AIR', 6, 'TORPEDO', 6, 'GALLERY', 3, 'POLARIS', 3, 'BOMBER', 3, 'SEA V AIR', 6),
    help: [['AIM OR MOVE WITH THE', 'STICK. FIRE SHOOTS.'], ['IT SENDS PLANES, SHIPS OR', 'DUCKS PAST YOUR GUN.'], ['SCORE MORE THAN THE OTHER', 'GUN, OR GET 99 FIRST.']] },
  { // https://atariage.com/manual_html_page.php?SoftwareID=889
    md5: ['4df6124093ccb4f0b6c26a719f4b7706', '6c76fe09aa8b39ee52035e0da6d0808b', '9a25b3cfe2bbb847b66a97282200cca2', 'c5fe45f2734afd47e27ca3b04a90213c', 'f34f08e5eb96e500e851a80be3277a56'],
    title: ['BREAKOUT'], guide: 'BREAKOUT', paddles: true,
    help: [['TURN THE PADDLE. THE', 'BUTTON SERVES THE BALL.'], ['THE BALL SPEEDS UP WHEN', 'IT GETS TO THE TOP ROWS.'], ['KNOCK OUT TWO WALLS WITH', 'FIVE BALLS.']] },
  { // https://atariage.com/manual_html_page.php?SoftwareID=1306
    md5: ['72ffbef6504b75e69ee1045af9075f66', '7cc77f6745e1f2b20df4a4327d350545', '8747ba79cd39fa83a529bb26010db21b', 'f1b7edff81ceef5af7ae1fa76c8590fc'],
    title: ['SPACE', 'INVADERS'], guide: 'INVADERS', left: ['LEFT WIDE', 'LEFT SMALL'], right: ['RIGHT WIDE', 'RIGHT SMALL'],
    help: [['MOVE LEFT AND RIGHT, AND', 'FIRE ONE SHOT AT A TIME.'], ['THEY MARCH DOWN DROPPING', 'BOMBS, FASTER AS THEY GO.'], ['CLEAR THEM BEFORE THEY', 'LAND. YOU HAVE 3 LIVES.']] },
  { // https://atariage.com/manual_html_page.php?SoftwareLabelID=1
    md5: ['157bddb7192754a45372be196797f284', '4b27f5397c442d25f0c418ccdacf1926'],
    title: ['ADVENTURE'], guide: 'ADVENT', first: { '4b27f5397c442d25f0c418ccdacf1926': 2 }, left: ['DRAGONS FAST', 'DRAGONS SLOW'], right: ['FEAR SWORD', 'NO FEAR'], names: ['LEVEL 1', 'LEVEL 2', 'LEVEL 3'],
    help: [['WALK INTO A THING TO TAKE', 'IT. FIRE DROPS IT.'], ['DRAGONS HUNT YOU, AND A', 'BAT STEALS AND SWAPS.'], ['BRING THE CHALICE TO THE', 'GOLDEN CASTLE.']] },
  { // https://atariage.com/manual_html_page.php?SoftwareID=1192
    md5: ['6e372f076fb9586aff416144f5cfe1cb', 'fc2233fc116faef0d3c31541717ca2db'],
    title: ['PAC-MAN'], guide: 'PACMAN', left: ['LEFT HARD', 'LEFT EASY'], right: ['RIGHT HARD', 'RIGHT EASY'],
    help: [['STEER ROUND THE MAZE AND', 'EAT ALL THE WAFERS.'], ['GHOSTS CHASE YOU. A POWER', 'PILL LETS YOU EAT THEM.'], ['CLEAR THE MAZE TO GET A', 'NEW ONE AND A LIFE.']] },
  { // https://atariage.com/manual_html_page.php?SoftwareID=1154
    md5: ['1a8204a2bcd793f539168773d9ad6230', '3a2e2d0c6892aa14544083dfb7762782', '9364ad51c321e0f15c96a8c0aff47ceb'],
    title: ['MISSILE', 'COMMAND'], guide: 'MISSILE', left: ['LEFT SLOW', 'LEFT FAST'], right: ['RIGHT SLOW', 'RIGHT FAST'],
    help: [['MOVE THE SIGHT. FIRE, AND', 'A MISSILE BURSTS THERE.'], ['WARHEADS FALL ON YOUR SIX', 'CITIES, WAVE AFTER WAVE.'], ['KEEP A CITY STANDING. NEW', 'ONES COME EVERY 10,000.']] },
  { // https://atariage.com/manual_html_page.php?SoftwareID=1452
    md5: ['5f681403b1051a0822344f467b05a94d', '75ea60884c05ba496473c23a58edf12f', 'c5930d0e8cdae3e037349bfa08e871be', 'e91d2ecf8803ae52b55bbf105af04d4b'],
    title: ["YARS'", "REVENGE"], guide: 'YARS', names: ['NORMAL 1P', 'NORMAL 2P', 'BOUNCE 1P', 'BOUNCE 2P', 'ULTIMATE 1P', 'ULTIMATE 2P', 'SIMPLE 1P', 'SIMPLE 2P'], left: ['LEFT HARD', 'LEFT EASY'], right: ['RIGHT HARD', 'RIGHT EASY'],
    help: [['FLY, AND FIRE AT THE', 'SHIELD TO BREAK IT.'], ['A MISSILE HUNTS YOU, AND', 'THE SWIRL FLIES AT YOU.'], ['HIT THE QOTILE WITH THE', 'CANNON, THEN GET CLEAR.']] },
  { // https://atariage.com/manual_html_page.php?SoftwareID=866
    md5: ['0805366f1b165a64b6d4df20d2c39d25', '136f75c4dd02c29283752b7e5799f978'],
    title: ['BERZERK'], guide: 'BERZERK',
    help: [['RUN, AND FIRE THE WAY YOU', 'FACE. TOUCH NO WALLS.'], ['ROBOTS SHOOT AT YOU, AND', 'EVIL OTTO COMES BOUNCING.'], ['SHOOT ROBOTS, THEN LEAVE', 'BY A GAP IN THE WALL.']] },
  { // https://atariage.com/manual_html_page.php?SoftwareID=969
    md5: ['0f643c34e40e3f1daafd9c524d3ffe64', 'e4bff1d5df70163c0428a1ead309c22d'],
    title: ['DEFENDER'], guide: 'DEFENDER', first: 1, left: ['LEFT SLOW', 'LEFT FAST'], right: ['RIGHT SLOW', 'RIGHT FAST'],
    help: [['FLY WITH THE STICK, AND', 'PRESS FIRE TO SHOOT.'], ['LANDERS CARRY PEOPLE OFF', 'AND TURN INTO MUTANTS.'], ['SHOOT THE LANDERS AND', 'CATCH ANYONE WHO FALLS.']] },
  { // https://atariage.com/manual_html_page.php?SoftwareID=1442
    md5: ['0c80751f6f7a3b370cc9e9f39ad533a7', 'cbe5a166550a8129a5e6d374901dffad'],
    title: ['WARLORDS'], guide: 'WARLORDS', paddles: true,
    help: [['TURN THE PADDLE TO MOVE', 'YOUR SHIELD.'], ['A FIREBALL BOUNCES ABOUT', 'AND BREAKS THE CASTLES.'], ['BE THE LAST ONE LEFT. FIVE', 'BATTLES WIN THE WAR.']] },
  { // https://atariage.com/manual_html_page.php?SoftwareID=927
    md5: ['30e0ab8be713208ae9a978b34e9e8e8c', 'a7b96a8150600b3e800a4689c3ec60a2'],
    title: ['CIRCUS', 'ATARI'], guide: 'CIRCUS', left: ['FAST CLOWNS', 'SLOW CLOWNS'], paddles: true,
    help: [['TURN THE PADDLE TO MOVE', 'THE SEESAW.'], ['ONE CLOWN LANDS AND THE', 'OTHER FLIES UP.'], ['POP THE BALLOONS. THERE', 'ARE FIVE CLOWNS TO LOSE.']] },
  { // https://atariage.com/manual_html_page.php?SoftwareID=1190
    md5: ['22675cacd9b71dea21800cbf8597f000', '3eae062a9b722bda1255d474a87eca5c', '890c13590e0d8d5d6149737d930e4d95', 'f060826626aac9e0d8cda0282f4b7fc3'],
    title: ['OUTLAW'], guide: 'OUTLAW',
    help: [['HOLD FIRE AND PUSH TO AIM.', 'LET GO TO SHOOT.'], ['A CACTUS, A COACH OR A', 'WALL GETS IN THE WAY.'], ['TEN HITS WIN. ALONE, YOU', 'HAVE 99 SECONDS.']] },
  { // https://atariage.com/manual_html_page.php?SoftwareID=1383
    md5: ['31d08cb465965f80d3541a57ec82c625', '4d7517ae69f95cfbc053be01312b7dba', '52a0003efb3b1c49fcde4dbc2c685d8f', 'c370c3268ad95b3266d6e36ff23d1f0c'],
    title: ['SURROUND'], guide: 'SURROUND', left: ['LEFT HARD', 'LEFT EASY'], right: ['RIGHT HARD', 'RIGHT EASY'],
    help: [['STEER. YOU NEVER STOP, AND', 'YOU LEAVE A WALL BEHIND.'], ['THE OTHER ONE BUILDS A', 'WALL TOO.'], ['MAKE THEM HIT A WALL. TEN', 'POINTS WIN.']] },
  { // https://atariage.com/manual_html_page.php?SoftwareID=1076
    md5: ['09e1ecf9bd2a3030d5670dba7a65e78d', 'f0a6e99f5875891246c3dbecbf2d2cea'],
    title: ['HAUNTED', 'HOUSE'], guide: 'HAUNTED', left: ['NO LIGHTNING', 'LIGHTNING'],
    help: [['WALK IN THE DARK. FIRE', 'LIGHTS A MATCH.'], ['SPIDERS, A BAT, A GHOST:', 'ANY CAN SCARE YOU DEAD.'], ['BRING THE URN, IN THREE', 'BITS, TO THE FRONT DOOR.']] },
  { // https://atariage.com/manual_html_page.php?SoftwareID=1380
    md5: ['5de8803a59c36725888346fdc6e7429d', 'a9531c763077464307086ec9a1fd057d', 'dbb10b904242fcfb8428f372e00c01af', 'fd10915633aea4f9cd8b518a25d62b55'],
    title: ['SUPERMAN'], guide: 'SUPERMAN', left: ['FIND LOIS', 'LOIS COMES'], right: ['FAST CROOKS', 'SLOW CROOKS'],
    help: [['FLY WITH THE STICK. HOLD', 'FIRE TO SEE NEXT DOOR.'], ['KRYPTONITE TAKES YOUR', 'POWERS. LOIS HAS THE CURE.'], ['JAIL SIX CROOKS, MEND THE', 'BRIDGE, BE CLARK AGAIN.']] },
  { // https://atariage.com/manual_html_page.php?SoftwareID=1437
    md5: ['107cc025334211e6d29da0b6be46aec7', '6e59dd52f88c00d5060eac56c1a0b0d3'],
    title: ['VIDEO', 'PINBALL'], guide: 'PINBALL', left: ['LEFT HARD', 'LEFT EASY'], right: ['RIGHT HARD', 'RIGHT EASY'], names: ['1 PLAYER', '2 PLAYERS', '1P HARDER', '2P HARDER'],
    help: [['PULL DOWN, THEN FIRE. LEFT', 'AND RIGHT FLIP.'], ['PUSH THE TABLE TOO HARD', 'AND IT TILTS.'], ['KEEP THREE BALLS UP AS', 'LONG AS YOU CAN.']] },
  { // https://atariage.com/manual_html_page.php?SoftwareID=879
    md5: ['2aa5e56d36c2e58b6f2856109f2099a9', '82c25d1c35e6ac6f893d1d7c2fc2f9c8', '969b968383d9f0e9d8ffd1056bcaef49', 'a28d872fc50fa6b64eb35981d0f4bb8d', 'c9b7afad3bfd922e006a6bfc1d4f3fe7'],
    title: ['BOWLING'], guide: 'BOWLING', names: ['CURVE 1P', 'CURVE 2P', 'STEER 1P', 'STEER 2P', 'STRAIGHT 1P', 'STRAIGHT 2P'],
    help: [['MOVE THE BOWLER, AND FIRE', 'TO BOWL.'], ['GAMES 1 TO 4 LET YOU BEND', 'THE BALL AS IT ROLLS.'], ['TEN FRAMES, TWO BALLS IN', 'EACH. 300 IS PERFECT.']] },
  { // https://atariage.com/manual_html_page.php?SoftwareLabelID=360
    md5: ['3e90cf23106f2e08b2781e41299de556', '791bc8aceb6b0f4d9990d6062b30adfa'],
    title: ['PITFALL!'], guide: 'PITFALL',
    help: [['RUN WITH THE STICK. FIRE', 'JUMPS AND GRABS VINES.'], ['LOGS COST POINTS. SNAKES,', 'PITS AND CROCS, A LIFE.'], ['FIND 32 TREASURES IN 20', 'MINUTES.']] },
  { // https://atariage.com/manual_html_page.php?SoftwareLabelID=409
    md5: ['393948436d1f4cc3192410bb918f9724', '927d422d6335018da469a9a07cd80390', 'd5e17022d1ecc20fd9b53dc464c302f1'],
    title: ['RIVER', 'RAID'], guide: 'RIVER', left: ['STRAIGHT', 'STEERABLE'], names: ['1 PLAYER', '2 PLAYERS'],
    help: [['STEER. PUSH TO SPEED UP,', 'PULL TO SLOW. FIRE SHOOTS.'], ['FUEL RUNS OUT. FLY OVER A', 'FUEL TANK TO FILL UP.'], ['SHOOT SHIPS, PLANES AND', 'BRIDGES. MISS THE BANKS.']] },
  { // https://atariage.com/manual_html_page.php?SoftwareLabelID=257
    md5: ['5428cdfada281c569c74c7308c7f2c26', 'af6ab88d3d7c7417db2b3b3c70b0da0a', 'b09b79c9628878be051e89f7f1e77378', 'f9e99596345a84358bc5d1fbe877134b'],
    title: ['KABOOM!'], guide: 'KABOOM', left: ['SMALL PAILS', 'BIG PAILS'], names: ['1 PLAYER', '2 PLAYERS'], paddles: true,
    help: [['TURN THE PADDLE. BUTTON', 'STARTS THE BOMBS.'], ['THE BOMBER DROPS BOMBS,', 'FASTER AND FASTER.'], ['CATCH THEM ALL. A MISS', 'COSTS A BUCKET.']] },
  { // https://atariage.com/manual_html_page.php?SoftwareLabelID=192
    md5: ['2ec6b045cfd7bc52d9cdfd1b1447d1e5', '851cc1f3c64eaedd10361ea26345acea', '8e0ab801b1705a740b476b7f588c6d16', 'e4afe157c09962cf39cdb25845d83d47'],
    title: ['FREEWAY'], guide: 'FREEWAY', left: ['LEFT: CURB', 'LEFT: LANE'], right: ['RIGHT: CURB', 'RIGHT: LANE'], names: ['CHICAGO', 'SEATTLE', 'LOS ANGELES', 'SAN FRAN', 'DETROIT', 'WASHINGTON', 'DALLAS', 'NEW YORK'],
    help: [['PUSH THE STICK TO WALK,', 'PULL IT TO STEP BACK.'], ['TEN LANES OF TRAFFIC, AND', 'A HIT KNOCKS YOU BACK.'], ['CROSS THE ROAD MORE OFTEN', 'THAN THE OTHER CHICKEN.']] },
  { // https://atariage.com/manual_html_page.php?SoftwareID=882
    md5: ['25f2e760cd7f56b88aac88d63757d41b', '277cca62014fceebb46c549bac25a2e3', 'c2bcd8f2378c3779067f3a551f662bb7', 'c3ef5c4653212088eda54dc91d787870'],
    title: ['BOXING'], guide: 'BOXING', left: ['LEFT SLOW', 'LEFT NORMAL'], right: ['RIGHT SLOW', 'RIGHT NORMAL'], names: ['V COMPUTER', '2 PLAYERS'],
    help: [['MOVE WITH THE STICK, AND', 'PRESS FIRE TO PUNCH.'], ['A JAB SCORES ONE. A CLOSE', 'PUNCH SCORES TWO.'], ['LEAD AFTER TWO MINUTES,', 'OR GET 100 POINTS.']] },
  { // https://atariage.com/manual_html_page.php?SoftwareLabelID=80
    md5: ['114c599454d32f74c728a6e1f71012ba', 'c1cb228470a87beb5f36e90ac745da26'],
    title: ['CHOPPER', 'COMMAND'], guide: 'CHOPPER', left: ['SLOW FIRE', 'FAST FIRE'], names: ['CADET 1P', 'CADET 2P', 'COMMANDER 1P', 'COMMANDER 2P'],
    help: [['FLY WITH THE STICK. HOLD', 'FIRE TO KEEP SHOOTING.'], ['THEIR MISSILES SPLIT UP.', 'DODGE THEM.'], ['CLEAR THE SKY AND SAVE', 'THE TRUCKS.']] },
  { // https://atariage.com/manual_html_page.php?SoftwareLabelID=297
    md5: ['049626cbfb1a5f7a5dc885a0c4bb758e', '318a9d6dda791268df92d72679914ac3', '3d934bb980e2e63e1ead3e7756928ccd'],
    title: ['MEGAMANIA'], guide: 'MEGA', left: ['SLOW SHOTS', 'FAST SHOTS'], names: ['GUIDED 1P', 'GUIDED 2P', 'STRAIGHT 1P', 'STRAIGHT 2P'],
    help: [['MOVE LEFT AND RIGHT, AND', 'PRESS FIRE TO SHOOT.'], ['BURGERS, BUGS AND TYRES', 'COME DOWN IN WAVES.'], ['CLEAR EACH WAVE BEFORE', 'YOUR ENERGY RUNS OUT.']] },
  { // https://atariage.com/manual_html_page.php?SoftwareLabelID=163
    md5: ['6a82b8ecc663f371b19076d99f46c598', '94b92a882f6dbaa6993a46e2dcc58402'],
    title: ['ENDURO'], guide: 'ENDURO',
    help: [['HOLD FIRE TO GO FASTER.', 'STEER, AND PULL TO BRAKE.'], ['SNOW, FOG AND NIGHT MAKE', 'THE ROAD HARDER.'], ['PASS 200 CARS THE FIRST', 'DAY, THEN 300 A DAY.']] },
  { // https://atariage.com/manual_html_page.php?SoftwareLabelID=182
    md5: ['571c6d9bc71cb97617422851f787f8fe', '85227160f37aaa29f5e3a6c7a3219f54', 'b8865f05676e64f3bec72b9defdacfa7', 'ecfa04523dde82fe42cdc7315a8f61b6'],
    title: ['FISHING', 'DERBY'], guide: 'FISHING', names: ['V COMPUTER', '2 PLAYERS'],
    help: [['MOVE THE LINE. WHEN ONE', 'BITES, HOLD FIRE TO REEL.'], ['A SHARK TAKES FISH OFF', 'YOUR HOOK.'], ['LAND 99 POUNDS FIRST.', 'DEEP FISH WEIGH MORE.']] },
  { // https://atariage.com/manual_html_page.php?SoftwareLabelID=434
    md5: ['60bbd425cb7214ddb9f9a31948e91ecb', 'b76fbadc8ffb1f83e2ca08b6fb4d6c9f', 'e1f88da6da8a7d521ca1dcbf2bc6978b', 'eec61cc4250df70939d48fe02d7122ac'],
    title: ['SKIING'], guide: 'SKIING', left: ['OPEN WOODS', 'STAY ON RUN'], right: ['JUMP BUMPS', 'AUTO JUMP'], names: ['SLALOM 20', 'SLALOM 40', 'SLALOM 30', 'SLALOM 50', 'SLALOM NEW', 'HILL 200M', 'HILL 300M', 'HILL 500M', 'HILL 900M', 'HILL NEW'],
    help: [['TURN WITH THE STICK. FACE', 'DOWNHILL TO GO FASTEST.'], ['A MISSED GATE COSTS FIVE', 'SECONDS. TREES STOP YOU.'], ['GET TO THE BOTTOM IN THE', 'SHORTEST TIME.']] },
  { // https://atariage.com/manual_html_page.php?SoftwareID=846
    md5: ['e7dd8c2e6c100044002c1086d02b366e', 'f8240e62d8c0a64a61e19388414e3104'],
    title: ['BARN', 'STORMING'], guide: 'BARN', left: ['LOW BARNS', 'NORMAL BARNS'], right: ['MORE GEESE', 'FEWER GEESE'], names: ['HEDGE HOPPER', 'CROP DUSTER', 'STUNT PILOT', 'FLYING ACE'],
    help: [['HOLD FIRE FOR SPEED. PUSH', 'TO CLIMB, PULL TO DIVE.'], ['WINDMILLS, GEESE AND BARN', 'ROOFS SLOW YOU DOWN.'], ['FLY THROUGH ALL THE BARNS', 'IN THE SHORTEST TIME.']] },
  { // https://atariage.com/manual_html_page.php?SoftwareLabelID=261
    md5: ['25f879ff678130fea615ac418e7943f1', '6c1f3f2e359dbf55df462ccbcdd2f6bf', 'be929419902e21bd7830a7a7d746195d'],
    title: ['KEYSTONE', 'KAPERS'], guide: 'KEYSTONE',
    help: [['RUN WITH THE STICK. FIRE', 'JUMPS, PULL TO DUCK.'], ['CARTS AND BALLS COST YOU', 'TIME. PLANES COST A KOP.'], ['CATCH THE THIEF BEFORE HE', 'GETS OFF THE ROOF.']] },
  { // https://atariage.com/manual_html_page.php?SoftwareLabelID=134
    md5: ['4901c05068512828367fde3fb22199fe', 'b12a7f63787a6bb08e683837a8ed3f18', 'f0e0addc07971561ab80d9abe1b8d333'],
    title: ['DEMON', 'ATTACK'], guide: 'DEMON', left: ['LEFT HARD', 'LEFT EASY'], right: ['RIGHT HARD', 'RIGHT EASY'], names: ['DEMONS 1P', 'DEMONS 2P', 'TRACER 1P', 'TRACER 2P', 'ADVANCED 1P', 'ADVANCED 2P', 'EXPERT 1P', 'EXPERT 2P', 'CO-OP', 'CO-OP HARD'],
    help: [['MOVE LEFT AND RIGHT, AND', 'PRESS FIRE TO SHOOT.'], ['DEMONS SPLIT IN TWO, THEN', 'DIVE AT YOU.'], ['CLEAR A WAVE UNHURT FOR', 'A SPARE BUNKER.']] },
  { // https://atariage.com/manual_html_page.php?SoftwareID=835
    md5: ['3d2367b2b09c28f1659c082bb46a7334', '9ad36e699ef6f45d9eb6c4cf90475c9f'],
    title: ['ATLANTIS'], guide: 'ATLANTIS', names: ['FULL GAME', 'SIDE GUNS', '2P TEAM', 'EASY'],
    help: [['FIRE THE MIDDLE GUN. HOLD', 'LEFT OR RIGHT FOR A SIDE.'], ['SHIPS PASS LOWER EACH', 'TIME, THEN BURN THE CITY.'], ['SAVE THE CITY. 10,000', 'REBUILDS A PIECE.']] },
  { // https://atariage.com/manual_html_page.php?SoftwareID=1033
    md5: ['02ced7ea2b7cb509748db6bfa227ebec', '081e2c114c9c20b61acf25fc95c71bf4'],
    title: ['FROGGER'], guide: 'FROGGER', left: ['LEFT HARD', 'LEFT EASY'], right: ['RIGHT HARD', 'RIGHT EASY'], names: ['EASY 1P', 'EASY 2P', 'HARDER 1P', 'HARDER 2P', 'SPEEDY 1P', 'SPEEDY 2P'],
    help: [['PUSH THE STICK TO HOP ANY', 'OF FOUR WAYS.'], ['TRAFFIC, THEN A RIVER.', 'YOU HAVE 30 SECONDS.'], ['GET FIVE FROGS HOME.', 'RIDE LOGS AND TURTLES.']] },
  { // https://atariage.com/manual_html_page.php?SoftwareID=990
    md5: ['0894aa7be77521f9df562be8d9555fe6', '36b20c427975760cb9cf4a47e41369e4', '3a526e6a1f9fe918af0f2ce997dfea73'],
    title: ['DONKEY', 'KONG'], guide: 'KONG',
    help: [['RUN AND CLIMB WITH THE', 'STICK. FIRE JUMPS.'], ['BARRELS ROLL, FIREBALLS', 'WANDER. A HAMMER HELPS.'], ['REACH THE TOP BEFORE THE', 'BONUS RUNS OUT.']] },
];
function many(...v) { const out = []; for (let i = 0; i < v.length; i += 2) for (let k = 0; k < v[i + 1]; k++) out.push(v[i]); return out; }

export const HEADS = ['WHAT YOU DO', 'WHAT IT DOES', 'THE AIM'];
// where a game's guide for a phone is: site/M/<name>/, written from src/guides.mjs. Capitals pack smaller in a QR code
export const guideAt = (name) => 'HTTPS://TITLE-CART.RETROVERSE.STUDIO/M/' + name;
export const known = (rom) => { const m = md5(rom); return GAMES.find((g) => g.md5.includes(m)) ?? null; };
export const firstOf = (rom) => { const m = md5(rom), f = GAMES.find((g) => g.md5.includes(m))?.first ?? 0; return typeof f === 'object' ? f[m] ?? 0 : f; };
export { GAMES };
// a page of words as full as it can be, to see whether this game leaves room for one
export const FULL = { parts: [0, 1, 2].map((i) => ({ head: HEADS[i], lines: ['THE QUICK BROWN FOX RUNS', 'OVER A LAZY DOG, TWICE.'].map((t) => t.slice(i) + 'ABC'.slice(0, i)) })) };

// MD5, as RFC 1321 sets it out. A browser has no MD5 of its own.
const TURN = [[7, 12, 17, 22], [5, 9, 14, 20], [4, 11, 16, 23], [6, 10, 15, 21]], SINE = Array.from({ length: 64 }, (_, i) => Math.floor(Math.abs(Math.sin(i + 1)) * 2 ** 32) | 0);
export function md5(bytes) {
  const n = bytes.length, all = new Uint8Array((n + 72) >> 6 << 6), view = new DataView(all.buffer); all.set(bytes); all[n] = 128; view.setUint32(all.length - 8, n * 8, true);
  let h = [0x67452301, 0xefcdab89 | 0, 0x98badcfe | 0, 0x10325476];
  for (let at = 0; at < all.length; at += 64) {
    let [a, b, c, d] = h;
    for (let i = 0; i < 64; i++) {
      const r = i >> 4, f = [b & c | ~b & d, d & b | ~d & c, b ^ c ^ d, c ^ (b | ~d)][r], w = [i, 5 * i + 1, 3 * i + 5, 7 * i][r] & 15;
      const x = a + f + SINE[i] + view.getInt32(at + w * 4, true) | 0, s = TURN[r][i & 3]; [a, d, c, b] = [d, c, b, b + (x << s | x >>> 32 - s) | 0];
    }
    h = [a + h[0] | 0, b + h[1] | 0, c + h[2] | 0, d + h[3] | 0];
  }
  return h.map((v) => [0, 8, 16, 24].map((s) => (v >>> s & 255).toString(16).padStart(2, '0')).join('')).join('');
}
