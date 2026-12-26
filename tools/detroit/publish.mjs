// Keep a high bitrate master locally. Budget both passes of the public encode
// against the single-file upload limit and check both streams before publishing.
import { execFileSync } from 'node:child_process'
import { mkdirSync, renameSync, statSync } from 'node:fs'
import assert from 'node:assert/strict'
const work = '.local/motor'
const input = work + '/detroit-master.mp4'
const video = work + '/detroit-film.mp4'
const poster = work + '/detroit-film.jpg'
const run = (...args) =>
  execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args], { stdio: 'inherit' })
function verify(file) {
  const info = JSON.parse(
    execFileSync('ffprobe', ['-v', 'error', '-print_format', 'json', '-show_streams', file]),
  )
  const [v, a] = info.streams
  assert.equal(v.codec_name, 'h264')
  assert.equal(a.codec_name, 'aac')
  assert.ok(Math.abs(v.duration - 235.0235) < 0.05 && Math.abs(a.duration - v.duration) < 0.05)
  assert.equal(v.nb_frames, '5641')
  assert.equal(a.channels, 2)
  assert.ok(v.width >= 1280 && v.height >= 720)
  console.log(
    file,
    v.width + 'x' + v.height,
    v.nb_frames + ' frames',
    a.duration + ' seconds stereo',
    Math.round(statSync(file).size / 1e6) + ' MB',
  )
}
verify(input)
const encode = [
  '-i',
  input,
  '-c:v',
  'libx264',
  '-b:v',
  '2900k',
  '-preset',
  'fast',
  '-g',
  '48',
  '-pix_fmt',
  'yuv420p',
  '-passlogfile',
  work + '/encode',
]
run(...encode, '-pass', '1', '-an', '-f', 'null', '/dev/null')
run(...encode, '-pass', '2', '-c:a', 'copy', '-movflags', '+faststart', video)
verify(video)
assert.ok(statSync(video).size < 99_000_000)
run('-ss', process.argv[2] || '25.9', '-i', video, '-frames:v', '1', '-q:v', '2', poster)
mkdirSync('public/assets', { recursive: true })
renameSync(poster, 'public/assets/detroit-film.jpg')
renameSync(video, 'public/assets/detroit-film.mp4')
