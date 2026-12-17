import { defineModule } from "../../packages/core/src/index.ts";
import { PlantSchema } from "../../packages/core/src/schemas/plants.ts";

export const manifest = defineModule({
  id: "plants",
  title: "Plants",
  nav: { href: "/modules/plants", icon: "leaf", order: 20 },
  load: () => import("./ui/page"),
  schemas: { plant: PlantSchema },
  docs: "./README.mdx",
});
