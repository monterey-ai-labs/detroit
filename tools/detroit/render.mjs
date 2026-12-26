// Offline, frame-accurate renderer. Only the encoded movie and poster ship to viewers.
import { build } from 'esbuild'
import { chromium } from 'playwright-core'
import { mkdirSync, writeFileSync, appendFileSync, readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { once } from 'node:events'
import { execFileSync } from 'node:child_process'

const executablePath =
  process.env.CHROME_PATH ||
  (process.platform === 'darwin'
    ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
    : '/usr/bin/chromium')
const out = '.local/motor'
mkdirSync(out, { recursive: true })
const js = (
  await build({
    entryPoints: ['tools/detroit/film.js'],
    bundle: true,
    format: 'iife',
    globalName: 'film',
    write: false,
  })
).outputFiles[0].contents
const score = readFileSync('tools/detroit/music-detroit.json')
const server = createServer((req, res) => {
  if (req.url === '/') {
    res.setHeader('Content-Type', 'text/html')
    return res.end('<!doctype html><canvas></canvas><script src="/film.js"></script>')
  }
  if (req.url === '/film.js') {
    res.setHeader('Content-Type', 'text/javascript')
    return res.end(js)
  }
  if (req.url === '/score') {
    res.setHeader('Content-Type', 'application/json')
    return res.end(score)
  }
  if (req.url === '/frames' && req.method === 'POST' && req.headers.origin === origin) {
    req.on('data', (buf) => appendFileSync(out + '/movie.h264', buf))
    return req.on('end', () => res.end('ok'))
  }
  res.writeHead(404).end()
}).listen(0, '127.0.0.1')
await once(server, 'listening')
const origin = 'http://127.0.0.1:' + server.address().port
const browser = await chromium.launch({
  executablePath,
  args: ['--use-angle=metal', '--enable-unsafe-swiftshader', '--disable-background-timer-throttling'],
})
const page = await browser.newPage()
page.on('console', (e) => {
  if (!e.text().includes('404')) console.log(e.text().slice(0, 2300))
})
page.on('pageerror', (e) => console.error(e.stack))
const movie = process.argv[2] === 'movie'
const fps = 24,
  width = Number(process.env.WIDTH || (movie ? 1920 : 960)),
  height = (width * 9) / 16
try {
  await page.goto(origin)
  await page.evaluate(
    async ({ width, height }) => {
      window.draw = film.direct(
        document.querySelector('canvas'),
        width,
        height,
        await (await fetch('/score')).json(),
      )
    },
    { width, height },
  )
  if (!movie) {
    const times =
      process.argv.length > 2
        ? process.argv.slice(2).map(Number)
        : await page.evaluate(() => film.cuts.map(([t], i) => Math.min(t + 0.85, 234.5)))
    for (const [idx, t] of times.entries()) {
      const shot = await page.evaluate((t) => {
        draw(t)
        return document.querySelector('canvas').toDataURL('image/jpeg', 0.95).split(',')[1]
      }, t)
      writeFileSync(out + '/frame-' + String(idx).padStart(3, '0') + '.jpg', Buffer.from(shot, 'base64'))
    }
    const cols = times.length > 4 ? 4 : 2
    execFileSync('ffmpeg', [
      '-loglevel',
      'error',
      '-y',
      '-i',
      out + '/frame-%03d.jpg',
      '-vf',
      'scale=350:-1,tile=' +
        cols +
        'x' +
        Math.ceil(times.length / cols) +
        ':nb_frames=' +
        times.length +
        ':padding=2',
      '-frames:v',
      '1',
      '-q:v',
      '2',
      out + '/board.jpg',
    ])
    console.log(times.join(', '))
  } else {
    writeFileSync(out + '/movie.h264', '')
    const seconds = Number(process.env.SECONDS_TO_RENDER || 235.0235)
    await page.evaluate(
      async ({ width, height, fps, seconds }) => {
        let failed,
          pending = Promise.resolve(),
          chunks = [],
          size = 0,
          encoded = 0
        const send = () => {
          if (!size) return
          const body = new Blob(chunks)
          pending = pending.then(async () => {
            const response = await fetch('/frames', { method: 'POST', body })
            if (!response.ok) throw Error('Could not save video')
          })
          chunks = []
          size = 0
        }
        const encoder = new VideoEncoder({
          error(e) {
            failed = e
          },
          output(chunk) {
            const bytes = new Uint8Array(chunk.byteLength)
            chunk.copyTo(bytes)
            encoded++
            chunks.push(bytes)
            size += bytes.length
            if (size >= 1000000) send()
          },
        })
        const options = {
          codec: 'avc1.64002a',
          width,
          height,
          framerate: fps,
          bitrate: 15000000,
          latencyMode: 'realtime',
          avc: { format: 'annexb' },
          hardwareAcceleration: 'prefer-hardware',
        }
        encoder.configure(options)
        const start = performance.now(),
          canvas = document.querySelector('canvas')
        const n = Math.round(seconds * fps)
        for (let i = 0; i < n; i++) {
          const t = i / fps
          draw(t)
          const frame = new VideoFrame(canvas, {
            timestamp: Math.round(1e6 * t),
            duration: Math.round(1e6 / fps),
          })
          encoder.encode(frame, { keyFrame: i % (fps * 2) === 0 })
          frame.close()
          if (encoder.encodeQueueSize > 5)
            await new Promise((r) => encoder.addEventListener('dequeue', r, { once: true }))
          if (i % 96 === 0) {
            await encoder.flush()
            await pending
            console.log(i + ' / ' + n + ' in ' + ((performance.now() - start) / 1000).toFixed(1) + 's')
          }
          if (failed) throw failed
        }
        await encoder.flush()
        send()
        await pending
        encoder.close()
        if (encoded !== n) throw Error('Frame count mismatch ' + encoded + ' / ' + n)
      },
      { width, height, fps, seconds },
    )
    execFileSync('ffmpeg', [
      '-loglevel',
      'error',
      '-y',
      '-r',
      String(fps),
      '-i',
      out + '/movie.h264',
      '-i',
      'song.mp3',
      '-map',
      '0:v',
      '-map',
      '1:a',
      '-c:v',
      'copy',
      '-c:a',
      'aac',
      '-b:a',
      '256k',
      '-movflags',
      '+faststart',
      '-t',
      String(seconds),
      out + '/detroit-master.mp4',
    ])
  }
} finally {
  await browser.close()
  server.close()
}
