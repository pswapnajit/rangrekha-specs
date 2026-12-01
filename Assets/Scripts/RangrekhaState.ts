// RangrekhaState.ts
// Owns: ring progression state, colour definitions, size selection.
// Must not: access scene objects, create components, play audio.

export const RING_COUNT = 6;

export interface RingInfo {
  index: number; // 0-based
  name: string;
  colorHex: string;
  color: vec4;
  radiusFraction: number; // 0..1 of outer radius
  width: number;          // ring width fraction of outer radius
}

// Ring colours (additive-display safe, bright)
const RING_DEFS: Array<{ name: string; hex: string; r: number; g: number; b: number; radiusFraction: number; width: number }> = [
  { name: "Sindoor red",     hex: "#FF3A2D", r: 1.0,  g: 0.227, b: 0.176, radiusFraction: 0.10, width: 0.10 },
  { name: "Saffron",         hex: "#FF8C00", r: 1.0,  g: 0.549, b: 0.0,   radiusFraction: 0.25, width: 0.13 },
  { name: "Turmeric yellow", hex: "#FFD700", r: 1.0,  g: 0.843, b: 0.0,   radiusFraction: 0.42, width: 0.13 },
  { name: "Pista green",     hex: "#7FFF00", r: 0.498, g: 1.0,  b: 0.0,   radiusFraction: 0.60, width: 0.14 },
  { name: "Magenta",         hex: "#FF00CC", r: 1.0,  g: 0.0,   b: 0.8,   radiusFraction: 0.78, width: 0.14 },
  { name: "Pure white",      hex: "#FFFFFF", r: 1.0,  g: 1.0,   b: 1.0,   radiusFraction: 0.93, width: 0.13 },
];

export const RING_INFOS: RingInfo[] = RING_DEFS.map((d, i) => ({
  index: i,
  name: d.name,
  colorHex: d.hex,
  color: new vec4(d.r, d.g, d.b, 1.0),
  radiusFraction: d.radiusFraction,
  width: d.width,
}));

export type RangrekhaPhase = "setup" | "placing" | "active" | "finished";

export const SIZE_OPTIONS_CM = [60, 90, 120]; // diameter options

@component
export class RangrekhaState extends BaseScriptComponent {
  // Current selected diameter in cm (default 90)
  private _diameter: number = 90;
  // Index of the current ring being poured (0-based)
  private _currentRing: number = 0;
  // Which rings have been completed
  private _completedRings: boolean[] = new Array(RING_COUNT).fill(false);
  // Phase
  private _phase: RangrekhaPhase = "setup";

  onAwake(): void {
    this.reset();
  }

  reset(): void {
    this._diameter = 90;
    this._currentRing = 0;
    this._completedRings = new Array(RING_COUNT).fill(false);
    this._phase = "setup";
  }

  get diameter(): number { return this._diameter; }
  set diameter(v: number) { this._diameter = v; }

  get currentRing(): number { return this._currentRing; }
  get completedRings(): boolean[] { return this._completedRings; }
  get phase(): RangrekhaPhase { return this._phase; }

  getCurrentRingInfo(): RingInfo {
    return RING_INFOS[Math.min(this._currentRing, RING_COUNT - 1)];
  }

  advance(): boolean {
    if (this._currentRing >= RING_COUNT) return false;
    this._completedRings[this._currentRing] = true;
    this._currentRing++;
    if (this._currentRing >= RING_COUNT) {
      this._phase = "finished";
    }
    return true;
  }

  back(): boolean {
    if (this._currentRing <= 0) return false;
    this._currentRing--;
    this._completedRings[this._currentRing] = false;
    if (this._phase === "finished") this._phase = "active";
    return true;
  }

  place(): void {
    this._phase = "active";
  }

  isFinished(): boolean {
    return this._phase === "finished";
  }

  isRingCompleted(index: number): boolean {
    return this._completedRings[index] ?? false;
  }

  isCurrentRing(index: number): boolean {
    return this._currentRing === index && this._phase === "active";
  }
}
