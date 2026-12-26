# something about detroit

A four-minute music film where every shot is 3D, drawn in code and cut to the song.

**[See it on OpenToken](https://opentoken2.vercel.app/p/detroit)**

This is the code that draws the film. There’s no page here yet, so the first pull request that adds an `index.html` decides what people open on OpenToken. Fork it, change something and open a pull request. If it works in the browser, it merges by itself and is live a couple of minutes later. More in [AGENTS.md](AGENTS.md).

## Where things are

| | |
|---|---|
| `tools/detroit/film.js` | the cuts, camera, light and color of every shot |
| `cast.js`, `factory.js`, `road.js`, `skyline.js`, `vinyl.js` | the 3D models, one set each |
| `analyze.py` | measures the beat, bass and highs of the song, which move the lights |
| `render.mjs` | draws single frames or the whole film in Chrome |
| `publish.mjs` | makes the smaller version for the web |

## Make it

The song isn’t in this repo and isn’t covered by the license. Save one as `song.mp3`. The cuts are timed to the original, which runs 3:55. You need Node, Chrome, FFmpeg and Python with NumPy. The full film renders fastest on a Mac.

```sh
npm install three@0.187 esbuild playwright-core
python3 tools/detroit/analyze.py
node tools/detroit/render.mjs 20 80 130   # frames at these seconds, in .local/motor
node tools/detroit/render.mjs movie       # the whole film
```

[three.js](https://threejs.org) is MIT and gets installed separately.
