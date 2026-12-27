"""Sample one local video to stdout as JSON. No uploads."""
from collections import Counter
import json
from pathlib import Path
import subprocess
import sys


def measure(path):
    source = str(Path(path).resolve(strict=True))
    info = subprocess.check_output([
        "ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
        "stream=width,height,avg_frame_rate:format=duration", "-of", "json", source])
    result = json.loads(info)
    counts, cuts, previous, n = Counter(), [], None, 0
    stride = 64 * 36 * 3
    cmd = ["ffmpeg", "-nostdin", "-v", "error", "-i", source, "-map", "0:v:0",
           "-vf", "fps=4,scale=64:36", "-pix_fmt", "rgb24", "-f", "rawvideo", "-"]
    with subprocess.Popen(cmd, stdout=subprocess.PIPE) as proc:
        while True:
            pixels = proc.stdout.read(stride)
            if not pixels:
                break
            if len(pixels) != stride:
                raise ValueError("Truncated frame")
            if previous and sum(abs(a-b) for a, b in zip(previous, pixels)) > 45 * stride:
                cuts.append(n / 4)
            quantized = pixels.translate(bytes((v & 240) + 8 for v in range(256)))
            counts.update(zip(*[iter(quantized)] * 3))
            previous = pixels
            n += 1
        if proc.wait() or not n:
            raise ValueError("No complete sample sequence")
    result.update(samples=n, candidate_cuts_seconds=cuts,
                  palette=["#%02x%02x%02x" % rgb for rgb, _ in counts.most_common(5)])
    return result


if __name__ == "__main__":
    print(json.dumps(measure(sys.argv[1]), indent=2))
