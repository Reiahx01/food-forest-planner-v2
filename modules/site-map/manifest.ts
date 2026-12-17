import { defineModule } from "../../packages/core/src/index.ts";
import {
  MapObjectSchema,
  MapPlanSchema,
} from "../../packages/core/src/schemas/map.ts";

export const manifest = defineModule({
  id: "site-map",
  title: "Site map",
  nav: { href: "/modules/site-map", icon: "map", order: 10 },
  load: () => import("./ui/page"),
  schemas: {
    mapObject: MapObjectSchema,
    mapPlan: MapPlanSchema,
  },
  docs: "./README.mdx",
});
