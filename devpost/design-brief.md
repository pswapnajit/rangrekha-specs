---
status: approved
---

# Design brief: Rangrekha (rangoli lines for powder-covered hands)

## The one spatial moment
It's Diwali evening and I'm crouched at my doorstep with a fistful of red rangoli powder. A life-size rangoli stencil glows on the floor in front of me, and only the ring I'm pouring now is lit. It shows its colour and an animated line for the direction to trickle the powder. I pinch the air with my dusty hand, the ring fills in with colour, and the next ring lights up. No phone to wipe, no tutorial video to keep pausing.

## Why it belongs on glasses
- Uses: draws in the world (the stencil sits on the real floor at real size) and leaves your body free (both hands are covered in powder, and your eyes stay on the floor where the design is being made).
- Why it's better than the phone or laptop version: today people follow a YouTube video or a printed pattern and keep looking up and down, scaling a small picture to the floor by eye. A phone can't be touched with powder on your fingers, and propped on the floor it shows the design at the wrong size and angle. On glasses the design is at true size, exactly where the powder goes, and it advances with a pinch that needs no clean finger.

## Product or overlay
- Type: product. The virtual stencil and step-by-step guide are the experience, drawn over a real floor.
- What the real version would sense: the floor plane, and later perhaps whether a ring has been poured.
- Stand-in for the preview: the preview room's floor is the surface. Pouring isn't detected. The user pinches "Ring done" to say a ring is finished, and the Lens then fills that ring with its powder colour.

## Where things live
- Where the user is looking during the main task: down at the floor, about 60 to 90 cm in front of their feet, while crouching or kneeling.
- Rangoli stencil: flat on the floor, centred 70 cm in front of the user at start, 90 cm across (default; 60 to 120 cm with the size slider). It's a mandala of 6 concentric rings: centre bindu, lotus petals, a dot ring, a leaf ring, a wave border and an outer marigold border. Future rings show as faint dotted guides, the current ring glows and pulses gently, and finished rings are filled with flat "powder" colour.
- Direction hint: a short glowing dash travels along the current ring's path, once every 2 seconds, showing which way and in what order to pour.
- Colour chip: a small card (about 14 x 6 cm) lying on the floor just outside the stencil's near edge, facing up toward the user. It shows the current colour swatch and name (for example "Sindoor red"), plus "Ring 2 of 6".
- Action buttons: two big round buttons, "Ring done" (16 cm) and "Back" (10 cm). They float at knee height (about 40 cm above the floor) at the stencil's near edge, tilted up toward the user, so a low pinch reaches them without raising the arm.
- Setup panel (only before placing): a small panel 60 cm ahead and slightly below eye level, with a size slider (60, 90, 120 cm), a preview of the stencil outline that resizes live on the floor, and a big "Place here" button.

## Hands and input
- Place the stencil: pinch "Place here" on the setup panel.
- Resize before placing: drag the size slider.
- Advance: pinch "Ring done" (big target, highlights when aimed at).
- Undo a step: pinch "Back".
- Restart after finishing: pinch "Start again" on the finish card.
- Targets are big and highlight when aimed at. No custom gestures.
- Voice: none.

## When things show
- Setup panel: shows at start, hides after "Place here".
- Stencil: always visible once placed. Only the current ring glows; future rings stay faint so the floor isn't cluttered.
- Colour chip: shows the current colour; for the first 3 s of each new ring it is full size, then it shrinks to a small swatch (default) so it doesn't distract.
- Direction hint dash: loops only on the current ring.
- Buttons: visible while pouring; hidden during the finish celebration until it ends.
- If something needs attention out of view: if the stencil leaves the user's view (they look up or away), a small arrow at the bottom of their view points back toward it, with one soft bell chime.
- Finish: after the last ring, 8 small diyas around the outer rim light one by one with a soft chime each, then a "Shubh Deepavali!" card appears above the far edge with "Start again".

## Done criteria
Each one can be checked in Lens Studio's preview.
1. After pinching "Place here", a 90 cm rangoli stencil lies flat on the floor about 70 cm in front of the user, with ring 1 glowing and the colour chip showing ring 1's colour name and "Ring 1 of 6".
2. Pinching "Ring done" fills the current ring with its powder colour, moves the glow and the colour chip to the next ring, and "Back" undoes the last fill.
3. Before placing, dragging the size slider visibly resizes the stencil outline on the floor between 60 and 120 cm.
4. When the user looks up so the stencil is out of view, an arrow points back toward it and a chime plays.
5. After ring 6 is marked done, 8 diyas light up around the rim with chimes and the "Shubh Deepavali!" card appears with a working "Start again".

## Out of scope
- Detecting real powder, real floor recognition, or checking whether the pour matches the line.
- Multiple designs or a design editor (one curated design in this version).
- Saving progress between sessions.
- Sharing the session with another person.

## Risks and open questions
- Crouching posture and the narrow view: a 90 cm design can't be seen whole while kneeling close, so the Lens leans on highlighting one ring at a time. Comfort over a 20-minute pour is feel unproven.
- The additive display shows dark colours as transparent, so powder colours must be bright (red, saffron, yellow, green, magenta, white). Real-floor contrast is feel unproven.

## Build notes for CLAD
- Build for SPECS so it runs and can be demonstrated in Lens Studio's preview. No SPECS device is available.
- Use Spectacles Interaction Kit (SIK) and UI Kit for all interactions, so they work with the mouse in Interactive Preview and with LEAF.
- Build any stand-in exactly as described above, and keep it obvious in the scene.
- Use real-world scale in centimeters. Keep content inside the user's view during the main task.
- The display is additive: black renders as transparent. Don't rely on black or very dark content to be seen; keep text light and readable from where the user stands.
- Get the basic flow working first, then add detail.
- Write LEAF scenarios for each done criterion, run them in preview, and report which pass. Say which criteria have no test.
- Don't record, identify, or follow people.

## After the build: judge it
This part is for you, after CLAD finishes.

1. **Does it work?** Ask your agent which LEAF tests passed and which done criteria have no test.
2. **Walk around it.** Open the preview in Interactive Preview. Use WASD to move, Q and E to go down and up, and right-drag (or hold Shift) to look around. Clicking acts as a pinch. Stand where a user would and look at the task.
3. **Ask the three questions.**
   - Does it use what I'm looking at?
   - Does it put something in my space, where it belongs?
   - Does it free my hands or let me keep my eyes up?
   - Would it be just as good on a phone? If so, what would make it need the glasses?
4. **Check comfort.**
   - Everything I need is in view while I do the task. Nothing sits at the edges, behind me, or stuck to my face.
   - Every control is within reach of someone standing there.
   - Text reads easily from where I stand. No dark UI disappearing.
   - Things show when needed and get out of the way.
5. **Label what you know.** Write "logic proven" next to anything the tests and preview show working, and "feel unproven" next to anything only real glasses could tell you (comfort over time, real hand tracking, real recognition).
6. **Fix with design notes, not code.** Tell your agent what to change in design terms, for example: "Move the step card 15 cm lower and next to the pan. Make the Next button twice as big. Re-run the tests." If a fix takes under a minute, like nudging a panel, do it yourself in the scene.
7. **Submit.** Record a video under 3 minutes of your Lens in the preview, public on YouTube. Make your repo public with your Lens Studio project and this `devpost/` folder. Details are on the hackathon site: https://learn-specs.devpost.com/resources
