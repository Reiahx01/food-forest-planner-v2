import { describe, expect, it } from "vitest";
import {
  companionGraph,
  plantById,
  plants,
} from "../../../packages/data/src/index.ts";
import {
  guildMemberIds,
  missingGuildFunctions,
  supportingEdges,
} from "./guild.ts";

const apple = plantById("apple");
const caragana = plantById("caragana");
const yarrow = plantById("yarrow");
const comfrey = plantById("comfrey");

describe("companions module logic", () => {
  it("finds supporting edges for the center tree", () => {
    const edges = supportingEdges(companionGraph.edges, "apple");
    expect(edges.length).toBeGreaterThanOrEqual(3);
    expect(guildMemberIds(companionGraph.edges, "apple")).toContain("caragana");
  });

  it("ignores inhibits and shares-pests edges when building a guild", () => {
    const ids = new Set(guildMemberIds(companionGraph.edges, "strawberry"));
    expect(ids.has("apple")).toBe(false); // shares-pests edge, not support
  });

  it("lists the guild functions still missing for a chosen center", () => {
    expect(apple && caragana && yarrow && comfrey).toBeTruthy();
    if (!apple || !caragana || !yarrow || !comfrey) return;
    const withTeam = missingGuildFunctions(apple, [caragana, yarrow, comfrey]);
    expect(withTeam).toEqual(["groundcover"]);
    const alone = missingGuildFunctions(apple, []);
    expect(alone.length).toBeGreaterThan(3);
  });

  it("always uses plants that exist in the library", () => {
    const ids = guildMemberIds(companionGraph.edges, "apple");
    for (const id of ids) {
      expect(plants.some((p) => p.id === id)).toBe(true);
    }
  });
});
