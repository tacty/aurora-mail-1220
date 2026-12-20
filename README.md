# Aurora Mail — Glacier Ring Run

[![make.fun · best-flight-game-20261220-1200](https://make.fun/badge/best-flight-game-20261220-1200.svg)](https://make.fun/bounty/best-flight-game-20261220-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)
[![rank](https://make.fun/badge/best-flight-game-20261220-1200/tacty/aurora-mail-1220/rank.svg)](https://make.fun/bounty/best-flight-game-20261220-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)
[![reward](https://make.fun/badge/best-flight-game-20261220-1200/tacty/aurora-mail-1220/reward.svg)](https://make.fun/bounty/best-flight-game-20261220-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)

An original flight game for the make.fun bounty
[Make the best flight game](https://make.fun/bounty/best-flight-game-20261220-1200).
Referral code: `kwg9khhh`.

Dawn over a northern fjord. You fly the mail plane AM-09 under the
aurora: thread eight glowing rings past snow peaks, a glacier tongue,
pine slopes, village lights and a lighthouse, then line up on the lit
strip and land on Runway 09 before the storm closes in.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any
static server). No network requests, no build step.

- **← → / A D** bank and turn · **↑ ↓** climb / descend
- **R / F** throttle up / down · **mouse drag** steer
- **C** chase / cockpit view · **P** pause · **M** mute · **Enter** start

Centre each amber ring for a clean +500 (a graze still pays +300).
After the eighth gate, land on Runway 09: centred on the strip,
68–118 kt, gentle descent — otherwise it's a go-around. Altitude,
speed and heading are always on the HUD tapes and the lit instrument
panel (attitude, airspeed, altimeter, heading, throttle, fuel).

## Structure

- `game/js/config.js` — course, palette, flight tuning
- `game/js/world.js` — aurora sky, peaks, fjord, runway, rings
- `game/js/aircraft.js` — chase-view plane and cockpit frame
- `game/js/hud.js` — compass, tapes, dials, manifest, minimap
- `game/js/audio.js` — generated engine / chime / warning sounds
- `game/js/main.js` — state, flight model, input, screens
- `main.ts` — copies `game/` + `screenshots/` to the output dir and
  writes `dossier.json` via `vendor/makefun-game.ts`

MIT licensed. All art, names and sounds are original and drawn or
synthesised in code.
