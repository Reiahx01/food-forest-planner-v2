import type { ReactNode } from "react";
import styles from "./card.module.css";

export interface CardProps {
  /** Heading shown in the display typeface. */
  title?: string;
  children: ReactNode;
}

/** Parchment surface with a fine gold hairline across the top. */
export function Card({ title, children }: CardProps) {
  return (
    <section className={styles.card}>
      {title ? <h2 className={styles.title}>{title}</h2> : null}
      <div className={styles.body}>{children}</div>
    </section>
  );
}
