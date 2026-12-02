// RangrekhaRingGeometry.ts
// Owns: building flat ring meshes using MeshBuilder, updating ring colours.
// Must not: manage state, play audio, touch UI.

import { RING_INFOS, RING_COUNT } from "./RangrekhaState";
import { attachUnlitMaterial, setRmvColor } from "./RangrekhaMaterial";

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
  attachUnlitMaterial(rmv);
  rmv.mesh = builder.getMesh();
  builder.updateMesh();
  return rmv;
}


// ---- Rangoli motif geometry -------------------------------------------------
// Every motif lies flat in the XZ plane (Y = 0). The material is two-sided, so
// triangle winding does not matter.
class FlatShape {
  verts: number[] = [];
  indices: number[] = [];
  private add(x: number, z: number): number {
    this.verts.push(x, 0, z, 0, 1, 0, 1, 1, 1, 1);
    return this.verts.length / 10 - 1;
  }
  disk(cx: number, cz: number, r: number, seg: number = 14): void {
    const c = this.add(cx, cz);
    const first = c + 1;
    for (let i = 0; i <= seg; i++) {
      const a = (i / seg) * Math.PI * 2;
      this.add(cx + r * Math.cos(a), cz + r * Math.sin(a));
    }
    for (let i = 0; i < seg; i++) this.indices.push(c, first + i, first + i + 1);
  }
  annulus(rIn: number, rOut: number, seg: number, wave: number = 0, waves: number = 0): void {
    const base = this.verts.length / 10;
    for (let i = 0; i <= seg; i++) {
      const a = (i / seg) * Math.PI * 2;
      const off = wave * Math.sin(waves * a);
      this.add((rOut + off) * Math.cos(a), (rOut + off) * Math.sin(a));
      this.add((rIn + off) * Math.cos(a), (rIn + off) * Math.sin(a));
    }
    for (let i = 0; i < seg; i++) {
      const a = base + i * 2, b = a + 1, c = a + 2, d = a + 3;
      this.indices.push(a, c, b, b, c, d);
    }
  }
  // Pointed petal along the radial direction at angle `ang`, from radius r0 to r1.
  petal(ang: number, r0: number, r1: number, halfWidth: number, steps: number = 10): void {
    const dx = Math.cos(ang), dz = Math.sin(ang);
    const px = -dz, pz = dx; // perpendicular
    const mid = (r0 + r1) / 2;
    const c = this.add(dx * mid, dz * mid);
    const rim: number[] = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const r = r0 + (r1 - r0) * t;
      const w = halfWidth * Math.sin(Math.PI * t);
      rim.push(this.add(dx * r + px * w, dz * r + pz * w));
    }
    for (let i = steps - 1; i >= 1; i--) {
      const t = i / steps;
      const r = r0 + (r1 - r0) * t;
      const w = halfWidth * Math.sin(Math.PI * t);
      rim.push(this.add(dx * r - px * w, dz * r - pz * w));
    }
    for (let i = 0; i < rim.length; i++) this.indices.push(c, rim[i], rim[(i + 1) % rim.length]);
  }
}

// Ring 1 bindu, 2 lotus petals, 3 dot ring, 4 leaf ring, 5 wave border, 6 marigold border.
function buildMotif(ringIndex: number, R: number): FlatShape {
  const s = new FlatShape();
  const TAU = Math.PI * 2;
  switch (ringIndex) {
    case 0: {
      s.disk(0, 0, 0.065 * R, 24);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU;
        s.disk(Math.cos(a) * 0.125 * R, Math.sin(a) * 0.125 * R, 0.022 * R);
      }
      break;
    }
    case 1: {
      for (let i = 0; i < 8; i++) s.petal((i / 8) * TAU + TAU / 16, 0.17 * R, 0.33 * R, 0.07 * R);
      break;
    }
    case 2: {
      s.annulus(0.355 * R, 0.365 * R, 96);
      s.annulus(0.475 * R, 0.485 * R, 96);
      for (let i = 0; i < 20; i++) {
        const a = (i / 20) * TAU;
        s.disk(Math.cos(a) * 0.42 * R, Math.sin(a) * 0.42 * R, 0.03 * R);
      }
      break;
    }
    case 3: {
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * TAU;
        s.petal(a, 0.53 * R, 0.67 * R, 0.035 * R);
        const b = a + TAU / 32;
        s.disk(Math.cos(b) * 0.6 * R, Math.sin(b) * 0.6 * R, 0.012 * R, 10);
      }
      break;
    }
    case 4: {
      s.annulus(0.765 * R, 0.795 * R, 240, 0.045 * R, 12);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * TAU + TAU / 24;
        s.disk(Math.cos(a) * 0.78 * R, Math.sin(a) * 0.78 * R, 0.018 * R, 10);
      }
      break;
    }
    default: {
      s.annulus(0.865 * R, 0.88 * R, 120);
      for (let i = 0; i < 30; i++) {
        const a = (i / 30) * TAU;
        s.disk(Math.cos(a) * 0.935 * R, Math.sin(a) * 0.935 * R, 0.058 * R, 16);
      }
      break;
    }
  }
  return s;
}

function buildMotifRMV(parent: SceneObject, ringIndex: number, R: number): RenderMeshVisual {
  const layout = [
    { name: "position", components: 3 },
    { name: "normal",   components: 3, normalized: true },
    { name: "color",    components: 4 },
  ];
  const builder = new MeshBuilder(layout);
  builder.topology = MeshTopology.Triangles;
  builder.indexType = MeshIndexType.UInt16;
  const shape = buildMotif(ringIndex, R);
  builder.appendVerticesInterleaved(shape.verts);
  builder.appendIndices(shape.indices);
  const rmv = parent.createComponent("Component.RenderMeshVisual") as RenderMeshVisual;
  attachUnlitMaterial(rmv);
  rmv.mesh = builder.getMesh();
  builder.updateMesh();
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
      ringObj.layer = this.stencilRoot.layer;
      ringObj.getTransform().setLocalPosition(new vec3(0, 0.1, 0));

      const rOuter = outerRadius * (info.radiusFraction + info.width / 2);
      const rInner = Math.max(0.5, outerRadius * (info.radiusFraction - info.width / 2));

      const rmv = buildMotifRMV(ringObj, i, outerRadius);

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
        setRmvColor(rmv, new vec4(info.color.x, info.color.y, info.color.z, this.FILL_ALPHA));
      } else if (i === currentRing) {
        // Active: glow
        setRmvColor(rmv, new vec4(info.color.x, info.color.y, info.color.z, this.GLOW_ALPHA));
      } else {
        // Future: faint white guide
        setRmvColor(rmv, new vec4(0.8, 0.8, 0.8, this.GUIDE_ALPHA));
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
    setRmvColor(rmv, new vec4(
        info.color.x * pulseFactor,
        info.color.y * pulseFactor,
        info.color.z * pulseFactor,
        this.GLOW_ALPHA * (0.7 + 0.3 * pulseFactor)
      ));
  }

  getRingWorldRadius(ringIndex: number, diameterCm: number): number {
    const info = RING_INFOS[ringIndex];
    return (diameterCm / 2) * info.radiusFraction;
  }

  getBuiltDiameter(): number {
    return this.builtDiameter;
  }
}
