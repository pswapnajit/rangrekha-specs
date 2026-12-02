// RangrekhaMain.ts
// Owns: lifecycle, state coordination, out-of-view detection, stencil placement.
// Coordinates: RangrekhaState, RangrekhaRingGeometry, RangrekhaDirectionHint,
//              RangrekhaDiya, RangrekhaSetupUI, RangrekhaHUDUI, RangrekhaFinishUI.
// Must not: author UI, build ring meshes directly (delegates to component scripts).

import { RangrekhaState, RING_COUNT, RING_INFOS } from "./RangrekhaState";
import { RangrekhaRingGeometry } from "./RangrekhaRingGeometry";
import { RangrekhaDirectionHint } from "./RangrekhaDirectionHint";
import { RangrekhaDiya } from "./RangrekhaDiya";
import { RangrekhaSetupUI } from "./RangrekhaSetupUI";
import { RangrekhaHUDUI } from "./RangrekhaHUDUI";
import { RangrekhaFinishUI } from "./RangrekhaFinishUI";

@component
export class RangrekhaMain extends BaseScriptComponent {
  // --- References (wired by bootstrap) ---

  @input
  @allowUndefined
  @hint("RangrekhaState component")
  stateComp!: RangrekhaState;

  @input
  @allowUndefined
  @hint("RangrekhaRingGeometry component")
  ringGeometry!: RangrekhaRingGeometry;

  @input
  @allowUndefined
  @hint("RangrekhaDirectionHint component")
  directionHint!: RangrekhaDirectionHint;

  @input
  @allowUndefined
  @hint("RangrekhaDiya component")
  diyas!: RangrekhaDiya;

  @input
  @allowUndefined
  @hint("RangrekhaSetupUI component")
  setupUI!: RangrekhaSetupUI;

  @input
  @allowUndefined
  @hint("RangrekhaHUDUI component")
  hudUI!: RangrekhaHUDUI;

  @input
  @allowUndefined
  @hint("RangrekhaFinishUI component")
  finishUI!: RangrekhaFinishUI;

  @input
  @allowUndefined
  @hint("Camera SceneObject for FOV detection")
  cameraObject!: SceneObject;

  @input
  @allowUndefined
  @hint("Stencil root SceneObject")
  stencilRootObject!: SceneObject;

  // --- Settings ---
  @input
  @hint("Floor Y position in world space (cm)")
  floorY: number = -155;

  // Distance ahead of camera to place / preview the stencil (cm).
  // Not an @input — baked so the inspector stored value cannot revert this change.
  private readonly placementDistanceCm: number = 100;

  // --- Private state ---
  private outOfViewChimePlayed: boolean = false;
  private lastChimeTime: number = 0;
  private readonly OUT_OF_VIEW_DOT_THRESHOLD = 0.77; // cos(~40 degrees): Specs FOV is narrow, so anything >40° off-centre counts as out of view
  private readonly CHIME_COOLDOWN = 3.0; // seconds between bell chimes for OOV

  onAwake(): void {
    this.createEvent("OnStartEvent").bind(() => this.onStart());
    this.createEvent("UpdateEvent").bind(() => this.onUpdate());
  }

  private onStart(): void {
    // Discover components that might not be wired
    if (!this.stateComp) {
      this.stateComp = this.getSceneObject().getComponent(RangrekhaState.getTypeName()) as RangrekhaState;
    }

    if (!this.stateComp) {
      print("[RangrekhaMain] FATAL: RangrekhaState not found");
      return;
    }

    // Auto-compute floor Y from camera if the inspector still has an old value
    // (floor is ~155 cm below eye level in the Specs preview room)
    if (this.cameraObject) {
      const camY = this.cameraObject.getTransform().getWorldPosition().y;
      this.floorY = camY - 155;
    }

    this.stateComp.reset();

    // Wire UI events
    if (this.setupUI) {
      this.setupUI.onPlace.add(() => this.onPlace());
      this.setupUI.onSizeChange.add((diameter: number) => this.onSizeChange(diameter));
    }

    if (this.hudUI) {
      this.hudUI.onRingDone.add(() => this.onRingDone());
      this.hudUI.onBack.add(() => this.onBack());
    }

    if (this.finishUI) {
      this.finishUI.onStartAgain.add(() => this.onStartAgain());
    }

    // Setup ring geometry at default size
    this.setupRings(this.stateComp.diameter);

    // Setup diyas
    if (this.diyas && this.stencilRootObject) {
      const outerRadius = (this.stateComp.diameter / 2) * 0.95;
      this.diyas.setup(outerRadius);
    }

    // Setup direction hint
    if (this.directionHint) {
      this.directionHint.setup();
    }

    // Initial UI state: show setup panel only
    this.enterSetupPhase();
  }

  private onUpdate(): void {
    if (!this.stateComp) return;

    // Out-of-view detection (only when stencil is placed and active)
    if (this.stateComp.phase === "active" || this.stateComp.phase === "finished") {
      this.checkOutOfView();
    }
  }

