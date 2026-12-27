# Timed scenes

Use [example.json](example.json) as an executable layout. Each shot starts immediately after the previous one. Set integer fps and duration in frames. Use local [start,end) cue triples with text for action, dialogue, breath, silence or effects. Cues can overlap. Time speech against a scratch reading. Preserve exact dialogue and speaker IDs.

Only camera and box tracks move in the preview. Cues describe intent for generation and editing. Use separate shots for direction changes or holds. To continue a move, copy the previous end transform into the next start and compare the boundary. The helper eases to rest at both ends, so keep uninterrupted motion in a single shot. For complex acting or collision use Blender.
