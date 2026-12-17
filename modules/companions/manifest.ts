import { defineModule } from "../../packages/core/src/index.ts";
import {
  CompanionEdgeSchema,
  CompanionGraphSchema,
} from "../../packages/core/src/schemas/companions.ts";

export const manifest = defineModule({
  id: "companions",
  title: "Companions",
  nav: { href: "/modules/companions", icon: "link", order: 30 },
  load: () => import("./ui/page"),
  schemas: {
    edge: CompanionEdgeSchema,
    graph: CompanionGraphSchema,
  },
  docs: "./README.mdx",
  dependsOn: ["plants"],
});
