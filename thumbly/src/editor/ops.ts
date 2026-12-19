import type { Layer, Op, Project } from "./types";

// Applies one operation to an immer draft. `replaceProject` is handled by the store.
export function applyOp(d: Project, op: Op): void {
  switch (op.op) {
    case "addLayer": {
      const i = op.index ?? d.layers.length;
      d.layers.splice(i, 0, op.layer);
      return;
    }
    case "updateLayer": {
      const l = d.layers.find((x) => x.id === op.id);
      if (l) Object.assign(l, op.patch);
      return;
    }
    case "removeLayer": {
      const i = d.layers.findIndex((x) => x.id === op.id);
      if (i >= 0) d.layers.splice(i, 1);
      return;
    }
    case "reorder": {
      const i = d.layers.findIndex((x) => x.id === op.id);
      if (i < 0) return;
      const to =
        typeof op.to === "number" ? op.to : op.to === "front" ? d.layers.length - 1 : op.to === "back" ? 0 : op.to === "up" ? i + 1 : i - 1;
      const j = Math.max(0, Math.min(d.layers.length - 1, to));
      if (j === i) return;
      const [l] = d.layers.splice(i, 1);
      d.layers.splice(j, 0, l);
      return;
    }
    case "duplicateLayer": {
      const i = d.layers.findIndex((x) => x.id === op.id);
      if (i < 0) return;
      const src = d.layers[i];
      const copy = JSON.parse(JSON.stringify(src)) as Layer;
      copy.id = op.newId;
      copy.name = `${src.name} copy`;
      copy.x += 40;
      copy.y += 40;
      d.layers.splice(i + 1, 0, copy);
      return;
    }
    case "setBackground":
      d.bg = op.bg;
      return;
    case "rename":
      d.name = op.name;
      return;
    default:
      return;
  }
}
