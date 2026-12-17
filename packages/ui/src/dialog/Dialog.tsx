"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import type { ReactNode } from "react";
import styles from "./dialog.module.css";

export interface DialogProps {
  /** Visible label of the control that opens the dialog. */
  triggerLabel: string;
  /** Dialog title; required for screen readers. */
  title: string;
  /** Short description of the dialog purpose. */
  description?: string;
  children?: ReactNode;
}

/**
 * Accessible dialog built on the Radix primitive; focus is trapped, Escape
 * closes, and the trigger is a real button so keyboard and switch users are
 * covered.
 */
export function Dialog({
  triggerLabel,
  title,
  description,
  children,
}: DialogProps) {
  return (
    <DialogPrimitive.Root>
      <DialogPrimitive.Trigger className={styles.trigger}>
        {triggerLabel}
      </DialogPrimitive.Trigger>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className={styles.overlay} />
        <DialogPrimitive.Content className={styles.content}>
          <DialogPrimitive.Title className={styles.title}>
            {title}
          </DialogPrimitive.Title>
          {description ? (
            <DialogPrimitive.Description className={styles.description}>
              {description}
            </DialogPrimitive.Description>
          ) : null}
          <div className={styles.body}>{children}</div>
          <DialogPrimitive.Close className={styles.close} aria-label={`Close ${title}`}>
            Close
          </DialogPrimitive.Close>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
