---
name: ai-animation-studio
description: Plan, generate, edit or review animated shorts and individual shots using consistent character references, anchor frames, AI video or Blender. Use for animation production, storyboard and shot continuity requests, including multfilm and animatsiya projects.
---

# AI Animation Studio

Match the requested deliverable and language. For a prompt, board or critique, stop at that deliverable. For a film, use available production tools and deliver playable media where possible. Respect existing assets, chosen models, software, budget and format. Keep the skill directory free of production files.

## Choose the production path

- For exact contact, repeatable cameras, editable geometry or a .blend deliverable, animate in Blender. For a hybrid shot, render layout references there and compare generated motion against the layout.
- For generated footage, stabilize identity first. Express uncertain spatial relationships in one anchor image. Test motion in draft quality before committing to final output. A still, an animatic and a rendered film are different deliverables.
- Check tool availability before promising renders. If a required backend is unavailable, complete independent work and supply portable inputs with the exact remaining step. Never silently switch a requested provider. Stay within authorized uploads and spend. Check existing job status before resubmitting a timeout.

## Keep continuity across stages

For multiple shots, maintain one shot list in the project’s existing format. Track shot ID, frame range, action, camera, reference versions, entry and exit poses, audio cues, chosen take and status. Use one timebase. For a new list use zero-based ranges with exclusive ends. Convert explicitly for inclusive tools. Count transitions once. Keep montage duration equal to the requested runtime.

Read only the relevant guides as work reaches each stage.

- [Story direction](story-director/guide.md) for beats and timing.
- [Character design](character-designer/guide.md) for identity across views.
- [Cinematography](cinematography/guide.md) for staging and camera choices.
- [Storyboard](storyboard/guide.md) for panels, anchor frames and timed previews.
- [Blender control](blender-controller/guide.md) for scene inspection, blocking and rendering.
- [Image generation](image-generation/guide.md) for still references and revisions.
- [Video generation](video-generation/guide.md) for motion tests and final takes.
- [Sound design](sound-design/guide.md) for synchronized audio layers.
- [Editing](video-editing/guide.md) for assembly and export.
- [Quality control](quality-control/guide.md) for checking the requested artifact.

When something changes, revisit only dependent shots. Report what was created, where to find it, what was verified and any material limitations.

## Motion planning and reference-driven production

For camera-sensitive shots use a lightweight moving layout before spending generation credits. Reuse an existing board or shot list. Use the requested backend and skip irrelevant steps.

- [Reference analysis](reference-analyzer/guide.md) to sample supplied footage and measure cuts.
- [Style extraction](style-extractor/guide.md) to separate measurable targets from visual estimates.
- [Reference bank](reference-bank/guide.md) to store or retrieve a look for a project.
- [Timeline direction](timeline-director/guide.md) to schedule movement, dialogue and pauses in scene JSON.
- [Three.js previs](threejs-previs/guide.md) to block a moving camera and objects in 3D.
- [Animatic engine](animatic-engine/guide.md) to render an offline scrubber and MP4 from that scene.
- [Scene to prompt](scene-to-prompt/guide.md) to convert the same timeline to timed generation instructions.
- [Higgsfield MCP](higgsfield-mcp/guide.md) when the user chooses that service.

For a complete local example use [the sample scene](timeline-director/example.json) and the commands in the animatic guide. Preserve the selected style, scene and prompt together so a camera change can be propagated without rewriting the story.
