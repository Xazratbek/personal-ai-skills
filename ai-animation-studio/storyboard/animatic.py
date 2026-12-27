"""Assemble timed stills into a silent review MP4."""
import argparse
import json
from pathlib import Path
import re
import subprocess
import tempfile


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("panels", type=Path)
    cli.add_argument("output", type=Path)
    cli.add_argument("--fps", type=int, default=24)
    cli.add_argument("--size", default="1280x720")
    args = cli.parse_args()
    if args.output.suffix.lower() != ".mp4" or args.output.exists():
        cli.error("Choose a new .mp4 path")
    if args.fps <= 0 or not re.fullmatch(r"[1-9]\d*x[1-9]\d*", args.size):
        cli.error("Use positive fps and WIDTHxHEIGHT")
    w, h = map(int, args.size.split("x"))
    if w % 2 or h % 2:
        cli.error("Use even dimensions")
    panels = json.loads(args.panels.read_text(encoding="utf-8"))
    if not isinstance(panels, list) or not panels:
        cli.error("Expected a nonempty array")
    ffmpeg = ["ffmpeg", "-nostdin", "-v", "error", "-n"]
    scale = (f"scale={w}:{h}:force_original_aspect_ratio=decrease,"
             f"pad={w}:{h}:(ow-iw)/2:(oh-ih)/2,setsar=1")
    with tempfile.TemporaryDirectory() as tmp:
        index = 0
        for i, panel in enumerate(panels):
            if (not isinstance(panel, dict) or type(panel.get("frames")) is not int
                    or panel["frames"] < 1 or not isinstance(panel.get("image"), str)):
                cli.error(f"Invalid panel {i+1}, expected image and positive integer frames")
            image = (args.panels.parent / panel["image"]).resolve(strict=True)
            still = Path(tmp) / f"panel{i}.png"
            subprocess.run(ffmpeg + ["-i", str(image), "-frames:v", "1", "-vf",
                                     scale, str(still)], check=True)
            for _ in range(panel["frames"]):
                (Path(tmp) / f"{index:08d}.png").symlink_to(still)
                index += 1
        subprocess.run(ffmpeg + ["-framerate", str(args.fps), "-start_number", "0",
                                 "-i", str(Path(tmp) / "%08d.png"), "-an", "-c:v",
                                 "libx264", "-pix_fmt", "yuv420p", "-movflags",
                                 "+faststart", str(args.output.resolve())], check=True)


if __name__ == "__main__":
    main()
