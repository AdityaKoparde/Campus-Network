"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Avatar, Marks, Sheet, Stamp } from "@/components/paper";
import { Field } from "@/components/ui/field";
import { Input, Select } from "@/components/ui/input";
import { reputationFor } from "@/lib/format";
import { useStore } from "@/lib/store";
import { shortCollege } from "@/lib/utils";

export default function HelpersPage() {
  const { students, courses, reviews, requests, me, ready } = useStore();
  const [course, setCourse] = useState("");
  const [query, setQuery] = useState("");

  const rows = useMemo(() => {
    const term = query.trim().toLowerCase();
    return students
      .filter((student) => student.canHelp.length > 0)
      .filter((student) => (course ? student.canHelp.includes(course) : true))
      .filter((student) =>
        term
          ? `${student.name} ${student.handle} ${student.bio} ${student.canHelp.join(" ")}`
              .toLowerCase()
              .includes(term)
          : true,
      )
      .map((student) => {
        const reputation = reputationFor(reviews, student.id);
        const settled = requests.filter(
          (request) => request.acceptedHelperId === student.id && request.status === "done",
        ).length;
        return { student, reputation, settled };
      })
      .sort((a, b) => b.reputation.average - a.reputation.average || b.reputation.count - a.reputation.count);
  }, [course, query, requests, reviews, students]);

  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-10 sm:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <Stamp tone="red" tilt={-2}>
            same college
          </Stamp>
          <h1 className="mt-4 font-display text-[44px] leading-none text-ink sm:text-[58px]">
            Who&apos;s free
          </h1>
          <p className="mt-3 text-[17.5px] leading-relaxed text-ink-soft">
            Everyone here is both a helper and a helped — this is just the side they have switched on this
            week. Marks come from people they actually delivered for.
          </p>
        </div>
        <Link
          href="/new"
          className="inline-flex items-center gap-2 border-2 border-ink bg-highlight px-4 py-2.5 font-mono text-[13.5px] font-bold uppercase tracking-[0.1em] text-ink hover:bg-ink hover:text-highlight"
        >
          Offer your help
          <span aria-hidden>→</span>
        </Link>
      </div>

      <Sheet className="mt-8 px-4 py-4 sm:px-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="show me people who can do" htmlFor="helper-course">
            <Select id="helper-course" value={course} onChange={(event) => setCourse(event.target.value)}>
              <option value="">any course</option>
              {courses.map((entry) => (
                <option key={entry.code} value={entry.code}>
                  {entry.code} — {entry.title}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="search" htmlFor="helper-query">
            <Input
              id="helper-query"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="name, handle, course…"
            />
          </Field>
        </div>
        <p className="mt-3 border-t border-dashed border-ink/25 pt-3 font-mono text-[12.5px] uppercase tracking-[0.11em] text-ink-soft">
          {rows.length} {rows.length === 1 ? "classmate" : "classmates"} offering help
        </p>
      </Sheet>

      <div className="mt-6 divide-y-2 divide-ink/10 border-2 border-ink/15">
        {rows.map(({ student, reputation, settled }) => (
          <Link
            key={student.id}
            href={`/profile/${student.handle}`}
            className="group flex flex-col gap-3 px-4 py-4 transition-colors hover:bg-paper-2 sm:flex-row sm:items-start sm:gap-5 sm:px-5"
          >
            <Avatar name={student.name} handle={student.handle} size="md" className="mt-1" />

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                <h2 className="font-display text-[23px] leading-none text-ink group-hover:text-indigo">
                  {student.name}
                </h2>
                <span className="font-mono text-[12.5px] uppercase tracking-[0.09em] text-ink-soft">
                  @{student.handle}
                </span>
                {me?.id === student.id ? <Stamp tone="highlight">you</Stamp> : null}
              </div>
              <p className="mt-1 font-mono text-[12px] uppercase tracking-[0.1em] text-ink-faint">
                {shortCollege(student.college)} · member since{" "}
                {new Intl.DateTimeFormat("en-IN", { month: "short", year: "numeric" }).format(
                  new Date(student.createdAt),
                )}
              </p>
              <p className="mt-2 max-w-[62ch] text-[16.5px] leading-relaxed text-ink-soft">
                {student.bio}
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {student.canHelp.map((code) => (
                  <Stamp key={code} tone="outline">
                    {code}
                  </Stamp>
                ))}
              </div>
            </div>

            <div className="shrink-0 sm:w-40 sm:text-right">
              <div className="flex items-center gap-2 sm:justify-end">
                <Marks value={reputation.average} />
                <span className="font-mono text-[13px] font-bold uppercase tracking-[0.06em] text-ink">
                  {reputation.count > 0 ? reputation.average.toFixed(1) : "new"}
                </span>
              </div>
              <p className="mt-1.5 font-mono text-[12px] uppercase leading-relaxed tracking-[0.09em] text-ink-soft">
                {reputation.count} {reputation.count === 1 ? "mark" : "marks"}
                <br />
                {settled} settled
                <br />
                {reputation.count > 0
                  ? `${Math.round(reputation.onTimeShare * 100)}% on time`
                  : "no record yet"}
              </p>
            </div>
          </Link>
        ))}
      </div>

      {ready && rows.length === 0 ? (
        <div className="mt-6 border-2 border-dashed border-ink/30 px-5 py-10">
          <p className="font-display text-2xl leading-tight text-ink">Nobody matches that yet.</p>
          <p className="mt-2 max-w-[52ch] text-[17px] leading-relaxed text-ink-soft">
            Try another course, or pin the doubt anyway — the right person may not have switched their
            helper side on yet.
          </p>
        </div>
      ) : null}
    </div>
  );
}
