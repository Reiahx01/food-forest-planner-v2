import type {
  MapObject,
  MapPoint,
} from "../../../packages/core/src/schemas/map.ts";

/**
 * Kept in step with MAP_OBJECT_KINDS in packages/core/src/schemas/map.ts (a
 * test checks this). Duplicated on purpose: importing the schema file here
 * would pull Zod into the map editor's browser bundle.
 */
export const OBJECT_KINDS = [
  "tree",
  "shrub",
  "bed",
  "path",
  "water",
  "existing-tree",
  "downspout",
  "utility",
] as const;

export type ObjectKind = (typeof OBJECT_KINDS)[number];

/** Plain-language names for menus, labels and announcements. */
export const OBJECT_KIND_NAMES: Record<ObjectKind, string> = {
  tree: "New tree",
  shrub: "Shrub",
  bed: "Round bed",
  path: "Stepping stone",
  water: "Water feature",
  "existing-tree": "Existing tree",
  downspout: "Downspout",
  utility: "Buried utility",
};

/** Markers that record what is already on the site. */
export const EXISTING_FEATURE_KINDS: ReadonlyArray<ObjectKind> = [
  "existing-tree",
  "downspout",
  "utility",
];

function nextId(objects: readonly MapObject[]): string {
  const used = objects.reduce((max, object) => {
    const match = /^obj-(\d+)$/.exec(object.id);
    return match ? Math.max(max, Number(match[1])) : max;
  }, 0);
  return `obj-${used + 1}`;
}

/** Adds an object at a clicked position, with a stable label. */
export function addObject(
  objects: readonly MapObject[],
  kind: ObjectKind,
  center: MapPoint,
  radiusFeet = 3,
): MapObject[] {
  const created: MapObject = {
    id: nextId(objects),
    kind,
    label: `${OBJECT_KIND_NAMES[kind]} ${nextId(objects).replace("obj-", "")}`,
    center,
    radiusFeet,
  };
  return [...objects, created];
}

export function removeObject(
  objects: readonly MapObject[],
  id: string,
): MapObject[] {
  return objects.filter((object) => object.id !== id);
}

export interface KeyboardResult {
  objects: MapObject[];
  /** Plain-language announcement for the live region. */
  message: string;
}

/**
 * The keyboard equivalent of dragging on the canvas:
 * - Arrow keys move the selected object one foot (or the given step).
 * - Shift plus arrows grow or shrink the radius.
 * - Delete or Backspace removes the object.
 * Returns null when the key is not one we handle.
 */
export function applyKeyboard(
  objects: readonly MapObject[],
  id: string,
  key: string,
  shiftKey: boolean,
  stepFeet = 1,
): KeyboardResult | null {
  const index = objects.findIndex((object) => object.id === id);
  if (index === -1) return null;
  const target = objects[index]!;
  const label = target.label;

  if (key === "Delete" || key === "Backspace") {
    return {
      objects: removeObject(objects, id),
      message: `Removed ${label}.`,
    };
  }

  const directions: Record<string, [number, number]> = {
    ArrowUp: [0, -1],
    ArrowDown: [0, 1],
    ArrowLeft: [-1, 0],
    ArrowRight: [1, 0],
  };
  const direction = directions[key];
  if (!direction) return null;

  let updated: MapObject;
  let message: string;
  if (shiftKey) {
    // Shift plus Up/Right grows the canopy; Shift plus Down/Left shrinks it.
    const grows = key === "ArrowUp" || key === "ArrowRight";
    const delta = grows ? 1 : -1;
    const radius = Math.max(1, target.radiusFeet + delta * stepFeet);
    updated = { ...target, radiusFeet: Math.round(radius * 10) / 10 };
    message = `${label} is now about ${updated.radiusFeet} feet wide of canopy.`;
  } else {
    updated = {
      ...target,
      center: {
        xFeet: Math.round((target.center.xFeet + direction[0] * stepFeet) * 10) / 10,
        yFeet: Math.round((target.center.yFeet + direction[1] * stepFeet) * 10) / 10,
      },
    };
    message = `Moved ${label} to ${updated.center.xFeet} feet east and ${updated.center.yFeet} feet south of the corner.`;
  }

  const next = [...objects];
  next[index] = updated;
  return { objects: next, message };
}
