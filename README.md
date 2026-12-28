# Lighthouse Storm

An original push-your-luck card game for 2 to 4 players. Grab gems, and stop before the storm!

## Play

Open the site on each phone. Find an open room, create your own, or join with a code. You can also play the computer, or share one phone.

To install it, open the site and choose **Add to Home Screen**.

## Update

Edit the files, raise the number in `version.txt` and in `const VERSION` in `index.html` and in the first line of `sw.js`, and commit to the `main` branch. Open games then update by themselves. GitHub Pages publishes the change at the same address. If you change the messages sent between phones, also change `lighthouse-storm/v10/` in `index.html`, so old and new versions don't mix.

## Files

- `index.html`: the whole game, with rules, art, sound and screens
- `how-to-play.mp4`, `how-to-play.jpg`: the short tutorial. The narrator is a synthetic voice made with [Kokoro](https://github.com/thewh1teagle/kokoro-onnx); the music and sound effects are original
- `manifest.webmanifest`, `sw.js`, `icon-*.png`: installing and offline use

## How phones connect

Phones exchange messages through three free public MQTT servers (EMQX, Mosquitto and HiveMQ). They are meant for testing and have no guarantee, so a busy public launch should use its own server. Names, cards and moves are encrypted between the host and each player. An open room's code and its host's name are public.
