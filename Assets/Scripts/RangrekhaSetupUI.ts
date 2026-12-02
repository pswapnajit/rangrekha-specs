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
import { setLabelText } from "./RangrekhaMaterial";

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
    titleItem.overrideWidth = 26;
    titleItem.flexShrink = 0;
    addContentToElement(titleObj, { text: "Rangrekha", textSize: 64, sizeOverride: new vec2(26, 4) });

    // Subtitle
    const subtitleObj = createChildSceneObjectWithParentLayer("Subtitle", host);
    const subItem = subtitleObj.createComponent(FlexItem.getTypeName()) as FlexItem;
    subItem.overrideHeight = 3;
    subItem.overrideWidth = 26;
    subItem.flexShrink = 0;
    addContentToElement(subtitleObj, { text: "Choose your rangoli size", textSize: 40, sizeOverride: new vec2(26, 3) });

    // Size display label
    this.sizeLabel = createChildSceneObjectWithParentLayer("SizeLabel", host);
    const sizeItem = this.sizeLabel.createComponent(FlexItem.getTypeName()) as FlexItem;
    sizeItem.overrideHeight = 3.5;
    sizeItem.overrideWidth = 26;
    sizeItem.flexShrink = 0;
    addContentToElement(this.sizeLabel, { text: "90 cm", textSize: 52, sizeOverride: new vec2(26, 3.5) });

    // Slider row
    const sliderObj = createChildSceneObjectWithParentLayer("SizeSlider", host);
    const sliderItem = sliderObj.createComponent(FlexItem.getTypeName()) as FlexItem;
    sliderItem.overrideHeight = 4;
    sliderItem.overrideWidth = 22;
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
    addContentToElement(btnObj, { text: "Place here", textSize: 52 });
    this.placeButton.onTriggerUp.add(() => {
      this.onPlace.invoke();
    });

    // Fix (A): IK's MouseInteractor searches for "Physics.ColliderComponent" on the interactable
    // SceneObject, but UIKit's Element creates a plain "ColliderComponent" on a child.  Without a
    // Physics.ColliderComponent the ray-cast probe returns no hits and the mouse trigger never fires.
    // Adding one here (solid, with the button's footprint) lets the mouse click path work while
    // LEAF / PreviewInteractTool (which bypass physics entirely) remain unaffected.
    const physCollider = btnObj.createComponent("Physics.ColliderComponent") as ColliderComponent;
    const boxShape = Shape.createBoxShape();
    boxShape.size = new vec3(20, 4.5, 1);
    physCollider.shape = boxShape;

    col.refreshChildren();
  }

  private updateSizeLabel(): void {
    if (!this.sizeLabel) return;
    const size = this.SIZE_OPTIONS[this.sizeIndex];
    setLabelText(this.sizeLabel, size + " cm");
  }

  /**
   * Position the panel 55 cm ahead of the camera and about 30 degrees below eye level,
   * tilted to face the eye: the user is already looking down at the floor where the
   * rangoli will go, so the panel and the live outline share one view.
   */
  updatePanelPosition(camera: SceneObject): void {
    if (!this.panelHost || !camera) return;
    const cam = camera.getTransform();
    const camPos = cam.getWorldPosition();
    // Lens Studio cameras look along local -Z, so the view direction is -forward.
    const camFwd = cam.forward.uniformScale(-1);
    const flatFwd = new vec3(camFwd.x, 0, camFwd.z).normalize();

    const panelPos = new vec3(
      camPos.x + flatFwd.x * 55,
      camPos.y - 30,
      camPos.z + flatFwd.z * 55
    );
    this.panelHost.getTransform().setWorldPosition(panelPos);

    // UIKit renders on local +Z, so point +Z from the panel back at the eye.
    const toCam = camPos.sub(panelPos).normalize();
    this.panelHost.getTransform().setWorldRotation(quat.lookAt(toCam, new vec3(0, 1, 0)));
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
