// RangrekhaRingGeometry.ts
// Owns: building flat ring meshes using MeshBuilder, updating ring colours.
// Must not: manage state, play audio, touch UI.

import { RING_INFOS, RING_COUNT } from "./RangrekhaState";

// Build a flat circular ring (annulus) mesh.
// outerRadius and innerRadius in cm. The ring lies in the XZ plane (Y=0).
function buildRingRMV(parent: SceneObject, outerRadius: number, innerRadius: number, segments: number): RenderMeshVisual {
  const layout = [
    { name: "position", components: 3 },
    { name: "normal",   components: 3, normalized: true },
    { name: "color",    components: 4 },
  ];
  const builder = new MeshBuilder(layout);
  builder.topology = MeshTopology.Triangles;
  builder.indexType = MeshIndexType.UInt16;

  const verts: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= segments; i++) {
    const angle = (i / segments) * Math.PI * 2;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    // outer vertex: position, normal (up), color (white placeholder)
    verts.push(outerRadius * cos, 0, outerRadius * sin,  0, 1, 0,  1, 1, 1, 1);
    // inner vertex
    verts.push(innerRadius * cos, 0, innerRadius * sin,  0, 1, 0,  1, 1, 1, 1);
  }

  for (let i = 0; i < segments; i++) {
    const a = i * 2;      // outer[i]
    const b = i * 2 + 1;  // inner[i]
    const c = (i + 1) * 2;     // outer[i+1]
    const d = (i + 1) * 2 + 1; // inner[i+1]
    // CCW winding (facing up, +Y normal)
    indices.push(a, c, b);
    indices.push(b, c, d);
  }

  builder.appendVerticesInterleaved(verts);
  builder.appendIndices(indices);

  const rmv = parent.createComponent("Component.RenderMeshVisual") as RenderMeshVisual;
  rmv.mesh = builder.getMesh();
  return rmv;
}

@component
export class RangrekhaRingGeometry extends BaseScriptComponent {
  @input
  @hint("Root SceneObject for the entire rangoli stencil")
  stencilRoot!: SceneObject;

  // Per-ring visual SceneObjects (created at runtime)
  private ringObjects: SceneObject[] = [];
  private ringRMVs: RenderMeshVisual[] = [];

  // Alpha constants
  private readonly GUIDE_ALPHA = 0.18;
  private readonly GLOW_ALPHA = 0.9;
  private readonly FILL_ALPHA = 0.85;

  // Pulse animation state
  private pulseTime: number = 0;
  private currentRingIndex: number = 0;
  private builtDiameter: number = 0;

  onAwake(): void {
    this.createEvent("UpdateEvent").bind(() => this.onUpdate());
  }

  buildRings(diameterCm: number): void {
    // Destroy old ring objects
    for (const obj of this.ringObjects) {
      if (!isNull(obj)) obj.destroy();
    }
    this.ringObjects = [];
    this.ringRMVs = [];
    this.builtDiameter = diameterCm;

    const outerRadius = diameterCm / 2;
    const segments = 48;

    for (let i = 0; i < RING_COUNT; i++) {
      const info = RING_INFOS[i];
      const ringObj = global.scene.createSceneObject("Ring_" + i);
      ringObj.setParent(this.stencilRoot);
      ringObj.getTransform().setLocalPosition(new vec3(0, 0.1, 0));

      const rOuter = outerRadius * (info.radiusFraction + info.width / 2);
      const rInner = Math.max(0.5, outerRadius * (info.radiusFraction - info.width / 2));

      const rmv = buildRingRMV(ringObj, rOuter, rInner, segments);

      this.ringObjects.push(ringObj);
      this.ringRMVs.push(rmv);
    }
  }

  updateRingVisuals(currentRing: number, completedRings: boolean[]): void {
    this.currentRingIndex = currentRing;
    for (let i = 0; i < RING_COUNT; i++) {
      const rmv = this.ringRMVs[i];
      if (!rmv) continue;
      const info = RING_INFOS[i];

      if (completedRings[i]) {
        // Filled: bright powder colour
        rmv.mainPassOverrides = { baseColor: new vec4(info.color.x, info.color.y, info.color.z, this.FILL_ALPHA) };
      } else if (i === currentRing) {
        // Active: glow
        rmv.mainPassOverrides = { baseColor: new vec4(info.color.x, info.color.y, info.color.z, this.GLOW_ALPHA) };
      } else {
        // Future: faint white guide
        rmv.mainPassOverrides = { baseColor: new vec4(0.8, 0.8, 0.8, this.GUIDE_ALPHA) };
      }
    }
  }

  private onUpdate(): void {
    if (this.ringRMVs.length === 0) return;
    if (this.currentRingIndex >= RING_COUNT) return;

    const rmv = this.ringRMVs[this.currentRingIndex];
    if (!rmv) return;

    // Pulse the current ring
    this.pulseTime += getDeltaTime() * 2.5;
    const pulseFactor = 0.75 + 0.25 * Math.sin(this.pulseTime);

    const info = RING_INFOS[this.currentRingIndex];
    rmv.mainPassOverrides = {
      baseColor: new vec4(
        info.color.x * pulseFactor,
        info.color.y * pulseFactor,
        info.color.z * pulseFactor,
        this.GLOW_ALPHA * (0.7 + 0.3 * pulseFactor)
      )
    };
  }

  getRingWorldRadius(ringIndex: number, diameterCm: number): number {
    const info = RING_INFOS[ringIndex];
    return (diameterCm / 2) * info.radiusFraction;
  }

  getBuiltDiameter(): number {
    return this.builtDiameter;
  }
}
