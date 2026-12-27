# Lightweight blocking

Use a right-handed Y-up world in metres. Camera from/to are eye positions, target is a fixed look-at point and fov is vertical degrees at 16:9. Object from/to describe box centres. Size is width, height, depth. Omit to for a stationary object. Give each actor a distinct readable color. Keep all corners ahead of the near plane.

Use [render.cjs](render.cjs) through the [animatic guide](../animatic-engine/guide.md). It uses Three.js camera projection and depth-sorted vector faces for a portable offline preview. Intersecting shapes may sort incorrectly. Inspect occlusion at the point of closest approach. Adjust the camera before adding detail. For Blender conversion map (x,y,z) to (x,-z,y), match vertical field of view and check projected endpoints.
