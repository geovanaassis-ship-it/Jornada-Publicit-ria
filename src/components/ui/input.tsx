import * as React from "react";
import { cn } from "@/lib/utils";

export function Input({ className, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      className={cn(
        "h-11 w-full rounded-chip border border-line bg-surface px-3 text-base text-ink placeholder:text-ink-faint",
        "focus-visible:border-ocean focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ocean/25",
        "aria-invalid:border-signal aria-invalid:ring-signal/20 disabled:opacity-60",
        className,
      )}
      {...props}
    />
  );
}
