"use client";

import Link from "next/link";
import { BUG_MAILTO, CAMPUS, COLLEGES, SITE } from "@/lib/site";
import { useStore } from "@/lib/store";

export function SiteFooter() {
  const { me } = useStore();

  return (
    <footer className="mt-24 border-t-2 border-ink bg-ink text-paper">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-5 py-12 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="font-display text-3xl leading-tight text-paper">{SITE.name}</p>
          <p className="mt-3 max-w-sm text-[17px] leading-relaxed text-paper/75">{SITE.tagline}</p>
          <p className="mt-5 max-w-sm border-l-2 border-highlight pl-3 font-mono text-[13px] uppercase leading-relaxed tracking-[0.1em] text-highlight">
            Money and favours are settled between the two of you. {SITE.name} never holds a payment.
          </p>
        </div>

        <div className="font-mono text-[13.5px] uppercase leading-loose tracking-[0.1em]">
          <p className="mb-2 text-[12px] tracking-[0.2em] text-paper/50">the board</p>
          <Link href="/browse" className="block py-1.5 text-paper/80 hover:text-highlight">
            Open doubts
          </Link>
          <Link href="/helpers" className="block py-1.5 text-paper/80 hover:text-highlight">
            Who&apos;s free
          </Link>
          <Link href="/courses" className="block py-1.5 text-paper/80 hover:text-highlight">
            Courses
          </Link>
          <Link href="/new" className="block py-1.5 text-paper/80 hover:text-highlight">
            Pin a doubt
          </Link>
        </div>

        <div className="font-mono text-[13.5px] uppercase leading-loose tracking-[0.1em]">
          <p className="mb-2 text-[12px] tracking-[0.2em] text-paper/50">
            {me ? "your college" : `colleges around ${CAMPUS.city}`}
          </p>
          {me ? (
            <p className="normal-case tracking-normal text-paper/80">{me.college}</p>
          ) : (
            <ul className="space-y-1 text-paper/70">
              {COLLEGES.slice(0, 5).map((college) => (
                <li key={college}>{college.split(",")[0]}</li>
              ))}
            </ul>
          )}
        </div>
      </div>
      <div className="border-t border-paper/20">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-2 px-5 py-4 font-mono text-[12px] uppercase tracking-[0.14em] text-paper/45">
          <span>{SITE.name} — built for {CAMPUS.short}</span>
          <span className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <a
              href={BUG_MAILTO}
              className="py-1 text-paper/60 underline decoration-dotted underline-offset-4 hover:text-highlight"
            >
              Report a bug
            </a>
            <span>Deadline clocks run on IST</span>
          </span>
        </div>
      </div>
    </footer>
  );
}
