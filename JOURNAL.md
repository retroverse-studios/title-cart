# Journal

What was asked, what came back, what was turned down and why, in the order it happened. Newest at the bottom. Michael's words are shortened and tidied; where they are in quotation marks, only spelling and slips are changed. "The model" is the generative AI model in the session. This is the raw material for a `MAKING-OF.md` later.

The full record of each session is kept on Michael's machine in `journal-raw/`, which is not in git.

## 2026-12-17, session 1: one page for all of them

### Before the session

*Twenty-Seven Fields* had given *Combat* a title and a menu, and *Mind the Walls* had done it for *Berzerk*, both by hand. A note in an ideas folder wondered about a tool that could do it for any old cartridge. It split the job into three sizes: a title, a menu of the variations, and new play. It guessed that the second would need a small file for each game, written by people who had the manual.

### 1. The ask

Find that note, look at the two projects, and make the tool. "I'm not looking to add any other hacks or anything, just a simple title screen, an animation of one or more of the sprites in the game, and options for the various console buttons the game used, if that makes sense." A name, a folder under git, GitHub, the MIT licence, and a landing page where people can either download the HTML to run on their own computer or choose their ROM there. "This needs to stay in their browser, so this needs to be very clear."

### 2. The name

The model picked **Title Cart**, after a title card, having searched and found no tool using it. Asked at the end of the session, Michael kept it: "Title Cart is fine, functional and simple."

### 3. No file for each game

**Suggested and kept.** The page could learn what it needs by playing the game: press SELECT until it comes round, flip the switches and see what changes, write down what the sprites look like. Then nothing has to be known about any game, and the page has nothing of anybody's in it.

**Turned down.** Squeezing the title into a 2K game's spare half without switching banks. One kind of cartridge for every game is simpler, and the 8K kind is common.

**Found.** About four in ten of the games use the addresses that switch banks in the common kind of 8K cartridge. Those get a rarer kind, 0840.

### 4. Mistakes the model made, and what showed them

- **The wrong fire.** The first titles had 258 lines, then 261, where a TV expects 262. The page now refuses to hand over a title with the wrong number.
- **Dots under the feet.** A row of stray dots came and went under the walkers when they were near the left side. It was seen in a picture of the page on a phone, and then counted: 277 frames in 1,500. A leftover in one of the sprites as it turned into letters.
- **Stella took them for something else.** The two marks that say "0840" were planted side by side, and Stella skips the byte after the first, so it never saw the second. Every such file would have opened to a blank or a mess in Stella while working in the page. Asking Stella about each file is now part of `make test`.
- **Old games that look like other cartridges.** A few files in a hundred held bytes that make Stella guess wrong. Those are saved with an ending that tells it.
- **Breakout's walls.** They stood in the middle of the screen. The game puts them in place once, at power on, and the title had moved them. The check at the time compared the two games' memory, which was perfect, and never looked at the picture. It was found while trying to see why the mouse did not turn the paddle, which turned out to be fine. The sprites are now put back, the check looks at the picture too, and the check was tried on cartridges broken on purpose.
- **A check that cried wolf.** The new picture check refused European games whose pictures matched. The emulator had put them sixteen lines higher. It now lines the two up first.
- **A claim written before it was tried.** The page said the mouse works as a paddle before anyone had seen it work.

### 5. Where it stands

The page works, from the web and from disk. Of 372 files it made a title for 360, and 269 of those start from the title. Eleven games touch the addresses of both kinds of cartridge and cannot have one. *Combat*, *Pac-Man*, *Breakout* and *Yars' Revenge* were opened by a script in Stella 7.0 and started from their titles. Games of 8K and more are for later, if at all.

