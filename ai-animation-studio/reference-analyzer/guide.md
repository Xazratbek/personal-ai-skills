# Inspect local references

Run python3 /path/to/reference-analyzer/sample.py clip.mp4 > measurements.json for each supplied clip. Requires ffmpeg and ffprobe. This samples at 4 Hz and ignores audio. The five most common 4-bit-per-channel bins summarize image area. Black bars, logos and titles can bias the result. Candidate cuts use a mean absolute RGB difference over 45 of 255. Flashes and rapid movement can produce false cuts. Confirm boundaries on full frames before estimating shot lengths.

Compare opening, midpoint, end and action peaks. Track subject height as a fraction of frame height and the horizon as a fraction from top. Use foreground versus background displacement to distinguish a push from a zoom. Retain uncertainties when framing is ambiguous. Pass measurements and clip timestamps to [style extraction](../style-extractor/guide.md).
