"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { AttachmentGallery } from "@/components/attachment-gallery";
import { ChatPanel } from "@/components/chat-panel";
import { DeadlineChip } from "@/components/deadline-chip";
import { Avatar, Marks, Sheet, Stamp } from "@/components/paper";
import { ReviewForm } from "@/components/review-form";
import { Button, buttonStyles } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { UpiPay } from "@/components/upi-pay";
import { reputationFor, rewardDetail, rupees, timeAgo } from "@/lib/format";
import { useClaimsFor, useEnrichedRequests, useStore } from "@/lib/store";
import { useMounted } from "@/lib/use-mounted";
import { shortCollege } from "@/lib/utils";

export default function RequestPage() {
  const params = useParams<{ id?: string | string[] }>();
  const id = Array.isArray(params?.id) ? params.id[0] : params?.id;
  const { students, reviews, me, ready, claimRequest, acceptClaim, declineClaim, completeRequest } =
    useStore();
  const enriched = useEnrichedRequests();
  const claims = useClaimsFor(id ?? "");
  const mounted = useMounted();

  const [handNote, setHandNote] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const request = enriched.find((candidate) => candidate.id === id) ?? null;

  if (!ready) {
    return (
      <div className="mx-auto w-full max-w-6xl px-5 py-14">
        <p className="font-mono text-[13.5px] uppercase tracking-[0.14em] text-ink-faint">
          pulling the ticket off the board…
        </p>
      </div>
    );
  }

  if (!request) {
    return (
      <div className="mx-auto w-full max-w-2xl px-5 py-16">
        <Stamp tone="red" tilt={-2}>
          not on the board
        </Stamp>
        <h1 className="mt-4 font-display text-[42px] leading-none text-ink">
          This ticket has been taken down
        </h1>
        <p className="mt-3 max-w-[46ch] text-[17.5px] leading-relaxed text-ink-soft">
          Either it was settled and cleared, or the link is wrong. The board is still open.
        </p>
        <Link href="/browse" className={buttonStyles({ size: "lg", className: "mt-5" })}>
          Back to the board
        </Link>
      </div>
    );
  }

  const author = request.author;
  const acceptedHelper = students.find((student) => student.id === request.acceptedHelperId) ?? null;
  const isAuthor = Boolean(me && me.id === request.authorId);
  const isHelper = Boolean(me && me.id === request.acceptedHelperId);
  const participant = isAuthor || isHelper;
  const myClaim = me ? claims.find((claim) => claim.helperId === me.id && claim.status !== "declined") : null;
  const pendingClaims = claims.filter((claim) => claim.status === "pending");
  const requestReviews = reviews.filter((review) => review.requestId === request.id);
  const myReview = me ? requestReviews.find((review) => review.authorId === me.id) : null;
  const reward = rewardDetail(request);
  const authorReputation = author ? reputationFor(reviews, author.id) : { count: 0, average: 0, onTimeShare: 0 };
  const counterpart = isAuthor ? acceptedHelper : author;
  const canReview = Boolean(participant && request.status === "done" && counterpart && !myReview);

  const run = async (key: string, action: () => Promise<void>) => {
    setBusy(key);
    setError(null);
    try {
      await action();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "That did not go through.");
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-8 sm:py-12">
      <div className="flex flex-wrap items-center gap-3">
        <Link
          href="/browse"
          className="inline-flex min-h-10 items-center font-mono text-[12.5px] uppercase tracking-[0.12em] text-ink-soft hover:text-ink"
        >
          ← the board
        </Link>
        <span className="font-mono text-[12px] uppercase tracking-[0.1em] text-ink-faint">
          {mounted ? `pinned ${timeAgo(request.createdAt)}` : "pinned"}
        </span>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Stamp tone="indigo" tilt={-1.5}>
          {request.courseCode}
        </Stamp>
        <DeadlineChip deadline={request.deadline} />
        <Stamp tone={request.side === "offer" ? "highlight" : "outline"} tilt={1}>
          {request.side === "offer" ? "offering help" : "needs help"}
        </Stamp>
        {request.status === "claimed" ? <Stamp tone="red">hand raised</Stamp> : null}
        {request.status === "done" ? <Stamp tone="indigo">settled</Stamp> : null}
      </div>

      <h1 className="mt-4 max-w-[26ch] break-words font-display text-[38px] leading-[1.02] text-ink sm:text-[54px]">
        {request.subject}
      </h1>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.3fr_0.7fr] lg:items-start">
        <div className="space-y-6">
          <Sheet className="px-4 py-5 sm:px-6">
            <p className="font-mono text-[12px] uppercase tracking-[0.16em] text-ink-faint">the brief</p>
            <p className="mt-3 max-w-[62ch] whitespace-pre-wrap break-words text-[17.5px] leading-[1.7] text-ink">
              {request.notes || "No extra notes on this one. Ask the poster in the thread."}
            </p>

            <dl className="mt-6 grid grid-cols-2 gap-x-4 gap-y-4 border-t-2 border-ink pt-4 sm:grid-cols-4">
              <div>
                <dt className="font-mono text-[11.5px] uppercase tracking-[0.12em] text-ink-faint">pages</dt>
                <dd className="mt-1 font-display text-xl leading-none text-ink">{request.pages}</dd>
              </div>
              <div>
                <dt className="font-mono text-[11.5px] uppercase tracking-[0.12em] text-ink-faint">reward</dt>
                <dd className="mt-1 font-display text-xl leading-none text-ink">{reward.value}</dd>
              </div>
              <div>
                <dt className="font-mono text-[11.5px] uppercase tracking-[0.12em] text-ink-faint">college</dt>
                <dd className="mt-1 text-[15px] leading-snug text-ink">
                  {shortCollege(request.college)}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[11.5px] uppercase tracking-[0.12em] text-ink-faint">due</dt>
                <dd className="mt-1 text-[15px] leading-snug text-ink">
                  {new Intl.DateTimeFormat("en-IN", {
                    weekday: "short",
                    day: "numeric",
                    month: "short",
                    hour: "numeric",
                    minute: "2-digit",
                    timeZone: "Asia/Kolkata",
                  }).format(new Date(request.deadline))}
                </dd>
              </div>
            </dl>

            <AttachmentGallery attachments={request.attachments} />
          </Sheet>

          {isAuthor && request.status === "open" ? (
            <section>
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b-2 border-ink pb-2">
                <h2 className="font-display text-2xl leading-none text-ink">Hands raised</h2>
                <span className="font-mono text-[12px] uppercase tracking-[0.1em] text-ink-soft">
                  {pendingClaims.length} waiting on you
                </span>
              </div>

              {pendingClaims.length === 0 ? (
                <p className="mt-3 border-2 border-dashed border-ink/30 px-4 py-5 text-[17px] leading-relaxed text-ink-soft">
                  No hands yet. That is normal in the first hour — the board is sorted by deadline, so
                  yours moves up as it gets closer.
                </p>
              ) : (
                <ul className="mt-3 space-y-3">
                  {pendingClaims.map((claim) => {
                    const helper = claim.helper;
                    const reputation = helper
                      ? reputationFor(reviews, helper.id)
                      : { count: 0, average: 0, onTimeShare: 0 };
                    return (
                      <li key={claim.id} className="border-2 border-ink/20 px-4 py-4">
                        <div className="flex flex-wrap items-start gap-3">
                          <Avatar name={helper?.name ?? "Classmate"} handle={helper?.handle} size="sm" />
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-baseline gap-2">
                              <p className="font-display text-xl leading-none text-ink">
                                {helper?.name ?? "A classmate"}
                              </p>
                              <span className="font-mono text-[12px] uppercase tracking-[0.09em] text-ink-soft">
                                @{helper?.handle}
                              </span>
                              {helper ? (
                                <Link
                                  href={`/profile/${helper.handle}`}
                                  className="font-mono text-[12px] uppercase tracking-[0.09em] text-indigo hover:text-riso-red"
                                >
                                  full card
                                </Link>
                              ) : null}
                            </div>
                            <div className="mt-1.5 flex flex-wrap items-center gap-2">
                              <Marks value={reputation.average} />
                              <span className="font-mono text-[12px] uppercase tracking-[0.08em] text-ink-soft">
                                {reputation.count > 0
                                  ? `${reputation.average.toFixed(1)} · ${reputation.count} marks · ${Math.round(
                                      reputation.onTimeShare * 100,
                                    )}% on time`
                                  : "no marks yet"}
                              </span>
                            </div>
                            <p className="mt-2 max-w-[56ch] break-words text-[16.5px] leading-relaxed text-ink-soft">
                              {claim.message || "Raised a hand without a note."}
                            </p>
                          </div>
                        </div>
                        <div className="mt-3 flex flex-wrap gap-2">
                          <Button
                            size="sm"
                            disabled={busy === claim.id}
                            onClick={() => void run(claim.id, () => acceptClaim(claim.id))}
                          >
                            {busy === claim.id ? "opening thread…" : "Accept and open the thread"}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={busy === `decline-${claim.id}`}
                            onClick={() => void run(`decline-${claim.id}`, () => declineClaim(claim.id))}
                          >
                            Pass
                          </Button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          ) : null}

          {!isAuthor && !participant && request.status === "open" ? (
            myClaim ? (
              <Sheet tone="paper-2" className="border-2 border-ink/30 px-4 py-5">
                <Stamp tone="indigo" tilt={-1}>
                  your hand is up
                </Stamp>
                <p className="mt-3 max-w-[52ch] text-[17px] leading-relaxed text-ink-soft">
                  {request.author?.name.split(" ")[0] ?? "The poster"} can see your note and your marks.
                  If they accept, the private thread opens here and you will get a notification.
                </p>
                <p className="mt-2 border-l-2 border-ink/25 pl-3 font-mono text-[12.5px] uppercase leading-relaxed tracking-[0.08em] text-ink-faint">
                  “{myClaim.message}”
                </p>
              </Sheet>
            ) : request.side === "need" ? (
              <Sheet className="px-4 py-5">
                <h2 className="font-display text-2xl leading-none text-ink">Raise your hand</h2>
                <p className="mt-2 max-w-[54ch] text-[16.5px] leading-relaxed text-ink-soft">
                  One short note. Say what you can actually do, and when you can hand it over. No essay.
                </p>
                <label htmlFor="hand-note" className="sr-only">
                  Note to the poster
                </label>
                <Textarea
                  id="hand-note"
                  className="mt-3"
                  rows={3}
                  value={handNote}
                  onChange={(event) => setHandNote(event.target.value)}
                  placeholder="I can finish the decomposition steps tonight and send a photo by 7am."
                />
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <Button
                    disabled={busy === "claim" || handNote.trim().length < 8}
                    onClick={() => void run("claim", () => claimRequest(request.id, handNote))}
                  >
                    {busy === "claim" ? "raising…" : "Raise my hand"}
                  </Button>
                  <span className="font-mono text-[12px] uppercase tracking-[0.09em] text-ink-faint">
                    {reward.value} · {request.pages} pages
                  </span>
                </div>
              </Sheet>
            ) : (
              <Sheet className="px-4 py-5">
                <h2 className="font-display text-2xl leading-none text-ink">Take them up on it</h2>
                <p className="mt-2 max-w-[54ch] text-[16.5px] leading-relaxed text-ink-soft">
                  This is a classmate offering help. Send a note with what you need and your real deadline,
                  and they will accept or pass.
                </p>
                <label htmlFor="hand-note" className="sr-only">
                  What do you need
                </label>
                <Textarea
                  id="hand-note"
                  className="mt-3"
                  rows={3}
                  value={handNote}
                  onChange={(event) => setHandNote(event.target.value)}
                  placeholder="Need units 1–3 explained before Friday, I have the question paper ready."
                />
                <Button
                  className="mt-3"
                  disabled={busy === "claim" || handNote.trim().length < 8}
                  onClick={() => void run("claim", () => claimRequest(request.id, handNote))}
                >
                  {busy === "claim" ? "sending…" : "Ask for this"}
                </Button>
              </Sheet>
            )
          ) : null}

          {participant && request.status !== "open" ? <ChatPanel requestId={request.id} /> : null}

          {request.status === "claimed" && !participant ? (
            <Sheet tone="paper-2" className="border-2 border-ink/30 px-4 py-5">
              <p className="font-display text-2xl leading-none text-ink">Someone is already on it</p>
              <p className="mt-2 max-w-[52ch] text-[17px] leading-relaxed text-ink-soft">
                This ticket is spoken for. If it falls through the poster can reopen it, and it will come
                back up on the board.
              </p>
            </Sheet>
          ) : null}

          {request.status === "done" ? (
            <section>
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b-2 border-ink pb-2">
                <h2 className="font-display text-2xl leading-none text-ink">How it went</h2>
                <span className="font-mono text-[12px] uppercase tracking-[0.1em] text-ink-soft">
                  {requestReviews.length} {requestReviews.length === 1 ? "mark" : "marks"}
                </span>
              </div>

              {requestReviews.length > 0 ? (
                <ul className="mt-3 space-y-3">
                  {requestReviews.map((review) => (
                    <li key={review.id} className="border-2 border-ink/20 px-4 py-3.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <Marks value={review.rating} />
                        <span className="font-mono text-[12px] uppercase tracking-[0.09em] text-ink">
                          {review.author?.name ?? "Classmate"}
                        </span>
                        <span className="font-mono text-[12px] uppercase tracking-[0.09em] text-ink-faint">
                          {review.onTime ? "delivered on time" : "late"}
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
              ) : (
                <p className="mt-3 text-[17px] leading-relaxed text-ink-soft">
                  Settled, but nobody has left a mark yet. Be the first — it takes ten seconds.
                </p>
              )}
            </section>
          ) : null}

          {canReview && counterpart ? (
            <ReviewForm
              requestId={request.id}
              targetId={counterpart.id}
              targetName={counterpart.name}
            />
          ) : null}

          {error ? (
            <p className="border-l-2 border-riso-red pl-3 font-mono text-[13px] uppercase leading-relaxed tracking-[0.08em] text-riso-red">
              {error}
            </p>
          ) : null}
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24">
          <Sheet className="border-2 border-ink px-4 py-4">
            <p className="font-mono text-[12px] uppercase tracking-[0.16em] text-ink-faint">
              on the table
            </p>
            <p className="mt-2 font-display text-[27px] leading-none text-ink">{reward.label}</p>
            <p className="mt-1 text-[17px] leading-snug text-ink">{reward.value}</p>
            <p className="mt-2 font-mono text-[11.5px] uppercase leading-relaxed tracking-[0.08em] text-ink-faint">
              {reward.note}
            </p>

            {request.barterFor ? (
              <p className="mt-3 border-t border-dashed border-ink/25 pt-3 text-[16px] leading-relaxed text-ink-soft">
                {request.barterFor}
              </p>
            ) : null}

            <div className="mt-4 space-y-1.5 border-t border-dashed border-ink/25 pt-3 font-mono text-[12px] uppercase tracking-[0.08em] text-ink-soft">
              <p>{request.pages} pages requested</p>
              <p>{request.online ? "soft copy · online" : "handwritten · in person"}</p>
              {request.attachments.length > 0 ? (
                <p className="text-indigo">
                  {request.attachments.length} {request.attachments.length === 1 ? "note" : "notes"} to read
                </p>
              ) : null}
              <p>{shortCollege(request.college)}</p>
              <p>
                {request.status === "open"
                  ? "open for hands"
                  : request.status === "claimed"
                    ? "in progress"
                    : "settled"}
              </p>
            </div>
          </Sheet>

          {request.rewardType === "upi" && request.rewardAmount ? (
            participant && acceptedHelper ? (
              <UpiPay
                amount={request.rewardAmount}
                recipient={acceptedHelper}
                note={request.subject}
                requestId={request.id}
              />
            ) : (
              <Sheet tone="paper-2" className="border-2 border-ink/25 px-4 py-3.5">
                <p className="font-mono text-[11.5px] uppercase tracking-[0.16em] text-ink-faint">
                  pay by UPI
                </p>
                <p className="mt-2 text-[16px] leading-relaxed text-ink-soft">
                  {rupees(request.rewardAmount)} goes straight to whoever takes this on. Once a hand is
                  accepted their UPI details appear here, ready to send in the thread, attach as a QR
                  screenshot, or settle at the meetup.
                </p>
              </Sheet>
            )
          ) : null}

          {author ? (
            <Sheet className="px-4 py-4">
              <p className="font-mono text-[11.5px] uppercase tracking-[0.16em] text-ink-faint">
                {request.side === "offer" ? "the one offering" : "pinned by"}
              </p>
              <div className="mt-2.5 flex items-center gap-3">
                <Avatar name={author.name} handle={author.handle} size="md" />
                <div className="min-w-0">
                  <Link
                    href={`/profile/${author.handle}`}
                    className="block truncate font-display text-xl leading-none text-ink hover:text-indigo"
                  >
                    {author.name}
                  </Link>
                  <p className="mt-1 font-mono text-[12px] uppercase tracking-[0.08em] text-ink-soft">
                    @{author.handle}
                  </p>
                </div>
              </div>
              <div className="mt-3 flex items-center gap-2">
                <Marks value={authorReputation.average} />
                <span className="font-mono text-[12px] uppercase tracking-[0.08em] text-ink-soft">
                  {authorReputation.count > 0
                    ? `${authorReputation.average.toFixed(1)} from ${authorReputation.count} marks`
                    : "no marks yet"}
                </span>
              </div>
              <Link
                href={`/profile/${author.handle}`}
                className="mt-3 inline-block border-b-2 border-ink/30 pb-0.5 font-mono text-[12px] uppercase tracking-[0.1em] text-ink hover:border-riso-red"
              >
                Read the full card →
              </Link>
            </Sheet>
          ) : null}

          {acceptedHelper ? (
            <Sheet tone="paper-2" className="px-4 py-4">
              <p className="font-mono text-[11.5px] uppercase tracking-[0.16em] text-ink-faint">
                hand accepted from
              </p>
              <div className="mt-2.5 flex items-center gap-3">
                <Avatar name={acceptedHelper.name} handle={acceptedHelper.handle} size="sm" />
                <div>
                  <p className="font-display text-lg leading-none text-ink">{acceptedHelper.name}</p>
                  <p className="mt-1 font-mono text-[11.5px] uppercase tracking-[0.08em] text-ink-soft">
                    @{acceptedHelper.handle}
                  </p>
                </div>
              </div>
              {isAuthor ? (
                <Button
                  size="sm"
                  variant="ink"
                  className="mt-3 w-full"
                  disabled={busy === "complete" || request.status === "done"}
                  onClick={() => void run("complete", () => completeRequest(request.id))}
                >
                  {request.status === "done" ? "already settled" : "Mark it settled"}
                </Button>
              ) : null}
            </Sheet>
          ) : null}

          {!participant && request.status === "open" ? (
            <p className="border-l-2 border-ink/20 pl-3 font-mono text-[12px] uppercase leading-relaxed tracking-[0.08em] text-ink-soft">
              Agree the details in the thread after a hand is accepted. Do not hand over money before you
              have seen the first page.
            </p>
          ) : null}
        </aside>
      </div>
    </div>
  );
}
