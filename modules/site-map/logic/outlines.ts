import type {
  MapPoint,
  MapShape,
} from "../../../packages/core/src/schemas/map.ts";

/**
 * Pure outline operations for the site map: house footprints, hardscape,
 * beds, fences and paths. Everything is in feet. No React, no I/O.
 *
 * SHAPE_KINDS and OPEN_SHAPE_KINDS mirror MAP_SHAPE_KINDS and
 * OPEN_MAP_SHAPE_KINDS in packages/core/src/schemas/map.ts (a test checks
 * this). They are repeated here so the map editor does not ship Zod.
 */
export const SHAPE_KINDS = [
  "house",
  "driveway",
  "patio",
  "bed",
  "fence",
  "path",
] as const;

export type ShapeKind = (typeof SHAPE_KINDS)[number];

export const OPEN_SHAPE_KINDS: ReadonlyArray<ShapeKind> = ["fence", "path"];

export const SHAPE_KIND_NAMES: Record<ShapeKind, string> = {
  house: "House",
  driveway: "Driveway",
  patio: "Patio",
  bed: "Garden bed",
  fence: "Fence",
  path: "Path",
};

/** A typical one-story house, used until the gardener types the real height. */
export const DEFAULT_HOUSE_HEIGHT_FEET = 15;

const round1 = (value: number): number => Math.round(value * 10) / 10;

/** True for areas (house, driveway, patio, bed); false for fences and paths. */
export function isClosedKind(kind: ShapeKind): boolean {
  return !OPEN_SHAPE_KINDS.includes(kind);
}

/** Fewest corners an outline of this kind can have. */
export function minCorners(kind: ShapeKind): number {
  return isClosedKind(kind) ? 3 : 2;
}

/** Area enclosed by the corners, in square feet (shoelace formula). */
export function polygonAreaSqFt(points: readonly MapPoint[]): number {
  if (points.length < 3) return 0;
  let twice = 0;
  for (let index = 0; index < points.length; index += 1) {
    const a = points[index]!;
    const b = points[(index + 1) % points.length]!;
    twice += a.xFeet * b.yFeet - b.xFeet * a.yFeet;
  }
  return round1(Math.abs(twice) / 2);
}

/** Length along the corners in feet; closed outlines include the last edge. */
export function outlineLengthFt(points: readonly MapPoint[], closed: boolean): number {
  let total = 0;
  const edges = closed && points.length > 2 ? points.length : points.length - 1;
  for (let index = 0; index < edges; index += 1) {
    const a = points[index]!;
    const b = points[(index + 1) % points.length]!;
    total += Math.hypot(b.xFeet - a.xFeet, b.yFeet - a.yFeet);
  }
  return round1(total);
}

/** Average of the corners; good enough to place a label inside the outline. */
export function labelPoint(points: readonly MapPoint[]): MapPoint {
  if (points.length === 0) return { xFeet: 0, yFeet: 0 };
  const sum = points.reduce(
    (acc, point) => ({ x: acc.x + point.xFeet, y: acc.y + point.yFeet }),
    { x: 0, y: 0 },
  );
  return { xFeet: round1(sum.x / points.length), yFeet: round1(sum.y / points.length) };
}

/** One-line size summary for tables and announcements. */
export function describeSize(shape: Pick<MapShape, "kind" | "points">): string {
  return isClosedKind(shape.kind)
    ? `${polygonAreaSqFt(shape.points)} sq ft`
    : `${outlineLengthFt(shape.points, false)} ft long`;
}

function nextShapeId(shapes: readonly MapShape[]): string {
  const used = shapes.reduce((max, shape) => {
    const match = /^shape-(\d+)$/.exec(shape.id);
    return match ? Math.max(max, Number(match[1])) : max;
  }, 0);
  return `shape-${used + 1}`;
}

export type AddShapeResult =
  | { ok: true; shapes: MapShape[]; shape: MapShape }
  | { ok: false; message: string };

