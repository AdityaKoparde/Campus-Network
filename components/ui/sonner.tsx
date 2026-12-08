"use client";

import { Toaster as Sonner } from "sonner";

export function Toaster() {
  return (
    <Sonner
      position="bottom-center"
      gap={8}
      visibleToasts={3}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast:
            "flex w-full items-start gap-3 border-2 border-ink bg-paper px-4 py-3 font-mono text-[13px] font-bold uppercase leading-relaxed tracking-[0.06em] text-ink shadow-[4px_4px_0_var(--color-ink)]",
          title: "text-[13px] font-bold uppercase tracking-[0.08em]",
          description: "mt-1 font-mono text-[12px] font-normal normal-case tracking-[0.04em] text-ink-soft",
          actionButton: "border-2 border-ink bg-ink px-2 py-1 text-paper",
          cancelButton: "border-2 border-ink/30 px-2 py-1 text-ink",
          error: "bg-riso-red text-paper shadow-[4px_4px_0_var(--color-ink)]",
          success: "bg-highlight text-ink",
        },
      }}
    />
  );
}
