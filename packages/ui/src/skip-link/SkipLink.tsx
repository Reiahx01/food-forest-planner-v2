import styles from "./skip-link.module.css";

/** First focusable element on every page; jumps keyboard users to content. */
export function SkipLink() {
  return (
    <a className={styles.skip} href="#main-content">
      Skip to main content
    </a>
  );
}
