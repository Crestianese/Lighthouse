# Lighthouse Storm

An original push-your-luck card game for 2 to 4 players. Collect treasure, and save it before the storm hits.

## Play

Open the site on each phone. One player creates a room, and the others enter its code. You can also play on one phone and pass it around.

To install it, open the site and choose **Add to Home Screen**.

## Update

Edit the files and commit to the `main` branch. GitHub Pages publishes the change at the same address. If you change the messages sent between phones, also change `lighthouse-storm-v4` in `index.html`, so old and new versions don't mix.

## Files

- `index.html`: the whole game, with rules, art and screens
- `how-to-play.mp4`, `how-to-play.jpg`: the short tutorial. The narrator is a synthetic voice made with [Kokoro](https://github.com/thewh1teagle/kokoro-onnx); the music and sound effects are original
- `manifest.webmanifest`, `sw.js`, `icon-*.png`: installing and offline use

## Credits

Phone-to-phone play uses [PeerJS](https://peerjs.com) 1.5.4 and its public server. PeerJS is under the MIT License; see `PEERJS-LICENSE.txt`.
