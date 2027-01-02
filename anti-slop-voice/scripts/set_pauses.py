"""Sets the pauses between the words of a take. Speech is never stretched, sped up or cut: only silence changes.

  python set_pauses.py take.wav words.json pauses.json vo.wav vo_words.json

words.json comes from align_words.py (or any engine alignment in the same shape). pauses.json, all keys optional:
  {"lead": 0.4,                     seconds before the first word
   "gap": 0.3,                      longest pause allowed where nothing else is said (default: leave as spoken)
   "after": {"12": 1.25},           exact pause after word number 12
   "turns": [[0, 3], [4, 9]]}       first and last word of each speaker turn, brought to one level
Needs numpy and soundfile. Writes mono audio and the shifted word times.
"""
import json
import sys

import numpy as np
import soundfile as sf

if len(sys.argv) != 6:
    sys.exit(__doc__)
take, words_in, pauses, wav_out, words_out = sys.argv[1:]

y, sr = sf.read(take, dtype='float64', always_2d=True)
y = y.mean(1)
W = json.load(open(words_in, encoding='utf-8'))['words']
P = json.load(open(pauses, encoding='utf-8'))
after, longest, lead = P.get('after', {}), P.get('gap', float('inf')), P.get('lead', W[0]['s'])
FADE = .012
n = int(FADE * sr)


def rms(q):
    loud = q[np.abs(q) > .01]
    return np.sqrt(np.mean(loud ** 2)) if len(loud) else 1.0


def quietest(a, b):
    """Start of the quietest 12 ms between a and b seconds."""
    return min(np.arange(a, max(a + .001, b - FADE), .003), key=lambda s: np.sum(y[int(s * sr):int((s + FADE) * sr)] ** 2))


turns = P.get('turns')
if turns:
    target = rms(y)
    edges = [0.0] + [(W[a[1]]['e'] + W[b[0]]['s']) / 2 for a, b in zip(turns, turns[1:])] + [len(y) / sr]
    gain = np.ones(len(y))
    for (a, b), s, e in zip(turns, edges, edges[1:]):
        gain[int(s * sr):int(e * sr)] = np.clip(target / rms(y[int(W[a]['s'] * sr):int(W[b]['e'] * sr)]), .6, 1.7)
    y = y * gain

pos = max(0, W[0]['s'] - lead)                               # read position in the take, seconds
out = [np.zeros(int(max(0, lead - W[0]['s']) * sr))]
words = []
for i, w in enumerate(W):
    shift = sum(map(len, out)) / sr - pos
    words.append({**w, 's': round(w['s'] + shift, 3), 'e': round(w['e'] + shift, 3)})
    if i == len(W) - 1:
        break
    a, b = w['e'], W[i + 1]['s']
    gap = b - a
    want = after.get(str(i), min(gap, longest))
    if abs(want - gap) < .03 or gap < .06:                   # close enough, or the words run together
        if str(i) in after and gap < .06:
            print(f'no silence after word {i} ({w["w"]}): pause not changed')
        continue
    tail = min(.14, want * .5, gap * .5)                     # the word keeps its own ending
    cut = quietest(a + min(.03, tail / 2), a + tail + .02) if want > gap else a + tail
    resume = cut if want > gap else b - min(.07, gap * .3, want * .5)
    piece = y[int(pos * sr):int(cut * sr)].copy()
    piece[-n:] *= np.linspace(1, 0, n)
    out += [piece, np.zeros(int(max(0, want - (cut - a) - (b - resume)) * sr))]
    k = int(resume * sr)
    y[k:k + n] *= np.linspace(0, 1, n)
    pos = resume

last = y[int(pos * sr):int(min(len(y) / sr, W[-1]['e'] + .25) * sr)].copy()
last[-4 * n:] *= np.linspace(1, 0, 4 * n)
voice = np.concatenate(out + [last])
sf.write(wav_out, voice, sr)
with open(words_out, 'w', encoding='utf-8') as f:
    json.dump({'dur': round(len(voice) / sr, 3), 'words': words}, f, ensure_ascii=False, indent=0)
print(f'{len(y) / sr:.2f} s in, {len(voice) / sr:.2f} s out')
