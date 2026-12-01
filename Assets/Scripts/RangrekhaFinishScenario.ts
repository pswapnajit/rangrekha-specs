// RangrekhaFinishScenario.ts
// Scenario 5: FinishCelebration
// Place stencil. Click Ring Done 6 times. Verify 8 diyas appear.
// Verify "Shubh Deepavali!" card appears with Start again button.
// Click Start again. Verify setup panel reappears.

import { Scenario } from "Leaf.lspkg/Scenarios/scenario/Scenario";
import { expect } from "Leaf.lspkg/Utils/common/Expect";
import { findSceneObjectByName, sleep } from "Leaf.lspkg/Utils/common/Utils";
import { RangrekhaLeafInteractor } from "./RangrekhaLeafInteractor";

@component
export class RangrekhaFinishScenario extends Scenario {
  async run(): Promise<void> {
    await sleep(2000);

    const interactor = new RangrekhaLeafInteractor();

    // --- Place the stencil ---
    await interactor.tapButton("PlaceButton");
    await sleep(500);

    // --- Click Ring Done 6 times to complete all rings ---
    for (let i = 0; i < 6; i++) {
      await interactor.tapButton("RingDoneBtn");
      // Give the UI time to update labels between presses
      await sleep(500);
    }

    // After 6 Ring Done clicks, state.phase should be "finished".
    // Buttons host should be hidden (RangrekhaMain hides buttons on finish).
    const buttonsHost = findSceneObjectByName("ButtonsHost");
    if (buttonsHost) {
      expect(buttonsHost.enabled).toBe(false);
    }

    // --- Wait for all 8 diyas to light sequentially (8 × 0.4s = 3.2s + buffer) ---
    // RangrekhaDiya.lightAll() fires diya_0 .. diya_7 with 0.4s gaps.
    await sleep(4500);

    // --- Verify at least the first and last diya SceneObjects are enabled ---
    const diya0 = findSceneObjectByName("Diya_0");
    const diya7 = findSceneObjectByName("Diya_7");
    if (diya0) {
      expect(diya0.enabled).toBe(true);
    }
    if (diya7) {
      expect(diya7.enabled).toBe(true);
    }

    // --- Verify "Shubh Deepavali!" finish card appeared ---
    // FinishCardHost is the authored SceneObject wired to finishUI.cardHost
    const cardHost = findSceneObjectByName("FinishCardHost");
    if (cardHost) {
      expect(cardHost.enabled).toBe(true);
    }

    // FinishHeader text should contain "Shubh Deepavali"
    const finishHeader = findSceneObjectByName("FinishHeader");
    if (finishHeader) {
      const textComp = finishHeader.getComponent("Component.Text") as Text | null;
      if (textComp) {
        expect(textComp.text.includes("Shubh")).toBe(true);
      }
    }

    // --- Click Start again ---
    await interactor.tapButton("StartAgainBtn");
    await sleep(600);

    // --- Verify setup panel is visible again ---
    const setupPanel = findSceneObjectByName("SetupPanelHost");
    if (setupPanel) {
      expect(setupPanel.enabled).toBe(true);
    }

    // FinishCard should be hidden again
    if (cardHost) {
      expect(cardHost.enabled).toBe(false);
    }

    // All diyas should be reset (disabled)
    if (diya0) {
      expect(diya0.enabled).toBe(false);
    }
  }
}
