import * as React from "react";
import { cn } from "@/lib/utils";

/** Rótulo + controle + dica/erro, com os atributos de acessibilidade ligados. */
export function Field({
  label,
  htmlFor,
  hint,
  error,
  className,
  children,
}: {
  label: string;
  htmlFor: string;
  hint?: string;
  error?: string;
  className?: string;
  children: React.ReactElement<{ id?: string; "aria-invalid"?: boolean; "aria-describedby"?: string }>;
}) {
  const describedBy = error ? `${htmlFor}-erro` : hint ? `${htmlFor}-dica` : undefined;
  return (
    <div className={cn("grid content-start gap-1.5", className)}>
      <label htmlFor={htmlFor} className="text-sm font-bold text-ink">
        {label}
      </label>
      {React.cloneElement(children, {
        id: htmlFor,
        "aria-invalid": error ? true : undefined,
        "aria-describedby": describedBy,
      })}
      {error ? (
        <p id={`${htmlFor}-erro`} className="text-sm text-signal">
          {error}
        </p>
      ) : hint ? (
        <p id={`${htmlFor}-dica`} className="text-sm text-ink-soft">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function FormMessage({ message, tone = "error" }: { message?: string; tone?: "error" | "success" }) {
  if (!message) return null;
  return (
    <p
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "rounded-chip px-3 py-2 text-sm",
        tone === "error" ? "bg-signal-tint text-signal" : "bg-island-tint text-island",
      )}
    >
      {message}
    </p>
  );
}
