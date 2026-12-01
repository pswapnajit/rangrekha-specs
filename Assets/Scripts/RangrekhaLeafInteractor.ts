// RangrekhaLeafInteractor.ts
// Custom LEAF interactor for Rangrekha scenarios.
// Wraps common taps and drags on named Interactables in the scene.

import { DefaultLeafInteractor } from "Leaf.lspkg/Interactors/interactor/DefaultLeafInteractor";
import { findInteractablesByName } from "Leaf.lspkg/Interactors/InteractableUtils";
import { sleep } from "Leaf.lspkg/Utils/common/Utils";

export class RangrekhaLeafInteractor extends DefaultLeafInteractor {
  /** Tap a named button (Interactable by name). */
  async tapButton(buttonName: string): Promise<void> {
    const matches = findInteractablesByName(buttonName, undefined, true);
    const button = matches[0];
    if (!button) {
      throw new Error(`[RangrekhaLeafInteractor] Button "${buttonName}" not found or not enabled`);
    }
    await this.trigger(button);
    await sleep(300);
  }

  /** Drag a named slider in world-space X direction (positive = rightward increase). */
  async dragSlider(sliderName: string, worldDeltaX: number): Promise<void> {
    const matches = findInteractablesByName(sliderName, undefined, true);
    const slider = matches[0];
    if (!slider) {
      throw new Error(`[RangrekhaLeafInteractor] Slider "${sliderName}" not found or not enabled`);
    }
    await this.drag(slider, new vec3(worldDeltaX, 0, 0), 600);
    await sleep(300);
  }
}