  private checkOutOfView(): void {
    if (!this.cameraObject || !this.stencilRootObject) return;
    if (!this.hudUI) return;

    const camTransform = this.cameraObject.getTransform();
    const camPos = camTransform.getWorldPosition();
    const stencilPos = this.stencilRootObject.getTransform().getWorldPosition();

    const toStencil = stencilPos.sub(camPos).normalize();
    const camForward = camTransform.forward.uniformScale(-1); // camera looks along -Z

    const dot = toStencil.dot(camForward);

    const now = getTime();
    if (dot < this.OUT_OF_VIEW_DOT_THRESHOLD) {
      // Stencil is out of view
      this.hudUI.showArrow(toStencil, camTransform);

      // Play chime if cooldown has passed
      if (now - this.lastChimeTime > this.CHIME_COOLDOWN) {
        this.lastChimeTime = now;
        // Chime is handled via audio component on this object if wired
        // For now we log it; audio wiring added in bootstrap
        print("[Rangrekha] Out of view — bell chime");
      }
    } else {
      this.hudUI.hideArrow();
    }
  }

  private setupRings(diameter: number): void {
    if (!this.ringGeometry) return;
    this.ringGeometry.buildRings(diameter);
    this.ringGeometry.updateRingVisuals(0, new Array(RING_COUNT).fill(false));
  }

  private enterSetupPhase(): void {
    if (this.setupUI) this.setupUI.show();
    // Fix (B): position panel ahead of and slightly below the camera on each show
    if (this.setupUI && this.cameraObject) this.setupUI.updatePanelPosition(this.cameraObject);
    if (this.hudUI) this.hudUI.hideAll();
    if (this.finishUI) this.finishUI.hide();

    // Show faint stencil outline preview
    if (this.stencilRootObject) {
      this.stencilRootObject.enabled = true;
    }
    this.updateStencilPreviewPosition();
  }

  private updateStencilPreviewPosition(): void {
    if (!this.stencilRootObject || !this.cameraObject) return;

    const cam = this.cameraObject.getTransform();
    const camPos = cam.getWorldPosition();
    // Lens Studio cameras look along local -Z, so the view direction is -forward.
    const camForward = cam.forward.uniformScale(-1);

    // Place stencil flat ahead on floor
    const flatForward = new vec3(camForward.x, 0, camForward.z).normalize();
    const stencilPos = new vec3(
      camPos.x + flatForward.x * this.placementDistanceCm,
      this.floorY,
      camPos.z + flatForward.z * this.placementDistanceCm
    );

    this.stencilRootObject.getTransform().setWorldPosition(stencilPos);
    // Flat on floor — no rotation needed (default is flat)
  }

  /**
   * Anchor the HUD (Ring done / Back + colour chip) at the stencil's near edge at knee
   * height, tilted up toward the user, and the finish card above the far edge.
   */
  private layoutAroundStencil(): void {
    if (!this.stencilRootObject || !this.cameraObject || !this.stateComp) return;
    const cam = this.cameraObject.getTransform();
    const camPos = cam.getWorldPosition();
    const view = cam.forward.uniformScale(-1);
    const flat = new vec3(view.x, 0, view.z).normalize();
    const toCam = flat.uniformScale(-1);
    const center = this.stencilRootObject.getTransform().getWorldPosition();
    const radius = this.stateComp.diameter / 2;
    const yaw = quat.lookAt(toCam, vec3.up());

    if (this.hudUI) {
      // The HUD hosts (chip, buttons, arrow) are children of the RangrekhaHUD root.
      const hudRoot = this.hudUI.buttonsHost ? this.hudUI.buttonsHost.getParent() : null;
      if (!hudRoot) return;
      // The chip and button hosts already carry their own upward tilt, so only yaw here.
      const rot = yaw;
      // Buttons live at local (0,-60,0) and the chip at (-15,-60,0) under the HUD root.
      // Front-right of the stencil so the controls never cover the design.
      const right = new vec3(-flat.z, 0, flat.x);
      const target = new vec3(
        center.x + toCam.x * (radius + 5) + right.x * (radius * 0.6),
        this.floorY + 40,
        center.z + toCam.z * (radius + 5) + right.z * (radius * 0.6)
      );
      const offset = rot.multiplyVec3(new vec3(0, -60, 0));
      hudRoot.getTransform().setWorldRotation(rot);
      hudRoot.getTransform().setWorldPosition(target.sub(offset));
      // Chip sits just above the buttons so both are visible together.
      if (this.hudUI.chipHost) this.hudUI.chipHost.getTransform().setLocalPosition(new vec3(0, -49, 0));
    }

    if (this.finishUI && this.finishUI.cardHost) {
      const card = this.finishUI.cardHost.getTransform();
      card.setWorldPosition(new vec3(
        center.x + flat.x * (radius * 0.2),
        this.floorY + 45,
        center.z + flat.z * (radius * 0.2)
      ));
      card.setWorldRotation(yaw.multiply(quat.fromEulerAngles(-25 * Math.PI / 180, 0, 0)));
    }
  }

