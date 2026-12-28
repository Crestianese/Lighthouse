# Lighthouse Storm

An original push-your-luck card game for 2 to 4 players. Grab gems, and stop before the storm!

## Play

Open the site on each phone. Find an open room, create your own, or join with a code. You can also play the computer, or share one phone.

To install it, open the site and choose **Add to Home Screen**.

## Update

1. Edit `index.html`.
2. Run `python3 video/datos.py --check`. It says if the video no longer matches the rules.
3. If it doesn't, edit `video/guion.json` (what the narrator says) and run `video/hacer.sh`.
4. Run `python3 video/version.py`, then commit to the `main` branch. Open games update by themselves.

If you change the messages sent between phones, also change `lighthouse-storm/v10/` in `index.html`, so old and new versions don't mix.

## Files

- `index.html`: the whole game, with rules, art, sound and screens
- `how-to-play.mp4`, `how-to-play.jpg`: the short tutorial. The narrator is a synthetic voice made with [Kokoro](https://github.com/thewh1teagle/kokoro-onnx); the music and sound effects are original
- `video/`: everything that makes the video, and the check that compares it with the rules
- `manifest.webmanifest`, `sw.js`, `icon-*.png`: installing and offline use

## How phones connect

Phones exchange messages through three free public MQTT servers (EMQX, Mosquitto and HiveMQ). They are meant for testing and have no guarantee, so a busy public launch should use its own server. Names, cards and moves are encrypted between the host and each player. An open room's code and its host's name are public.
