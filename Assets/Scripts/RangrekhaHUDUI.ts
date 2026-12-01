// RangrekhaHUDUI.ts
// Owns: Colour chip (ring name + ring N of 6) + action buttons (Ring done / Back).
// Also owns out-of-view arrow.
// Must not: manage game state directly — fires events.

import { Button } from "UIKit.lspkg/Scripts/Components/Button/Button";
import { FlexLayout } from "UIKit.lspkg/Scripts/Components/Layout2D/Flex/FlexLayout";
import { FlexItem } from "UIKit.lspkg/Scripts/Components/Layout2D/Flex/FlexItem";
import { FlexDirection, FlexJustify, FlexAlign } from "UIKit.lspkg/Scripts/Components/Layout2D/Flex/FlexTypes";
import { addContentToElement } from "UIKit.lspkg/Scripts/Components/Content/ElementContentFactory";
import { createChildSceneObjectWithParentLayer } from "UIKit.lspkg/Scripts/Utility/SceneUtilities";
import Event from "InteractionKit.lspkg/Utils/Event";

function buildArrowRMV(parent: SceneObject): RenderMeshVisual {
  const layout = [
    { name: "position", components: 3 },
    { name: "normal",   components: 3, normalized: true },
    { name: "color",    components: 4 },
  ];
  const builder = new MeshBuilder(layout);
  builder.topology = MeshTopology.Triangles;
  builder.indexType = MeshIndexType.UInt16;

  // Arrow in XZ plane pointing toward +Z, tip at origin
  builder.appendVerticesInterleaved([
     0,    0,  3,   0, 1, 0,  1, 1, 0.3, 1,  // tip
    -1.5,  0, -1,   0, 1, 0,  1, 1, 0.3, 1,  // left base
     1.5,  0, -1,   0, 1, 0,  1, 1, 0.3, 1,  // right base
  ]);
  builder.appendIndices([0, 2, 1]);

  const rmv = parent.createComponent("Component.RenderMeshVisual") as RenderMeshVisual;
  rmv.mesh = builder.getMesh();
  return rmv;
}

@component
export class RangrekhaHUDUI extends BaseScriptComponent {
  @input
  @hint("Host for the colour chip card")
  chipHost!: SceneObject;

  @input
  @hint("Host for Ring Done and Back buttons")
  buttonsHost!: SceneObject;

  @input
  @hint("Host for the out-of-view arrow indicator")
  arrowHost!: SceneObject;

  // Events
  public onRingDone: Event<void> = new Event<void>();
  public onBack: Event<void> = new Event<void>();

  private colorNameLabel: SceneObject | null = null;
  private ringProgressLabel: SceneObject | null = null;
  private chipShrinkTimer: number = 0;
  private chipShrunk: boolean = false;
  private arrowRMV: RenderMeshVisual | null = null;

  onAwake(): void {
    this.createEvent("OnStartEvent").bind(() => this.onStart());
    this.createEvent("UpdateEvent").bind(() => this.onUpdate());
  }

  private onStart(): void {
    if (!this.chipHost) {
      print("[RangrekhaHUDUI] ERROR: chipHost not wired");
      return;
    }
    this.buildChip();
    this.buildButtons();
    this.buildArrow();
  }

  private buildChip(): void {
    const host = this.chipHost;
    const col = host.createComponent(FlexLayout.getTypeName()) as FlexLayout;
    col.direction = FlexDirection.Column;
    col.width = 14;
    col.height = 6;
    col.justifyContent = FlexJustify.SpaceAround;
    col.alignItems = FlexAlign.Center;
    col.rowGap = 0.5;

    this.colorNameLabel = createChildSceneObjectWithParentLayer("ColorName", host);
    const nameItem = this.colorNameLabel.createComponent(FlexItem.getTypeName()) as FlexItem;
    nameItem.overrideHeight = 2.5;
    nameItem.flexShrink = 0;
    addContentToElement(this.colorNameLabel, { text: "Sindoor red", textSize: 32 });

    this.ringProgressLabel = createChildSceneObjectWithParentLayer("RingProgress", host);
    const progItem = this.ringProgressLabel.createComponent(FlexItem.getTypeName()) as FlexItem;
    progItem.overrideHeight = 2;
    progItem.flexShrink = 0;
    addContentToElement(this.ringProgressLabel, { text: "Ring 1 of 6", textSize: 26 });

    col.refreshChildren();
  }

