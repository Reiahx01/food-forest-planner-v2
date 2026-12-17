import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Food Forest Planner docs",
    template: "%s | Food Forest Planner docs",
  },
  description:
    "Feature list, module guides, data reference, and core API docs, all generated from the code.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <header>
          <p>Food Forest Planner docs</p>
          <nav aria-label="Docs">
            <a href="/">Features</a> <a href="/reference">Data reference</a>{" "}
            <a href="/api/index.html">Core API (TypeDoc)</a>
          </nav>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
