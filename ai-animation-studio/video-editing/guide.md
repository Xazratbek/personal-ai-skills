# Assembly

Conform frame rates, pixel aspect and color interpretation before comparing shots. Preserve source duration when converting rates. Check whether Blender's display transform is already baked into rendered frames to avoid applying it twice.

Trim to usable motion, cut on action and compare outgoing and incoming poses. Keep extra frames outside cuts as handles. For an overlap of N frames shorten total duration by N or supply handles to preserve runtime. Fade separated audio independently of picture cuts.

Keep the editable timeline or reproducible assembly commands with source paths. Export the requested master. For a standard SDR review copy use H.264 MP4 with yuv420p and AAC if audio exists. Preserve alpha or high bit depth in a suitable master when required.
