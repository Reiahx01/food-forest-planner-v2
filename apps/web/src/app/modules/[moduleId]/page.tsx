import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getModule, orderedRegistry } from "../../../registry.ts";

type SearchParams = Record<string, string | string[] | undefined>;

interface ModulePageProps {
  searchParams?: SearchParams;
}

export function generateStaticParams(): Array<{ moduleId: string }> {
  return orderedRegistry().map((manifest) => ({ moduleId: manifest.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ moduleId: string }>;
}): Promise<Metadata> {
  const { moduleId } = await params;
  const manifest = getModule(moduleId);
  return { title: manifest ? manifest.title : "Not found" };
}

/**
 * Routes are generated from the registry. Each module's UI is loaded here, and
 * only here, from its conventional `modules/<id>/ui/page.tsx`. The id has
 * already been checked against the registry, so only registered modules load,
 * and module client code never reaches the shared layout or the home page.
 */
export default async function ModuleRoutePage({
  params,
  searchParams,
}: {
  params: Promise<{ moduleId: string }>;
  searchParams: Promise<SearchParams>;
}) {
  const { moduleId } = await params;
  const manifest = getModule(moduleId);
  if (!manifest) notFound();

  const query: SearchParams = await searchParams;
  const loaded: { default: unknown } = await import(
    `../../../../../../modules/${manifest.id}/ui/page.tsx`
  );
  const ModulePage = loaded.default as (props: ModulePageProps) => React.ReactNode;

  return (
    <>
      <h1>{manifest.title}</h1>
      <ModulePage searchParams={query} />
    </>
  );
}
