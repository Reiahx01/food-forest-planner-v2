import { defineModule } from "../../packages/core/src/index.ts";

export const manifest = defineModule({
  id: "succession",
  title: "Succession timeline",
  nav: { href: "/modules/succession", icon: "tree", order: 40 },
  docs: "./README.mdx",
  dependsOn: ["plants"],
});
