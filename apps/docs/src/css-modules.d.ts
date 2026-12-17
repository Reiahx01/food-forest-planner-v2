// Ambient types for stylesheet imports until next-env.d.ts exists (first build).
declare module "*.css" {
  const href: string;
  export default href;
}
