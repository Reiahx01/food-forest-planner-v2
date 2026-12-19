import { defineModule } from "../../packages/core/src/index.ts";
import {
  MapObjectSchema,
  MapPlanSchema,
  MapShapeSchema,
} from "../../packages/core/src/schemas/map.ts";

export const manifest = defineModule({
  id: "site-map",
  title: "Site map",
  nav: { href: "/modules/site-map", icon: "map", order: 10 },
  schemas: {
    mapObject: MapObjectSchema,
    mapShape: MapShapeSchema,
    mapPlan: MapPlanSchema,
  },
  docs: "./README.mdx",
});
