# Rangrekha: rangoli lines for powder-covered hands

A Lens for Snap **SPECS** that puts a life-size rangoli stencil on your floor and walks you through it one ring at a time. When your hands are covered in coloured powder you can't touch a phone, so you advance with a pinch.

Built for **Learn AR with SPECS** (Devpost, Round 2). It was planned with the Devpost Learn `plan-lens` skill and built with Snap's **CLAD** agents through the **Lens Studio MCP** in Lens Studio 5.25.1. Everything runs in Lens Studio's preview, so no glasses are needed.

## The problem
Every Diwali (and at Pongal, Onam and weddings), millions of people make rangoli on the floor with coloured powder. Most follow a YouTube video or a printed pattern, so they keep looking up and down and guessing how a small picture scales up to the floor. They can't touch the phone with powder on their fingers, and a phone propped on the floor shows the design at the wrong size and angle.

## What Rangrekha does
1. **Setup.** A small panel with a size slider (60 / 90 / 120 cm) resizes the outline on the floor live. Pinch **Place here**.
2. **Pour.** A 6-ring mandala lies flat on the floor in front of you:
   - **Rings:** only the current ring glows and pulses, a moving dash shows which way to trickle the powder, future rings stay faint, and finished rings fill with powder colour.
   - **Colour chip:** a chip next to the stencil shows the colour, for example "Sindoor red", and "Ring 2 of 6". It shrinks after 3 seconds.
   - **Buttons:** **Ring done** and **Back** are big, and sit at knee height so you can reach them with a low pinch.
3. **Stay on task.** If you look away and the stencil leaves your view, an arrow points back to it and a bell chimes.
4. **Finish.** Eight diyas light up around the rim one by one, then a **Shubh Deepavali!** card appears with **Start again**.

Why glasses: the design is at true size, exactly where the powder goes. Your eyes stay on the floor and your dusty hands never have to touch a screen.

## How it was built
- **Planning:** the `plan-lens` skill (Devpost Learn skill pack) produced [`devpost/design-brief.md`](devpost/design-brief.md): the spatial moment, placement in centimetres, interactions, when things show, five done criteria, and the preview stand-ins.
- **Build:** the CLAD plugin (`ls-clad`) in Claude Code read the brief and built the Lens through the Lens Studio MCP. The `specs-experience-builder` agent planned the experience, wrote TypeScript components with Spectacles Interaction Kit and UI Kit, and bootstrapped the scene.
- **Testing:** LEAF scenarios cover each done criterion and run in the Lens Studio preview.

### LEAF results (Lens Studio preview)
| # | Done criterion | Scenario | Result |
|---|---|---|---|
| 1 | Place here puts the stencil on the floor; ring 1 glows; the chip shows "Sindoor red" and "Ring 1 of 6" | `rangrekha-place-verify-ring1` | Pass |
| 2 | Ring done fills the ring and moves to ring 2; Back undoes it | `rangrekha-ring-done-and-back` | Pass |
| 3 | The size slider resizes the stencil between 60 and 120 cm | `rangrekha-size-slider` | Pass |
| 4 | Out of view: an arrow points back to the stencil, with a chime | `rangrekha-out-of-view-arrow` | Pass |
| 5 | Finish: 8 diyas light up, the Shubh Deepavali card appears, Start again resets | `rangrekha-finish-celebration` | Pass |

Testing found and fixed two real bugs in the finish card:
- `OnStartEvent` fired again when the card was re-enabled and hid it straight away.
- After **Start again**, the diya objects are destroyed and recreated, so the test was holding stale references to the old ones.

### Tests pass is not the same as it works
All five scenarios passed while the preview showed almost nothing, because they check state, not pixels. Reviewing captured preview frames found and fixed:
- **Nothing rendered.** MeshBuilder meshes need a material and `updateMesh()`. They now share `Assets/Materials/RangrekhaUnlit.mat` through `RangrekhaMaterial.ts`, and runtime objects inherit their parent's render layer.
- **Stencil behind the user.** A Lens Studio camera looks down its local −Z, so placement now uses `-forward`.
- **Unreadable UI.** UI Kit labels wrapped one letter per line until they got `sizeOverride`. Re-adding content didn't update the text either, so labels are now set through the `Text` component.
- **Layout.** The HUD is placed beside the stencil and faces the user. The finish card sits above the far rim, and the out-of-view arrow is head-locked at the bottom of view.
- **Art.** Each ring is now a real motif (bindu, lotus petals, dots, leaves, wave, marigolds), and each diya is a clay bowl with a flame that faces you.

**Logic proven:** the whole flow, through LEAF and the preview. **Feel unproven:** crouching comfort over a 20-minute pour, real hand tracking with powdery fingers, and powder colours against a real floor on the additive display.

## Run it
1. Install Lens Studio 5.25 or later.
2. Clone this repo and open `SpecsLens.esproj`.
3. In the Preview panel choose SPECS Interactive Preview. Look down at the floor (right-drag), then click to pinch.
4. To run the tests: open the LEAF panel and run the five `rangrekha-*` scenarios.

## Files
- `Assets/Scripts/RangrekhaMain.ts`: flow controller, stencil placement and out-of-view detection
- `Assets/Scripts/RangrekhaState.ts`: ring state, colours and step logic
- `Assets/Scripts/RangrekhaRingGeometry.ts`: flat motif meshes for each ring, built with MeshBuilder
- `Assets/Scripts/RangrekhaMaterial.ts`: shared unlit material, colour and label helpers
- `Assets/Scripts/RangrekhaDirectionHint.ts`: the glowing dash that travels along the current ring
- `Assets/Scripts/RangrekhaDiya.ts`, `RangrekhaFinishUI.ts`: finish celebration
- `Assets/Scripts/RangrekhaSetupUI.ts`: setup panel (size slider, outline, Place here)
- `Assets/Scripts/RangrekhaHUDUI.ts`: colour chip, Ring done / Back buttons, out-of-view arrow
- `Assets/Scripts/*Scenario.ts`, `LeafIndex.ts`, `RangrekhaLeafInteractor.ts`: LEAF tests
- `devpost/`: the design brief from `plan-lens`, plus screenshots

Demo video: see the Devpost page.

## Disclosure
The project started from Snap's SPECS Base Template (Interaction Kit) and uses UI Kit and the LEAF package from the Lens Studio Asset Library. Everything else was planned and built during the submission period.
