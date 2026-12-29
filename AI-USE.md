# How AI is used to make Title Cart

Some people in the Atari 2600 scene would rather not use or support things made with AI. This page is here so they can decide with the facts in front of them. It will be updated as the work goes on.

## What generative AI models did

- **Design.** Worked out how to give a menu to a game the tool has never seen, and proposed the name.
- **Code.** Wrote all of it: the title screen in 6507 assembly, the part that studies a game, the part that makes the cartridge, the page, and the tests.
- **Art.** Drew the walker and the robot in the page's example, the letters, and the page's icon, as code.
- **Text.** Wrote the page, this file and the other documents, and the guides a phone opens from the QR code (`src/guides.mjs`), from the manuals' transcriptions on AtariAge. Where a manual was unclear, a model tried the game in an emulator. Also the words the page fills in for games it recognises: how to play, what the switches do, and the names of the games. A model read transcriptions of the manuals on AtariAge and wrote short versions of its own. [`src/known.js`](src/known.js) links to each one.
- **Tests.** Ran the tool on a collection of ROMs in an emulator with no window, looked at pictures of the results, and fixed the faults that showed up.

The only sound is a click in the title's menu.

## What I did

I had the idea of a tool that gives old cartridges a title and a menu, after asking for both in *Combat* and *Berzerk*. I set its limits: a title, some of the game's own characters moving, and the console's switches as choices, with no other changes to the games. Later I asked for a page about how to play behind the title, like the ones in our Fortune Machines, with the words filled in for common games. I asked for it to run entirely in the visitor's browser, to say so clearly, and to be a page people can download. [`JOURNAL.md`](JOURNAL.md) records it as it happened.

## What AI did not make

The games. None of their code, art or text is in this repo or in the page. What you see of a game on its title comes out of your own ROM, on your own computer.

The tools: the [dasm](https://dasm-assembler.github.io/) assembler, the [Stella](https://stella-emu.github.io/) emulator and its list of cartridges by MD5, and [6502.ts](https://github.com/6502ts/6502.ts) by Christian Speckner, which is also the emulator inside the page. The licences of the packages the page uses are at its foot.

The manuals, and the work of the people who typed them out for [AtariAge](https://atariage.com/).

The knowledge: how the 2600 works, and the F8 and 0840 ways of switching banks, come from people who worked them out and wrote them down. The way the title draws six letters in a row is a well-known method that many games have used.

## How the work is checked

I check the work by playing it. I play every game in Stella, in the browser, and from a Harmony cartridge on a real Atari 2600, early in the build and again when it is finished. I also have an UnoCart and a Wi-Fi cartridge and plan to test on those next. This is the first version, and what I find when I try it will go in [`JOURNAL.md`](JOURNAL.md). I do not review the code line by line; the automated checks do that job.

The page checks every cartridge it makes by playing it beside the original before offering it. `make test` does the same for a whole folder of ROMs, asks Stella what it takes each file for, checks the page about how to play dot for dot for every game the page recognises, checks the QR codes square by square, and opens the finished page in a browser to check that it works from disk and sends nothing. [`docs/how-it-works.md`](docs/how-it-works.md) says what these checks can miss.

Mistakes may remain. If you find one, please [open an issue](https://github.com/retroverse-studios/title-cart/issues) or send a pull request.

## The project history

The folder has been under git since the first day. Commits a model helped with carry a co-author line. Treat the whole project as made with AI help.

More of this kind of work is at [2600.retroverse.studio](https://2600.retroverse.studio/) and [worlds.retroverse.studio](https://worlds.retroverse.studio/), and the way of working is the subject of the book [*Design the Game, Direct the AI*](https://michael-borck.github.io/design-the-game-direct-ai/).
