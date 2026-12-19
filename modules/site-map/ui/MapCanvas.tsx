"use client";

import {
  useId,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
} from "react";
import type {
  MapCalibration,
  MapObject,
  MapPoint,
  MapShape,
} from "../../../packages/core/src/schemas/map.ts";
import { imageFeetSize, pxPerFoot, pxToFeet } from "../logic/calibration.ts";
import {
  OBJECT_KINDS,
  OBJECT_KIND_NAMES,
  addObject,
  applyKeyboard,
  type ObjectKind,
} from "../logic/shapes.ts";
import {
  DEFAULT_HOUSE_HEIGHT_FEET,
  SHAPE_KINDS,
  SHAPE_KIND_NAMES,
  addShape,
  applyShapeKeyboard,
  describeNorth,
  describeSize,
  isClosedKind,
  labelPoint,
  minCorners,
  normalizeDegrees,
  setShapeHeight,
  type ShapeKind,
} from "../logic/outlines.ts";
import { savePlan } from "../../../apps/web/src/lib/site-map-actions.ts";
import styles from "./map.module.css";

export interface MapCanvasProps {
  imageFileName: string;
  imageUrl: string;
  imagePx: { width: number; height: number };
  initialCalibration: MapCalibration | null;
  initialObjects: MapObject[];
  initialShapes: MapShape[];
  initialNorthDegrees: number;
}

type Mode = "calibrate" | "trace" | "place";

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

function cx(...names: Array<string | false | undefined>): string {
  return names.filter(Boolean).join(" ");
}

function pointsAttr(points: readonly MapPoint[]): string {
  return points.map((point) => `${point.xFeet},${point.yFeet}`).join(" ");
}

function objectClass(object: MapObject, selected: boolean): string | undefined {
  if (selected) return styles.markerSelected;
  if (object.kind === "existing-tree") return styles.existingTree;
  if (object.kind === "downspout" || object.kind === "utility") return styles.siteFeature;
  return styles.canopy;
}

