import { Card } from "../../../packages/ui/src/index.ts";
import { moonInfo } from "../../../packages/core/src/lunar/moon.ts";
import {
  TRADITIONAL_GUIDANCE,
  WEEKDAYS,
  monthGrid,
  traditionNoteFor,
} from "../logic/calendar.ts";
import styles from "./lunar.module.css";

export default function LunarPage() {
  const now = new Date();
  const year = now.getFullYear();
  const month0Based = now.getMonth();
  const weeks = monthGrid(year, month0Based);
  const monthName = now.toLocaleDateString("en-US", { month: "long" });
  const today = moonInfo(now);

  return (
    <>
      <Card title={`Moon calendar for ${monthName} ${year}`}>
        <p>
          The moon&apos;s phase is computed on your own server from a local
          astronomy library. Nothing is sent to, or fetched from, another site.
          Today the moon is a {today.name.toLowerCase()} with{" "}
          {Math.round(today.illumination * 100)}% of the disc lit.
        </p>
        <table className={styles.grid}>
          <caption>Moon phase by day for {monthName}</caption>
          <thead>
            <tr>
              {WEEKDAYS.map((day) => (
                <th key={day} scope="col">
                  {day}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {weeks.map((week, weekIndex) => (
              <tr key={weekIndex}>
                {week.map((cell, cellIndex) => (
                  <td key={cellIndex} className={styles.cell}>
                    {cell ? (
                      <>
                        <span className={styles.day}>{cell.day}</span>
                        <span className={styles.phase}>{cell.moon.name}</span>
                        <span className={styles.light}>
                          {Math.round(cell.moon.illumination * 100)}% lit
                        </span>
                      </>
                    ) : null}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          <a href="/api/lunar/ics" download="moon-calendar.ics">
            Download this month&apos;s moon phases (.ics)
          </a>
        </p>
      </Card>

      <Card title="Traditional planting notes">
        <p className={styles.traditionNote}>
          These notes come from long-standing moon-gardening tradition. They are
          shared as tradition, not as science.
        </p>
        <ul>
          {Object.entries(TRADITIONAL_GUIDANCE).map(([phase, note]) => (
            <li key={phase}>
              <strong>{phase}:</strong> {note}
            </li>
          ))}
        </ul>
        <p>
          Today&apos;s tradition note:{" "}
          {traditionNoteFor(today.name) ??
            "No traditional note for today's phase."}
        </p>
      </Card>
    </>
  );
}
