// RangrekhaDiya.ts
// Owns: 8 diya flame visuals around outer ring rim, light one-by-one on finish.
// Must not: manage state, touch UI.

function buildFlameRMV(parent: SceneObject): RenderMeshVisual {
  const layout = [
    { name: "position", components: 3 },
    { name: "normal",   components: 3, normalized: true },
    { name: "color",    components: 4 },
  ];
  const builder = new MeshBuilder(layout);
  builder.topology = MeshTopology.Triangles;
  builder.indexType = MeshIndexType.UInt16;

  const r = 1.2;
  // Small triangle, normal facing +Z (toward camera), CCW winding
  builder.appendVerticesInterleaved([
    -r, 0, 0,  0, 0, 1,  1.0, 0.65, 0.1, 1,
     r, 0, 0,  0, 0, 1,  1.0, 0.65, 0.1, 1,
     0, 2*r, 0,  0, 0, 1,  1.0, 0.9, 0.3, 1,
  ]);
  builder.appendIndices([0, 1, 2]);

  const rmv = parent.createComponent("Component.RenderMeshVisual") as RenderMeshVisual;
  rmv.mesh = builder.getMesh();
  return rmv;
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
    // nothing at awake — setup() called from main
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
      diya.getTransform().setLocalPosition(new vec3(x, 1.5, z));

      // Face toward camera: rotate so the triangle faces -Z (camera)
      diya.getTransform().setLocalRotation(quat.fromEulerAngles(0, 0, 0));

      const rmv = buildFlameRMV(diya);
      // Start dark
      rmv.mainPassOverrides = { baseColor: new vec4(0, 0, 0, 0) };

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
    if (rmv) rmv.mainPassOverrides = { baseColor: new vec4(1.0, 0.65, 0.1, 1.0) };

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
      if (rmv) rmv.mainPassOverrides = { baseColor: new vec4(0, 0, 0, 0) };
    }
  }
}
