// RangrekhaDiya.ts
// Owns: 8 diya flame visuals around outer ring rim, light one-by-one on finish.
// Must not: manage state, touch UI.
import { attachUnlitMaterial, setRmvColor } from "./RangrekhaMaterial";

function buildFlatMesh(parent: SceneObject, pts: number[][], color: vec4): RenderMeshVisual {
  // Fan-triangulated polygon in the XY plane (faces +Z); the material is two-sided.
  const layout = [
    { name: "position", components: 3 },
    { name: "normal",   components: 3, normalized: true },
    { name: "color",    components: 4 },
  ];
  const builder = new MeshBuilder(layout);
  builder.topology = MeshTopology.Triangles;
  builder.indexType = MeshIndexType.UInt16;
  let cx = 0, cy = 0;
  for (const p of pts) { cx += p[0]; cy += p[1]; }
  cx /= pts.length; cy /= pts.length;
  const verts: number[] = [cx, cy, 0, 0, 0, 1, 1, 1, 1, 1];
  for (const p of pts) verts.push(p[0], p[1], 0, 0, 0, 1, 1, 1, 1, 1);
  const idx: number[] = [];
  for (let i = 0; i < pts.length; i++) idx.push(0, 1 + i, 1 + ((i + 1) % pts.length));
  builder.appendVerticesInterleaved(verts);
  builder.appendIndices(idx);
  const rmv = parent.createComponent("Component.RenderMeshVisual") as RenderMeshVisual;
  attachUnlitMaterial(rmv, color);
  rmv.mesh = builder.getMesh();
  builder.updateMesh();
  return rmv;
}

// A clay diya: a terracotta bowl with a teardrop flame on top. Returns the flame visual.
function buildFlameRMV(parent: SceneObject): RenderMeshVisual {
  const bowl: number[][] = [];
  for (let i = 0; i <= 16; i++) {
    const a = Math.PI + (i / 16) * Math.PI; // lower half ellipse
    bowl.push([3.2 * Math.cos(a), 1.6 * Math.sin(a) + 1.6]);
  }
  buildFlatMesh(parent, bowl, new vec4(0.85, 0.42, 0.18, 1));
  const flame: number[][] = [];
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const h = (1 - Math.cos(a)) / 2; // 0 at the base, 1 at the tip
    flame.push([1.4 * Math.sin(a) * Math.pow(1 - h, 0.6), 1.4 + 4.6 * h]);
  }
  return buildFlatMesh(parent, flame, new vec4(1.0, 0.8, 0.2, 1));
}

@component
export class RangrekhaDiya extends BaseScriptComponent {
  @input
  @hint("Parent SceneObject for all diya lights")
  diyaRoot!: SceneObject;

  private diyaObjects: SceneObject[] = [];
  private diyaRMVs: RenderMeshVisual[] = [];
  private litCount: number = 0;
  private onAllLit: (() => void) | null = null;

  private readonly DIYA_COUNT = 8;

  onAwake(): void {
    // Billboard every diya toward the camera so the lamps read from any side.
    this.createEvent("UpdateEvent").bind(() => {
      const camObj = this.findCamera();
      if (!camObj) return;
      const camPos = camObj.getTransform().getWorldPosition();
      for (const d of this.diyaObjects) {
        if (isNull(d) || !d.enabled) continue;
        const t = d.getTransform();
        const p = t.getWorldPosition();
        const dir = new vec3(camPos.x - p.x, camPos.y - p.y, camPos.z - p.z);
        if (dir.length < 0.01) continue;
        t.setWorldRotation(quat.lookAt(dir.normalize(), vec3.up()));
      }
    });
  }

  private cameraObj: SceneObject | null = null;
  private findCamera(): SceneObject | null {
    if (this.cameraObj && !isNull(this.cameraObj)) return this.cameraObj;
    const n = global.scene.getRootObjectsCount();
    for (let i = 0; i < n; i++) {
      const o = global.scene.getRootObject(i);
      if (o.getComponent("Component.Camera")) { this.cameraObj = o; return o; }
    }
    return null;
  }

  setup(outerRadius: number): void {
    // Destroy old
    for (const obj of this.diyaObjects) {
      if (!isNull(obj)) obj.destroy();
    }
    this.diyaObjects = [];
    this.diyaRMVs = [];
    this.litCount = 0;

    for (let i = 0; i < this.DIYA_COUNT; i++) {
      const angle = (i / this.DIYA_COUNT) * Math.PI * 2;
      const x = outerRadius * Math.cos(angle);
      const z = outerRadius * Math.sin(angle);

      const diya = global.scene.createSceneObject("Diya_" + i);
      diya.setParent(this.diyaRoot);
      diya.layer = this.diyaRoot.layer;
      diya.getTransform().setLocalPosition(new vec3(x * 1.14, 0.5, z * 1.14));

      // Face toward camera: rotate so the triangle faces -Z (camera)
      diya.getTransform().setLocalRotation(quat.fromEulerAngles(0, 0, 0));

      const rmv = buildFlameRMV(diya);
      // Start dark
      setRmvColor(rmv, new vec4(0, 0, 0, 0));

      diya.enabled = false;

      this.diyaObjects.push(diya);
      this.diyaRMVs.push(rmv);
    }
  }

  lightAll(onComplete: () => void): void {
    this.litCount = 0;
    this.onAllLit = onComplete;
    this.lightNext();
  }

  private lightNext(): void {
    if (this.litCount >= this.DIYA_COUNT) {
      if (this.onAllLit) this.onAllLit();
      return;
    }

    const idx = this.litCount;
    this.litCount++;

    const diya = this.diyaObjects[idx];
    const rmv = this.diyaRMVs[idx];
    if (diya) diya.enabled = true;
    if (rmv) setRmvColor(rmv, new vec4(1.0, 0.82, 0.25, 1.0));

    // Schedule next diya after 0.4s
    const delay = this.createEvent("DelayedCallbackEvent");
    delay.bind(() => this.lightNext());
    delay.reset(0.4);
  }

  reset(): void {
    this.litCount = 0;
    for (let i = 0; i < this.diyaObjects.length; i++) {
      const diya = this.diyaObjects[i];
      const rmv = this.diyaRMVs[i];
      if (diya) diya.enabled = false;
      if (rmv) setRmvColor(rmv, new vec4(0, 0, 0, 0));
    }
  }
}
