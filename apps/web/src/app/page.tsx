// Direct import keeps the ui barrel's client components off the home page.
import { Card } from "../../../../packages/ui/src/card/Card.tsx";
import { orderedRegistry } from "../registry.ts";

export default function HomePage() {
  const modules = orderedRegistry();
  return (
    <>
      <h1>Plan your food forest, one step at a time</h1>
      <Card title="Start anywhere">
        <p>
          This planner grows with you. Draw your site, browse plants that fit
          your zones, build a guild around a favorite tree, plan water with
          guardrails, and see how the canopy fills in over twenty years.
        </p>
        <ul>
          {modules.map((manifest) => (
            <li key={manifest.id}>
              <a href={manifest.nav.href}>{manifest.title}</a>
            </li>
          ))}
        </ul>
      </Card>
      <Card title="How to read this app">
        <p>
          Every page works with a keyboard alone. Words like swale or guild have
          plain-language definitions you can open with a button. Gold outlines
          always show where keyboard focus is, and zone information always comes
          with words as well as patterns, never color by itself.
        </p>
      </Card>
    </>
  );
}