Michael added the DNS record the same evening, and the page moved to [title-cart.retroverse.studio](https://title-cart.retroverse.studio/).

### 6. The wrong walkers, and a word that never fitted

**Asked.** Fix two things found by giving the page *Combat* from another session, and add Title Cart to retroverse.studio.

**Came back.**

- **Planes across the top of a tank game.** The shapes that move most came first, and in *Combat* those are the planes of the later games. Whole shapes from the game the title opens with now come first, pieces of a bigger shape go to the back, and a score that never moves is not ticked for you. Twenty-eight well-known games were drawn before and after. *Freeway* gained its chicken, and *Basketball* lost its clock.
- **Ten letters.** The page promised ten to a line. Ten of its narrow letters are 39 blocks wide and the limit was 38, so no word of ten had ever been accepted, and a file whose name starts with a word that long came up with an error and no Play button. A long name with a hyphen now goes on two lines.

## 20 December 2026: a game handed over in the link

Binary to Atari can now make a 4K cartridge of a conversion and send it here, so it can have a title. Michael asked for that hand-off. The game travels in the link, after `#rom=`, which the browser keeps to itself and never sends to a server. The page opens it as if the file had been dropped on it, then clears the link so a reload does not open it again. The model tried three such cartridges with `tools/test.mjs` first: all three took a title, and Stella read each saved cartridge as the type the page wrote. The browser test now opens a game from a link.

## 28 December 2026: how to play

**Asked.** An audit, and a page of simple help. "We have a title page and can provide a menu option for the hardware switches and provide some basic in-game help." The model for it was the one-page HOW IT WORKS in ESPERON and HEXON, with a pointer to the manual, and the words already there for common old cartridges if the page recognises the ROM.

**Kept from the Fortune Machines.** One page, three parts, a colour for each, down on the title, any press to go back. The third heading became THE AIM, since a game is not *for* anything in the way a fortune is.

**It comes up by itself.** Down is no use to somebody holding a paddle, and *Kaboom!*, *Breakout* and *Warlords* are paddle games. Left alone for about 17 seconds, the title and the page take turns, as arcade machines did.

**Not possible.** Help in the middle of a game. The game uses all 128 bytes of the console's memory, so its place cannot be kept while a page is shown. SELECT goes to the title and ends the game.

**34 games.** Two helpers read the manuals and reported what the switches do, with a link for each. Where a report was unsure, the switch keeps its plain name. *Donkey Kong*'s page is the least certain: Coleco's own manual is only there as pictures, so another version's text was used.

**Mistakes the model made.**

- An instruction put in only to pass the time changed the flag that said whether five rows were done, and the page came out in shreds.
- The first check of the page said all 68 were wrong by exactly 316 dots. The page was right and the check had the last gap one line too small.

- The words for the page's own example were two dots too wide, which left the example blank. The browser test caught it.

**What the manual knows.** The page decides which switches matter by playing for a few seconds, and it missed *Adventure*'s, among others. If the manual says a switch does something, it now goes on the menu. *Surround* has no room for how to play beside its two switches, and keeps the switches.

**Found by the audit.** *Defender* showed one game of 20 and *Video Pinball* one of 4, because the page watched a byte that counts presses for ever. Both are right now. *Warlords* still shows two of 23.

**A QR code for the manual.** Michael asked whether the foot of the page could lead to a QR code for an online manual. Down shows it and fire goes back, so nobody opens it when they meant to leave. It opens a guide of our own, in our own words, which links to the manual on AtariAge. *Combat* came first, alone, so that he could scan it before the other guides are written. Apple's code reader read all 60 test pictures with the code between about 140 and 475 dots wide, turned, blurred and speckled. No phone or television was used for that. The first build drew three TV lines too many, which the check beside the original caught.

**Scanned.** Michael opened the *Combat* cartridge in Stella and his phone read the code. The trial file would not open at first: it was named `.bin`, which a Mac takes for an old kind of archive. The page had always saved most files that way, and now saves them as `.a26`.

## 29 December 2026: a link of your own

**Asked.** Whether people could put their own manual's address in the code, and where we would stand if one was malicious. Three ways were on the table: our guide, our guide with their link in it, or their link alone. The middle one was dropped. Their link would have had to travel inside an address of ours, so anybody could have made a title-cart.retroverse.studio address that showed a bad site under our name. Michael agreed, and asked for https only.

**The size of the code.** *Combat*'s guide fits 25 squares by 25 because its address is short and in capitals. A link of somebody's own needs small letters, so there is now a second size, 33 by 33, with room for 78 characters. Both are big blocks and not sprites. Sprites would allow a finer code, and need more of the cartridge.

**The code without the page.** *Surround* has no room for how to play, and does have room for a code, so down can go straight there. *Air-Sea Battle* and *Space Invaders* are too full for both as they are filled in.

**Scanned.** Michael's phone read the larger code from Stella.

**16K.** *Space Invaders* and *Air-Sea Battle* had no room for everything. Michael asked whether a bigger cartridge was too hard, and then that people be told what is possible, what to leave out to stay small, and why. The page now picks 8K if it all fits and 16K if not, and says so for each game. Some games use the addresses a 16K cartridge needs, *Pac-Man* among them, and the page says that too.

74 games were built in both sizes where possible and played beside the originals: 74 at 8K, 47 at 16K, none wrong, and Stella named the type of every one. The first try drew one line too many on a European television, because the step between banks takes a few cycles and the timer below the picture had almost none to spare. The check of the help page in both sizes and both kinds of television caught it.

**Tried.** Michael tried the 16K *Space Invaders*, and it worked.

**Six more guides.** *Air-Sea Battle*, *Breakout*, *Outlaw*, *Space Invaders*, *Surround* and *Warlords*, chosen because they have the most variations. Three helpers read the manuals. Where a report was doubtful, the game was tried in the emulator:

- *Breakout*: the report had the paddle switch backwards. The paddle is 16 dots wide at B and 12 at A.
- *Outlaw*: the manual's text and table disagree about games 11, 12 and 15. Shooting holes in the wall showed that it moves in 11 and 12, and that 12 also has six bullets, which neither says.
- *Surround*: the typed-up table gives game 10 speed and game 3 three players. The settings the game keeps say otherwise.

***Warlords* has its 23 games.** It ignores a press that comes within about half a second of the last. The first repair counted *Carnival*, *Kaboom!* and five others as six games when they have two, because a clock was mixed in. Looking at the screens showed it, and the count now checks for that.

**Eight more guides.** *Adventure*, *Berzerk*, *Circus Atari*, *Defender*, *Haunted House*, *Missile Command*, *Superman* and *Yars' Revenge*. Michael asked for no spoilers, so the three where you explore say what things do and not where they are, and warn that the manual gives some of it away.

**The menu had three games in the wrong order.** Checking the guides against the cartridges showed it. The menu begins with whatever SELECT is on when the console is switched on, and that is not always game 1. *Defender* begins at game 20, which is for two children, so number 1 on the menu played that. The PAL *Adventure* begins at level 2, so the menu's names for its levels were each one out. Both now start at game 1. *Yars' Revenge* begins at its normal game, 2, and still does, but the menu now names them.

*Yars' Revenge* pays 169 for a cell that is eaten. The manual gives 69 and a bonus of 100 without saying whether they add up. Six cells eaten in the emulator came to 1,014.

## 30 December 2026

**Seven more guides.** *Pac-Man*, *Video Pinball*, *Bowling*, *Demon Attack*, *Atlantis*, *Frogger* and *Donkey Kong*. That is every game the page knows except the twelve from Activision. Where a manual was silent or garbled, the game was tried in the emulator:

- *Bowling*: the same ball rolled at A and at B leaves different pins standing when the left switch is moved, and the same pins when the right one is.
- *Demon Attack*: the manual does not explain a tracer shot. It is one that follows the cannon after it is fired.
- *Donkey Kong*: the manual does not mention the difficulty switches. Neither one changed anything.

**A build script that would not run.** `tools/rig.sh` was not marked as a program in git, so `make` stopped in a fresh copy of the repo. The disk the work is done on does not keep that mark, which is why it had not shown. It is marked now.

**The last twelve guides.** The twelve from Activision: *Pitfall!*, *River Raid*, *Kaboom!*, *Freeway*, *Boxing*, *Chopper Command*, *Megamania*, *Enduro*, *Fishing Derby*, *Skiing*, *Barnstorming* and *Keystone Kapers*. The first plan was to send their codes straight to the manuals on AtariAge. Michael asked for guides of our own instead, so all 34 games the page knows now have one.

**The page counted some games wrongly.** Running every ROM again showed it. *Spider Fighter*, which has one game, came out with seven: a fault from the day before, when the count was changed so that *Warlords* would show all 23. The page presses SELECT with seven different rests between, and a clock that starts again at each press comes round every seven too. Other counts in sevens were older mistakes, in games that look at SELECT only every few pictures and miss a short press. Now a count in sevens is checked by holding SELECT until the game takes notice, as a person would, at two speeds. *Texas Chainsaw Massacre* went from seven games to two, and *Wabbit* from seven to eight. *Bridge* really has seven, which the first version had missed. *Lost Luggage* is still not settled and keeps its old count.

**All 372 files again, with that fixed.** 360 have a title, as before: 267 start from it, 77 open the game and may need RESET, and 16 have a title only. The new count changed 17 files, none of them among the 34 games the page knows.
