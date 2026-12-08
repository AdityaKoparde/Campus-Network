import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Field({
  label,
  hint,
  htmlFor,
  required,
  className,
  children,
}: {
  label: string;
  hint?: string;
  htmlFor?: string;
  required?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn("min-w-0 space-y-2", className)}>
      <div className="flex items-baseline justify-between gap-3">
        <label
          htmlFor={htmlFor}
          className="font-mono text-[13px] font-bold uppercase tracking-[0.14em] text-ink-soft"
        >
          {label}
          {required ? <span className="text-riso-red"> *</span> : null}
        </label>
        {hint ? (
          <span className="max-w-[62%] text-right font-mono text-[12.5px] uppercase tracking-[0.08em] text-ink-faint">
            {hint}
          </span>
        ) : null}
      </div>
      {children}
    </div>
  );
}
