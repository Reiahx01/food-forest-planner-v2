import { defineModule } from "../../packages/core/src/index.ts";

export const manifest = defineModule({
  id: "succession",
  title: "Succession timeline",
  nav: { href: "/modules/succession", icon: "tree", order: 40 },
  load: () => import("./ui/page"),
  docs: "./README.mdx",
  dependsOn: ["plants"],
});
