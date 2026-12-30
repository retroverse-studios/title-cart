# Title Cart

Title screens for old **Atari 2600** games, made from your own ROM in your own browser.

**[Open Title Cart](https://title-cart.retroverse.studio/)**, or download the page from there and run it with your internet switched off.

![The page, with an example title on a television and the choices beside it](site/assets/title.png)

Most early 2600 games opened straight on the game, and you picked a variation by number from the manual. Give this page a 2K or 4K ROM and it adds:

- **a title**, in your words and colours
- **the game's own characters** walking across it, which the page finds by playing the game
- **a menu** for the console's switches: the game number (SELECT), the two difficulty switches and the TV type switch, for the ones the game uses
- **how to play**, one page behind the title: what you do, what it does, the aim, and a nudge towards the manual

![How to play, in three parts, yellow, blue and green, and a line at the foot: fire goes back, see the manual](site/assets/how-to-play.png)

It changes nothing about how the game plays. You can play the result in the page or save it as a file of 8K, or 16K if you ask for more than 8K holds. The page says which it will be and why, and what to leave out if you would rather keep it at 8K. Some games can't use 16K, and the page says so.

It recognises 34 well-known games, *Combat*, *Adventure*, *Pitfall!* and *Space Invaders* among them, and fills in the title, what the switches do, the names of the games and how to play. For any other game you type your own.

**Your ROM stays on your computer.** There is no upload and no server. The page is one file, and it carries a rule that makes the browser refuse to send anything. `make test` checks that the refusal works.

## What works

On 30 December 2026 it was given 372 different 2K and 4K files, prototypes and European versions among them, and made a title for 360.

| Files | |
| ---: | --- |
| 267 | Pick a game on the title and the button starts it |
| 77 | The button opens the game, and you may have to press RESET there |
| 16 | A title, and then the game opens as it always did |
| 12 | No title. Eleven use the addresses that both kinds of 8K cartridge need, *Q\*bert* and *Reactor* among them. One is a test cartridge |

These are the tool's own checks: a few seconds of each game, in an emulator, beside the original. [`docs/how-it-works.md`](docs/how-it-works.md) says what that can miss.

Games of 8K and up already switch banks in their own ways, and are not done.

There are no games here, and no changed ones. Please keep the files you make to yourself.

## Playing

On the title, up and down move between lines, left and right change them, and the button starts. Down past the last line shows how to play, and any press goes back. It also comes up by itself when nobody touches the title, which is how paddle players reach it. Down again shows a QR code, if you chose one. For each of the 34 games the page knows, it can open a short guide of ours, with the controls, the switches, every game and a link to the manual: [*Adventure*](https://title-cart.retroverse.studio/M/ADVENT/), [*Air-Sea Battle*](https://title-cart.retroverse.studio/M/AIR-SEA/), [*Atlantis*](https://title-cart.retroverse.studio/M/ATLANTIS/), [*Barnstorming*](https://title-cart.retroverse.studio/M/BARN/), [*Berzerk*](https://title-cart.retroverse.studio/M/BERZERK/), [*Bowling*](https://title-cart.retroverse.studio/M/BOWLING/), [*Boxing*](https://title-cart.retroverse.studio/M/BOXING/), [*Breakout*](https://title-cart.retroverse.studio/M/BREAKOUT/), [*Chopper Command*](https://title-cart.retroverse.studio/M/CHOPPER/), [*Circus Atari*](https://title-cart.retroverse.studio/M/CIRCUS/), [*Combat*](https://title-cart.retroverse.studio/M/COMBAT/), [*Defender*](https://title-cart.retroverse.studio/M/DEFENDER/), [*Demon Attack*](https://title-cart.retroverse.studio/M/DEMON/), [*Donkey Kong*](https://title-cart.retroverse.studio/M/KONG/), [*Enduro*](https://title-cart.retroverse.studio/M/ENDURO/), [*Fishing Derby*](https://title-cart.retroverse.studio/M/FISHING/), [*Freeway*](https://title-cart.retroverse.studio/M/FREEWAY/), [*Frogger*](https://title-cart.retroverse.studio/M/FROGGER/), [*Haunted House*](https://title-cart.retroverse.studio/M/HAUNTED/), [*Kaboom!*](https://title-cart.retroverse.studio/M/KABOOM/), [*Keystone Kapers*](https://title-cart.retroverse.studio/M/KEYSTONE/), [*Megamania*](https://title-cart.retroverse.studio/M/MEGA/), [*Missile Command*](https://title-cart.retroverse.studio/M/MISSILE/), [*Outlaw*](https://title-cart.retroverse.studio/M/OUTLAW/), [*Pac-Man*](https://title-cart.retroverse.studio/M/PACMAN/), [*Pitfall!*](https://title-cart.retroverse.studio/M/PITFALL/), [*River Raid*](https://title-cart.retroverse.studio/M/RIVER/), [*Skiing*](https://title-cart.retroverse.studio/M/SKIING/), [*Space Invaders*](https://title-cart.retroverse.studio/M/INVADERS/), [*Superman*](https://title-cart.retroverse.studio/M/SUPERMAN/), [*Surround*](https://title-cart.retroverse.studio/M/SURROUND/), [*Video Pinball*](https://title-cart.retroverse.studio/M/PINBALL/), [*Warlords*](https://title-cart.retroverse.studio/M/WARLORDS/) and [*Yars' Revenge*](https://title-cart.retroverse.studio/M/YARS/). The ones for *Adventure*, *Superman* and *Haunted House* do not say where anything is. For any game it can open a link of your own instead: an `https://` address of up to 78 characters. We never see those addresses, and we do not check them. If somebody gives you a cartridge, look at the address your phone shows before you open it. In the game, SELECT goes back to the title and ends the game you were in.

In Stella, the arrow keys and Space are the joystick, F2 is RESET and F1 is SELECT. On a Mac laptop, hold Fn as well.

## Building it

You need [dasm](https://dasm-assembler.github.io/) and Node.

```
make          # site/index.html
make test     # titles every ROM you put in rom/, and tries the page in Chrome
make serve    # http://localhost:8600
```

| | |
| --- | --- |
| [`docs/how-it-works.md`](docs/how-it-works.md) | How a page that knows nothing about a game can give it a menu |
| [`src/title.asm`](src/title.asm) | The title screen |
| [`src/study.js`](src/study.js) | Plays the game and takes notes |
| [`src/make.js`](src/make.js) | Makes the cartridge |
| [`src/prove.js`](src/prove.js) | Plays it beside the original |
| [`src/known.js`](src/known.js) | The words for the games it recognises. To add one, start here |
| [`page/page.html`](page/page.html) | The page. `site/` is built from it |
| [`JOURNAL.md`](JOURNAL.md) | What was asked, tried and decided |

## Where it came from

Two earlier projects put titles on one game each, by hand: [*Twenty-Seven Fields*](https://twenty-seven-fields.retroverse.studio/combat-patcher.html) for *Combat* and [*Mind the Walls*](https://mind-the-walls.retroverse.studio/patcher.html) for *Berzerk*. Those change the games as well. This one only adds the front.

I looked for an existing tool that does this and did not find one. If you made one, or know who did, please [tell me](https://github.com/retroverse-studios/title-cart/issues) and I will credit it here.

## Who made this, and how

I have followed the Atari 2600 scene for years and I am not an expert on this machine. The people who worked out the hardware, wrote the emulators and shared what they knew are.

The code, the page and the words here were written by generative AI models under my direction. [`AI-USE.md`](AI-USE.md) has the details.

## Licence

[MIT](LICENSE), for what is in this repo. The games belong to their owners. This project is not made or approved by Atari or any other game company.
