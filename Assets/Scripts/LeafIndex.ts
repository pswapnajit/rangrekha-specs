// LeafIndex.ts
// Registers all Rangrekha LEAF test scenarios with the LEAF framework.
// Scenarios are registered imperatively in onAwake() so they survive lens resets.

import { DefaultScenarioManager } from "Leaf.lspkg/Scenarios/scenario/manager/DefaultLeafScenarioManager";
import { RangrekhaPlaceScenario } from "./RangrekhaPlaceScenario";
import { RangrekhaRingDoneScenario } from "./RangrekhaRingDoneScenario";
import { RangrekhaSizeSliderScenario } from "./RangrekhaSizeSliderScenario";
import { RangrekhaOutOfViewScenario } from "./RangrekhaOutOfViewScenario";
import { RangrekhaFinishScenario } from "./RangrekhaFinishScenario";

@component
export class LeafIndex extends BaseScriptComponent {
  onAwake(): void {
    const manager = DefaultScenarioManager.getInstance();

    const scenarios = [
      { id: "rangrekha-place-verify-ring1",  typename: RangrekhaPlaceScenario.getTypeName() as TypeName<any> },
      { id: "rangrekha-ring-done-and-back",  typename: RangrekhaRingDoneScenario.getTypeName() as TypeName<any> },
      { id: "rangrekha-size-slider",          typename: RangrekhaSizeSliderScenario.getTypeName() as TypeName<any> },
      { id: "rangrekha-out-of-view-arrow",   typename: RangrekhaOutOfViewScenario.getTypeName() as TypeName<any> },
      { id: "rangrekha-finish-celebration",   typename: RangrekhaFinishScenario.getTypeName() as TypeName<any> },
    ];

    for (const s of scenarios) {
      try {
        manager.registerScenario(s);
        print("[LeafIndex] Registered scenario: " + s.id);
      } catch (e) {
        // Already registered from a previous run — safe to ignore
        print("[LeafIndex] Scenario already registered (skipped): " + s.id);
      }
    }
  }
}
