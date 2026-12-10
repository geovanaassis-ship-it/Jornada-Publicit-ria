import * as React from "react";
import { cn } from "@/lib/utils";

const base =
  "w-full rounded-chip border border-line bg-surface px-3 text-base text-ink focus-visible:border-ocean focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ocean/25 aria-invalid:border-signal disabled:opacity-60";

export function Select({ className, ...props }: React.ComponentProps<"select">) {
  return <select className={cn(base, "h-11", className)} {...props} />;
}

export function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return <textarea className={cn(base, "min-h-28 py-2.5 leading-relaxed", className)} {...props} />;
}
