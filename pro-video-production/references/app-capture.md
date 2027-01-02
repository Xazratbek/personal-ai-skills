# Recording a real app as frames

A screen recording drops frames and depends on the speed of the machine. Drive the real app with a clock you step yourself, and take one screenshot per video frame.

1. Run the app locally with sample data. Replace only the server's answer, and only with an answer the product really gave. Make the script stop with an error when the code it patches has changed.
2. Open it at the phone's own size and scale with a fixed time zone, language and date (Playwright: `clock.install`, then `clock.pauseAt`).
3. For every frame step the clock by 1000/30 ms, move each running animation by the same amount, then take the screenshot:

```js
// inside page.evaluate, once per frame; dt in ms
const seen = (window.__seen ??= new WeakMap())
for (const a of document.getAnimations()) {
  let t = seen.get(a)
  if (t === undefined) { a.pause(); t = 0 } else t += dt
  seen.set(a, t)
  const end = a.effect?.getComputedTiming().endTime ?? 0
  if (end !== Infinity && t >= end) a.finish()
  else a.currentTime = t
}
```

   `clock.runFor` takes whole milliseconds: carry the remainder over to the next frame. Pass `animations: 'allow'` to the screenshot.
4. Write the frame number and position of every tap and result to `events.json`. The edit reads its times and zoom targets from there. Typed-in frame numbers are wrong after the next recording.
5. Dev servers may allow one copy per project, and another agent may stop yours. Start your own when you record and note its port in the script.

## Rendering the film from these frames

- Compare each frame with one taken a little later inside the shutter, and average sub-frames only where the picture really changes. Text stays sharp and the render takes about half the time.
- Compute the number of render chunks from the film length.
