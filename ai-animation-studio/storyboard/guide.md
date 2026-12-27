# Panels and timing

Mark entry, decisive action and exit for each shot. Compare the exit with the next entry at cut size. Track prop ownership, gaze and motion direction. Specify which movement crosses the cut.

When roles are confused, draw the instant that resolves them. For a handoff, show the giver on screen left still gripping the stem and the receiver on screen right touching the flower. Label the intended time of this image. If a model only accepts a starting frame, split at the handoff or prepare a separate pre-contact frame.

For a silent timing preview use [animatic.py](animatic.py) with Python 3 and FFmpeg. Supply a JSON array like [{"image":"boards/a.png","frames":48},{"image":"boards/b.png","frames":72}]. Paths are relative to the JSON. Run python3 /path/to/animatic.py panels.json preview.mp4 --fps 24 --size 1280x720. Use integer fps for this helper. Each panel holds for exactly its allocated frames. Inspect pacing before animating.
