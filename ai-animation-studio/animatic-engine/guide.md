# Render a motion test

Use the still-panel helper in storyboard for static boards. For moving proxies use Node 22+ with three and sharp resolved from the working project's node_modules and ffmpeg on PATH. If needed use npm install three sharp in a dedicated scratch project. Run from that project with SKILL set to the absolute skill directory.

    node "$SKILL/threejs-previs/render.cjs" "$SKILL/timeline-director/example.json" take01
    ffprobe -v error -select_streams v:0 -show_entries stream=width,height,nb_frames,r_frame_rate take01/preview.mp4

Replace the sample path with your scene. Choose a new output folder per run. Open index.html locally to scrub adjacent PNGs, review prompts.txt and play preview.mp4 for pacing. The sample should yield 72 frames of 960×540 silent video at 24 fps. Each shot samples the exact endpoints except a one-frame shot, which uses the start. Compare first, middle and last frames before spending credits. Keep the scene JSON to regenerate previews.
