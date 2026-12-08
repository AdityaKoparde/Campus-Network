"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { DeadlineChip } from "@/components/deadline-chip";
import { Avatar, Marks, Sheet, Stamp } from "@/components/paper";
import { Button, buttonStyles } from "@/components/ui/button";
import { reputationFor, rewardShort, timeAgo } from "@/lib/format";
import { useEnrichedRequests, useMyNotifications, useStore } from "@/lib/store";
import { useMounted } from "@/lib/use-mounted";
import { safeHref, shortCollege } from "@/lib/utils";

export default function DashboardPage() {
  const router = useRouter();
  const { me, ready, reviews, savedSearches, claims, requests, signOut, removeSavedSearch, markNotificationsRead } =
    useStore();
  const enriched = useEnrichedRequests();
  const notifications = useMyNotifications();
  const mounted = useMounted();

  if (!ready) {
    return (
      <div className="mx-auto w-full max-w-6xl px-5 py-14">
        <p className="font-mono text-[13.5px] uppercase tracking-[0.14em] text-ink-faint">opening your desk…</p>
      </div>
    );
  }

  if (!me) {
    return (
      <div className="mx-auto w-full max-w-2xl px-5 py-16">
        <Stamp tone="red" tilt={-2}>
          private
        </Stamp>
        <h1 className="mt-4 font-display text-[44px] leading-none text-ink">Your desk is behind the door</h1>
        <p className="mt-3 max-w-[48ch] text-[17.5px] leading-relaxed text-ink-soft">
          Your doubts, the hands you have raised and the marks people left for you all live here. Sign in
          to see them.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href="/signin" className={buttonStyles({ size: "lg" })}>
            Sign in
          </Link>
          <Link href="/browse" className={buttonStyles({ variant: "outline", size: "lg" })}>
            Look at the board instead
          </Link>
        </div>
      </div>
    );
  }

  const reputation = reputationFor(reviews, me.id);
  const mine = enriched
    .filter((request) => request.authorId === me.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const myHands = claims
    .filter((claim) => claim.helperId === me.id)
    .map((claim) => ({
      claim,
      request: requests.find((request) => request.id === claim.requestId) ?? null,
    }))
    .filter((entry) => entry.request !== null);
  const mySearches = savedSearches.filter((search) => search.studentId === me.id);
  const unread = notifications.filter((notification) => !notification.read).length;

  // Same college first, then soft-copy work that travels between campuses.
  const picks = enriched
    .filter((request) => request.status === "open" && request.authorId !== me.id)
    .filter((request) => request.college === me.college || request.online)
    .sort((a, b) => {
      const rank = (request: (typeof enriched)[number]) =>
        request.college === me.college ? 0 : 1;
      return rank(a) - rank(b) || a.deadline.localeCompare(b.deadline);
    })
    .slice(0, 4);

  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-10 sm:py-14">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Stamp tone="indigo" tilt={-1.5}>
            your desk
          </Stamp>
          <h1 className="mt-4 font-display text-[44px] leading-none text-ink sm:text-[54px]">
            @{me.handle}
          </h1>
          <p className="mt-2 font-mono text-[12.5px] uppercase tracking-[0.1em] text-ink-soft">
            {shortCollege(me.college)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href={`/profile/${me.handle}`} className={buttonStyles({ variant: "outline", size: "sm" })}>
            Public card
          </Link>
          <Link href="/new" className={buttonStyles({ size: "sm" })}>
            Pin a doubt
          </Link>
          <Button
            size="sm"
            variant="quiet"
            onClick={() => {
              void signOut();
              router.push("/");
            }}
          >
            Sign out
          </Button>
        </div>
      </div>

      <div className="mt-7 grid gap-4 sm:grid-cols-3">
        <Sheet className="border-2 border-ink px-4 py-3.5">
          <p className="font-mono text-[11.5px] uppercase tracking-[0.13em] text-ink-faint">your marks</p>
          <p className="mt-1 font-display text-3xl leading-none text-ink">
            {reputation.count > 0 ? reputation.average.toFixed(1) : "—"}
          </p>
          <Marks value={reputation.average} className="mt-2" />
        </Sheet>
        <Sheet className="border-2 border-ink px-4 py-3.5">
          <p className="font-mono text-[11.5px] uppercase tracking-[0.13em] text-ink-faint">on time</p>
          <p className="mt-1 font-display text-3xl leading-none text-ink">
            {reputation.count > 0 ? `${Math.round(reputation.onTimeShare * 100)}%` : "—"}
          </p>
          <p className="mt-2 font-mono text-[11.5px] uppercase tracking-[0.08em] text-ink-soft">
            from {reputation.count} {reputation.count === 1 ? "mark" : "marks"}
          </p>
        </Sheet>
        <Sheet className="border-2 border-ink px-4 py-3.5">
          <p className="font-mono text-[11.5px] uppercase tracking-[0.13em] text-ink-faint">waiting on you</p>
          <p className="mt-1 font-display text-3xl leading-none text-ink">
            {unread + mine.filter((request) => request.status === "open").length}
          </p>
          <p className="mt-2 font-mono text-[11.5px] uppercase tracking-[0.08em] text-ink-soft">
            {unread} new · {mine.filter((request) => request.status === "open").length} open
          </p>
        </Sheet>
      </div>

      {picks.length > 0 ? (
        <section className="mt-10">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b-2 border-ink pb-2">
            <h2 className="font-display text-[27px] leading-none text-ink">Top picks for you</h2>
            <span className="font-mono text-[12px] uppercase tracking-[0.1em] text-ink-faint">
              {shortCollege(me.college)} first · then online work
            </span>
          </div>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2">
            {picks.map((request) => (
              <li key={request.id}>
                <Link
                  href={`/requests/${request.id}`}
                  className="flex h-full flex-col border-2 border-ink/15 bg-paper px-4 py-3 transition-all hover:-translate-y-0.5 hover:border-ink hover:shadow-[3px_3px_0_var(--color-ink)]"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[12.5px] font-bold uppercase tracking-[0.06em] text-indigo">
                      {request.courseCode}
                    </span>
                    <DeadlineChip deadline={request.deadline} />
                    <span
                      className={
                        request.college === me.college
                          ? "ml-auto font-mono text-[11.5px] uppercase tracking-[0.08em] text-ink-soft"
                          : "ml-auto font-mono text-[11.5px] uppercase tracking-[0.08em] text-indigo"
                      }
                    >
                      {request.college === me.college ? "your college" : "online · other college"}
                    </span>
                  </div>
                  <p className="mt-2 line-clamp-2 font-display text-[19.5px] leading-tight text-ink">
                    {request.subject}
                  </p>
                  <p className="mt-auto pt-2 font-mono text-[12px] uppercase tracking-[0.08em] text-ink-soft">
                    {rewardShort(request)} · {request.pages} pages
                    {request.online ? " · soft copy" : ""}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <div className="mt-10 grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-start">
        <div className="space-y-8">
          <section>
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b-2 border-ink pb-2">
              <h2 className="font-display text-[27px] leading-none text-ink">Your doubts</h2>
              <span className="font-mono text-[12px] uppercase tracking-[0.1em] text-ink-faint">
                {mine.length} pinned
              </span>
            </div>

            {mine.length === 0 ? (
              <div className="mt-3 border-2 border-dashed border-ink/30 px-4 py-6">
                <p className="text-[17px] leading-relaxed text-ink-soft">
                  Nothing pinned yet. The next deadline will not care that you were busy.
                </p>
                <Link
                  href="/new"
                  className="mt-3 inline-block border-2 border-ink bg-highlight px-3 py-1.5 font-mono text-[12.5px] font-bold uppercase tracking-[0.1em] text-ink hover:bg-ink hover:text-highlight"
                >
                  Pin the first one
                </Link>
              </div>
            ) : (
              <ul className="mt-3 divide-y divide-ink/15 border-2 border-ink/15">
                {mine.map((request) => (
                  <li key={request.id}>
                    <Link
                      href={`/requests/${request.id}`}
                      className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3 hover:bg-paper-2"
                    >
                      <span className="font-mono text-[12.5px] font-bold uppercase tracking-[0.06em] text-indigo">
                        {request.courseCode}
                      </span>
                      <span className="min-w-0 flex-1 truncate text-[17px] text-ink">{request.subject}</span>
                      <span className="font-mono text-[12px] uppercase tracking-[0.08em] text-ink-soft">
                        {rewardShort(request)}
                      </span>
                      <span
                        className={
                          request.status === "done"
                            ? "font-mono text-[11.5px] uppercase tracking-[0.1em] text-indigo"
                            : request.status === "claimed"
                              ? "font-mono text-[11.5px] uppercase tracking-[0.1em] text-riso-red"
                              : "font-mono text-[11.5px] uppercase tracking-[0.1em] text-ink-faint"
                        }
                      >
                        {request.status === "done" ? "settled" : request.status === "claimed" ? "in progress" : "open"}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section>
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b-2 border-ink pb-2">
              <h2 className="font-display text-[27px] leading-none text-ink">Hands you raised</h2>
              <span className="font-mono text-[12px] uppercase tracking-[0.1em] text-ink-faint">
                {myHands.length}
              </span>
            </div>

            {myHands.length === 0 ? (
              <p className="mt-3 border-2 border-dashed border-ink/30 px-4 py-5 text-[17px] leading-relaxed text-ink-soft">
                You have not offered help yet. Pick a doubt you have already survived — that is the easiest
                ₹500 on this board.
              </p>
            ) : (
              <ul className="mt-3 space-y-2">
                {myHands.map(({ claim, request }) => (
                  <li key={claim.id}>
                    <Link
                      href={`/requests/${request?.id}`}
                      className="flex flex-wrap items-center gap-x-3 gap-y-1 border-2 border-ink/15 px-4 py-3 hover:border-ink"
                    >
                      <span className="font-mono text-[12.5px] font-bold uppercase tracking-[0.06em] text-indigo">
                        {request?.courseCode}
                      </span>
                      <span className="min-w-0 flex-1 truncate text-[17px] text-ink">{request?.subject}</span>
                      <span
                        className={
                          claim.status === "accepted"
                            ? "font-mono text-[11.5px] uppercase tracking-[0.1em] text-indigo"
                            : claim.status === "declined"
                              ? "font-mono text-[11.5px] uppercase tracking-[0.1em] text-ink-faint"
                              : "font-mono text-[11.5px] uppercase tracking-[0.1em] text-riso-red"
                        }
                      >
                        {claim.status === "accepted"
                          ? "you are on"
                          : claim.status === "declined"
                            ? "passed"
                            : "waiting"}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-ink pb-2">
              <h2 className="font-display text-[27px] leading-none text-ink">Saved searches</h2>
              <Link
                href="/browse"
                className="font-mono text-[12px] uppercase tracking-[0.1em] text-ink-soft hover:text-ink"
              >
                save one →
              </Link>
            </div>

            {mySearches.length === 0 ? (
              <p className="mt-3 text-[17px] leading-relaxed text-ink-soft">
                None saved. On the board, filter by course and reward, then hit “save this search”.
              </p>
            ) : (
              <ul className="mt-3 space-y-2">
                {mySearches.map((search) => (
                  <li
                    key={search.id}
                    className="flex flex-wrap items-center gap-3 border-2 border-ink/15 px-4 py-2.5"
                  >
                    <Link
                      href={`/browse${search.courseCode ? `?course=${search.courseCode}` : ""}`}
                      className="min-w-0 flex-1 text-[16.5px] text-ink hover:text-indigo"
                    >
                      {search.label}
                    </Link>
                    <button
                      type="button"
                      onClick={() => void removeSavedSearch(search.id)}
                      className="font-mono text-[11.5px] uppercase tracking-[0.1em] text-ink-faint hover:text-riso-red"
                    >
                      remove
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <aside className="space-y-4">
          <Sheet className="border-2 border-ink px-4 py-4">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="font-display text-[25px] leading-none text-ink">Notifications</h2>
              {unread > 0 ? (
                <button
                  type="button"
                  onClick={() => void markNotificationsRead()}
                  className="font-mono text-[11.5px] uppercase tracking-[0.1em] text-indigo hover:text-riso-red"
                >
                  mark all read
                </button>
              ) : null}
            </div>

            {notifications.length === 0 ? (
              <p className="mt-3 text-[16.5px] leading-relaxed text-ink-soft">
                Quiet. No one has raised a hand or sent a line yet.
              </p>
            ) : (
              <ul className="mt-3 space-y-2">
                {notifications.slice(0, 8).map((notification) => (
                  <li key={notification.id}>
                    <Link
                      href={safeHref(notification.href)}
                      className="flex items-start gap-2.5 border-b border-dashed border-ink/20 pb-2.5 hover:opacity-80"
                    >
                      <span
                        aria-hidden
                        className={
                          notification.read
                            ? "mt-1.5 h-2 w-2 shrink-0 border border-ink/30"
                            : "mt-1.5 h-2 w-2 shrink-0 bg-riso-red"
                        }
                      />
                      <span>
                        <span className="block text-[16px] leading-snug text-ink">{notification.body}</span>
                        <span className="mt-0.5 block font-mono text-[11.5px] uppercase tracking-[0.08em] text-ink-faint">
                          {mounted ? timeAgo(notification.createdAt) : "just now"}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Sheet>

          <Sheet tone="paper-2" className="border-2 border-ink/25 px-4 py-4">
            <div className="flex items-center gap-3">
              <Avatar name={me.name} handle={me.handle} size="md" />
              <div className="min-w-0">
                <p className="truncate font-display text-xl leading-none text-ink">{me.name}</p>
                <p className="mt-1 font-mono text-[11.5px] uppercase tracking-[0.08em] text-ink-soft">
                  member {new Intl.DateTimeFormat("en-IN", { month: "short", year: "numeric" }).format(new Date(me.createdAt))}
                </p>
              </div>
            </div>
            <p className="mt-3 text-[15.5px] leading-relaxed text-ink-soft">{me.bio}</p>
            <p className="mt-3 font-mono text-[11.5px] uppercase leading-relaxed tracking-[0.09em] text-ink-faint">
              Switching sides is not a separate account. Pin a doubt today, offer help tomorrow.
            </p>
          </Sheet>
        </aside>
      </div>
    </div>
  );
}