  private buildButtons(): void {
    if (!this.buttonsHost) return;
    const host = this.buttonsHost;
    const row = host.createComponent(FlexLayout.getTypeName()) as FlexLayout;
    row.direction = FlexDirection.Row;
    row.width = 30;
    row.height = 8;
    row.justifyContent = FlexJustify.Center;
    row.alignItems = FlexAlign.Center;
    row.columnGap = 4;

    // Ring Done button (16cm)
    const doneObj = createChildSceneObjectWithParentLayer("RingDoneBtn", host);
    const doneItem = doneObj.createComponent(FlexItem.getTypeName()) as FlexItem;
    doneItem.overrideWidth = 16;
    doneItem.overrideHeight = 7;
    doneItem.flexShrink = 0;

    const ringDoneButton = doneObj.createComponent(Button.getTypeName()) as Button;
    ringDoneButton.setVariant({ theme: "System3", shape: "Round", style: "Primary" });
    ringDoneButton.size = new vec3(16, 7, 1);
    ringDoneButton.initialize();
    addContentToElement(doneObj, { text: "Ring done", textSize: 32 });
    ringDoneButton.onTriggerUp.add(() => {
      this.onRingDone.invoke();
    });

    // Back button (10cm)
    const backObj = createChildSceneObjectWithParentLayer("BackBtn", host);
    const backItem = backObj.createComponent(FlexItem.getTypeName()) as FlexItem;
    backItem.overrideWidth = 10;
    backItem.overrideHeight = 5;
    backItem.flexShrink = 0;

    const backButton = backObj.createComponent(Button.getTypeName()) as Button;
    backButton.setVariant({ theme: "System3", shape: "Round", style: "Ghost" });
    backButton.size = new vec3(10, 5, 1);
    backButton.initialize();
    addContentToElement(backObj, { text: "Back", textSize: 28 });
    backButton.onTriggerUp.add(() => {
      this.onBack.invoke();
    });

    row.refreshChildren();
  }

  private buildArrow(): void {
    if (!this.arrowHost) return;
    this.arrowRMV = buildArrowRMV(this.arrowHost);
    this.arrowHost.enabled = false;
  }

  private onUpdate(): void {
    // Chip shrink tween: start shrinking after 3s, over 0.5s
    if (this.chipHost && this.chipHost.enabled && !this.chipShrunk) {
      this.chipShrinkTimer += getDeltaTime();
      if (this.chipShrinkTimer > 3.0) {
        const shrinkProgress = Math.min((this.chipShrinkTimer - 3.0) / 0.5, 1.0);
        const scale = 1.0 - shrinkProgress * 0.6;
        this.chipHost.getTransform().setLocalScale(new vec3(scale, scale, 1));
        if (shrinkProgress >= 1.0) {
          this.chipShrunk = true;
        }
      }
    }
  }

  setRingInfo(ringName: string, ringIndex: number, totalRings: number): void {
    if (this.colorNameLabel) {
      addContentToElement(this.colorNameLabel, { text: ringName, textSize: 32 });
    }
    if (this.ringProgressLabel) {
      addContentToElement(this.ringProgressLabel, {
        text: "Ring " + (ringIndex + 1) + " of " + totalRings,
        textSize: 26
      });
    }
    // Reset chip to full size for 3s
    this.chipShrinkTimer = 0;
    this.chipShrunk = false;
    if (this.chipHost) {
      this.chipHost.getTransform().setLocalScale(new vec3(1, 1, 1));
    }
  }

  showArrow(direction: vec3): void {
    if (!this.arrowHost) return;
    this.arrowHost.enabled = true;
    // Rotate arrow to point toward stencil (yaw in XZ plane)
    const angle = Math.atan2(direction.x, direction.z);
    this.arrowHost.getTransform().setLocalRotation(
      quat.fromEulerAngles(0, angle * 180 / Math.PI, 0)
    );
  }

  hideArrow(): void {
    if (this.arrowHost) this.arrowHost.enabled = false;
  }

  showButtons(): void {
    if (this.buttonsHost) this.buttonsHost.enabled = true;
  }

  hideButtons(): void {
    if (this.buttonsHost) this.buttonsHost.enabled = false;
  }

  showChip(): void {
    if (this.chipHost) this.chipHost.enabled = true;
  }

  hideChip(): void {
    if (this.chipHost) this.chipHost.enabled = false;
  }

  showAll(): void {
    this.showButtons();
    this.showChip();
  }

  hideAll(): void {
    this.hideButtons();
    this.hideChip();
    this.hideArrow();
  }
}
