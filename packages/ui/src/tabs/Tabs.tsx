"use client";

import * as TabsPrimitive from "@radix-ui/react-tabs";
import type { ComponentProps, ReactNode } from "react";
import styles from "./tabs.module.css";

type RootProps = ComponentProps<typeof TabsPrimitive.Root>;
type ListProps = ComponentProps<typeof TabsPrimitive.List>;
type TriggerProps = ComponentProps<typeof TabsPrimitive.Trigger>;
type ContentProps = ComponentProps<typeof TabsPrimitive.Content>;

/** Accessible tabs built on the Radix primitive (arrow-key navigation). */
export function Tabs(props: RootProps) {
  return <TabsPrimitive.Root className={styles.root} {...props} />;
}

export function TabsList(props: ListProps) {
  return <TabsPrimitive.List className={styles.list} {...props} />;
}

export function TabsTrigger(props: TriggerProps) {
  return <TabsPrimitive.Trigger className={styles.trigger} {...props} />;
}

export function TabsContent({
  children,
  ...props
}: ContentProps & { children?: ReactNode }) {
  return (
    <TabsPrimitive.Content className={styles.content} {...props}>
      {children}
    </TabsPrimitive.Content>
  );
}
