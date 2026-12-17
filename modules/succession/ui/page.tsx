import { plants } from "../../../packages/data/src/index.ts";
import { Card } from "../../../packages/ui/src/index.ts";
import {
  TIMELINE_YEARS,
  buildTimeline,
} from "../logic/timeline.ts";
import { Timeline } from "./Timeline.tsx";

export default function SuccessionPage() {
  const rows = buildTimeline(plants);
  return (
    <>
      <Card title="How the planting fills in over time">
        <p>
          A food forest changes year by year. Move the slider to see how wide
          each canopy grows in years 1, 3, 5, 10, and 20. Sizes come from a
          simple growth curve; treat them as estimates for spacing, not
          promises.
        </p>
        <Timeline years={TIMELINE_YEARS} rows={rows} />
      </Card>
      <Card title="Why a curve">
        <p>
          Growth starts slow, speeds up around the halfway point, then settles
          at the plant&apos;s mature spread. The curve lives in the shared core
          package so every module uses the same math.
        </p>
      </Card>
    </>
  );
}
