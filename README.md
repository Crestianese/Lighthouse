# Lighthouse Storm

An original push-your-luck card game for 2 to 6 players, alone or in teams. Grab gems, and stop before the storm!

## Play

Open the site on each phone. Find an open room, create your own, or join with a code. You can also play the computer, or share one phone.

To install it, open the site and choose **Add to Home Screen**.

## Update

The game is made of parts in `src/`. `index.html` is built from them, so don't edit it by hand.

| Part | What it holds |
|---|---|
| `rules.js` | rules, deck, goal |
| `cards.js` | card texts and drawings |
| `characters.js` | characters and colors |
| `sound.js` | effects and music |
| `animations.js` | duel, attacks, reactions, victory |
| `network.js` | rooms and messages between phones |
| `screens.js` | home, rooms, lobby, game screen |
| `play.js` | buttons, clock, computer player |
| `help.js` | How to play pages |
| `style.css` | sizes, colors, layout |

1. Edit only the part you need.
2. `python3 tools/go.py plan` says which parts changed, which tests they need, and if the video must change.
3. `python3 tools/go.py publish "what changed"` builds, runs only those tests, redraws only the video scenes that changed, raises the version and publishes.

If you change the messages sent between phones, also change `lighthouse-storm/v13/` in `src/network.js`, so old and new versions don't mix.

## Files

- `src/`: the parts of the game
- `tools/`: build and publish
- `tests/`: checks for rules, screens, phones and sound
- `video/`: everything that makes the video. `guion.json` is what the narrator says
- `index.html`, `how-to-play.mp4`, `how-to-play.jpg`: what the site serves. The narrator is a synthetic voice made with [Kokoro](https://github.com/thewh1teagle/kokoro-onnx); the music and sound effects are original
- `manifest.webmanifest`, `sw.js`, `icon-*.png`: installing and offline use

## How phones connect

Phones exchange messages through three free public MQTT servers (EMQX, Mosquitto and HiveMQ). They are meant for testing and have no guarantee, so a busy public launch should use its own server. Names, cards and moves are encrypted between the host and each player. An open room's code and its host's name are public.
