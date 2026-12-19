import type { Metadata } from "next";
import { Cormorant_Garamond, Source_Sans_3 } from "next/font/google";
// Import from the component file, not the ui barrel: the barrel re-exports
// client components (Dialog, Tabs, Glossary) that would otherwise ship to
// every page through this layout.
import { SkipLink } from "../../../../packages/ui/src/skip-link/SkipLink.tsx";
import { orderedRegistry, NAV_ICONS } from "../registry.ts";
import "./globals.css";

// Self-hosted fonts: next/font downloads and inlines them at build time, so
// no runtime request ever leaves the site. No third-party font CDN.
const display = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-display-next",
  display: "swap",
});
const body = Source_Sans_3({
  subsets: ["latin"],
  variable: "--font-body-next",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Food Forest Planner",
    template: "%s | Food Forest Planner",
  },
  description:
    "Plan a backyard food forest: draw your site, choose plants, place guilds, and watch the canopy fill in over twenty years.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const modules = orderedRegistry();
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>
        <SkipLink />
        <header className="site-header">
          <p className="site-title">Food Forest Planner</p>
          <nav aria-label="Main">
            <ul>
              <li>
                <a href="/">Home</a>
              </li>
              {modules.map((manifest) => (
                <li key={manifest.id}>
                  <a href={manifest.nav.href}>
                    <span aria-hidden="true">
                      {NAV_ICONS[manifest.nav.icon] ?? "\u2022"}
                    </span>{" "}
                    {manifest.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </header>
        <main id="main-content" tabIndex={-1}>
          {children}
        </main>
        <footer className="site-footer">
          <p>
            Advice here is general guidance, not a professional survey. Call 811
            before you dig, and check local code and HOA rules.
          </p>
        </footer>
      </body>
    </html>
  );
}
