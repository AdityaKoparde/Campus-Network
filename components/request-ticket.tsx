import { ArrowUpRight, Paperclip } from "lucide-react";
import Link from "next/link";
import { rewardShort } from "@/lib/format";
import type { EnrichedRequest } from "@/lib/store";
import { cn, shortCollege } from "@/lib/utils";
import { DeadlineChip } from "./deadline-chip";
import { Avatar, Stamp } from "./paper";

export function RequestTicket({
  request,
  className,
  showAuthor = true,
}: {
  request: EnrichedRequest;
  className?: string;
  showAuthor?: boolean;
}) {
  const isOffer = request.side === "offer";

  return (
    <article
      className={cn(
        "group relative border-2 border-ink/15 bg-paper transition-all duration-150 hover:-translate-y-0.5 hover:border-ink hover:shadow-[4px_4px_0_var(--color-ink)]",
        className,
      )}
    >
      <Link href={`/requests/${request.id}`} className="block px-4 pb-4 pt-3.5 sm:px-5">
        <div className="flex flex-wrap items-center gap-2">
          <Stamp tone="indigo" tilt={-1.5}>
            {request.courseCode}
          </Stamp>
          <DeadlineChip deadline={request.deadline} />
          {request.online ? <Stamp tone="outline">online</Stamp> : null}
          {isOffer ? <Stamp tone="outline">offering help</Stamp> : null}
          <span className="ml-auto flex items-center gap-1.5 font-mono text-[13.5px] font-bold uppercase tracking-[0.08em] text-ink">
            {rewardShort(request)}
            <ArrowUpRight
              aria-hidden
              className="h-3 w-3 text-ink-faint transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink"
              strokeWidth={2.5}
            />
          </span>
        </div>

        <h3 className="mt-3 max-w-[46ch] break-words font-display text-[22px] leading-[1.12] text-ink group-hover:text-indigo">
          {request.subject}
        </h3>

        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[12.5px] uppercase tracking-[0.09em] text-ink-soft">
          <span>
            {request.pages} {request.pages === 1 ? "page" : "pages"}
          </span>
          {request.attachments.length > 0 ? (
            <>
              <span aria-hidden>·</span>
              <span className="flex items-center gap-1 text-indigo">
                <Paperclip aria-hidden className="h-2.5 w-2.5" strokeWidth={2.5} />
                {request.attachments.length} {request.attachments.length === 1 ? "note" : "notes"}
              </span>
            </>
          ) : null}
          <span aria-hidden>·</span>
          <span>{shortCollege(request.college)}</span>
          {request.status !== "open" ? (
            <>
              <span aria-hidden>·</span>
              <span className={request.status === "done" ? "text-indigo" : "text-riso-red"}>
                {request.status === "done" ? "settled" : "hand raised"}
              </span>
            </>
          ) : null}
        </div>

        {showAuthor && request.author ? (
          <div className="mt-3 flex items-center gap-2.5 border-t border-dashed border-ink/20 pt-3">
            <Avatar name={request.author.name} handle={request.author.handle} size="xs" />
            <span className="font-mono text-[12.5px] uppercase tracking-[0.08em] text-ink-soft">
              @{request.author.handle}
            </span>
          </div>
        ) : null}
      </Link>
    </article>
  );
}
