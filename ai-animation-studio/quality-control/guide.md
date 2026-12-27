# Delivery review

For plans, check continuous frame coverage, readable spatial relationships and whether the available inputs can realize the proposed action. For stills, compare against the chosen identity and pose. For motion, watch at speed, then step through contacts, cuts and fast turns. Check hands, foot sliding, changing props, camera jumps, flicker and audio sync. Log failures by shot and frame.

For a local movie use ffprobe -v error -count_frames -show_entries stream=codec_type,codec_name,width,height,avg_frame_rate,nb_read_frames,duration:format=duration -of json FILE. Compare decoded frames and stream durations with the timeline. Decode with ffmpeg -v error -xerror -i FILE -f null - to detect broken media. Technical checks alone cannot confirm acting or sound quality.

Recheck repaired shots and their neighboring cuts. Keep previous usable takes. Distinguish verified exports from previews, pending jobs and untested instructions.
