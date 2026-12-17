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

/** Routes are generated from the registry; the UI itself is lazy-loaded. */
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
  const loaded = await manifest.load();
  const ModulePage = loaded.default as (props: ModulePageProps) => React.ReactNode;

  return (
    <>
      <h1>{manifest.title}</h1>
      <ModulePage searchParams={query} />
    </>
  );
}
