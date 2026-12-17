// Ambient types for CSS Modules outside a Next.js app tree.
declare module "*.module.css" {
  const classes: Record<string, string>;
  export default classes;
}
