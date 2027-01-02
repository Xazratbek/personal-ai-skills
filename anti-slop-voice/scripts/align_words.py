"""Word times for a voice take whose engine returns no timestamps (CTC forced alignment, runs locally).

  uv run --python 3.12 --with torch --with torchaudio --with soundfile --with numpy \
      python align_words.py take.wav script.txt words.json

script.txt holds the spoken text in Latin script, numbers written as words. Output:
{"dur": seconds, "words": [{"w": word, "s": start, "e": end, "p": score}]}
A low score on a one-syllable word is normal. A run of low scores is a reason to listen to that stretch, not proof
of a wrong word: a number said fast scored 0.0 although it was right.
Uses torchaudio's MMS_FA weights, downloaded on first run. They are CC BY-NC 4.0: for commercial work prefer the
engine's own timestamps or an aligner whose licence allows it.
"""
import json
import re
import sys

import numpy as np
import soundfile as sf
import torch
import torchaudio

if len(sys.argv) != 4:
    sys.exit(__doc__)
wav, script, out = sys.argv[1:]

audio, rate = sf.read(wav, dtype='float32', always_2d=True)
audio = audio.mean(1)
x = torchaudio.functional.resample(torch.from_numpy(audio)[None], rate, 16000)

bundle = torchaudio.pipelines.MMS_FA
model, tokenize, align = bundle.get_model(with_star=False), bundle.get_tokenizer(), bundle.get_aligner()

# The aligner knows only a-z and the apostrophe. Tokens without any letter (a lone dash) are dropped.
pairs = []
for word in open(script, encoding='utf-8').read().split():
    plain = re.sub(r"[^a-z']", '', re.sub('[ʻʼ‘’`]', "'", word.lower()))
    if re.search('[a-z]', plain):
        pairs.append((word, plain))
    elif re.search(r'\w', word):
        sys.exit(f'"{word}" has no Latin letters: write numbers as words and romanise other scripts')

with torch.inference_mode():
    emission, _ = model(x)
    spans = align(emission[0], tokenize([plain for _, plain in pairs]))

step = x.shape[1] / emission.shape[1] / 16000
words = [{'w': word, 's': round(s[0].start * step, 3), 'e': round(s[-1].end * step, 3),
          'p': round(float(np.mean([t.score for t in s])), 2)} for (word, _), s in zip(pairs, spans)]
with open(out, 'w', encoding='utf-8') as f:
    json.dump({'dur': round(len(audio) / rate, 3), 'words': words}, f, ensure_ascii=False, indent=0)
print(' '.join(f"{i}:{w['w']}@{w['s']:.2f}({w['p']})" for i, w in enumerate(words)))
