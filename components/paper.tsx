import type { CSSProperties, ReactNode } from "react";
import { cn, initials } from "@/lib/utils";

export function Sheet({
  children,
  className,
  tape,
  tilt = 0,
  tone = "paper",
  style,
}: {
  children: ReactNode;
  className?: string;
  tape?: "left" | "right" | "both" | false;
  tilt?: number;
  tone?: "paper" | "paper-2" | "paper-3";
  style?: CSSProperties;
}) {
  const tones = {
    paper: "bg-paper",
    "paper-2": "bg-paper-2",
    "paper-3": "bg-paper-3",
  } as const;

  return (
    <div
      className={cn(
        "relative border border-ink/20 shadow-[0_1px_0_rgba(23,22,15,0.08)]",
        tones[tone],
        className,
      )}
      style={{ rotate: tilt ? `${tilt}deg` : undefined, ...style }}
    >
      {tape === "left" || tape === "both" ? (
        <span aria-hidden className="tape -left-6 -top-3 rotate-[-14deg]" />
      ) : null}
      {tape === "right" || tape === "both" ? (
        <span aria-hidden className="tape -right-6 -top-2 rotate-[8deg]" />
      ) : null}
      {children}
    </div>
  );
}

type StampTone = "indigo" | "red" | "ink" | "highlight" | "outline";

const stampTones: Record<StampTone, string> = {
  indigo: "text-indigo",
  red: "text-riso-red",
  ink: "text-ink",
  highlight: "bg-highlight text-ink border-ink",
  outline: "text-ink-soft border-ink/35 border-dashed",
};

export function Stamp({
  children,
  tone = "indigo",
  tilt = 0,
  className,
}: {
  children: ReactNode;
  tone?: StampTone;
  tilt?: number;
  className?: string;
}) {
  return (
    <span
      className={cn("stamp", stampTones[tone], className)}
      style={{ rotate: tilt ? `${tilt}deg` : undefined }}
    >
      {children}
    </span>
  );
}

export function Rule({ className }: { className?: string }) {
  return <div aria-hidden className={cn("h-[3px] w-full bg-ink", className)} />;
}

const avatarPalettes = [
  "bg-indigo text-paper",
  "bg-riso-red text-paper",
  "bg-highlight text-ink",
  "bg-ink text-paper",
  "bg-paper-3 text-ink",
];

function hashOf(value: string) {
  let hash = 0;
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) % 997;
  }
  return hash;
}

export function Avatar({
  name,
  handle,
  size = "md",
  className,
}: {
  name: string;
  handle?: string;
  size?: "xs" | "sm" | "md" | "lg";
  className?: string;
}) {
  const palette = avatarPalettes[hashOf(handle ?? name) % avatarPalettes.length];
  const sizes = {
    xs: "h-7 w-7 text-[12.5px]",
    sm: "h-9 w-9 text-xs",
    md: "h-11 w-11 text-sm",
    lg: "h-20 w-20 text-2xl",
  } as const;

  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex shrink-0 items-center justify-center border-2 border-ink font-display leading-none",
        sizes[size],
        palette,
        className,
      )}
      style={{ rotate: "-3deg" }}
    >
      {initials(name)}
    </span>
  );
}

export function Marks({ value, className }: { value: number; className?: string }) {
  const rounded = Math.round(value);
  return (
    <span
      className={cn("inline-flex items-center gap-[3px]", className)}
      role="img"
      aria-label={`${value.toFixed(1)} out of 5`}
    >
      {[1, 2, 3, 4, 5].map((mark) => (
        <span
          key={mark}
          aria-hidden
          className={cn(
            "block h-2.5 w-2.5 border-2",
            mark <= rounded ? "border-ink bg-ink" : "border-ink/35 bg-transparent",
          )}
        />
      ))}
    </span>
  );
}

export function Hatch({ className }: { className?: string }) {
  return <div aria-hidden className={cn("halftone h-full w-full opacity-25", className)} />;
}
