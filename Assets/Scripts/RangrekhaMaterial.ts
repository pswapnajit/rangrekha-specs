// RangrekhaMaterial.ts
// Shared unlit, alpha-blended, two-sided material for every MeshBuilder visual
// (rings, direction dash, diyas, out-of-view arrow). Each visual gets its own clone
// so colours can change per object.

const BASE_MATERIAL: Material = requireAsset("../Materials/RangrekhaUnlit.mat") as Material;

export function attachUnlitMaterial(rmv: RenderMeshVisual, color?: vec4): void {
  const mat = BASE_MATERIAL.clone();
  rmv.mainMaterial = mat;
  if (color) mat.mainPass.baseColor = color;
}

export function setRmvColor(rmv: RenderMeshVisual, color: vec4): void {
  if (!rmv.mainMaterial) attachUnlitMaterial(rmv);
  rmv.mainMaterial.mainPass.baseColor = color;
}

// Update a UIKit text label in place (calling addContentToElement again does not
// replace the existing text).
export function setLabelText(obj: SceneObject, text: string, color?: vec4): boolean {
  const stack: SceneObject[] = [obj];
  while (stack.length > 0) {
    const o = stack.pop();
    const t = o.getComponent("Component.Text") as Text;
    if (t) {
      t.text = text;
      if (color) t.textFill.color = color;
      return true;
    }
    for (let i = 0; i < o.getChildrenCount(); i++) stack.push(o.getChild(i));
  }
  return false;
}
