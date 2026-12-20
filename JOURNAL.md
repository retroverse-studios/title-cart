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
