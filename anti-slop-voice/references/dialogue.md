# Several voices in one short film

## Generate
- **One take per speaker**, all of that speaker's lines in one request, then place the phrases between the other voices. One request instead of eight, and the melody stays natural. If the engine takes two speakers in one request, the whole dialogue as one take works as well.
- Direct each role with a way of speaking, not with a character type: "low, flat and unhurried, deadpan, already knows the answer" against "light, quick, making excuses". Words such as "small", "child" or "cartoon" in a style prompt can trip a safety filter; "cheerful, quick, like a friend who just found the answer" does not.

## Tell them apart
- Measure the median F0 of every voice **before** building the picture. Two separately designed female voices came out at 225 and 229 Hz and sounded like one person.
- Make speakers differ in at least two of: pitch, pace, distance, position left or right.
- **A voice from the next room** is cheap and convincing: low-pass at about 3.3 kHz, three echoes within 50 ms (13, 29 and 47 ms at 0.34, 0.24 and 0.15), 1 to 2 dB down, panned 40 percent to one side. People who are heard and not seen also save you from showing faces.

## Time and level
- `scripts/set_pauses.py` brings each turn to one level (`turns`) and sets the silence between words. Put the long pauses where the joke needs them and keep the replies tight.
- If a character on screen speaks, drive the mouth only from the envelope of that character's own lines.