export function MapCanvas({
  imageFileName,
  imageUrl,
  imagePx,
  initialCalibration,
  initialObjects,
  initialShapes,
  initialNorthDegrees,
}: MapCanvasProps) {
  const uid = useId().replace(/[^A-Za-z0-9_-]/g, "");
  const [mode, setMode] = useState<Mode>(initialCalibration ? "trace" : "calibrate");
  const [pointA, setPointA] = useState<MapPoint | null>(initialCalibration?.aPx ?? null);
  const [pointB, setPointB] = useState<MapPoint | null>(initialCalibration?.bPx ?? null);
  const [lengthFeet, setLengthFeet] = useState(String(initialCalibration?.lengthFeet ?? 10));
  const [photoWidthFeet, setPhotoWidthFeet] = useState("");
  const [objects, setObjects] = useState<MapObject[]>(initialObjects);
  const [shapes, setShapes] = useState<MapShape[]>(initialShapes);
  const [northDegrees, setNorthDegrees] = useState(normalizeDegrees(initialNorthDegrees));
  const [northText, setNorthText] = useState(String(normalizeDegrees(initialNorthDegrees)));
  const [selectedObjectId, setSelectedObjectId] = useState<string | null>(
    initialObjects[0]?.id ?? null,
  );
  const [selectedShapeId, setSelectedShapeId] = useState<string | null>(
    initialShapes[0]?.id ?? null,
  );
  const [objectKind, setObjectKind] = useState<ObjectKind>("tree");
  const [shapeKind, setShapeKind] = useState<ShapeKind>("house");
  const [tracePoints, setTracePoints] = useState<MapPoint[]>([]);
  const [cornerEast, setCornerEast] = useState("");
  const [cornerSouth, setCornerSouth] = useState("");
  const [status, setStatus] = useState(
    initialCalibration
      ? "Your saved scale and drawing are loaded. Trace an outline or place markers."
      : "Scale step: click the first end of a line whose length you know.",
  );
  const [saving, setSaving] = useState(false);

  const knownFeet = Number(lengthFeet);
  let perFoot: number | null = null;
  if (pointA && pointB && Number.isFinite(knownFeet) && knownFeet > 0) {
    try {
      perFoot = pxPerFoot(pointA, pointB, knownFeet);
    } catch {
      perFoot = null;
    }
  }
  const feetSize = perFoot ? imageFeetSize(imagePx, perFoot) : null;

  const span = feetSize ? Math.min(feetSize.width, feetSize.height) : 1;
  const labelSize = Math.max(span * 0.03, 1);
  const stroke = Math.max(span * 0.004, 0.15);
  const northRadius = Math.max(span * 0.06, 2);
  const traceName = SHAPE_KIND_NAMES[shapeKind].toLowerCase();
  const traceMin = minCorners(shapeKind);
  const hasUtility = objects.some((object) => object.kind === "utility");

  function chooseMode(next: Mode): void {
    setMode(next);
    if (next === "calibrate") {
      setStatus(
        perFoot
          ? "The scale is set. Choose Start the scale over to measure it again."
          : "Scale step: click the first end of a line whose length you know.",
      );
    } else if (next === "trace") {
      setStatus(`Tracing a ${traceName}: click each corner on the map, then choose Finish outline.`);
    } else {
      setStatus(`Placing a ${OBJECT_KIND_NAMES[objectKind].toLowerCase()}: click the map where it goes.`);
    }
  }

  function onImageClick(event: ReactMouseEvent<HTMLImageElement>): void {
    if (mode !== "calibrate") return;
    const rect = event.currentTarget.getBoundingClientRect();
    const pxPoint = {
      xFeet: round1((event.clientX - rect.left) * (imagePx.width / Math.max(rect.width, 1))),
      yFeet: round1((event.clientY - rect.top) * (imagePx.height / Math.max(rect.height, 1))),
    };
    if (!pointA) {
      setPointA(pxPoint);
      setStatus("First end set. Click the other end of the same line.");
      return;
    }
    if (pxPoint.xFeet === pointA.xFeet && pxPoint.yFeet === pointA.yFeet) {
      setStatus("Both clicks landed on the same spot. Click a different second point.");
      return;
    }
    setPointB(pxPoint);
    setStatus("Both ends set. Check the length in feet, then choose Trace outlines.");
  }

  function usePhotoWidth(): void {
    const width = Number(photoWidthFeet);
    if (!photoWidthFeet.trim() || !Number.isFinite(width) || width <= 0) {
      setStatus("Type how wide the whole photo is, in feet, as a number above zero.");
      return;
    }
    setPointA({ xFeet: 0, yFeet: 0 });
    setPointB({ xFeet: imagePx.width, yFeet: 0 });
    setLengthFeet(String(round1(width)));
    setStatus(`Scale set: the photo is ${round1(width)} feet wide. Choose Trace outlines to start.`);
  }

  function startScaleOver(): void {
    setPointA(null);
    setPointB(null);
    setTracePoints([]);
    setMode("calibrate");
    setStatus("Scale cleared. Your drawing is kept. Click the first end of a line whose length you know.");
  }

  /** Converts a click on the drawing into feet, using the SVG's own transform. */
  function feetFromSvgClick(event: ReactMouseEvent<SVGSVGElement>): MapPoint | null {
    if (!feetSize) return null;
    const matrix = event.currentTarget.getScreenCTM();
    if (!matrix) return null;
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    if (point.x < 0 || point.y < 0 || point.x > feetSize.width || point.y > feetSize.height) {
      return null;
    }
    return { xFeet: round1(point.x), yFeet: round1(point.y) };
  }

  function addCorner(point: MapPoint): void {
    const next = [...tracePoints, point];
    setTracePoints(next);
    const more = traceMin - next.length;
    setStatus(
      `Corner ${next.length} of the ${traceName} at ${point.xFeet} feet east and ${point.yFeet} feet south. ` +
        (more > 0
          ? `Add at least ${more} more.`
          : "Add more corners, or choose Finish outline."),
    );
  }

  function onSvgClick(event: ReactMouseEvent<SVGSVGElement>): void {
    const at = feetFromSvgClick(event);
    if (!at) return;
    if (mode === "trace") {
      addCorner(at);
      return;
    }
    if (mode === "place") {
      const next = addObject(objects, objectKind, at);
      const created = next[next.length - 1];
      setObjects(next);
      setSelectedObjectId(created?.id ?? null);
      setStatus(
        `Placed ${created?.label ?? OBJECT_KIND_NAMES[objectKind]} at ${at.xFeet} feet east and ${at.yFeet} feet south.`,
      );
      return;
    }
    setStatus("The scale is set. Choose Trace outlines or Place markers to draw.");
  }

  function addTypedCorner(): void {
    const east = Number(cornerEast);
    const south = Number(cornerSouth);
    if (
      !cornerEast.trim() ||
      !cornerSouth.trim() ||
      !Number.isFinite(east) ||
      !Number.isFinite(south) ||
      east < 0 ||
      south < 0
    ) {
      setStatus("Type both distances in feet, as numbers of zero or more.");
      return;
    }
    addCorner({ xFeet: round1(east), yFeet: round1(south) });
    setCornerEast("");
    setCornerSouth("");
  }

  function finishOutline(): void {
    const result = addShape(shapes, shapeKind, tracePoints);
    if (!result.ok) {
      setStatus(result.message);
      return;
    }
    setShapes(result.shapes);
    setSelectedShapeId(result.shape.id);
    setTracePoints([]);
    setStatus(
      `Added ${result.shape.label}, ${describeSize(result.shape)}.` +
        (result.shape.kind === "house"
          ? ` Its height starts at ${DEFAULT_HOUSE_HEIGHT_FEET} feet; change it in the outlines table.`
          : ""),
    );
  }

  function undoCorner(): void {
    if (tracePoints.length === 0) return;
    const next = tracePoints.slice(0, -1);
    setTracePoints(next);
    setStatus(`Removed the last corner. ${next.length} ${next.length === 1 ? "corner" : "corners"} left.`);
  }

  function cancelOutline(): void {
    setTracePoints([]);
    setStatus("Outline cancelled. Nothing was added.");
  }

  function setNorth(degrees: number): void {
    const normalized = normalizeDegrees(degrees);
    setNorthDegrees(normalized);
    setNorthText(String(normalized));
    setStatus(describeNorth(normalized));
  }

  function onObjectRowKeyDown(event: ReactKeyboardEvent<HTMLTableRowElement>, id: string): void {
    if (event.target !== event.currentTarget) return;
    const result = applyKeyboard(objects, id, event.key, event.shiftKey);
    if (!result) return;
    event.preventDefault();
    setObjects(result.objects);
    if (!result.objects.some((object) => object.id === id)) {
      setSelectedObjectId(result.objects[0]?.id ?? null);
    }
    setStatus(result.message);
  }

  function onShapeRowKeyDown(event: ReactKeyboardEvent<HTMLTableRowElement>, id: string): void {
    // Keys typed into the height box belong to that box, not the row.
    if (event.target !== event.currentTarget) return;
    const result = applyShapeKeyboard(shapes, id, event.key);
    if (!result) return;
    event.preventDefault();
    setShapes(result.shapes);
    if (!result.shapes.some((shape) => shape.id === id)) {
      setSelectedShapeId(result.shapes[0]?.id ?? null);
    }
    setStatus(result.message);
  }

  async function onSave(): Promise<void> {
    if (!pointA || !pointB || !perFoot) {
      setStatus("Set the scale before saving, so everything can be stored in feet.");
      return;
    }
    if (tracePoints.length > 0) {
      setStatus("Finish or cancel the outline you are tracing, then save.");
      return;
    }
    const calibration: MapCalibration = {
      aPx: pointA,
      bPx: pointB,
      lengthFeet: round1(knownFeet),
    };
    setSaving(true);
    try {
      const result = await savePlan({
        imageFileName,
        imagePx,
        calibration,
        objects: objects.map((object) => ({
          ...object,
          center: { xFeet: round1(object.center.xFeet), yFeet: round1(object.center.yFeet) },
          radiusFeet: round1(object.radiusFeet),
        })),
        shapes,
        northDegrees,
      });
      setStatus(result.message);
    } catch {
      setStatus("Saving failed, so nothing changed. Check your connection and try again.");
    } finally {
      setSaving(false);
    }
  }

  const north = feetSize
    ? { x: feetSize.width - northRadius * 1.6, y: northRadius * 1.9 }
    : null;

  return (
    <div className={styles.wrap}>
      <fieldset className={styles.controls}>
        <legend>What are you doing?</legend>
        <button type="button" aria-pressed={mode === "calibrate"} onClick={() => chooseMode("calibrate")}>
          Set the scale
        </button>
        <button
          type="button"
          aria-pressed={mode === "trace"}
          disabled={!perFoot}
          onClick={() => chooseMode("trace")}
        >
          Trace outlines
        </button>
        <button
          type="button"
          aria-pressed={mode === "place"}
          disabled={!perFoot}
          onClick={() => chooseMode("place")}
        >
          Place markers
        </button>
      </fieldset>

      {mode === "calibrate" ? (
        <fieldset className={styles.controls}>
          <legend>Scale</legend>
          <label htmlFor={`${uid}-length`}>Length of the line you clicked (feet)</label>
          <input
            id={`${uid}-length`}
            type="number"
            min="1"
            step="0.5"
            value={lengthFeet}
            onChange={(event) => setLengthFeet(event.target.value)}
          />
          <label htmlFor={`${uid}-width`}>Or: how wide the whole photo is (feet)</label>
          <input
            id={`${uid}-width`}
            type="number"
            min="1"
            step="1"
            value={photoWidthFeet}
            onChange={(event) => setPhotoWidthFeet(event.target.value)}
          />
          <button type="button" onClick={usePhotoWidth}>
            Use this width
          </button>
          {pointA || pointB ? (
            <button type="button" onClick={startScaleOver}>
              Start the scale over
            </button>
          ) : null}
        </fieldset>
      ) : null}

      {mode === "trace" ? (
        <fieldset className={styles.controls}>
          <legend>Trace an outline</legend>
          <label htmlFor={`${uid}-shape-kind`}>What are you tracing?</label>
          <select
            id={`${uid}-shape-kind`}
            value={shapeKind}
            onChange={(event) => setShapeKind(event.target.value as ShapeKind)}
          >
            {SHAPE_KINDS.map((option) => (
              <option key={option} value={option}>
                {SHAPE_KIND_NAMES[option]}
                {isClosedKind(option) ? "" : " (line)"}
              </option>
            ))}
          </select>
          <button type="button" onClick={finishOutline} disabled={tracePoints.length < traceMin}>
            Finish outline
          </button>
          <button type="button" onClick={undoCorner} disabled={tracePoints.length === 0}>
            Undo last corner
          </button>
          <button type="button" onClick={cancelOutline} disabled={tracePoints.length === 0}>
            Cancel outline
          </button>
          <p className={styles.hint}>
            {tracePoints.length} of at least {traceMin} corners. You can also type a corner:
          </p>
          <label htmlFor={`${uid}-east`}>Feet east of the photo&apos;s left edge</label>
          <input
            id={`${uid}-east`}
            type="number"
            min="0"
            step="0.5"
            value={cornerEast}
            onChange={(event) => setCornerEast(event.target.value)}
          />
          <label htmlFor={`${uid}-south`}>Feet south of the photo&apos;s top edge</label>
          <input
            id={`${uid}-south`}
            type="number"
            min="0"
            step="0.5"
            value={cornerSouth}
            onChange={(event) => setCornerSouth(event.target.value)}
          />
          <button type="button" onClick={addTypedCorner}>
            Add corner
          </button>
        </fieldset>
      ) : null}

      {mode === "place" ? (
        <fieldset className={styles.controls}>
          <legend>Place a marker</legend>
          <label htmlFor={`${uid}-object-kind`}>What are you placing?</label>
          <select
            id={`${uid}-object-kind`}
            value={objectKind}
            onChange={(event) => setObjectKind(event.target.value as ObjectKind)}
          >
            {OBJECT_KINDS.map((option) => (
              <option key={option} value={option}>
                {OBJECT_KIND_NAMES[option]}
              </option>
            ))}
          </select>
        </fieldset>
      ) : null}

      {perFoot ? (
        <fieldset className={styles.controls}>
          <legend>North arrow</legend>
          <label htmlFor={`${uid}-north`}>North, in degrees clockwise from the top of the photo</label>
          <input
            id={`${uid}-north`}
            type="number"
            min="0"
            max="359"
            step="5"
            value={northText}
            onChange={(event) => {
              setNorthText(event.target.value);
              const value = Number(event.target.value);
              if (event.target.value.trim() && Number.isFinite(value)) {
                setNorthDegrees(normalizeDegrees(value));
              }
            }}
            onBlur={() => setNorth(northDegrees)}
          />
          <button type="button" onClick={() => setNorth(northDegrees - 15)}>
            Turn north 15&deg; left
          </button>
          <button type="button" onClick={() => setNorth(northDegrees + 15)}>
            Turn north 15&deg; right
          </button>
          <p className={styles.hint}>{describeNorth(northDegrees)}</p>
        </fieldset>
      ) : null}

      <p className={styles.status} role="status" aria-live="polite">
        {status}
      </p>

      {hasUtility ? (
        <p className={styles.note}>
          You marked a buried utility. Call 811 a few days before you dig near
          it. The call is free, and they mark the lines for you.
        </p>
      ) : null}

      {feetSize && north ? (
        <svg
          className={cx(styles.canvas, mode !== "calibrate" && styles.drawing)}
          viewBox={`0 0 ${feetSize.width} ${feetSize.height}`}
          role="img"
          aria-label="Site map drawing. The tables below list the same outlines and markers."
          onClick={onSvgClick}
        >
          <defs>
            <pattern id={`${uid}-house`} width="2" height="2" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width="2" height="2" className={styles.fillHouse} />
              <line x1="0" y1="0" x2="0" y2="2" className={styles.patternStroke} strokeWidth="0.5" />
            </pattern>
            <pattern id={`${uid}-driveway`} width="2" height="2" patternUnits="userSpaceOnUse">
              <rect width="2" height="2" className={styles.fillHard} />
              <circle cx="1" cy="1" r="0.35" className={styles.patternDot} />
            </pattern>
            <pattern id={`${uid}-patio`} width="2" height="2" patternUnits="userSpaceOnUse">
              <rect width="2" height="2" className={styles.fillHard} />
              <path d="M0 0 H2 M0 0 V2" className={styles.patternStroke} strokeWidth="0.25" />
            </pattern>
            <pattern id={`${uid}-bed`} width="2" height="2" patternUnits="userSpaceOnUse">
              <rect width="2" height="2" className={styles.fillBed} />
              <line x1="0" y1="1" x2="2" y2="1" className={styles.patternStroke} strokeWidth="0.3" />
            </pattern>
          </defs>
          <image
            href={imageUrl}
            width={feetSize.width}
            height={feetSize.height}
            preserveAspectRatio="none"
          />
          {shapes.map((shape) => {
            const selected = selectedShapeId === shape.id;
            const at = labelPoint(shape.points);
            return (
              <g key={shape.id}>
                {isClosedKind(shape.kind) ? (
                  <polygon
                    points={pointsAttr(shape.points)}
                    fill={`url(#${uid}-${shape.kind})`}
                    className={selected ? styles.outlineSelected : styles.outline}
                    strokeWidth={stroke * (selected ? 2.5 : 1.5)}
                  />
                ) : (
                  <polyline
                    points={pointsAttr(shape.points)}
                    className={cx(
                      shape.kind === "fence" ? styles.fence : styles.pathLine,
                      selected && styles.lineSelected,
                    )}
                    strokeWidth={stroke * (shape.kind === "path" ? 4 : 2)}
                  />
                )}
                <text x={at.xFeet} y={at.yFeet} fontSize={labelSize} className={styles.mapLabel}>
                  {shape.label}
                </text>
              </g>
            );
          })}
          {objects.map((object) => (
            <circle
              key={object.id}
              cx={object.center.xFeet}
              cy={object.center.yFeet}
              r={object.radiusFeet}
              className={objectClass(object, selectedObjectId === object.id)}
              strokeWidth={stroke * 1.5}
            />
          ))}
          {tracePoints.length > 0 ? (
            <g>
              <polyline
                points={pointsAttr(tracePoints)}
                className={styles.traceLine}
                strokeWidth={stroke * 2}
                strokeDasharray={`${stroke * 6} ${stroke * 4}`}
              />
              {tracePoints.map((point, index) => (
                <circle
                  key={`${point.xFeet}-${point.yFeet}-${index}`}
                  cx={point.xFeet}
                  cy={point.yFeet}
                  r={stroke * 4}
                  className={styles.tracePoint}
                />
              ))}
            </g>
          ) : null}
          <g transform={`rotate(${northDegrees} ${north.x} ${north.y})`} aria-hidden="true">
            <circle cx={north.x} cy={north.y} r={northRadius} className={styles.northDial} strokeWidth={stroke * 1.5} />
            <polygon
              points={`${north.x},${north.y - northRadius * 0.85} ${north.x - northRadius * 0.35},${north.y + northRadius * 0.4} ${north.x},${north.y + northRadius * 0.1} ${north.x + northRadius * 0.35},${north.y + northRadius * 0.4}`}
              className={styles.northNeedle}
            />
            <text
              x={north.x}
              y={north.y - northRadius * 1.1}
              fontSize={northRadius * 0.6}
              textAnchor="middle"
              className={styles.mapLabel}
            >
              N
            </text>
          </g>
        </svg>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element -- user upload served by our own route
        <img
          src={imageUrl}
          alt="Your uploaded site photo, waiting for a scale line"
          className={styles.image}
          onClick={onImageClick}
        />
      )}

      <table className={styles.table}>
        <caption>
          Outlines in feet. Select a row, then use arrow keys to move the whole
          outline one foot, and Delete to remove it.
        </caption>
        <thead>
          <tr>
            <th scope="col">Outline</th>
            <th scope="col">Kind</th>
            <th scope="col">Corners</th>
            <th scope="col">Size</th>
            <th scope="col">Height (feet)</th>
          </tr>
        </thead>
        <tbody>
          {shapes.length === 0 ? (
            <tr>
              <td colSpan={5}>No outlines traced yet. Start with the house.</td>
            </tr>
          ) : (
            shapes.map((shape) => (
              <tr
                key={shape.id}
                tabIndex={0}
                aria-selected={selectedShapeId === shape.id}
                className={selectedShapeId === shape.id ? styles.rowSelected : styles.row}
                onClick={() => setSelectedShapeId(shape.id)}
                onFocus={() => setSelectedShapeId(shape.id)}
                onKeyDown={(event) => onShapeRowKeyDown(event, shape.id)}
              >
                <th scope="row">{shape.label}</th>
                <td>{SHAPE_KIND_NAMES[shape.kind]}</td>
                <td>{shape.points.length}</td>
                <td>{describeSize(shape)}</td>
                <td>
                  {shape.kind === "house" ? (
                    <input
                      className={styles.cellInput}
                      type="number"
                      min="1"
                      max="200"
                      step="1"
                      defaultValue={shape.heightFeet ?? DEFAULT_HOUSE_HEIGHT_FEET}
                      aria-label={`Height of ${shape.label} in feet`}
                      onChange={(event) =>
                        setShapes((current) =>
                          setShapeHeight(current, shape.id, Number(event.target.value)),
                        )
                      }
                    />
                  ) : (
                    "Not used"
                  )}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      <table className={styles.table}>
        <caption>
          Markers in feet. Select a row, then use arrow keys to move it, Shift
          plus arrow keys to resize it, and Delete to remove it.
        </caption>
        <thead>
          <tr>
            <th scope="col">Marker</th>
            <th scope="col">Kind</th>
            <th scope="col">Position from the top-left corner</th>
            <th scope="col">Radius (feet)</th>
          </tr>
        </thead>
        <tbody>
          {objects.length === 0 ? (
            <tr>
              <td colSpan={4}>No markers placed yet.</td>
            </tr>
          ) : (
            objects.map((object) => (
              <tr
                key={object.id}
                tabIndex={0}
                aria-selected={selectedObjectId === object.id}
                className={selectedObjectId === object.id ? styles.rowSelected : styles.row}
                onClick={() => setSelectedObjectId(object.id)}
                onFocus={() => setSelectedObjectId(object.id)}
                onKeyDown={(event) => onObjectRowKeyDown(event, object.id)}
              >
                <th scope="row">{object.label}</th>
                <td>{OBJECT_KIND_NAMES[object.kind]}</td>
                <td>
                  {object.center.xFeet} ft east, {object.center.yFeet} ft south
                </td>
                <td>{object.radiusFeet}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      <button type="button" className={styles.save} onClick={onSave} disabled={saving}>
        {saving ? "Saving..." : "Save map"}
      </button>
    </div>
  );
}
