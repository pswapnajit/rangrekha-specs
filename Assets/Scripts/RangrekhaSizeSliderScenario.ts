// RangrekhaSizeSliderScenario.ts
// Scenario 3: SizeSlider
// Before placing, drag slider right → verify label "120 cm".
// Drag slider left → verify label "60 cm".

import { Scenario } from "Leaf.lspkg/Scenarios/scenario/Scenario";
import { expect } from "Leaf.lspkg/Utils/common/Expect";
import { findSceneObjectByName, sleep } from "Leaf.lspkg/Utils/common/Utils";
import { RangrekhaLeafInteractor } from "./RangrekhaLeafInteractor";

@component
export class RangrekhaSizeSliderScenario extends Scenario {
  async run(): Promise<void> {
    await sleep(2000);

    const interactor = new RangrekhaLeafInteractor();

    // --- Verify setup panel is visible (we're in setup phase) ---
    const setupPanel = findSceneObjectByName("SetupPanelHost");
    if (setupPanel) {
      expect(setupPanel.enabled).toBe(true);
    }

    // --- Verify default size label is "90 cm" ---
    const sizeLabel = findSceneObjectByName("SizeLabel");
    if (sizeLabel) {
      const textComp = sizeLabel.getComponent("Component.Text") as Text | null;
      if (textComp) {
        expect(textComp.text.includes("90")).toBe(true);
      }
    }

    // --- Drag slider to the right (toward 120cm) ---
    // The slider is 20cm wide. Dragging +10cm from center should move value
    // from 0.5 toward 1.0, triggering the 120cm option (threshold 0.67).
    await interactor.dragSlider("SizeSlider", 12);
    await sleep(400);

    // Size label should now read "120 cm"
    if (sizeLabel) {
      const textComp = sizeLabel.getComponent("Component.Text") as Text | null;
      if (textComp) {
        expect(textComp.text.includes("120")).toBe(true);
      }
    }

    // --- Drag slider to the left (toward 60cm) ---
    // Drag -18cm (past center) to reach the 60cm threshold (< 0.33).
    await interactor.dragSlider("SizeSlider", -18);
    await sleep(400);

    // Size label should now read "60 cm"
    if (sizeLabel) {
      const textComp = sizeLabel.getComponent("Component.Text") as Text | null;
      if (textComp) {
        expect(textComp.text.includes("60")).toBe(true);
      }
    }
  }
}
