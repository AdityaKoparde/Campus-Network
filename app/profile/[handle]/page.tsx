"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Avatar, Marks, Sheet, Stamp } from "@/components/paper";
import { RequestTicket } from "@/components/request-ticket";
import { buttonStyles } from "@/components/ui/button";
import { memberSince, reputationFor, timeAgo } from "@/lib/format";
import { useEnrichedRequests, useReviewsFor, useStore } from "@/lib/store";
import { useMounted } from "@/lib/use-mounted";
import { shortCollege } from "@/lib/utils";

export default function ProfilePage() {
  const params = useParams<{ handle?: string | string[] }>();
  const handle = Array.isArray(params?.handle) ? params.handle[0] : params?.handle;
  const { students, courses, requests, reviews, me, ready, upiIdFor } = useStore();
  const enriched = useEnrichedRequests();

  const student = students.find((candidate) => candidate.handle === handle) ?? null;
  const received = useReviewsFor(student?.id ?? "");
  const mounted = useMounted();
  const [upiId, setUpiId] = useState<string | null>(null);

  // Payment details are not in the board-wide student rows; ask for them and
  // let the store decide whether this viewer may see them.
  useEffect(() => {
    const id = student?.id;
    if (!id) {
      setUpiId(null);
      return;
    }
    let alive = true;
    void upiIdFor(id).then((value) => {
      if (alive) setUpiId(value);
    });
    return () => {
      alive = false;
    };
  }, [student?.id, upiIdFor]);

  if (!ready) {
    return (
      <div className="mx-auto w-full max-w-6xl px-5 py-14">
        <p className="font-mono text-[13.5px] uppercase tracking-[0.14em] text-ink-faint">finding the card…</p>
      </div>
    );
  }

  if (!student) {
    return (
      <div className="mx-auto w-full max-w-2xl px-5 py-16">
        <Stamp tone="red" tilt={-2}>
          no such card
        </Stamp>
        <h1 className="mt-4 font-display text-[42px] leading-none text-ink">
          @{handle} is not on this board
        </h1>
        <p className="mt-3 max-w-[46ch] text-[17.5px] leading-relaxed text-ink-soft">
          Handles are case sensitive and take a dot, not a space. Try the directory instead.
        </p>
        <Link href="/helpers" className={buttonStyles({ size: "lg", className: "mt-5" })}>
          Who&apos;s free
        </Link>
      </div>
    );
  }

  const reputation = reputationFor(reviews, student.id);
  const settled = requests.filter(
    (request) => request.acceptedHelperId === student.id && request.status === "done",
  ).length;
  const posted = enriched
    .filter((request) => request.authorId === student.id && request.status !== "done")
    .sort((a, b) => a.deadline.localeCompare(b.deadline));
  const courseTitle = (code: string) => courses.find((course) => course.code === code)?.title ?? code;

  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-8 sm:py-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/helpers"
          className="font-mono text-[12.5px] uppercase tracking-[0.12em] text-ink-soft hover:text-ink"
        >
          ← who&apos;s free
        </Link>
        {me?.id === student.id ? (
          <Link href="/dashboard" className={buttonStyles({ variant: "outline", size: "sm" })}>
            This is you — open your desk
          </Link>
        ) : null}
      </div>

      <Sheet tape="left" className="mt-5 border-2 border-ink px-4 py-5 sm:px-6 sm:py-6">
        <div className="grid gap-6 lg:grid-cols-[1.4fr_0.6fr] lg:items-start">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
            <Avatar name={student.name} handle={student.handle} size="lg" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <Stamp tone="indigo" tilt={-1.5}>
                  @{student.handle}
                </Stamp>
                {me?.id === student.id ? <Stamp tone="highlight">your card</Stamp> : null}
              </div>
              <h1 className="mt-2 font-display text-[36px] leading-none text-ink sm:text-[44px]">
                {student.name}
              </h1>
              <p className="mt-2 font-mono text-[12.5px] uppercase tracking-[0.1em] text-ink-soft">
                {shortCollege(student.college)} · member since {memberSince(student.createdAt)}
              </p>
              {upiId ? (
                <p className="mt-1 font-mono text-[12.5px] uppercase tracking-[0.1em] text-ink-soft">
                  UPI · <span className="normal-case tracking-[0.02em] text-ink">{upiId}</span>
                </p>
              ) : null}
              <p className="mt-3 max-w-[58ch] text-[17px] leading-relaxed text-ink-soft">{student.bio}</p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 border-t-2 border-ink pt-4 lg:border-l-2 lg:border-t-0 lg:pl-6 lg:pt-0">
            <div>
              <p className="font-mono text-[11.5px] uppercase tracking-[0.12em] text-ink-faint">marks</p>
              <p className="mt-1 font-display text-3xl leading-none text-ink">
                {reputation.count > 0 ? reputation.average.toFixed(1) : "—"}
              </p>
              <Marks value={reputation.average} className="mt-1.5" />
            </div>
            <div>
              <p className="font-mono text-[11.5px] uppercase tracking-[0.12em] text-ink-faint">on time</p>
              <p className="mt-1 font-display text-3xl leading-none text-ink">
                {reputation.count > 0 ? `${Math.round(reputation.onTimeShare * 100)}%` : "—"}
              </p>
              <p className="mt-1.5 font-mono text-[11.5px] uppercase tracking-[0.08em] text-ink-soft">
                {reputation.count} placed
              </p>
            </div>
            <div>
              <p className="font-mono text-[11.5px] uppercase tracking-[0.12em] text-ink-faint">settled</p>
              <p className="mt-1 font-display text-3xl leading-none text-ink">{settled}</p>
              <p className="mt-1.5 font-mono text-[11.5px] uppercase tracking-[0.08em] text-ink-soft">
                deals done
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 grid gap-4 border-t border-dashed border-ink/25 pt-4 sm:grid-cols-2">
          <div>
            <p className="font-mono text-[11.5px] uppercase tracking-[0.14em] text-ink-faint">can help with</p>
            <ul className="mt-2 space-y-1">
              {student.canHelp.length === 0 ? (
                <li className="text-[16px] text-ink-soft">Nothing listed yet.</li>
              ) : (
                student.canHelp.map((code) => (
                  <li key={code} className="text-[16px] leading-snug text-ink">
                    <span className="mr-2 font-mono text-[13px] uppercase tracking-[0.06em] text-indigo">
                      {code}
                    </span>
                    {courseTitle(code)}
                  </li>
                ))
              )}
            </ul>
          </div>
          <div>
            <p className="font-mono text-[11.5px] uppercase tracking-[0.14em] text-ink-faint">is taking</p>
            <ul className="mt-2 space-y-1">
              {student.studies.length === 0 ? (
                <li className="text-[16px] text-ink-soft">Nothing listed yet.</li>
              ) : (
                student.studies.map((code) => (
                  <li key={code} className="text-[16px] leading-snug text-ink">
                    <span className="mr-2 font-mono text-[13px] uppercase tracking-[0.06em] text-ink-soft">
                      {code}
                    </span>
                    {courseTitle(code)}
                  </li>
                ))
              )}
            </ul>
          </div>
        </div>
      </Sheet>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_0.85fr] lg:items-start">
        <section>
          <div className="flex items-baseline justify-between gap-3 border-b-2 border-ink pb-2">
            <h2 className="font-display text-[27px] leading-none text-ink">Marks on this card</h2>
            <span className="font-mono text-[12px] uppercase tracking-[0.1em] text-ink-faint">
              {received.length} total
            </span>
          </div>

          {received.length === 0 ? (
            <p className="mt-3 border-2 border-dashed border-ink/30 px-4 py-5 text-[17px] leading-relaxed text-ink-soft">
              No marks yet. First deals have no trail — that is exactly why the thread and the deadline
              matter more than the profile.
            </p>
          ) : (
            <ul className="mt-3 space-y-3">
              {received.map((review) => (
                <li key={review.id} className="border-2 border-ink/20 px-4 py-3.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Marks value={review.rating} />
                    <span className="font-mono text-[12px] uppercase tracking-[0.09em] text-ink">
                      {review.author?.name ?? "Classmate"}
                    </span>
                    <span className="font-mono text-[11.5px] uppercase tracking-[0.08em] text-ink-faint">
                      {review.onTime ? "on time" : "late"}
                      {mounted ? ` · ${timeAgo(review.createdAt)}` : ""}
                    </span>
                  </div>
                  {review.body ? (
                    <p className="mt-1.5 max-w-[58ch] text-[16.5px] leading-relaxed text-ink-soft">
                      {review.body}
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section>
          <div className="flex items-baseline justify-between gap-3 border-b-2 border-ink pb-2">
            <h2 className="font-display text-[27px] leading-none text-ink">Currently on the board</h2>
            <span className="font-mono text-[12px] uppercase tracking-[0.1em] text-ink-faint">
              {posted.length} open
            </span>
          </div>

          {posted.length === 0 ? (
            <p className="mt-3 border-2 border-dashed border-ink/30 px-4 py-5 text-[17px] leading-relaxed text-ink-soft">
              Nothing open right now.
            </p>
          ) : (
            <div className="mt-3 space-y-3">
              {posted.map((request) => (
                <RequestTicket key={request.id} request={request} showAuthor={false} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