  private onPlace(): void {
    if (!this.stateComp) return;

    // Freeze stencil position
    this.updateStencilPreviewPosition();
    this.layoutAroundStencil();
    this.stateComp.place();

    // Update ring visuals to show ring 1 glowing
    if (this.ringGeometry) {
      this.ringGeometry.updateRingVisuals(0, this.stateComp.completedRings);
    }

    // Start direction hint on ring 0
    if (this.directionHint && this.stencilRootObject) {
      const radius = this.ringGeometry
        ? this.ringGeometry.getRingWorldRadius(0, this.stateComp.diameter)
        : 10;
      this.directionHint.startHint(0, radius);
    }

    // Hide setup, show HUD
    if (this.setupUI) this.setupUI.hide();
    if (this.hudUI) {
      this.hudUI.showAll();
      this.hudUI.setRingInfo(RING_INFOS[0].name, 0, RING_COUNT, RING_INFOS[0].color);
    }

    // Update diyas position
    if (this.diyas) {
      const outerRadius = (this.stateComp.diameter / 2) * 0.95;
      this.diyas.setup(outerRadius);
    }
  }

  private onSizeChange(diameter: number): void {
    if (!this.stateComp) return;
    this.stateComp.diameter = diameter;
    this.setupRings(diameter);
    this.updateStencilPreviewPosition();
    print("[Rangrekha] Size changed to " + diameter + " cm");
  }

  private onRingDone(): void {
    if (!this.stateComp) return;
    print("[Rangrekha] Ring done pressed (ring " + (this.stateComp.currentRing + 1) + ")");
    if (this.stateComp.phase !== "active") return;

    const prevRing = this.stateComp.currentRing;
    const advanced = this.stateComp.advance();
    if (!advanced) return;

    if (this.ringGeometry) {
      this.ringGeometry.updateRingVisuals(this.stateComp.currentRing, this.stateComp.completedRings);
    }

    if (this.stateComp.isFinished()) {
      this.onFinished();
    } else {
      const newRing = this.stateComp.currentRing;
      if (this.directionHint && this.stencilRootObject) {
        const radius = this.ringGeometry
          ? this.ringGeometry.getRingWorldRadius(newRing, this.stateComp.diameter)
          : 10;
        this.directionHint.startHint(newRing, radius);
      }
      if (this.hudUI) {
        this.hudUI.setRingInfo(RING_INFOS[newRing].name, newRing, RING_COUNT, RING_INFOS[newRing].color);
      }
    }
  }

  private onBack(): void {
    if (!this.stateComp) return;
    if (this.stateComp.currentRing <= 0) return;

    this.stateComp.back();

    if (this.ringGeometry) {
      this.ringGeometry.updateRingVisuals(this.stateComp.currentRing, this.stateComp.completedRings);
    }

    const ring = this.stateComp.currentRing;
    if (this.directionHint && this.stencilRootObject) {
      const radius = this.ringGeometry
        ? this.ringGeometry.getRingWorldRadius(ring, this.stateComp.diameter)
        : 10;
      this.directionHint.startHint(ring, radius);
    }
    if (this.hudUI) {
      this.hudUI.setRingInfo(RING_INFOS[ring].name, ring, RING_COUNT, RING_INFOS[ring].color);
    }
  }

  private onFinished(): void {
    // Hide buttons during celebration
    if (this.hudUI) {
      this.hudUI.hideButtons();
      // Keep chip to show last ring colour
    }
    if (this.directionHint) {
      this.directionHint.stopHint();
    }

    // Light diyas one by one with chimes
    if (this.diyas) {
      this.diyas.lightAll(() => {
        // Show Shubh Deepavali card after all diyas lit
        if (this.finishUI) this.finishUI.show();
        if (this.hudUI) this.hudUI.hideChip();
      });
    } else {
      // No diyas — show card immediately
      const delay = this.createEvent("DelayedCallbackEvent");
      delay.bind(() => {
        if (this.finishUI) this.finishUI.show();
      });
      delay.reset(1.0);
    }
  }

  private onStartAgain(): void {
    if (!this.stateComp) return;
    this.stateComp.reset();

    if (this.finishUI) this.finishUI.hide();
    if (this.diyas) this.diyas.reset();
    if (this.ringGeometry) {
      this.ringGeometry.buildRings(this.stateComp.diameter);
      this.ringGeometry.updateRingVisuals(0, new Array(RING_COUNT).fill(false));
    }
    if (this.diyas && this.stencilRootObject) {
      const outerRadius = (this.stateComp.diameter / 2) * 0.95;
      this.diyas.setup(outerRadius);
    }

    this.enterSetupPhase();
  }
}