/** Adds a finished outline, or explains why it cannot be added yet. */
export function addShape(
  shapes: readonly MapShape[],
  kind: ShapeKind,
  points: readonly MapPoint[],
): AddShapeResult {
  const needed = minCorners(kind);
  if (points.length < needed) {
    return {
      ok: false,
      message: `A ${SHAPE_KIND_NAMES[kind].toLowerCase()} needs at least ${needed} corners. You have ${points.length}.`,
    };
  }
  const count = shapes.filter((shape) => shape.kind === kind).length + 1;
  const shape: MapShape = {
    id: nextShapeId(shapes),
    kind,
    label: `${SHAPE_KIND_NAMES[kind]} ${count}`,
    points: points.map((point) => ({ xFeet: round1(point.xFeet), yFeet: round1(point.yFeet) })),
    ...(kind === "house" ? { heightFeet: DEFAULT_HOUSE_HEIGHT_FEET } : {}),
  };
  return { ok: true, shapes: [...shapes, shape], shape };
}

/** Sets the height used for shade; ignores values that are not positive. */
export function setShapeHeight(
  shapes: readonly MapShape[],
  id: string,
  heightFeet: number,
): MapShape[] {
  if (!Number.isFinite(heightFeet) || heightFeet <= 0 || heightFeet > 200) {
    return [...shapes];
  }
  return shapes.map((shape) =>
    shape.id === id ? { ...shape, heightFeet: round1(heightFeet) } : shape,
  );
}

export interface ShapeKeyboardResult {
  shapes: MapShape[];
  /** Plain-language announcement for the live region. */
  message: string;
}

const DIRECTIONS: Record<string, { dx: number; dy: number; name: string }> = {
  ArrowUp: { dx: 0, dy: -1, name: "north on the photo" },
  ArrowDown: { dx: 0, dy: 1, name: "south on the photo" },
  ArrowLeft: { dx: -1, dy: 0, name: "west on the photo" },
  ArrowRight: { dx: 1, dy: 0, name: "east on the photo" },
};

/**
 * Keyboard equivalent of dragging an outline: arrow keys move the whole
 * outline by one foot (or stepFeet); Delete or Backspace removes it.
 * Returns null for keys it does not handle.
 */
export function applyShapeKeyboard(
  shapes: readonly MapShape[],
  id: string,
  key: string,
  stepFeet = 1,
): ShapeKeyboardResult | null {
  const target = shapes.find((shape) => shape.id === id);
  if (!target) return null;

  if (key === "Delete" || key === "Backspace") {
    return {
      shapes: shapes.filter((shape) => shape.id !== id),
      message: `Removed ${target.label}.`,
    };
  }

  const direction = DIRECTIONS[key];
  if (!direction) return null;
  const moved: MapShape = {
    ...target,
    points: target.points.map((point) => ({
      xFeet: round1(point.xFeet + direction.dx * stepFeet),
      yFeet: round1(point.yFeet + direction.dy * stepFeet),
    })),
  };
  return {
    shapes: shapes.map((shape) => (shape.id === id ? moved : shape)),
    message: `Moved ${target.label} ${stepFeet} ${stepFeet === 1 ? "foot" : "feet"} ${direction.name}.`,
  };
}

/** Keeps a compass bearing in 0 to 359, rounded to a whole degree. */
export function normalizeDegrees(degrees: number): number {
  if (!Number.isFinite(degrees)) return 0;
  const whole = Math.round(degrees) % 360;
  return whole < 0 ? whole + 360 : whole;
}

const NORTH_WORDS = [
  "straight up",
  "up and to the right",
  "to the right",
  "down and to the right",
  "straight down",
  "down and to the left",
  "to the left",
  "up and to the left",
];

/** Plain-language description of where north points on the photo. */
export function describeNorth(degrees: number): string {
  const normalized = normalizeDegrees(degrees);
  const word = NORTH_WORDS[Math.round(normalized / 45) % 8] ?? "straight up";
  return `North points ${word} on the photo (${normalized}\u00b0).`;
}
