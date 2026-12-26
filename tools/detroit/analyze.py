"""Run from the root of this repo to analyze song.mp3. Requires FFmpeg and numpy."""
import base64
import json
from pathlib import Path
from subprocess import check_output

import numpy as np

RATE = 12000
FPS = 30
WINDOW = 1024
for name in ('detroit',):
    raw = check_output(['ffmpeg', '-loglevel', 'error', '-i', 'song.mp3',
                        '-ac', '1', '-ar', str(RATE), '-f', 'f32le', 'pipe:1'])
    signal = np.pad(np.frombuffer(raw, dtype='<f4'), WINDOW // 2)
    frames = np.lib.stride_tricks.sliding_window_view(signal, WINDOW)[::RATE // FPS]
    spectrum = abs(np.fft.rfft(frames * np.hanning(WINDOW), axis=1))
    hz = np.fft.rfftfreq(WINDOW, 1 / RATE)
    edges = [25, 65, 100, 160, 250, 410, 650, 1000, 1500, 2200, 3200, 4500, 5999]
    bands = np.array([np.linalg.norm(spectrum[:, (hz >= a) & (hz < b)], axis=1)
                      for a, b in zip(edges, edges[1:])]).T
    # Percussive attacks, separated from sustained bass and melodic content.
    flux = np.maximum(0, np.diff(bands, axis=0, prepend=0)).sum(axis=1)
    kick = np.maximum(0, np.diff(bands[:, :3], axis=0, prepend=0)).sum(axis=1)
    for n in range(1, len(flux)):
        flux[n] = max(flux[n], flux[n-1] * .72)
        kick[n] = max(kick[n], kick[n-1] * .76)
    levels = np.column_stack((bands, kick, flux))
    scaled = np.clip(levels / np.percentile(levels, 99.1, axis=0), 0, 1)
    packed = (scaled * 255).astype('uint8')
    out = dict(fps=FPS, channels=packed.shape[1], data=base64.b64encode(packed.tobytes()).decode('ascii'))
    Path(f'tools/detroit/music-{name}.json').write_text(json.dumps(out))
