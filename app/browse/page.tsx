"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { Sheet, Stamp } from "@/components/paper";
import { RequestTicket } from "@/components/request-ticket";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input, Select } from "@/components/ui/input";
import { COLLEGES } from "@/lib/site";
import { useEnrichedRequests, useStore } from "@/lib/store";
import { shortCollege } from "@/lib/utils";

type SideFilter = "all" | "need" | "offer";
type RewardFilter = "all" | "cash" | "upi" | "barter" | "free";
type SortMode = "deadline" | "newest" | "cheapest";

function BoardScreen() {
  const params = useSearchParams();
  const { courses, me, savedSearches, saveSearch, removeSavedSearch } = useStore();
  const enriched = useEnrichedRequests();

  const [side, setSide] = useState<SideFilter>("all");
  const [course, setCourse] = useState("");
  const [college, setCollege] = useState("");
  const [reward, setReward] = useState<RewardFilter>("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortMode>("deadline");
  const [showSaver, setShowSaver] = useState(false);
  const [label, setLabel] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const initialCourse = params.get("course");
    const initialCollege = params.get("college");
    const initialReward = params.get("reward");
    const initialSide = params.get("side");
    if (initialCourse) setCourse(initialCourse);
    if (initialCollege) setCollege(initialCollege);
    if (
      initialReward === "cash" ||
      initialReward === "upi" ||
      initialReward === "barter" ||
      initialReward === "free"
    ) {
      setReward(initialReward);
    }
    if (initialSide === "need" || initialSide === "offer") setSide(initialSide);
  }, [params]);

  // Your own college first. Work that accepts a soft copy travels, so it is
  // the only other-college work that reaches your board.
  const pool = useMemo(
    () =>
      me ? enriched.filter((request) => request.college === me.college || request.online) : enriched,
    [enriched, me],
  );

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    const list = pool.filter((request) => {
      if (request.status === "done") return false;
      if (side !== "all" && request.side !== side) return false;
      if (course && request.courseCode !== course) return false;
      if (college && request.college !== college) return false;
      if (reward !== "all" && request.rewardType !== reward) return false;
      if (term) {
        const haystack =
          `${request.subject} ${request.notes} ${request.courseCode} ${request.author?.name ?? ""}`.toLowerCase();
        if (!haystack.includes(term)) return false;
      }
      return true;
    });

    return list.sort((a, b) => {
      if (sort === "newest") return b.createdAt.localeCompare(a.createdAt);
      if (sort === "cheapest") {
        const price = (value: typeof a) =>
          value.rewardType === "cash" || value.rewardType === "upi"
            ? (value.rewardAmount ?? 0)
            : value.rewardType === "free"
              ? 0
              : 250;
        return price(a) - price(b);
      }
      return a.deadline.localeCompare(b.deadline);
    });
  }, [college, course, pool, query, reward, side, sort]);

  const mySearches = me ? savedSearches.filter((search) => search.studentId === me.id) : [];
  const activeFilters = Boolean(course || college || reward !== "all" || side !== "all" || query);

  const handleSave = async () => {
    await saveSearch({
      label:
        label.trim() ||
        `${course || "any course"} · ${reward === "all" ? "any reward" : reward} · ${
          college ? shortCollege(college) : "my college"
        }`,
      courseCode: course || null,
      college: college || null,
      maxPrice: null,
    });
    setLabel("");
    setShowSaver(false);
    setSaved(true);
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-10 sm:py-14">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Stamp tone="red" tilt={-2}>
            your college
          </Stamp>
          <h1 className="mt-4 font-display text-[44px] leading-none text-ink sm:text-[58px]">
            The board
          </h1>
          <p className="mt-3 max-w-[52ch] text-[17.5px] leading-relaxed text-ink-soft">
            Doubts and offers from students at your college, plus work that accepts a soft copy from
            other campuses. Closest deadline first, because that is the one that is actually going to
            hurt.
          </p>
        </div>
        <Link
          href="/new"
          className="inline-flex items-center gap-2 border-2 border-ink bg-highlight px-4 py-2.5 font-mono text-[13.5px] font-bold uppercase tracking-[0.1em] text-ink hover:bg-ink hover:text-highlight"
        >
          Pin a doubt
          <span aria-hidden>→</span>
        </Link>
      </div>

      <Sheet className="mt-8 px-4 py-4 sm:px-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="reading" htmlFor="filter-side">
            <div className="flex">
              {(
                [
                  { key: "all", label: "everything" },
                  { key: "need", label: "wants help" },
                  { key: "offer", label: "offering help" },
                ] as const
              ).map((option) => (
                <button
                  key={option.key}
                  type="button"
                  aria-pressed={side === option.key}
                  onClick={() => setSide(option.key)}
                  className={
                    side === option.key
                      ? "flex-1 border-2 border-ink bg-ink px-2 py-2 font-mono text-[12px] font-bold uppercase tracking-[0.08em] text-paper"
                      : "flex-1 border-2 border-ink/25 px-2 py-2 font-mono text-[12px] uppercase tracking-[0.08em] text-ink-soft hover:border-ink"
                  }
                >
                  {option.label}
                </button>
              ))}
            </div>
          </Field>

          <Field label="course" htmlFor="filter-course">
            <Select
              id="filter-course"
              value={course}
              onChange={(event) => setCourse(event.target.value)}
            >
              <option value="">any course</option>
              {courses.map((entry) => (
                <option key={entry.code} value={entry.code}>
                  {entry.code} — {entry.title}
                </option>
              ))}
            </Select>
          </Field>

          <Field label="reward" htmlFor="filter-reward">
            <Select
              id="filter-reward"
              value={reward}
              onChange={(event) => setReward(event.target.value as RewardFilter)}
            >
              <option value="all">cash, UPI, favour or free</option>
              <option value="cash">cash in hand</option>
              <option value="upi">UPI only</option>
              <option value="barter">canteen favour</option>
              <option value="free">free</option>
            </Select>
          </Field>

          <Field label="college" htmlFor="filter-college">
            <Select
              id="filter-college"
              value={college}
              onChange={(event) => setCollege(event.target.value)}
            >
              <option value="">{me ? "my college + online" : "every college"}</option>
              {COLLEGES.map((entry) => (
                <option key={entry} value={entry}>
                  {entry}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        <div className="mt-4 grid gap-4 border-t border-dashed border-ink/25 pt-4 sm:grid-cols-[1fr_auto] sm:items-end">
          <Field label="search the board" htmlFor="filter-query">
            <Input
              id="filter-query"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="DBMS, isometric, past papers, viva…"
            />
          </Field>
          <Field label="order" htmlFor="filter-sort">
            <Select
              id="filter-sort"
              value={sort}
              onChange={(event) => setSort(event.target.value as SortMode)}
            >
              <option value="deadline">closest deadline</option>
              <option value="newest">just pinned</option>
              <option value="cheapest">cheapest first</option>
            </Select>
          </Field>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-dashed border-ink/25 pt-3">
          <p className="font-mono text-[12.5px] uppercase tracking-[0.11em] text-ink-soft">
            {filtered.length} {filtered.length === 1 ? "doubt" : "doubts"} on the board
            {me ? (
              <span className="text-ink-faint"> · {shortCollege(me.college)} + soft-copy work</span>
            ) : null}
          </p>
          {me ? (
            <button
              type="button"
              onClick={() => {
                setShowSaver((value) => !value);
                setSaved(false);
              }}
              className="font-mono text-[12.5px] uppercase tracking-[0.11em] text-indigo underline decoration-2 underline-offset-4 hover:text-riso-red"
            >
              {showSaver ? "never mind" : "save this search"}
            </button>
          ) : (
            <Link
              href="/signin"
              className="inline-flex min-h-10 items-center font-mono text-[12.5px] uppercase tracking-[0.11em] text-ink-soft hover:text-ink"
            >
              sign in to save searches
            </Link>
          )}
        </div>

        {showSaver ? (
          <div className="mt-3 flex flex-wrap items-end gap-3 border-2 border-ink/20 bg-paper-2 px-3 py-3">
            <Field label="name this search" htmlFor="saved-label" className="min-w-52 flex-1">
              <Input
                id="saved-label"
                value={label}
                onChange={(event) => setLabel(event.target.value)}
                placeholder="DBMS doubts, not too expensive"
              />
            </Field>
            <Button size="sm" onClick={() => void handleSave()}>
              Save
            </Button>
          </div>
        ) : null}

        {saved ? (
          <p className="mt-3 font-mono text-[12.5px] uppercase tracking-[0.1em] text-indigo">
            Saved. It is on your desk now.
          </p>
        ) : null}

        {mySearches.length > 0 ? (
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-dashed border-ink/25 pt-3">
            <span className="font-mono text-[12px] uppercase tracking-[0.13em] text-ink-faint">
              saved
            </span>
            {mySearches.map((search) => (
              <span
                key={search.id}
                className="inline-flex items-center gap-2 border-2 border-ink/25 px-2 py-1.5 font-mono text-[12px] uppercase tracking-[0.08em] text-ink-soft"
              >
                <button
                  type="button"
                  onClick={() => {
                    setCourse(search.courseCode ?? "");
                    setCollege(search.college ?? "");
                    setReward("all");
                    setSide("all");
                  }}
                  className="hover:text-ink"
                >
                  {search.label}
                </button>
                <button
                  type="button"
                  aria-label={`Remove saved search ${search.label}`}
                  onClick={() => void removeSavedSearch(search.id)}
                  className="text-ink-faint hover:text-riso-red"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        ) : null}
      </Sheet>

      <div className="mt-6 space-y-4">
        {filtered.map((request) => (
          <RequestTicket key={request.id} request={request} />
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="mt-6 border-2 border-dashed border-ink/30 px-5 py-10">
          <p className="font-display text-2xl leading-tight text-ink">
            Nothing on the board with those filters.
          </p>
          <p className="mt-2 max-w-[52ch] text-[17px] leading-relaxed text-ink-soft">
            {activeFilters
              ? "Loosen one of them — course codes are the usual culprit — or pin the doubt yourself and let a classmate find you."
              : "This board is new. Pin the first doubt and it stops being empty."}
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setCourse("");
                setCollege("");
                setReward("all");
                setSide("all");
                setQuery("");
              }}
            >
              Clear filters
            </Button>
            <Link
              href="/new"
              className="inline-flex items-center border-2 border-ink bg-highlight px-3 py-1.5 font-mono text-[13px] font-bold uppercase tracking-[0.1em] text-ink hover:bg-ink hover:text-highlight"
            >
              Pin a doubt
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default function BrowsePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-6xl px-5 py-14">
          <p className="font-mono text-[13.5px] uppercase tracking-[0.14em] text-ink-faint">
            reading the board…
          </p>
        </div>
      }
    >
      <BoardScreen />
    </Suspense>
  );
}
