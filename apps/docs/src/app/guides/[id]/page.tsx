import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import featuresJson from "../../generated/features.json";
import guidesJson from "../../generated/guides.json";

interface Guide {
  title: string;
  body: string;
}

export function generateStaticParams(): Array<{ id: string }> {
  return features.map((feature) => ({ id: feature.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  return { title: guides[id]?.title ?? "Module guide" };
}

/** Renders the module's README.mdx, copied verbatim by the generator. */
export default async function GuidePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const guide = guides[id];
  if (!guide) notFound();
  return (
    <article>
      <MDXRemote
        source={guide.body}
        options={{
          mdxOptions: { remarkPlugins: [remarkGfm], format: "mdx" },
        }}
      />
      <p>
        <a href="/">Back to the feature list</a>
      </p>
    </article>
  );
}
