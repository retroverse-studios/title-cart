# How it works

To make a cartridge, the page needs to be told nothing about a game. It has the ROM, an emulator, and the rule that a 2600 game can only learn about the console's switches by reading one address, `$282`.

## Words it already has ([`src/known.js`](../src/known.js))

The page works out the file's MD5, a number that stands for the whole file, and looks for it in a list of 34 games. If it is there, the title, the switches, the names of the games and how to play are filled in. The MD5s are the ones published in Stella's own list. The words are ours, from what each manual says; each entry has a link to the manual that was read. Where the manual was unclear about a switch, it keeps its plain name. The names of the games are only used if the page counts as many games as the list has names.

Nothing else depends on this. A game that is not on the list goes through the same steps.

## 1. Study ([`src/study.js`](../src/study.js))

The page runs the game with no picture or sound, several hundred frames a second, and takes notes.

- **Where it reads the switches.** Each instruction that reads `$282`, and where the TV's beam is at that moment.
- **What starting means.** It presses RESET as a person would. It also tries holding RESET down for a single look, because the title has to start the game that way.
- **The games.** It presses SELECT until the memory comes round to where it began. The bytes that differ from one game to the next, and stay put while nothing is pressed, are what SELECT chooses. Clocks and colour cycling are told apart by waiting uneven times between presses. If the first byte that counts presses never comes round, the page takes the longest pattern that does. If it finds two games it counts again more slowly, because *Warlords* takes no notice of a press that comes soon after another. The menu lists the games in the order SELECT gives them, from the one that is set when the console is switched on. For most that is game 1. Where a game the page knows starts somewhere else, `first` in `src/known.js` says how far on game 1 is.
- **Which switches matter.** It plays the same seconds twice with a switch each way and compares.
- **The characters.** It writes down what the two player sprites draw on each line, with the colours, while it plays with the stick pushed about. Pictures that turn up often and move are kept, and pictures that take turns in the same place become one walk.

## 2. Make ([`src/make.js`](../src/make.js))

The result has two banks of 4K, or four when that is not enough (see *Two sizes* below). One is the game. The other holds the title ([`src/title.asm`](../src/title.asm)) and small pieces of code written for this game.

**The switches.** Each instruction that reads `$282` is three bytes long. So is an instruction that changes banks. The page puts one in the other's place. The game steps into our bank at the next address, where a piece of code reads the real switches, puts in the choices from the menu, and steps back with the answer. Nothing in the game moves, and the rest of it is untouched.

**Remembering the choices.** A game owns all 128 bytes of memory and often clears them. The choices are kept in three lines of the console's switch chip that nothing is wired to, by setting which way they face (`SWBCNT`, `$283`). If a game sets that itself, it gets no switch lines in its menu.

**Starting.** While studying, the page saved everything the console held at the moment the game looked at its switches: memory, the picture chip, where the five sprites are, the timer, the place of the beam. The title puts all of that back, with the bytes for the game you picked, and steps into the game at that instruction with RESET reported down for one look. The saved memory is taken at up to sixteen different moments, so a game that takes its chance from a counter does not open the same way each time. There are two fallbacks: the same without RESET, for games where one look is not enough, and running the game from its own beginning.

**Two kinds of cartridge.** In an F8 cartridge, reading or writing `$FFF8` or `$FFF9` changes banks. Some 4K games have code or pictures there and would change banks by accident. Those become 0840 cartridges, which change banks at `$800` and `$840`, outside the game's own space. A few games touch both sets of addresses, and those cannot have a title.

**How to play.** Ten lines of about 24 letters, stored as a picture of 600 bytes. An ordinary 2600 sprite trick shows 48 dots across, and this needs 96, so one TV line shows every other strip and the next line shows the rest. The method is the one our other cartridges use. If a game leaves no room for the page, it gets its title and menu without it. *Surround* is one. In a full cartridge the page also costs some of the moments a game can open from (see Starting): *Space Invaders* always opens from the same one.

**The QR code.** One more push down shows a code for a phone. If there is no room for how to play, or no words for it, down on the title goes straight to the code. It is drawn with the playfield, in big blocks, so it is steady and fills most of the screen, and its program is short. The page works the code out ([`src/qr.js`](../src/qr.js)) and the cartridge holds only the picture.

| Size | Each square | Room for an address | Picture |
| --- | --- | --- | --- |
| Version 2, 25 squares by 25 | 4 dots by 6 TV lines | 32 characters, or 47 all in capitals | 124 bytes |
| Version 4, 33 squares by 33 | 4 dots by 5 TV lines | 78 characters | 185 bytes |

The smaller one that fits is used. An address short enough also gets the tougher level, M, which still reads with about 15% of it spoiled; the rest get L, about 7%.

Our own guides' addresses are in capitals because they pack smaller. They point at our site and not at AtariAge, because a saved cartridge cannot be changed: if a manual moves, the guide's link can be put right. So a guide at `site/M/` may be rewritten but never moved.

**A person's own link** ([`src/link.js`](../src/link.js)) has to be `https`, name a real site, hold no user name or password, and fit. It goes in the code as it is and does not pass through our site, so no address of ours can be made to open somebody else's page. The page names the site it opens. A link that hands a game to Title Cart cannot bring an address for the code with it.

**Two sizes.** Everything goes in 8K if it fits. If not, and the game allows it, the cartridge is 16K, the kind called F6: the title, then a bank with how to play and the QR code, then the game, then the title again. The game and the title change places exactly as they do in 8K. The title is there twice because consoles and emulators do not all start in the same bank. To show a page, the title's bank steps across to the pages' bank for the length of the picture and back again.

A 16K cartridge changes banks when anything touches `$FFF6` to `$FFF9`. A game that uses one of those addresses itself would change banks by accident, so it stays at 8K. Of the 74 games this was tried on, 47 could be 16K and 27 could not. When something does not fit, the page takes each thing out in turn, and then two at a time, to find what has to go.

**The name of the file.** Emulators guess an 8K file's kind from bytes the other kinds often contain, and some games hold those by chance. [`src/ending.js`](../src/ending.js) looks for them. A file that would be mistaken is saved as `.f8` or `.084`. The rest are saved as `.a26`, not `.bin`, because a Mac takes `.bin` for an old kind of archive and does not open it in Stella. The bytes to look for are those published in the sources of Stella and of the UnoCart.

## 3. Prove ([`src/prove.js`](../src/prove.js))

Before a cartridge is offered, the page plays it and the original side by side. For the first, second, middle and last game it checks that:

- the title draws exactly 262 TV lines (312 for a PAL game), and so does the page about how to play
- about a second into the game, the memory matches the original's, apart from bytes that differ between two runs of the original
- the picture has its upright edges where the original's has them, give or take what differs between two runs of the original
- over four more seconds with the stick pushed about, it does not stop, go dark, or change its number of TV lines
- SELECT comes back to the title

If one fails it tries again with less: without SELECT going back, without the switches on the menu, and then with the plainer ways of starting.

## What this can miss

- A fault that takes more than a few seconds of play to appear.
- A game that reads the switches through a pointer or from code it copies into memory. Those reads are left alone, so the menu's switches have no effect there.
- A small thing drawn in the wrong place. The picture check only objects when half the edges do not match.
- A count of the games that is wrong because SELECT does something unusual. *Maze Craze* chooses its games in its own way and shows as one game. *Lost Luggage* shows 21, which is probably too many.
- The number a game goes by. The menu counts from the one SELECT is on when the console is switched on. In a game the page does not know, that may not be the game's own number 1.
- Paddle and keypad games: the title reads the joystick, SELECT and RESET.
- Anything a real console does that the emulator in the page does not.
