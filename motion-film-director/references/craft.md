# Craft: lessons from rejected frames

Each rule comes from a real frame that was rejected and then fixed. Use the list as a checklist in every round.

## A stranger understands it

Check this before beauty, motion and sound. In one batch of nine finished reels that had passed every other check, five never named on screen what they sold. Their maker knew, so the maker did not notice.

With the sound off, and with no help from the caption or the profile:

* By second 3 the screen names the thing that is sold, in the buyer's words: "a launch video for your app", not "see the difference".
* Every line makes sense alone. Somebody who starts watching in the middle can follow it.
* Words inside an example product cannot be mistaken for the maker's own promise. Keep the maker's words outside the example screen, in one fixed style, and label the example.
* The end says what the buyer gets, the price if there is one, and what the next step brings: "Comment VIDEO and I send you the price list", not "Comment VIDEO".

A telling that works: plain whole sentences, one thought at a time, and the picture proves each sentence. Then the price, then the next step.

## The first second

* The real product is on screen from frame 0, and at least one plane is sharp. An opening that is all blur looks like a mistake.
* Something unexpected happens before 1.0 s. Two that work: start in macro inside the interface and pull out, or let the page fall and stand the words up behind it.
* Before and after is a strong shape when the screen says before and after what: "Your page today", "The same page as a video". The bare words BEFORE and AFTER tell a stranger nothing. Make each following jump bigger than the last.

## Space and light

* A screen is an object with thickness, a contact shadow and an edge that catches light. Flat screens that slide and zoom look like a slide deck, however clean they are.
* Every scene gets the same quality of light. One rich scene next to a scene on a plain ground makes the second one look unfinished.
* A reflection takes the colour of the ground. Neutral grey on a coloured ground looks dirty.
* Grain is either gone or equal over the whole frame. Noise only in shadows is a rendering defect.
* The part of the screen that a line talks about leaves its page and comes toward the lens, while the rest loses focus.
* Cut that part only through empty space between rows. A half-cut line of text ruins the shot. When no clean cut exists, move the whole page.

## Type

* Safe default: weight about 600, normal width, normal tracking. Heavy, tight, condensed headlines look cheap quickly.
* Letters in space are thin card with a soft contact shadow. Visible grey sides look like old word art.
* While it is read, a line stays within a few degrees of upright. More perspective than that looks like italics.
* Load every font before you measure text, and measure the real glyph lines.
* The Uzbek `ʻ` touches its neighbours in wide display faces. Give it a hair of margin on both sides.
* Check lines that bounce in at the furthest point of the bounce, not at rest. A large word that overshoots can cover the line above it for a few frames.

## Movement

* Wind-up, fast middle, long settle. Nothing stops dead, and two scenes never share the same camera path.
* Nothing stands still for more than about a second. Keep a slow camera drift with parallax between words and page while people read.
* Motion blur belongs to fast moves. Average sub-frames with a tent weight, and keep the frames that people read sharp.
* The closing settles until the last frame. In a promo it takes about 2.5 s, with something still moving behind it. A five-second still card loses people.

## Composites from photographs

* Match the light by hand: lift a dull phone photo with gamma and a warm gain per channel, and let every cut-out throw its shadow the way the background photo does.
* A polygon mask leaves corners. Blur the mask and threshold it again, or fit a closed spline and pull it to the real edge by colour.
* A plate shot from above can lie in a three-quarter scene when it is squashed to about 0.6 of its height. Everything lying on it gets nearly the same squash.
* A thing that lifts off takes its plate and its shadow along. What stays behind looks like a bug.
* Give a phone that films a 3:4 preview with black bars. It reads as a real camera and keeps the whole object in frame.

## A mascot that acts

* Four layers are enough: body, eyelids, mouths and one loose part. Blink every 2 to 3 s and half-shut the eyes for boredom.
* One mascot can play both sides of an argument: wide eyes for one voice, half-asleep for the other.

## Portrait

* Compose it again, never crop. The product fills the width up to the safe margin. A small screen in the upper third over empty ground wastes half the phone.
* Keep words out of the lowest 20 percent and the top 200 pixels of a 1080 by 1920 frame, because the app draws there.

## Sound

* Put a moment of near silence right before the biggest hit, and let the music drop on that hit.
* The hit needs body between about 250 Hz and a few kHz. A phone speaker does not play the low end.
* Music that stops dead on the punchline is stronger than music that swells. Bring it back for the last scene. Choose a piece with its own ending and count back from its last note to find where it re-enters.
* Build a contact from two recordings, one for the skin (a wet slap) and one for the weight (a low-passed dough punch). Rotate three takes, so five landings do not sound copied.
* Listen to or measure a library file before you choose it by title. A promising "Oud.wav" was single test notes, four seconds apart.
* Use real materials for real events: wood, card, paper, a hand. A carpet of whooshes sounds like a template.
* Check the product name in the voice with a local transcriber or a person. If it comes out wrong, try a phonetic spelling in the spoken text only. If it is still wrong, deliver the film with music and on-screen words. A wrong name is worse than no voice.
* Stop or resolve the music on the logo. Do not fade it out at a random bar.
* Make two or three clearly different versions of a short stretch and let a person choose by ear before you score the whole film.
* Meters are not ears. Always say which files no person has heard.

## What a promo shows

* An idea that comes from this product, with the camera on the exact row, number or button that the line talks about. If the film would fit another product after a change of logo, the idea is missing.
* Physical things such as a laptop, a hand or a desk as photographs, scans or good 3D models with a verified license. Shapes drawn in code look cheap beside a real interface.
* The result, large. Code, config files and terminals tell the viewer "I could do this myself". Keep them in the documentation.
* One call to action, on screen and in the voice. If it is a comment keyword, use a different word for each film, so replies can be traced.
* The promise after the call to action is true on the day you post.
* Numbers come from a measured run. Fictional example products are named as examples in small type.
* The name, address, logo and offer live in one config file, so a new name costs one render and not one week.

## Defects that hide well

* A picture squeezed by a `max-width: 100%` rule from the host page. Compare its shape with the original file.
* A soft 720p film on a high-density display. Export at the size it is really shown.
* Results in the brand colour on a ground of the same colour. They disappear.
* Text that passes on a contact sheet and is unreadable on a phone.
* A film cut short without an error, because the render script had a fixed number of chunks. Compare the frame count with the planned length.

## A review round

1. Run `review.mjs`. Read the still stretches and the loudness.
2. Open at least four frames at full size: the first, the fastest move, the longest hold and the last.
   Make the contact sheet at 2 to 3 frames a second. Hand-picked good moments never show a caption that touches a moving phone or comes 0.1 to 0.3 s early.
3. Step through consecutive frames of the fastest move. A contact sheet hides motion problems.
4. Put the new version beside the old one, same frames.
5. Write down the three weakest things. Fix those first.
6. Give the silent film to somebody who has not seen the brief and compare their answers with it. The prompt is in `briefs.md`. Repeat this after every change of words.
