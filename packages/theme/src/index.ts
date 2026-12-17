/**
 * Design tokens as TypeScript values. The single source of truth is
 * src/tokens.css; keep these hex values in sync with it. The contrast test
 * reads them, so any drift shows up in `pnpm test`.
 */
export const colorTokens = {
  ink: "#1B1440",
  velvet: "#3A1F5D",
  parchment: "#F7F1E3",
  gold: "#C9A227",
  emerald: "#1F5E46",
  textMuted: "#4B4370",
  surfaceRaised: "#FFFDF7",
} as const;

export type TokenName = keyof typeof colorTokens;

/**
 * Text/background pairs the UI is allowed to use. Gold is intentionally absent
 * from fg roles; it is decorative only.
 */
export const textPairs: ReadonlyArray<{
  name: string;
  fg: TokenName;
  bg: TokenName;
}> = [
  { name: "Body text on parchment surfaces", fg: "ink", bg: "parchment" },
  { name: "Body text on raised light surfaces", fg: "ink", bg: "surfaceRaised" },
  { name: "Parchment text on velvet buttons/cards", fg: "parchment", bg: "velvet" },
  { name: "Parchment text on ink dark surfaces", fg: "parchment", bg: "ink" },
  { name: "Muted secondary text on parchment", fg: "textMuted", bg: "parchment" },
  { name: "Emerald success text on parchment", fg: "emerald", bg: "parchment" },
  { name: "Emerald success text on raised surfaces", fg: "emerald", bg: "surfaceRaised" },
];

function hexToRgb(hex: string): [number, number, number] {
  const value = hex.replace("#", "");
  return [
    parseInt(value.slice(0, 2), 16),
    parseInt(value.slice(2, 4), 16),
    parseInt(value.slice(4, 6), 16),
  ];
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((channel) => {
    const srgb = channel / 255;
    return srgb <= 0.03928 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio between two token colors, rounded to two decimals. */
export function contrastRatio(fg: TokenName, bg: TokenName): number {
  const l1 = relativeLuminance(colorTokens[fg]);
  const l2 = relativeLuminance(colorTokens[bg]);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Math.round(((lighter + 0.05) / (darker + 0.05)) * 100) / 100;
}
