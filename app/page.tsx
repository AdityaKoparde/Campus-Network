"use client";

import {
  ArrowRight,
  ArrowUpRight,
  Banknote,
  Clock3,
  HeartHandshake,
  Paperclip,
  QrCode,
  Repeat2,
  ScanLine,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { DeadlineChip } from "@/components/deadline-chip";
import { Marks, Sheet, Stamp } from "@/components/paper";
import { RequestTicket } from "@/components/request-ticket";
import { buttonStyles } from "@/components/ui/button";
import { reputationFor, rewardShort } from "@/lib/format";
import { SITE } from "@/lib/site";
import { useEnrichedRequests, useStore } from "@/lib/store";
import { shortCollege } from "@/lib/utils";

const rewardModes = [
  {
    stamp: "cash",
    title: "Say a number, in ₹",
    copy: "₹450 for four isometric sheets. Both of you know the number before anyone sharpens a pencil.",
    example: "₹450 · 4 pages · due 9am",
    tone: "indigo" as const,
    icon: Banknote,
  },
  {
    stamp: "UPI",
    title: "Their app, their QR",
    copy: "The helper shows the QR inside their own GPay, PhonePe or Paytm when you meet, or attaches a screenshot of it in the thread. No checkout sits in between.",
    example: "₹700 UPI · scan at the meetup",
    tone: "highlight" as const,
    icon: QrCode,
  },
  {
    stamp: "canteen favour",
    title: "Trade something back",
    copy: "You finish my maths tutorials, I do your thermo lab record — neatly, by Thursday, in my handwriting.",
    example: "sheet for sheet, over chai",
    tone: "red" as const,
    icon: Repeat2,
  },
  {
    stamp: "free",
    title: "Nothing at all",
    copy: "Juniors helping juniors, or someone paying it forward after a semester that nearly broke them.",
    example: "free · 8 pages · whenever",
    tone: "ink" as const,
    icon: HeartHandshake,
  },
];

const steps = [
  {
    number: "01",
    title: "Pin the doubt",
    copy: "Course code, how many pages, the honest deadline, and what you are giving back. Two minutes, no essay.",
    icon: Sparkles,
  },
  {
    number: "02",
    title: "A hand goes up",
    copy: "Only classmates from your college see it. Each one sends a short note, so you pick a person, not a profile picture.",
    icon: HeartHandshake,
  },
  {
    number: "03",
    title: "Agree in the thread",
    copy: "Accept one hand and a private thread opens. Scope, handwriting, delivery time — all of it agreed there.",
    icon: ShieldCheck,
  },
  {
    number: "04",
    title: "Settle, then leave a mark",
    copy: "Cash, a UPI transfer made from their own app, or a favour changes hands between the two of you. Mark it done and rate how it went.",
    icon: Clock3,
  },
];

const tickerItems = [
  "BCS304 · data structures",
  "BCS301 · maths for CS",
  "BCS403 · dbms record",
  "BCS302 · digital design",
  "BCS501 · SRS deadline",
  "BCS602 · machine learning",
  "BCS502 · networks",
  "BCSL305 · data structures lab",
];

export default function HomePage() {
  const { students, requests, reviews, me } = useStore();
  const enriched = useEnrichedRequests();

  // Signed in: your college, plus soft-copy work from other campuses.
  const visible = me
    ? enriched.filter((request) => request.college === me.college || request.online)
    : enriched;

  const open = visible
    .filter((request) => request.status === "open")
    .slice()
    .sort((a, b) => a.deadline.localeCompare(b.deadline));

  const offers = open.filter((request) => request.side === "offer").length;
  const settled = requests.filter((request) => request.status === "done").length;
  const helpers = students.filter((student) => student.canHelp.length > 0).length;
  const boardPicks = open.slice(0, 3);
  const dueFirst = open.slice(0, 4);
  const lead = students[0];
  const leadReputation = lead ? reputationFor(reviews, lead.id) : { count: 0, average: 0, onTimeShare: 0 };

  return (
    <>
      <section className="relative overflow-hidden border-b-2 border-ink">
        <div
          aria-hidden
          className="halftone pointer-events-none absolute -right-24 top-2 hidden h-[26rem] w-[26rem] rotate-6 opacity-[0.16] lg:block"
        />


        <div className="relative mx-auto grid w-full max-w-6xl gap-12 px-5 pb-14 pt-10 lg:grid-cols-[1.03fr_0.97fr] lg:items-center lg:pb-20 lg:pt-14">
          <div className="rise">
            <div className="flex flex-wrap items-center gap-2.5">
              <Stamp tone="red" tilt={-2}>
                your college first
              </Stamp>
              <span className="font-mono text-[12.5px] uppercase tracking-[0.13em] text-ink-soft">
                cash · UPI · canteen favour · free
              </span>
            </div>

            <h1 className="mt-6 font-display text-[clamp(2.9rem,8.2vw,5.3rem)] leading-[0.9] text-ink">
              Got a
              <br />
              <span className="misreg text-indigo">doubt?</span>
            </h1>

            <p className="mt-6 max-w-[45ch] text-[18.5px] leading-relaxed text-ink-soft">
              Notes, past papers, a whole lab record, or twenty minutes of someone explaining joins on a
              whiteboard. Pin what you are stuck on, say what you are giving back, and a classmate from
              your own college picks it up.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link href="/new" className={buttonStyles({ size: "lg" })}>
                Pin a doubt
                <ArrowRight aria-hidden className="h-3.5 w-3.5 transition-transform group-hover/btn:translate-x-0.5" strokeWidth={2.5} />
              </Link>
              <Link href="/browse" className={buttonStyles({ variant: "outline", size: "lg" })}>
                Read the board
              </Link>
            </div>

            <dl className="mt-9 grid max-w-lg grid-cols-3 gap-4 border-t-2 border-ink pt-4">
              <div>
                <dt className="font-mono text-[11.5px] uppercase tracking-[0.13em] text-ink-faint">
                  on the board
                </dt>
                <dd className="mt-1 font-display text-2xl leading-none text-ink">{open.length}</dd>
              </div>
              <div>
                <dt className="font-mono text-[11.5px] uppercase tracking-[0.13em] text-ink-faint">
                  helpers around
                </dt>
                <dd className="mt-1 font-display text-2xl leading-none text-ink">{helpers}</dd>
              </div>
              <div>
                <dt className="font-mono text-[11.5px] uppercase tracking-[0.13em] text-ink-faint">
                  settled so far
                </dt>
                <dd className="mt-1 font-display text-2xl leading-none text-ink">{settled}</dd>
              </div>
            </dl>

            <p className="mt-4 flex max-w-md items-start gap-2 font-mono text-[12px] uppercase leading-relaxed tracking-[0.1em] text-ink-faint">
              <ShieldCheck aria-hidden className="mt-px h-3.5 w-3.5 shrink-0" strokeWidth={2.5} />
              Deadline clocks run on IST. In-person work stays inside your college; soft-copy work
              travels.
            </p>
          </div>

          <div className="rise-2 relative">
            <div className="relative">
              <div
                aria-hidden
                className="absolute inset-0 translate-x-2 translate-y-2 border-2 border-ink/25 bg-paper-3"
              />
              <Sheet tape="both" className="relative px-4 pb-4 pt-5 sm:px-5">
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-[12.5px] font-bold uppercase tracking-[0.18em] text-ink">
                  on the board now
                </span>
                <span className="flex items-center gap-1.5 font-mono text-[11.5px] uppercase tracking-[0.14em] text-riso-red">
                  <span aria-hidden className="h-2 w-2 animate-pulse bg-riso-red" />
                  live
                </span>
              </div>

              <div className="mt-3 space-y-3">
                {boardPicks.map((request, index) => (
                  <Link
                    key={request.id}
                    href={`/requests/${request.id}`}
                    className="group block border-2 border-ink/20 bg-paper px-3.5 py-3 transition-all duration-150 hover:-translate-y-0.5 hover:border-ink hover:shadow-[3px_3px_0_var(--color-ink)]"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <Stamp tone="indigo" tilt={index % 2 === 0 ? -1.5 : 1.5}>
                        {request.courseCode}
                      </Stamp>
                      <DeadlineChip deadline={request.deadline} />
                      <span className="ml-auto font-mono text-[13px] font-bold uppercase tracking-[0.06em] text-ink">
                        {rewardShort(request)}
                      </span>
                    </div>
                    <p className="mt-2 max-w-[38ch] font-display text-[18.5px] leading-[1.15] text-ink">
                      {request.subject}
                    </p>
                    <p className="mt-1.5 flex items-center gap-2 font-mono text-[12px] uppercase tracking-[0.09em] text-ink-faint">
                      <span>
                        {request.pages} {request.pages === 1 ? "page" : "pages"}
                      </span>
                      <span aria-hidden>·</span>
                      <span>{shortCollege(request.college)}</span>
                      {request.attachments.length > 0 ? (
                        <>
                          <span aria-hidden>·</span>
                          <span className="flex items-center gap-1 text-indigo">
                            <Paperclip aria-hidden className="h-2.5 w-2.5" strokeWidth={2.5} />
                            {request.attachments.length}
                          </span>
                        </>
                      ) : null}
                    </p>
                  </Link>
                ))}
              </div>

              <Link
                href="/browse"
                className="mt-3 flex items-center justify-between border-t border-dashed border-ink/30 pt-3 font-mono text-[12.5px] uppercase tracking-[0.11em] text-ink-soft hover:text-ink"
              >
                <span>{Math.max(open.length - boardPicks.length, 0)} more pinned on the board</span>
                <ArrowUpRight aria-hidden className="h-3.5 w-3.5" strokeWidth={2.5} />
              </Link>
              </Sheet>
            </div>

            {lead ? (
              <div className="relative -mt-4 hidden pl-6 sm:block">
                <Sheet
                  tilt={-2.2}
                  tone="paper-3"
                  className="w-60 bg-paper px-3 py-2.5 shadow-[3px_3px_0_var(--color-ink)]"
                >
                  <p className="font-mono text-[11.5px] uppercase tracking-[0.13em] text-ink-soft">
                    helper card
                  </p>
                  <p className="mt-1 font-display text-lg leading-none text-ink">@{lead.handle}</p>
                  <div className="mt-1.5 flex items-center gap-2">
                    <Marks value={leadReputation.average} />
                    <span className="font-mono text-[11.5px] uppercase tracking-[0.08em] text-ink-soft">
                      {leadReputation.count > 0
                        ? `${leadReputation.average.toFixed(1)} · ${leadReputation.count} marks`
                        : "new here"}
                    </span>
                  </div>
                </Sheet>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      <div className="ticker overflow-hidden border-b-2 border-ink bg-ink py-2 text-paper">
        <div className="ticker-track flex w-max items-center gap-8">
          {tickerItems.map((item) => (
            <span
              key={item}
              className="flex shrink-0 items-center gap-8 font-mono text-[12.5px] uppercase tracking-[0.18em] text-paper/80"
            >
              {item}
              <ScanLine aria-hidden className="h-3 w-3 text-highlight" strokeWidth={2.5} />
            </span>
          ))}
          <span aria-hidden className="ticker-dup flex items-center gap-8">
            {tickerItems.map((item) => (
              <span
                key={`dup-${item}`}
                className="flex shrink-0 items-center gap-8 font-mono text-[12.5px] uppercase tracking-[0.18em] text-paper/80"
              >
                {item}
                <ScanLine aria-hidden className="h-3 w-3 text-highlight" strokeWidth={2.5} />
              </span>
            ))}
          </span>
        </div>
      </div>

      <section className="mx-auto w-full max-w-6xl px-5 py-12 sm:py-16">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-ink pb-3">
          <div>
            <Stamp tone="ink" tilt={-1}>
              due first
            </Stamp>
            <h2 className="mt-3 font-display text-3xl leading-none text-ink sm:text-4xl">
              The board, sorted by what hurts soonest
            </h2>
          </div>
          <Link
            href="/browse"
            className="flex min-h-10 items-center gap-1.5 font-mono text-[13px] uppercase tracking-[0.12em] text-ink-soft hover:text-ink"
          >
            All {open.length} doubts
            <ArrowRight aria-hidden className="h-3 w-3" strokeWidth={2.5} />
          </Link>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {dueFirst.map((request) => (
            <RequestTicket key={request.id} request={request} />
          ))}
        </div>

        {dueFirst.length === 0 ? (
          <p className="mt-5 border-2 border-dashed border-ink/30 px-5 py-8 text-ink-soft">
            The board is empty right now. Pin the first doubt and watch a classmate pick it up.
          </p>
        ) : null}
      </section>

      <section className="border-y-2 border-ink bg-paper-2">
        <div className="mx-auto w-full max-w-6xl px-5 py-12 sm:py-16">
          <div className="max-w-2xl">
            <Stamp tone="indigo" tilt={-1.5}>
              four ways it gets settled
            </Stamp>
            <h2 className="mt-4 font-display text-3xl leading-[1.05] text-ink sm:text-[44px]">
              Cash, UPI, a canteen favour, or nothing at all
            </h2>
            <p className="mt-3 max-w-[54ch] text-[17.5px] leading-relaxed text-ink-soft">
              You pick the currency when you pin the doubt, and you can change your mind before anyone
              raises a hand. There is no wallet and no checkout here — a UPI ID sent in the thread, a note
              in your pocket, or a plate of momos, settled between the two of you.
            </p>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {rewardModes.map((mode, index) => (
              <Sheet
                key={mode.stamp}
                tilt={index === 1 ? 0.8 : index === 2 ? -1.2 : -0.4}
                tone={index === 1 ? "paper" : "paper-3"}
                className="torn flex flex-col px-4 pb-8 pt-5 transition-transform duration-200 hover:-translate-y-1"
              >
                <div className="flex items-start justify-between gap-2">
                  <Stamp tone={mode.tone} tilt={-2}>
                    {mode.stamp}
                  </Stamp>
                  <mode.icon aria-hidden className="h-6 w-6 text-ink/70" strokeWidth={1.6} />
                </div>
                <h3 className="mt-4 font-display text-[27px] leading-[1.05] text-ink">{mode.title}</h3>
                <p className="mt-2.5 text-[16.5px] leading-relaxed text-ink-soft">{mode.copy}</p>
                <p className="mt-auto border-t border-dashed border-ink/25 pt-3 font-mono text-[12.5px] uppercase tracking-[0.1em] text-ink">
                  {mode.example}
                </p>
              </Sheet>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3 border-2 border-dashed border-ink/30 px-4 py-3">
            <Smartphone aria-hidden className="h-4 w-4 text-indigo" strokeWidth={2.5} />
            <p className="font-mono text-[12px] uppercase leading-relaxed tracking-[0.08em] text-ink-soft">
              UPI settles by scanning the QR inside their own banking app at the meetup, by sending the
              UPI ID in the thread, or by attaching a screenshot of that QR there. No payment gateway,
              no redirect, no fees taken here — and no QR generated by this site.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-5 py-12 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
          <div>
            <Stamp tone="ink" tilt={-1}>
              pinned to settled
            </Stamp>
            <h2 className="mt-4 font-display text-3xl leading-[1.05] text-ink sm:text-[44px]">
              From a 2am panic to a delivered page
            </h2>
            <p className="mt-3 max-w-[42ch] text-[17.5px] leading-relaxed text-ink-soft">
              No bidding, no group chat where your question gets buried under memes. Four steps, and the
              fourth one is the part everyone forgets to do.
            </p>
            <p className="mt-5 inline-block border-l-2 border-riso-red pl-3 font-mono text-[12.5px] uppercase leading-relaxed tracking-[0.1em] text-ink-soft">
              If someone does not deliver, the mark on their card says so. That is the whole enforcement
              system.
            </p>
          </div>

          <ol>
            {steps.map((step, index) => (
              <li
                key={step.number}
                className={
                  index === 0
                    ? "grid grid-cols-[auto_1fr] gap-4 py-4"
                    : "grid grid-cols-[auto_1fr] gap-4 border-t border-dashed border-ink/25 py-4"
                }
              >
                <span className="font-display text-3xl leading-none text-indigo">{step.number}</span>
                <div>
                  <h3 className="flex items-center gap-2 font-display text-[22px] leading-tight text-ink">
                    <step.icon aria-hidden className="h-4 w-4 text-ink-faint" strokeWidth={2} />
                    {step.title}
                  </h3>
                  <p className="mt-1.5 max-w-[46ch] text-[16.5px] leading-relaxed text-ink-soft">
                    {step.copy}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="border-y-2 border-ink bg-paper-2">
        <div className="mx-auto grid w-full max-w-6xl gap-8 px-5 py-12 sm:py-16 lg:grid-cols-[1fr_auto_1fr] lg:items-center">
          <div>
            <Stamp tone="red" tilt={-1.5}>
              today, 2am
            </Stamp>
            <p className="mt-4 font-display text-[27px] leading-[1.1] text-ink">
              You need BCS304 done by 9am, and you cannot look at another AVL rotation without seeing
              double.
            </p>
            <p className="mt-2.5 font-mono text-[12.5px] uppercase tracking-[0.1em] text-ink-soft">
              ₹400 · 4 pages · due in 7h
            </p>
          </div>

          <div aria-hidden className="hidden justify-center lg:flex">
            <div className="border-2 border-ink bg-paper px-3 py-2 shadow-[3px_3px_0_var(--color-ink)]">
              <p className="font-mono text-[11.5px] uppercase tracking-[0.12em] text-ink-faint">
                listing as
              </p>
              <div className="mt-1.5 flex">
                <span className="border-2 border-ink bg-ink px-2.5 py-1 font-mono text-[12.5px] font-bold uppercase tracking-[0.08em] text-paper">
                  helps
                </span>
                <span className="border-2 border-l-0 border-ink px-2.5 py-1 font-mono text-[12.5px] uppercase tracking-[0.08em] text-ink-soft">
                  helped
                </span>
              </div>
            </div>
          </div>

          <div className="lg:text-right">
            <Stamp tone="indigo" tilt={1.5} className="lg:ml-auto">
              thursday, 11am
            </Stamp>
            <p className="mt-4 font-display text-[27px] leading-[1.1] text-ink">
              You are the one holding the lab record, and someone two rows behind you is stuck exactly
              where you were last semester.
            </p>
            <p className="mt-2.5 font-mono text-[12.5px] uppercase tracking-[0.1em] text-ink-soft">
              same profile · same marks · other side of the board
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-5 py-12 sm:py-16">
        <div className="flex flex-col items-start justify-between gap-6 border-2 border-ink bg-highlight px-6 py-8 shadow-[6px_6px_0_var(--color-ink)] sm:flex-row sm:items-center sm:px-10 sm:py-10">
          <div>
            <p className="font-mono text-[12.5px] font-bold uppercase tracking-[0.18em] text-ink">
              {offers > 0
                ? `${offers} classmates are offering help right now`
                : "the board is open — be the first to pin one"}
            </p>
            <h2 className="mt-3 max-w-[24ch] font-display text-[36px] leading-[0.98] text-ink sm:text-[48px]">
              Put your doubt on the board.
            </h2>
            <p className="mt-3 max-w-[46ch] text-[17px] leading-relaxed text-ink">
              {SITE.name} is only as good as the last doubt someone answered. Post it, and be the
              classmate who answers the next one.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <Link href="/new" className={buttonStyles({ variant: "ink", size: "lg" })}>
              Pin a doubt
            </Link>
            <Link href="/helpers" className={buttonStyles({ variant: "outline", size: "lg" })}>
              Who&apos;s free
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
