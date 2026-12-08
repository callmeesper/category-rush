# Category Rush: YouTube Playables build

Sort each item into its category before time runs out. Streaks raise the multiplier (up to x5) and add time.
A third and fourth category open as you progress. 19 categories, 231 items, a fresh mix every run.

## Files (upload the zip contents with index.html at the root)
- index.html, style.css, game.js, data.js (all relative paths, ~40 KB total, no external requests)

## Playables integration
- SDK loaded first in <head>; firstFrameReady() on the splash, gameReady() once the menu is interactive (after loadData).
- Cloud save via ytgame.game.saveData/loadData (best score, plays, totals). saveData only after loadData succeeds; also saved on pause and after every run.
- sendScore({value}) after each run.
- onPause/onResume freeze the loop, timers, animations and audio. No Page Visibility API.
- Audio is synthesised (WebAudio, no files). Respects isAudioEnabled/onAudioEnabledChange; no in-game mute button.
- Outside YouTube (no ytgame), saves fall back to localStorage so you can test locally.

## Customising
- Add or edit categories in data.js (each item word must belong to exactly one category).
- Tuning constants are at the top of game.js (START_TIME, RIGHT_BONUS, WRONG_PENALTY, UNLOCKS).
- Keyboard: 1-4 pick a bin.
