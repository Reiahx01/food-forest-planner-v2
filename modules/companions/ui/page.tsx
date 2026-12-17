import {
  companionGraph,
  plantById,
  plants,
} from "../../../packages/data/src/index.ts";
import {
  Card,
  GlossaryTerm,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../../../packages/ui/src/index.ts";
import {
  guildMemberIds,
  missingGuildFunctions,
  supportingEdges,
} from "../logic/guild.ts";

export interface ModulePageProps {
  searchParams?: Record<string, string | string[] | undefined>;
}

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function CompanionsPage({
  searchParams,
}: ModulePageProps) {
  const centerId = first(searchParams?.tree) ?? plants[0]!.id;
  const center = plantById(centerId) ?? plants[0]!;
  const memberIds = guildMemberIds(companionGraph.edges, center.id);
  const members = memberIds
    .map((id) => plantById(id))
    .filter((plant): plant is NonNullable<typeof plant> => Boolean(plant));
  const missing = missingGuildFunctions(center, members);
  const supportEdges = supportingEdges(companionGraph.edges, center.id);

  return (
    <Tabs defaultValue="graph">
      <TabsList>
        <TabsTrigger value="graph">Companion graph</TabsTrigger>
        <TabsTrigger value="guild">Guild builder</TabsTrigger>
      </TabsList>

      <TabsContent value="graph">
        <Card title="Typed companion graph">
          <p>
            Each row is one claim about two plants. The kind of claim and how
            well it is supported are both shown, because much of companion
            planting is tradition rather than settled science.
          </p>
          <table>
            <caption>Companion relationships in the seed graph</caption>
            <thead>
              <tr>
                <th scope="col">Plant A</th>
                <th scope="col">Plant B</th>
                <th scope="col">Relationship</th>
                <th scope="col">Evidence</th>
                <th scope="col">Source</th>
              </tr>
            </thead>
            <tbody>
              {companionGraph.edges.map((edge) => (
                <tr key={`${edge.a}-${edge.b}-${edge.type}`}>
                  <td>{plantById(edge.a)?.commonName ?? edge.a}</td>
                  <td>{plantById(edge.b)?.commonName ?? edge.b}</td>
                  <td>{edge.type}</td>
                  <td>{edge.evidence}</td>
                  <td>{edge.source}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </TabsContent>

      <TabsContent value="guild">
        <Card title="Guild builder">
          <form method="get" action="">
            <label htmlFor="tree">Center tree</label>
            <select id="tree" name="tree" defaultValue={center.id}>
              {plants.map((plant) => (
                <option key={plant.id} value={plant.id}>
                  {plant.commonName}
                </option>
              ))}
            </select>
            <button type="submit">Show this guild</button>
          </form>

          <h3>Plants already linked to {center.commonName}</h3>
          {members.length === 0 ? (
            <p>No seed companions link to this plant yet.</p>
          ) : (
            <ul>
              {members.map((plant) => (
                <li key={plant.id}>
                  {plant.commonName}: {plant.functions.join(", ")}
                </li>
              ))}
            </ul>
          )}

          <h3>Jobs still missing around {center.commonName}</h3>
          {missing.length === 0 ? (
            <p>This planting covers every guild job.</p>
          ) : (
            <ul>
              {missing.map((fn) => (
                <li key={fn}>{fn}</li>
              ))}
            </ul>
          )}
          <p>
            Supporting edges counted here: {supportEdges.length}. Inhibits and
            shared-pest edges are listed in the graph tab but never recommended
            as plantings.
          </p>
          <p>
            Want the plain meaning of a <GlossaryTerm term="guild" /> or of{" "}
            <GlossaryTerm term="chop and drop" />? Tap either button.
          </p>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
