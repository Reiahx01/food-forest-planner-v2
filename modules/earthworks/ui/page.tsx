import {
  Card,
  GlossaryTerm,
} from "../../../packages/ui/src/index.ts";
import { readSiteContext, suggestions } from "../logic/rules";

export interface ModulePageProps {
  searchParams?: Record<string, string | string[] | undefined>;
}

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function EarthworksPage({
  searchParams,
}: ModulePageProps) {
  const context = readSiteContext({
    roof: first(searchParams?.roof),
    rain: first(searchParams?.rain),
    slope: first(searchParams?.slope),
    distance: first(searchParams?.distance),
  });
  const list = suggestions(context);

  return (
    <>
      <Card title="Your site numbers">
        <p>
          Fill in four numbers and press Calculate. Nothing is sent anywhere
          except this page.
        </p>
        <form method="get" action="">
          <label htmlFor="roof">Roof area (square feet)</label>
          <input
            id="roof"
            name="roof"
            type="number"
            min="0"
            step="10"
            defaultValue={context.roofSquareFeet}
          />
          <label htmlFor="rain">Rain in one storm (inches)</label>
          <input
            id="rain"
            name="rain"
            type="number"
            min="0"
            step="0.1"
            defaultValue={context.rainInches}
          />
          <label htmlFor="slope">Steepest slope you would dig on (%)</label>
          <input
            id="slope"
            name="slope"
            type="number"
            min="0"
            step="1"
            defaultValue={context.slopePercent}
          />
          <label htmlFor="distance">
            Distance from the spot to your building (feet)
          </label>
          <input
            id="distance"
            name="distance"
            type="number"
            min="0"
            step="1"
            defaultValue={context.distanceToFoundationFeet}
          />
          <button type="submit">Calculate</button>
        </form>
      </Card>

      <Card title="Suggestions">
        <ul>
          {list.map((item) => (
            <li key={item.title + item.reason}>
              <strong>{item.title}</strong>
              <span>{item.reason}</span>
              {item.guardrail ? (
                <span role="note">Safety note: read this before you dig.</span>
              ) : null}
            </li>
          ))}
        </ul>
        <p>
          Read the plain meaning of a <GlossaryTerm term="swale" /> before
          planning one.
        </p>
      </Card>

      <Card title="Before you dig">
        <p role="note">
          Call 811 before you dig so underground lines get marked. It is free.
          Then check local building code and HOA rules before changing how water
          moves on your land.
        </p>
      </Card>
    </>
  );
}
