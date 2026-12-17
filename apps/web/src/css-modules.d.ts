// Ambient types for stylesheet imports until next-env.d.ts exists (first build).
declare module "*.module.css" {
  const classes: Record<string, string>;
  export default classes;
}
declare module "*.css" {
  const href: string;
  export default href;
}
