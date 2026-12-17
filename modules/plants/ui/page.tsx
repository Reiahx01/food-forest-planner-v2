import { plants } from "../../../packages/data/src/index.ts";
import { Card, GlossaryTerm } from "../../../packages/ui/src/index.ts";
import type { Plant } from "../../../packages/core/src/schemas/plants.ts";
import {
  FUNCTION_LABELS,
  type PlantFunction,
} from "./page-types.ts";
import styles from "./plants.module.css";

function zonePatternClass(plant: Plant): string {
  if (plant.usdaZones.max <= 5) return styles.zoneCold ?? "";
  if (plant.usdaZones.min >= 7) return styles.zoneWarm ?? "";
  return styles.zoneMild ?? "";
}

function ProvenanceBadge({ provenance }: { provenance: Plant["provenance"] }) {
  return (
    <span
      className={
        provenance === "curated"
          ? styles.badgeCurated
          : styles.badgeAiResearched
      }
    >
      {provenance === "curated"
        ? "Curated record"
        : "AI-researched, verify before you rely on it"}
    </span>
  );
}

export default async function PlantsPage() {
  return (
    <>
      <Card title="Seed plant library">
        <p>
          These plants come with the planner. Every record shows its sources and
          whether a person checked it. Some plants do jobs like fixing nitrogen
          or pulling minerals up from deep soil; those words have plain meanings
          you can open with the buttons below.
        </p>
        <table className={styles.table}>
          <caption className={styles.caption}>
            Seed plants with their jobs, sizes, and safety notes
          </caption>
          <thead>
            <tr>
              <th scope="col">Plant</th>
              <th scope="col">Jobs it does</th>
              <th scope="col">Mature size</th>
              <th scope="col">Sun</th>
              <th scope="col">Water</th>
              <th scope="col">USDA zones</th>
              <th scope="col">Edible parts</th>
              <th scope="col">Safety</th>
              <th scope="col">Wildlife value</th>
              <th scope="col">Record type</th>
              <th scope="col">Sources</th>
            </tr>
          </thead>
          <tbody>
            {plants.map((plant) => (
              <tr key={plant.id}>
                <th scope="row">
                  {plant.commonName}
                  <span className={styles.scientific}>
                    {plant.scientificName}
                  </span>
                </th>
                <td>
                  <ul className={styles.jobList}>
                    {plant.functions.map((fn) => (
                      <li key={fn}>{FUNCTION_LABELS[fn as PlantFunction]}</li>
                    ))}
                  </ul>
                </td>
                <td>
                  {plant.matureSize.heightFeet} ft tall, {plant.matureSize.spreadFeet} ft
                  wide
                </td>
                <td>{plant.sun}</td>
                <td>{plant.water}</td>
                <td>
                  {/* Zones carry a pattern plus a text label, never color alone. */}
                  <span className={zonePatternClass(plant)} aria-hidden="true" />
                  Zones {plant.usdaZones.min} to {plant.usdaZones.max}
                </td>
                <td>
                  {plant.edibleParts.length > 0
                    ? plant.edibleParts.join(", ")
                    : "None"}
                </td>
                <td>
                  {plant.toxicToPets || plant.toxicToChildren
                    ? "Can harm pets or children; keep away and wash hands"
                    : "No known hazards in our sources"}
                </td>
                <td>{plant.wildlifeValue}</td>
                <td>
                  <ProvenanceBadge provenance={plant.provenance} />
                </td>
                <td>
                  <details>
                    <summary>View sources</summary>
                    <ul>
                      {plant.sources.map((source) => (
                        <li key={source.url}>
                          <a href={source.url} rel="noreferrer noopener">
                            {source.title}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </details>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <Card title="About AI-researched records">
        <p>
          The planner can draft plant records with AI research. That service is
          not switched on yet. When it is, every rule below will hold:
        </p>
        <ul>
          <li>AI output must pass the plant data check before it is stored.</li>
          <li>Every record lists its sources so you can check the claims.</li>
          <li>Requests are rate limited so the service stays fair.</li>
          <li>AI text renders as plain text only; it is never run as code.</li>
          <li>
            AI-researched records always carry the badge
            &ldquo;AI-researched, verify before you rely on it.&rdquo;
          </li>
        </ul>
        <p>
          The draft endpoint answers with &ldquo;not implemented&rdquo; today:{" "}
          <code>POST /api/research</code>.
        </p>
      </Card>

      <p className={styles.termRow}>
        Words used here: <GlossaryTerm term="dynamic accumulator" />
      </p>
    </>
  );
}
