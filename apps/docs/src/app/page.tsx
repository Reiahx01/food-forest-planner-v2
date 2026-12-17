import featuresJson from "../generated/features.json";

interface Feature {
  id: string;
  title: string;
  href: string;
  order: number;
  dependsOn: string[];
  schemaNames: string[];
  blurb: string;
}

/** Feature list generated from the module manifests by scripts/generate.ts. */

export default function DocsHomePage() {
  return (
    <>
      <h1>Features</h1>
      <p>
        This list is generated from the module manifests. Adding or removing a
        module updates it on the next docs build.
      </p>
      <table>
        <caption>Module features in navigation order</caption>
        <thead>
          <tr>
            <th scope="col">Module</th>
            <th scope="col">What it does</th>
            <th scope="col">Depends on</th>
            <th scope="col">Schemas exposed</th>
            <th scope="col">Guide</th>
          </tr>
        </thead>
        <tbody>
          {features.map((feature) => (
            <tr key={feature.id}>
              <th scope="row">{feature.title}</th>
              <td>{feature.blurb}</td>
              <td>
                {feature.dependsOn.length > 0 ? feature.dependsOn.join(", ") : "None"}
              </td>
              <td>{feature.schemaNames.join(", ") || "None"}</td>
              <td>
                <a href={`/guides/${feature.id}`}>{feature.title} guide</a>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        <a href="/reference">See the generated data reference tables.</a>
      </p>
    </>
  );
}
