"use client";

import { Dialog } from "../dialog/Dialog.tsx";
import styles from "./glossary.module.css";
import { glossaryTerms } from "./terms.ts";

/** A tap-to-define term; opens the accessible definition dialog. */
export function GlossaryTerm({ term }: { term: string }) {
  const entry = Object.values(glossaryTerms).find((t) => t.term === term);
  const definition = entry?.definition ?? "Definition coming soon.";
  return (
    <Dialog
      triggerLabel={`Define: ${term}`}
      title={term}
      description="Plain-language definition"
    >
      <p className={styles.definition}>{definition}</p>
    </Dialog>
  );
}

/** The glossary block rendered on module pages that use specialist words. */
export function Glossary() {
  return (
    <section className={styles.glossary} aria-labelledby="glossary-heading">
      <h3 id="glossary-heading" className={styles.heading}>
        Words to know
      </h3>
      <p className={styles.intro}>
        Tap any word to see what it means in plain language.
      </p>
      <ul className={styles.list}>
        {Object.values(glossaryTerms).map((entry) => (
          <li key={entry.term}>
            <GlossaryTerm term={entry.term} />
          </li>
        ))}
      </ul>
    </section>
  );
}
