"use client";

import {
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
} from "react";
import type {
  MapCalibration,
  MapObject,
  MapPoint,
} from "../../../packages/core/src/schemas/map.ts";
import { imageFeetSize, pxPerFoot, pxToFeet } from "../logic/calibration.ts";
import {
  OBJECT_KINDS,
  addObject,
  applyKeyboard,
  type ObjectKind,
} from "../logic/shapes.ts";
import { savePlan } from "../../../apps/web/src/lib/site-map-actions.ts";
import styles from "./map.module.css";

export interface MapCanvasProps {
  imageFileName: string;
  imageUrl: string;
  imagePx: { width: number; height: number };
  initialObjects: MapObject[];
}

interface PxClick {
  pxPoint: MapPoint;
  feetPoint: MapPoint | null;
}

interface ClickLike {
  currentTarget: { getBoundingClientRect(): DOMRect };
  clientX: number;
  clientY: number;
}

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

export function MapCanvas({
  imageFileName,
  imageUrl,
  imagePx,
  initialObjects,
}: MapCanvasProps) {
  const [mode, setMode] = useState<"calibrate" | "draw">("calibrate");
  const [pointA, setPointA] = useState<MapPoint | null>(null);
  const [pointB, setPointB] = useState<MapPoint | null>(null);
  const [lengthFeet, setLengthFeet] = useState("10");
  const [objects, setObjects] = useState<MapObject[]>(initialObjects);
  const [selectedId, setSelectedId] = useState<string | null>(
    initialObjects[0]?.id ?? null,
  );
  const [kind, setKind] = useState<ObjectKind>("tree");
  const [status, setStatus] = useState(
    "Calibration step: click the first endpoint of a line whose length you know.",
  );
  const [saving, setSaving] = useState(false);
  const imageRef = useRef<HTMLImageElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const knownFeet = Number(lengthFeet);
  const perFoot =
    pointA && pointB && Number.isFinite(knownFeet) && knownFeet > 0
      ? (() => {
          try {
            return pxPerFoot(pointA, pointB, knownFeet);
          } catch {
            return null;
          }
        })()
      : null;
  const feetSize = perFoot ? imageFeetSize(imagePx, perFoot) : null;

  function clickFromImage(event: ClickLike): PxClick | null {
    const element = event.currentTarget;
    const rect = element.getBoundingClientRect();
    const scaleX = imagePx.width / Math.max(rect.width, 1);
    const scaleY = imagePx.height / Math.max(rect.height, 1);
    const pxPoint = {
      xFeet: round1((event.clientX - rect.left) * scaleX),
      yFeet: round1((event.clientY - rect.top) * scaleY),
    };
    return {
      pxPoint,
      feetPoint: perFoot ? pxToFeet(pxPoint, perFoot) : null,
    };
  }

  function onImageClick(event: ReactMouseEvent<HTMLElement>): void {
    if (mode !== "calibrate") return;
    const click = clickFromImage(event);
    if (!click) return;
    if (!pointA) {
      setPointA(click.pxPoint);
      setStatus("First endpoint set. Click the second endpoint of the same line.");
      return;
    }
    if (!pointB) {
      if (click.pxPoint.xFeet === pointA.xFeet && click.pxPoint.yFeet === pointA.yFeet) {
        setStatus("Those two clicks landed on the same spot. Click a different second point.");
        return;
      }
      setPointB(click.pxPoint);
      setStatus("Both endpoints set. Type the real distance between them in feet, then switch to placing objects.");
      return;
    }
    setStatus("Scale already set. Switch to placing objects to draw on the map.");
  }

  function onSvgClick(event: ReactMouseEvent<SVGSVGElement>): void {
    if (mode !== "draw" || !perFoot || !feetSize) return;
    const click = clickFromImage(event);
    if (!click?.feetPoint) return;
    const next = addObject(objects, kind, click.feetPoint);
    const created = next[next.length - 1];
    setObjects(next);
    setSelectedId(created?.id ?? null);
    setStatus(`Placed ${created?.label ?? kind} at ${click.feetPoint.xFeet} feet east, ${click.feetPoint.yFeet} feet south of the corner.`);
  }

  function onRowKeyDown(
    event: ReactKeyboardEvent<HTMLTableRowElement>,
    id: string,
  ): void {
    const result = applyKeyboard(objects, id, event.key, event.shiftKey);
    if (!result) return;
    event.preventDefault();
    setObjects(result.objects);
    setStatus(result.message);
  }

  async function onSave(): Promise<void> {
    if (!pointA || !pointB || !perFoot || !feetSize) {
      setStatus("Finish the scale line before saving.");
      return;
    }
    const calibration: MapCalibration = {
      aPx: pointA,
      bPx: pointB,
      lengthFeet: round1(knownFeet),
    };
    setSaving(true);
    const result = await savePlan({
      imageFileName,
      imagePx,
      calibration,
      objects: objects.map((object) => ({
        ...object,
        center: {
          xFeet: round1(object.center.xFeet),
          yFeet: round1(object.center.yFeet),
        },
        radiusFeet: round1(object.radiusFeet),
      })),
    });
    setSaving(false);
    setStatus(result.message);
  }

  return (
    <div className={styles.wrap}>
      <fieldset className={styles.controls}>
        <legend>Canvas controls</legend>
        <button
          type="button"
          aria-pressed={mode === "calibrate"}
          onClick={() => setMode("calibrate")}
        >
          Set the scale
        </button>
        <button
          type="button"
          aria-pressed={mode === "draw"}
          disabled={!perFoot}
          onClick={() => setMode("draw")}
        >
          Place objects
        </button>
        <label htmlFor="length">Length of that line (feet)</label>
        <input
          id="length"
          type="number"
          min="1"
          step="0.5"
          value={lengthFeet}
          onChange={(event) => setLengthFeet(event.target.value)}
        />
        <label htmlFor="kind">What are you placing?</label>
        <select
          id="kind"
          value={kind}
          onChange={(event) => setKind(event.target.value as ObjectKind)}
        >
          {OBJECT_KINDS.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </fieldset>

      <p className={styles.status} role="status" aria-live="polite">
        {status}
      </p>

      {feetSize ? (
        <svg
          ref={svgRef}
          className={styles.canvas}
          viewBox={`0 0 ${feetSize.width} ${feetSize.height}`}
          role="img"
          aria-label="Site map drawing. The table below lists the same objects."
          onClick={onSvgClick}
        >
          <image
            href={imageUrl}
            width={feetSize.width}
            height={feetSize.height}
            preserveAspectRatio="none"
          />
          {objects.map((object) => (
            <circle
              key={object.id}
              cx={object.center.xFeet}
              cy={object.center.yFeet}
              r={object.radiusFeet}
              className={
                selectedId === object.id ? styles.canopySelected : styles.canopy
              }
            />
          ))}
        </svg>
      ) : (
        <img
          ref={imageRef}
          src={imageUrl}
          alt="Your uploaded site image awaiting scale calibration"
          className={styles.image}
          onClick={onImageClick}
        />
      )}

      <table className={styles.table}>
        <caption>
          Map objects in feet. Select a row, then use arrow keys to move it,
          Shift plus arrow keys to resize it, and Delete to remove it.
        </caption>
        <thead>
          <tr>
            <th scope="col">Object</th>
            <th scope="col">Kind</th>
            <th scope="col">Position from corner</th>
            <th scope="col">Radius (feet)</th>
          </tr>
        </thead>
        <tbody>
          {objects.length === 0 ? (
            <tr>
              <td colSpan={4}>No objects placed yet.</td>
            </tr>
          ) : (
            objects.map((object) => (
              <tr
                key={object.id}
                tabIndex={0}
                aria-selected={selectedId === object.id}
                className={selectedId === object.id ? styles.rowSelected : styles.row}
                onClick={() => setSelectedId(object.id)}
                onKeyDown={(event) => onRowKeyDown(event, object.id)}
              >
                <th scope="row">{object.label}</th>
                <td>{object.kind}</td>
                <td>
                  {object.center.xFeet} ft east, {object.center.yFeet} ft south
                </td>
                <td>{object.radiusFeet}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      <button type="button" onClick={onSave} disabled={saving}>
        {saving ? "Saving..." : "Save map objects"}
      </button>
    </div>
  );
}
