import { MDXRemote } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import { reference } from "../../generated/reference";

/** Data reference generated from the Zod schemas (zod-to-json-schema). */
export default function ReferencePage() {
  return (
    <article>
      <MDXRemote
        source={reference.body}
        options={{
          mdxOptions: { remarkPlugins: [remarkGfm], format: "md" },
        }}
      />
      <p>
        <a href="/api/index.html">Read the core API reference (TypeDoc).</a>
      </p>
    </article>
  );
}
