// RangrekhaFinishUI.ts
// Owns: "Shubh Deepavali!" finish card with Start Again button.
// Must not: manage game state directly — fires onStartAgain event.

import { Button } from "UIKit.lspkg/Scripts/Components/Button/Button";
import { FlexLayout } from "UIKit.lspkg/Scripts/Components/Layout2D/Flex/FlexLayout";
import { FlexItem } from "UIKit.lspkg/Scripts/Components/Layout2D/Flex/FlexItem";
import { FlexDirection, FlexJustify, FlexAlign } from "UIKit.lspkg/Scripts/Components/Layout2D/Flex/FlexTypes";
import { addContentToElement } from "UIKit.lspkg/Scripts/Components/Content/ElementContentFactory";
import { createChildSceneObjectWithParentLayer } from "UIKit.lspkg/Scripts/Utility/SceneUtilities";
import Event from "InteractionKit.lspkg/Utils/Event";

@component
export class RangrekhaFinishUI extends BaseScriptComponent {
  @input
  @hint("Host SceneObject for the finish card")
  cardHost!: SceneObject;

  public onStartAgain: Event<void> = new Event<void>();

  private startAgainButton: Button | null = null;
  private built = false;
  private visible = false;

  onAwake(): void {
    this.createEvent("OnStartEvent").bind(() => this.onStart());
  }

  private onStart(): void {
    if (!this.cardHost) {
      print("[RangrekhaFinishUI] ERROR: cardHost not wired");
      return;
    }
    if (!this.built) {
      this.buildCard();
      this.built = true;
    }
    // Only hide if show() hasn't been called yet — prevents racing with show() that
    // enabled cardHost (triggering this OnStartEvent) and then getting re-hidden.
    if (!this.visible) {
      this.hide();
    }
  }

  private buildCard(): void {
    const host = this.cardHost;
    const col = host.createComponent(FlexLayout.getTypeName()) as FlexLayout;
    col.direction = FlexDirection.Column;
    col.width = 36;
    col.height = 20;
    col.justifyContent = FlexJustify.SpaceAround;
    col.alignItems = FlexAlign.Center;
    col.rowGap = 2;

    // Festive header
    const headerObj = createChildSceneObjectWithParentLayer("FinishHeader", host);
    const headerItem = headerObj.createComponent(FlexItem.getTypeName()) as FlexItem;
    headerItem.overrideHeight = 6;
    headerItem.overrideWidth = 40;
    headerItem.flexShrink = 0;
    addContentToElement(headerObj, { text: "Shubh Deepavali!", textSize: 120, sizeOverride: new vec2(40, 6) });

    // Sub message
    const subObj = createChildSceneObjectWithParentLayer("FinishSub", host);
    const subItem = subObj.createComponent(FlexItem.getTypeName()) as FlexItem;
    subItem.overrideHeight = 4;
    subItem.overrideWidth = 40;
    subItem.flexShrink = 0;
    addContentToElement(subObj, { text: "Your rangoli is complete!", textSize: 64, sizeOverride: new vec2(40, 4) });

    // Start Again button
    const btnObj = createChildSceneObjectWithParentLayer("StartAgainBtn", host);
    const btnItem = btnObj.createComponent(FlexItem.getTypeName()) as FlexItem;
    btnItem.overrideHeight = 5.5;
    btnItem.overrideWidth = 24;
    btnItem.flexShrink = 0;

    this.startAgainButton = btnObj.createComponent(Button.getTypeName()) as Button;
    this.startAgainButton.setVariant({ theme: "System3", shape: "Capsule", style: "Primary" });
    this.startAgainButton.size = new vec3(24, 5, 1);
    this.startAgainButton.initialize();
    addContentToElement(btnObj, { text: "Start again", textSize: 52 });
    this.startAgainButton.onTriggerUp.add(() => {
      this.onStartAgain.invoke();
    });

    col.refreshChildren();
  }

  show(): void {
    this.visible = true;
    if (!this.cardHost) return;
    // If onStart hasn't fired yet (cardHost was disabled at Lens start), build lazily now.
    if (!this.built) {
      this.buildCard();
      this.built = true;
    }
    this.cardHost.enabled = true;
  }

  hide(): void {
    this.visible = false;
    if (this.cardHost) this.cardHost.enabled = false;
  }
}
