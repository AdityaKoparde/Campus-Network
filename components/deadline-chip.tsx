import { deadlineInfo } from "@/lib/format";
import { useMounted } from "@/lib/use-mounted";
import { cn } from "@/lib/utils";

export function DeadlineChip({
  deadline,
  className,
  showExact,
}: {
  deadline: string;
  className?: string;
  showExact?: boolean;
}) {
  const mounted = useMounted();
  const info = deadlineInfo(deadline);

  const tones = {
    urgent: "border-riso-red bg-riso-red text-paper",
    soon: "border-ink bg-transparent text-ink",
    calm: "border-ink/30 bg-transparent text-ink-soft",
    past: "border-ink/25 bg-transparent text-ink-faint",
  } as const;

  return (
    <span
      className={cn("stamp", tones[info.tone], info.tone === "past" && "line-through", className)}
      title={info.exact}
    >
      {mounted ? info.text : "deadline"}
      {showExact ? (
        <span className="normal-case tracking-normal"> · {info.exact}</span>
      ) : null}
    </span>
  );
}
