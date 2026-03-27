"use client";

import type { ReactNode } from "react";

export default function TooltipProvider({
  label,
  children,
}: Readonly<{ label: string; children: ReactNode }>) {
  return <span title={label}>{children}</span>;
}
