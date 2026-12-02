// RangrekhaDirectionHint.ts
// Owns: animated glowing dash that travels along the current ring's path every 2s.
// Must not: manage state, touch UI.

import { RING_INFOS } from "./RangrekhaState";
import { attachUnlitMaterial, setRmvColor } from "./RangrekhaMaterial";

function buildDashRMV(parent: SceneObject): RenderMeshVisual {
  const layout = [
    { name: "position", components: 3 },
    { name: "normal",   components: 3, normalized: true },
    { name: "color",    components: 4 },
  ];
  const builder = new MeshBuilder(layout);
  builder.topology = MeshTopology.Triangles;
  builder.indexType = MeshIndexType.UInt16;

  const dashLength = 4.0;
  const dashWidth = 0.6;
  const half = dashLength / 2;
  const hw = dashWidth / 2;

  // Flat quad in XZ plane, normal = +Y
  builder.appendVerticesInterleaved([
    -hw, 0, -half,  0, 1, 0,  1, 1, 0.5, 1,
     hw, 0, -half,  0, 1, 0,  1, 1, 0.5, 1,
     hw, 0,  half,  0, 1, 0,  1, 1, 0.5, 1,
    -hw, 0,  half,  0, 1, 0,  1, 1, 0.5, 1,
  ]);
  builder.appendIndices([0, 2, 1,  0, 3, 2]);

  const rmv = parent.createComponent("Component.RenderMeshVisual") as RenderMeshVisual;
  attachUnlitMaterial(rmv);
  rmv.mesh = builder.getMesh();
  builder.updateMesh();
  return rmv;
}

@component
export class RangrekhaDirectionHint extends BaseScriptComponent {
  @input
  @hint("Root object to attach the hint dash to")
  hintRoot!: SceneObject;

  private dashObj: SceneObject | null = null;
  private dashRMV: RenderMeshVisual | null = null;

  private currentRing: number = 0;
  private currentRadius: number = 20;
  private animTime: number = 0;
  private readonly CYCLE_DURATION = 2.0;
  private active: boolean = false;

  onAwake(): void {
    this.createEvent("UpdateEvent").bind(() => this.onUpdate());
  }

  setup(): void {
    if (!isNull(this.dashObj) && this.dashObj) {
      this.dashObj.destroy();
    }
    this.dashObj = global.scene.createSceneObject("DirectionHint");
    this.dashObj.setParent(this.hintRoot);
      this.dashObj.layer = this.hintRoot.layer;
    this.dashObj.getTransform().setLocalPosition(new vec3(0, 0.3, 0));
    this.dashRMV = buildDashRMV(this.dashObj);
    this.dashObj.enabled = false;
    this.active = false;
  }

  startHint(ringIndex: number, radiusCm: number): void {
    this.currentRing = ringIndex;
    this.currentRadius = radiusCm;
    this.animTime = 0;
    this.active = true;
    if (this.dashObj) this.dashObj.enabled = true;

    // Colour the dash to ring colour + brightened
    if (this.dashRMV) {
      const info = RING_INFOS[ringIndex];
      setRmvColor(this.dashRMV, new vec4(
          Math.min(1, info.color.x + 0.3),
          Math.min(1, info.color.y + 0.3),
          Math.min(1, info.color.z + 0.3),
          1.0
        ));
    }
  }

  stopHint(): void {
    this.active = false;
    if (this.dashObj) this.dashObj.enabled = false;
  }

  private onUpdate(): void {
    if (!this.active || !this.dashObj || isNull(this.dashObj)) return;
    if (!this.hintRoot || isNull(this.hintRoot)) return;

    this.animTime += getDeltaTime();
    const t = (this.animTime % this.CYCLE_DURATION) / this.CYCLE_DURATION;
    const angle = t * Math.PI * 2;

    const parentPos = this.hintRoot.getTransform().getWorldPosition();
    const x = parentPos.x + this.currentRadius * Math.cos(angle);
    const z = parentPos.z + this.currentRadius * Math.sin(angle);
    const y = parentPos.y + 0.3;

    this.dashObj.getTransform().setWorldPosition(new vec3(x, y, z));

    // Orient tangentially
    const tangentAngle = angle + Math.PI / 2;
    this.dashObj.getTransform().setLocalRotation(
      quat.fromEulerAngles(0, -(tangentAngle * 180 / Math.PI), 0)
    );

    // Pulse brightness
    const brightness = 0.7 + 0.3 * Math.sin(this.animTime * 8);
    if (this.dashRMV) {
      const info = RING_INFOS[this.currentRing];
      setRmvColor(this.dashRMV, new vec4(
          Math.min(1, info.color.x + 0.3) * brightness,
          Math.min(1, info.color.y + 0.3) * brightness,
          Math.min(1, info.color.z + 0.3) * brightness,
          1.0
        ));
    }
  }
}
