import type { HTMLAttributes } from "react";

/** Hides content from sighted users while keeping it for screen readers. */
export function VisuallyHidden(props: HTMLAttributes<HTMLSpanElement>) {
  return <span style={visuallyHidden} {...props} />;
}

const visuallyHidden = {
  position: "absolute",
  width: "1px",
  height: "1px",
  padding: "0",
  margin: "-1px",
  overflow: "hidden",
  clip: "rect(0 0 0 0)",
  whiteSpace: "nowrap",
  border: "0",
} as const;
