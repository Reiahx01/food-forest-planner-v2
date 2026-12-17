import { defineModule } from "../../packages/core/src/index.ts";

export const manifest = defineModule({
  id: "earthworks",
  title: "Earthworks and water",
  nav: { href: "/modules/earthworks", icon: "water", order: 50 },
  load: () => import("./ui/page"),
  docs: "./README.mdx",
});
