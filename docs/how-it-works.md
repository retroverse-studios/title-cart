# How it works

The page is never told anything about a game. It has the ROM, an emulator, and the rule that a 2600 game can only learn about the console's switches by reading one address, `$282`.

## 1. Study ([`src/study.js`](../src/study.js))

The page runs the game with no picture or sound, several hundred frames a second, and takes notes.

- **Where it reads the switches.** Each instruction that reads `$282`, and where the TV's beam is at that moment.
- **What starting means.** It presses RESET as a person would. It also tries holding RESET down for a single look, because the title has to start the game that way.
- **The games.** It presses SELECT until the memory comes round to where it began. The bytes that differ from one game to the next, and stay put while nothing is pressed, are what SELECT chooses. Clocks and colour cycling are told apart by waiting uneven times between presses.
- **Which switches matter.** It plays the same seconds twice with a switch each way and compares.
- **The characters.** It writes down what the two player sprites draw on each line, with the colours, while it plays with the stick pushed about. Pictures that turn up often and move are kept, and pictures that take turns in the same place become one walk.

## 2. Make ([`src/make.js`](../src/make.js))

The result has two banks of 4K. One is the game. The other holds the title ([`src/title.asm`](../src/title.asm)) and small pieces of code written for this game.

**The switches.** Each instruction that reads `$282` is three bytes long. So is an instruction that changes banks. The page puts one in the other's place. The game steps into our bank at the next address, where a piece of code reads the real switches, puts in the choices from the menu, and steps back with the answer. Nothing in the game moves, and the rest of it is untouched.

**Remembering the choices.** A game owns all 128 bytes of memory and often clears them. The choices are kept in three lines of the console's switch chip that nothing is wired to, by setting which way they face (`SWBCNT`, `$283`). If a game sets that itself, it gets no switch lines in its menu.

**Starting.** While studying, the page saved everything the console held at the moment the game looked at its switches: memory, the picture chip, where the five sprites are, the timer, the place of the beam. The title puts all of that back, with the bytes for the game you picked, and steps into the game at that instruction with RESET reported down for one look. The saved memory is taken at up to sixteen different moments, so a game that takes its chance from a counter does not open the same way each time. There are two fallbacks: the same without RESET, for games where one look is not enough, and running the game from its own beginning.

**Two kinds of cartridge.** In an F8 cartridge, reading or writing `$FFF8` or `$FFF9` changes banks. Some 4K games have code or pictures there and would change banks by accident. Those become 0840 cartridges, which change banks at `$800` and `$840`, outside the game's own space. A few games touch both sets of addresses, and those cannot have a title.

**The name of the file.** Emulators guess an 8K file's kind from bytes the other kinds often contain, and some games hold those by chance. [`src/ending.js`](../src/ending.js) looks for them. A file that would be mistaken is saved as `.f8` or `.084` instead of `.bin`. The bytes to look for are those published in the sources of Stella and of the UnoCart.

## 3. Prove ([`src/prove.js`](../src/prove.js))

Before a cartridge is offered, the page plays it and the original side by side. For the first, second, middle and last game it checks that:

- the title draws exactly 262 TV lines (312 for a PAL game)
- about a second into the game, the memory matches the original's, apart from bytes that differ between two runs of the original
- the picture has its upright edges where the original's has them, give or take what differs between two runs of the original
- over four more seconds with the stick pushed about, it does not stop, go dark, or change its number of TV lines
- SELECT comes back to the title

If one fails it tries again with less: without SELECT going back, without the switches on the menu, and then with the plainer ways of starting.

## What this can miss

- A fault that takes more than a few seconds of play to appear.
- A game that reads the switches through a pointer or from code it copies into memory. Those reads are left alone, so the menu's switches have no effect there.
- A small thing drawn in the wrong place. The picture check only objects when half the edges do not match.
- A count of the games that is wrong because SELECT does something unusual. *Maze Craze* chooses its games in its own way and shows as one game.
- Paddle and keypad games: the title reads the joystick, SELECT and RESET.
- Anything a real console does that the emulator in the page does not.
