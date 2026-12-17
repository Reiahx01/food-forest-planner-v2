import type { MapPoint } from "../../../packages/core/src/schemas/map.ts";

/** Pixel distance between two clicked points. */
export function pxDistance(a: MapPoint, b: MapPoint): number {
  return Math.hypot(a.xFeet - b.xFeet, a.yFeet - b.yFeet);
}

/**
 * Scale calibration: two clicked points plus the real-world distance between
 * them give pixels-per-foot for the whole image.
 */
export function pxPerFoot(
  a: MapPoint,
  b: MapPoint,
  knownFeet: number,
): number {
  if (!Number.isFinite(knownFeet) || knownFeet <= 0) {
    throw new RangeError(`knownFeet must be a positive number, got ${knownFeet}.`);
  }
  const distance = pxDistance(a, b);
  if (distance <= 0) {
    throw new RangeError("The two calibration points must be different points.");
  }
  return distance / knownFeet;
}

/** Image size converted from pixels to feet using the calibration. */
export function imageFeetSize(
  imagePx: { width: number; height: number },
  perFoot: number,
): { width: number; height: number } {
  if (!Number.isFinite(perFoot) || perFoot <= 0) {
    throw new RangeError(`pxPerFoot must be positive, got ${perFoot}.`);
  }
  return {
    width: Math.round((imagePx.width / perFoot) * 10) / 10,
    height: Math.round((imagePx.height / perFoot) * 10) / 10,
  };
}

/** Converts one clicked pixel position into stored feet coordinates. */
export function pxToFeet(
  point: MapPoint,
  perFoot: number,
): MapPoint {
  return {
    xFeet: Math.round((point.xFeet / perFoot) * 10) / 10,
    yFeet: Math.round((point.yFeet / perFoot) * 10) / 10,
  };
}
