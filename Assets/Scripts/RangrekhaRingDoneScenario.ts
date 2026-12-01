// RangrekhaRingDoneScenario.ts
// Scenario 2: RingDoneAndBack
// Place stencil → click Ring Done → verify ring 1 filled / ring 2 active
// → click Back → verify ring 1 unfilled / ring 1 active again.

import { Scenario } from "Leaf.lspkg/Scenarios/scenario/Scenario";
import { expect } from "Leaf.lspkg/Utils/common/Expect";
import { findSceneObjectByName, sleep } from "Leaf.lspkg/Utils/common/Utils";
import { RangrekhaLeafInteractor } from "./RangrekhaLeafInteractor";

@component
export class RangrekhaRingDoneScenario extends Scenario {
  async run(): Promise<void> {
    await sleep(2000);

    const interactor = new RangrekhaLeafInteractor();

    // --- Step 1: Place the stencil ---
    await interactor.tapButton("PlaceButton");
    await sleep(500);

    // Confirm we are in active phase: Ring Done button should be visible
    // ButtonsHost is the authored SceneObject wired to hudUI.buttonsHost
    const buttonsHost = findSceneObjectByName("ButtonsHost");
    if (buttonsHost) {
      expect(buttonsHost.enabled).toBe(true);
    }

    // Ring progress should say "Ring 1 of 6" before Ring Done
    const ringProgressLabel = findSceneObjectByName("RingProgress");
    if (ringProgressLabel) {
      const textComp = ringProgressLabel.getComponent("Component.Text") as Text | null;
      if (textComp) {
        expect(textComp.text.includes("1 of 6")).toBe(true);
      }
    }

    // --- Step 2: Click Ring Done ---
    await interactor.tapButton("RingDoneBtn");
    await sleep(600);

    // Ring progress should now say "Ring 2 of 6"
    if (ringProgressLabel) {
      const textComp = ringProgressLabel.getComponent("Component.Text") as Text | null;
      if (textComp) {
        expect(textComp.text.includes("2 of 6")).toBe(true);
      }
    }

    // Color name should now say "Saffron"
    const colorNameLabel = findSceneObjectByName("ColorName");
    if (colorNameLabel) {
      const textComp = colorNameLabel.getComponent("Component.Text") as Text | null;
      if (textComp) {
        expect(textComp.text.includes("Saffron")).toBe(true);
      }
    }

    // --- Step 3: Click Back ---
    await interactor.tapButton("BackBtn");
    await sleep(600);

    // Ring progress should return to "Ring 1 of 6"
    if (ringProgressLabel) {
      const textComp = ringProgressLabel.getComponent("Component.Text") as Text | null;
      if (textComp) {
        expect(textComp.text.includes("1 of 6")).toBe(true);
      }
    }

    // Color name should be "Sindoor red" again
    if (colorNameLabel) {
      const textComp = colorNameLabel.getComponent("Component.Text") as Text | null;
      if (textComp) {
        expect(textComp.text.includes("Sindoor")).toBe(true);
      }
    }
  }
}
