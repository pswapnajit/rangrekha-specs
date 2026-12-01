// RangrekhaSetupUI.ts
// Owns: Setup panel (before placing) — size slider, stencil outline preview, "Place here" button.
// Built with UIKit 4.0 primitives.
// Must not: manage game state directly — fires events, reads @input from main.

import { Button } from "UIKit.lspkg/Scripts/Components/Button/Button";
import { Slider } from "UIKit.lspkg/Scripts/Components/Slider/Slider";
import { FlexLayout } from "UIKit.lspkg/Scripts/Components/Layout2D/Flex/FlexLayout";
import { FlexItem } from "UIKit.lspkg/Scripts/Components/Layout2D/Flex/FlexItem";
import { FlexDirection, FlexJustify, FlexAlign } from "UIKit.lspkg/Scripts/Components/Layout2D/Flex/FlexTypes";
import { addContentToElement } from "UIKit.lspkg/Scripts/Components/Content/ElementContentFactory";
import { createChildSceneObjectWithParentLayer } from "UIKit.lspkg/Scripts/Utility/SceneUtilities";
import Event from "InteractionKit.lspkg/Utils/Event";

@component
export class RangrekhaSetupUI extends BaseScriptComponent {
  @input
  @hint("Host SceneObject for the setup panel")
  panelHost!: SceneObject;

  // Emitted when user pinches Place here
  public onPlace: Event<void> = new Event<void>();
  // Emitted when size changes: payload is diameter in cm (60 | 90 | 120)
  public onSizeChange: Event<number> = new Event<number>();

  // Current size index (0=60cm, 1=90cm, 2=120cm)
  private sizeIndex: number = 1; // default 90cm
  private readonly SIZE_OPTIONS = [60, 90, 120];

  private sizeLabel: SceneObject | null = null;
  private placeButton: Button | null = null;
  private slider: Slider | null = null;

  onAwake(): void {
    this.createEvent("OnStartEvent").bind(() => this.onStart());
  }

  private onStart(): void {
    if (!this.panelHost) {
      print("[RangrekhaSetupUI] ERROR: panelHost not wired");
      return;
    }
    this.buildPanel();
  }

  private buildPanel(): void {
    const host = this.panelHost;

    // Top-level flex column
    const col = host.createComponent(FlexLayout.getTypeName()) as FlexLayout;
    col.direction = FlexDirection.Column;
    col.width = 28;
    col.height = 20;
    col.justifyContent = FlexJustify.SpaceAround;
    col.alignItems = FlexAlign.Center;
    col.rowGap = 1.5;

    // Title row
    const titleObj = createChildSceneObjectWithParentLayer("Title", host);
    const titleItem = titleObj.createComponent(FlexItem.getTypeName()) as FlexItem;
    titleItem.overrideHeight = 4;
    titleItem.flexShrink = 0;
    addContentToElement(titleObj, { text: "Rangrekha", textSize: 42 });

    // Subtitle
    const subtitleObj = createChildSceneObjectWithParentLayer("Subtitle", host);
    const subItem = subtitleObj.createComponent(FlexItem.getTypeName()) as FlexItem;
    subItem.overrideHeight = 3;
    subItem.flexShrink = 0;
    addContentToElement(subtitleObj, { text: "Choose your rangoli size", textSize: 28 });

    // Size display label
    this.sizeLabel = createChildSceneObjectWithParentLayer("SizeLabel", host);
    const sizeItem = this.sizeLabel.createComponent(FlexItem.getTypeName()) as FlexItem;
    sizeItem.overrideHeight = 3.5;
    sizeItem.flexShrink = 0;
    addContentToElement(this.sizeLabel, { text: "90 cm", textSize: 36 });

    // Slider row
    const sliderObj = createChildSceneObjectWithParentLayer("SizeSlider", host);
    const sliderItem = sliderObj.createComponent(FlexItem.getTypeName()) as FlexItem;
    sliderItem.overrideHeight = 4;
    sliderItem.flexShrink = 0;

    this.slider = sliderObj.createComponent(Slider.getTypeName()) as Slider;
    // Size must be set before initialize per UIKit 4.0 rules
    this.slider.size = new vec3(20, 3, 1);
    // Slider range is 0-1 by default; set initial value to 0.5 (90cm = middle option)
    this.slider.initialize();
    this.slider.currentValue = 0.5;
    this.slider.onValueChange.add((val: number) => {
      this.sizeIndex = val < 0.33 ? 0 : val < 0.67 ? 1 : 2;
      this.updateSizeLabel();
      this.onSizeChange.invoke(this.SIZE_OPTIONS[this.sizeIndex]);
    });

    // Place here button
    const btnObj = createChildSceneObjectWithParentLayer("PlaceButton", host);
    const btnItem = btnObj.createComponent(FlexItem.getTypeName()) as FlexItem;
    btnItem.overrideHeight = 5;
    btnItem.flexShrink = 0;

    this.placeButton = btnObj.createComponent(Button.getTypeName()) as Button;
    this.placeButton.setVariant({ theme: "System3", shape: "Capsule", style: "Primary" });
    this.placeButton.size = new vec3(20, 4.5, 1);
    this.placeButton.initialize();
    addContentToElement(btnObj, { text: "Place here", textSize: 36 });
    this.placeButton.onTriggerUp.add(() => {
      this.onPlace.invoke();
    });

    col.refreshChildren();
  }

  private updateSizeLabel(): void {
    if (!this.sizeLabel) return;
    const size = this.SIZE_OPTIONS[this.sizeIndex];
    addContentToElement(this.sizeLabel, { text: size + " cm", textSize: 36 });
  }

  show(): void {
    if (this.panelHost) this.panelHost.enabled = true;
  }

  hide(): void {
    if (this.panelHost) this.panelHost.enabled = false;
  }

  getDiameter(): number {
    return this.SIZE_OPTIONS[this.sizeIndex];
  }
}
