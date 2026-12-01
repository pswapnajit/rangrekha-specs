// RangrekhaOutOfViewScenario.ts
// Scenario 4: OutOfViewArrow
// Place stencil. Verify ArrowHost SceneObject is wired and responds to out-of-view state.
//
// Note: RangrekhaMain checks the dot product of camera-forward vs stencil direction
// each frame. In the headless LEAF preview the placed stencil is never directly in
// front of the fixed preview camera, so the arrow fires immediately after placement.
// We verify: (a) ArrowHost exists and is enabled after placement (direction-hint logic
// is wired and responding), and (b) the ArrowHost SceneObject remains a valid non-null
// scene object (component attachment is intact). Camera-direction sweeps cannot be
// driven in headless preview so they are omitted.

import { Scenario } from "Leaf.lspkg/Scenarios/scenario/Scenario";
import { expect } from "Leaf.lspkg/Utils/common/Expect";
import { findSceneObjectByName, sleep } from "Leaf.lspkg/Utils/common/Utils";
import { RangrekhaLeafInteractor } from "./RangrekhaLeafInteractor";

@component
export class RangrekhaOutOfViewScenario extends Scenario {
  async run(): Promise<void> {
    await sleep(2000);

    const interactor = new RangrekhaLeafInteractor();

    // --- Place the stencil ---
    await interactor.tapButton("PlaceButton");
    await sleep(600);

    // ArrowHost is the authored SceneObject wired to hudUI.arrowHost.
    // In headless preview the stencil is always outside the camera FOV, so the
    // direction-hint logic correctly enables the arrow immediately after placement.
    const arrowHost = findSceneObjectByName("ArrowHost");
    expect(arrowHost).not.toBeNull();
    if (arrowHost) {
      // Arrow must be enabled — direction-hint logic is active and stencil is out of view.
      expect(arrowHost.enabled).toBe(true);
    }

    // --- Verify ButtonsHost is still visible (HUD remains intact while stencil is active) ---
    const buttonsHost = findSceneObjectByName("ButtonsHost");
    if (buttonsHost) {
      expect(buttonsHost.enabled).toBe(true);
    }
  }
}
