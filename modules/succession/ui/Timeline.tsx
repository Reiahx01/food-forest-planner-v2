"use client";

import { useState } from "react";
import styles from "./timeline.module.css";

export interface TimelineProps {
  years: readonly number[];
  rows: ReadonlyArray<{
    plantId: string;
    label: string;
    matureRadiusFeet: number;
    radii: Record<number, number>;
  }>;
}

/**
 * Timeline slider stub. The slider, the drawing, and the text list stay in
 * sync; the text list is the full non-visual equivalent of the SVG.
 */
export function Timeline({ years, rows }: TimelineProps) {
  const [index, setIndex] = useState(1);
  const year = years[index] ?? years[0] ?? 1;
  const maxRadius = Math.max(
    ...rows.map((row) => row.radii[year] ?? row.matureRadiusFeet),
    1,
  );

  return (
    <div className={styles.wrap}>
      <label htmlFor="year-slider">Pick a design year</label>
      <input
        id="year-slider"
        className={styles.slider}
        type="range"
        min={0}
        max={years.length - 1}
        step={1}
        value={index}
        onChange={(event) => setIndex(Number(event.target.value))}
        aria-valuetext={`Year ${year}`}
      />
      <p className={styles.yearLine} role="status">
        Showing year {year}. Canopy sizes below are in feet.
      </p>

      <svg
        className={styles.svg}
        viewBox="0 0 100 60"
        role="img"
        aria-label={`Canopy drawing for year ${year}`}
      >
        {rows.map((row, position) => {
          const radius = row.radii[year] ?? 0;
          const drawn = (radius / maxRadius) * 16;
          const cx = 10 + position * (80 / Math.max(rows.length - 1, 1));
          return (
            <g key={row.plantId}>
              <circle
                cx={cx}
                cy={22}
                r={Math.max(drawn, 0.5)}
                className={styles.canopy}
              />
              <text x={cx} y={44} textAnchor="middle" className={styles.svgLabel}>
                {row.label}
              </text>
              <text x={cx} y={50} textAnchor="middle" className={styles.svgLabel}>
                {radius} ft
              </text>
            </g>
          );
        })}
      </svg>

      <table className={styles.table}>
        <caption>Canopy radius by plant in year {year}</caption>
        <thead>
          <tr>
            <th scope="col">Plant</th>
            <th scope="col">Radius now (ft)</th>
            <th scope="col">Radius at maturity (ft)</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.plantId}>
              <th scope="row">{row.label}</th>
              <td>{row.radii[year] ?? 0}</td>
              <td>{row.matureRadiusFeet}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
