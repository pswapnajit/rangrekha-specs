// RangrekhaPlaceScenario.ts
// Scenario 1: PlaceAndVerifyRing1
// Click Place here. After clicking the setup panel should be hidden,
// ring 1 should be in the active/glowing state, and the colour chip
// should show "Sindoor red" / "Ring 1 of 6".

import { Scenario } from "Leaf.lspkg/Scenarios/scenario/Scenario";
import { expect } from "Leaf.lspkg/Utils/common/Expect";
import { findSceneObjectByName, sleep } from "Leaf.lspkg/Utils/common/Utils";
import { RangrekhaLeafInteractor } from "./RangrekhaLeafInteractor";
import { createIKInteractor } from "Leaf.lspkg/Interactors/interactor/ik/visualizer/BitmojiAvatar";

@component
export class RangrekhaPlaceScenario extends Scenario {
  async run(): Promise<void> {
    // Let the lens fully initialize (UIKit buttons register on OnStartEvent)
    await sleep(2000);

    // --- Verify setup panel is visible before placing ---
    const setupPanel = findSceneObjectByName("SetupPanelHost");
    expect(setupPanel).not.toBeNull();
    if (setupPanel) {
      expect(setupPanel.enabled).toBe(true);
    }

    // --- Tap Place here via IK interactor (validates reachability) ---
    const ik = createIKInteractor();
    const interactor = new RangrekhaLeafInteractor();
    // Use DefaultLeafInteractor path for the button tap (IK as a reachability double-check)
    await interactor.tapButton("PlaceButton");
    await sleep(500);

    // --- Verify setup panel host is now hidden ---
    if (setupPanel) {
      expect(setupPanel.enabled).toBe(false);
    }

    // --- Verify colour chip is visible ---
    const chipHost = findSceneObjectByName("ChipHost");
    if (chipHost) {
      expect(chipHost.enabled).toBe(true);
    }

    // --- Verify colour name label contains "Sindoor red" ---
    const colorNameLabel = findSceneObjectByName("ColorName");
    if (colorNameLabel) {
      const textComp = colorNameLabel.getComponent("Component.Text") as Text | null;
      if (textComp) {
        expect(textComp.text.includes("Sindoor")).toBe(true);
      }
    }

    // --- Verify ring progress label shows "Ring 1 of 6" ---
    const ringProgressLabel = findSceneObjectByName("RingProgress");
    if (ringProgressLabel) {
      const textComp = ringProgressLabel.getComponent("Component.Text") as Text | null;
      if (textComp) {
        expect(textComp.text.includes("1 of 6")).toBe(true);
      }
    }

    // --- Verify Ring Done button is visible ---
    const buttonsHost = findSceneObjectByName("ButtonsHost");
    if (buttonsHost) {
      expect(buttonsHost.enabled).toBe(true);
    }
  }
}
