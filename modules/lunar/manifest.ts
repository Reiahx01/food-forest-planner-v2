import { defineModule } from "../../packages/core/src/index.ts";

export const manifest = defineModule({
  id: "lunar",
  title: "Moon calendar",
  nav: { href: "/modules/lunar", icon: "moon", order: 60 },
  docs: "./README.mdx",
});
