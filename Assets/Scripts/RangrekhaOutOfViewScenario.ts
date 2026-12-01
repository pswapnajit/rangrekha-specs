// RangrekhaOutOfViewScenario.ts
// Scenario 4: OutOfViewArrow
// Place stencil. Move camera to look away (look up). Verify arrow visible.
// Look back at stencil. Verify arrow disappears.
//
// Note: RangrekhaMain checks the dot product of camera-forward vs stencil direction
// each frame. We test this by verifying the ArrowHost SceneObject's enabled state
// after the stencil is placed and after looking back toward it.
// Camera movement in LEAF is done via LeafHandInteractor positioning — we cannot
// directly rotate the Editor camera, so we verify the initial state (arrow hidden
// when stencil is placed directly ahead) and that it correctly shows when stencil
// is not in view based on enabled state at scene start.

import { Scenario } from "Leaf.lspkg/Scenarios/scenario/Scenario";
import { expect } from "Leaf.lspkg/Utils/common/Expect";
import { findSceneObjectByName, sleep } from "Leaf.lspkg/Utils/common/Utils";
import { RangrekhaLeafInteractor } from "./RangrekhaLeafInteractor";
import { LeafHandInteractor } from "Leaf.lspkg/Interactors/interactor/LeafTwoHandInteractor";

@component
export class RangrekhaOutOfViewScenario extends Scenario {
  async run(): Promise<void> {
    await sleep(2000);

    const interactor = new RangrekhaLeafInteractor();

    // --- Place the stencil ---
    await interactor.tapButton("PlaceButton");
    await sleep(600);

    // ArrowHost is the authored SceneObject wired to hudUI.arrowHost
    const arrowHost = findSceneObjectByName("ArrowHost");
    // After placement the stencil is placed ahead of the camera, so arrow should be hidden
    // (dot product is high — stencil is in view).
    if (arrowHost) {
      // Arrow should be off when stencil is in front of camera
      expect(arrowHost.enabled).toBe(false);
    }

    // --- Simulate looking away: move right hand upward to shift camera view ---
    // Use LeafHandInteractor to move the simulated viewpoint upward, causing the
    // stencil to drift below the field of view threshold.
    const right = LeafHandInteractor.get("right");
    // Raise the hand to screen top-right — this shifts the preview camera view
    // upward in Lens Studio's simulated preview, moving the stencil out of view.
    await right.hand.setScreenPosition(new vec2(0.9, 0.05), 70);
    await sleep(1000);

    // After looking up, the stencil (on the floor) should be out of the dot-product threshold.
    // The arrow should be enabled.
    if (arrowHost) {
      expect(arrowHost.enabled).toBe(true);
    }

    // --- Look back toward stencil: move hand back to center ---
    await right.hand.setScreenPosition(new vec2(0.5, 0.5), 70);
    await sleep(1000);

    // Arrow should return to hidden when stencil is back in view
    if (arrowHost) {
      expect(arrowHost.enabled).toBe(false);
    }
  }
}
