"use client";

import Link from "next/link";
import { useMemo } from "react";
import { Sheet, Stamp } from "@/components/paper";
import { useStore } from "@/lib/store";

export default function CoursesPage() {
  const { courses, students, requests } = useStore();

  const grouped = useMemo(() => {
    const departments = new Map<string, typeof courses>();
    courses.forEach((course) => {
      const list = departments.get(course.department) ?? [];
      departments.set(course.department, [...list, course]);
    });

    return Array.from(departments.entries()).map(([department, entries]) => ({
      department,
      entries: entries.map((course) => ({
        course,
        helpers: students.filter((student) => student.canHelp.includes(course.code)).length,
        doubts: requests.filter(
          (request) => request.courseCode === course.code && request.status !== "done",
        ).length,
      })),
    }));
  }, [courses, requests, students]);

  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-10 sm:py-14">
      <div className="max-w-2xl">
        <Stamp tone="indigo" tilt={-1.5}>
          course codes, not vibes
        </Stamp>
        <h1 className="mt-4 font-display text-[44px] leading-none text-ink sm:text-[58px]">Courses</h1>
        <p className="mt-3 text-[17.5px] leading-relaxed text-ink-soft">
          “I need help with maths” wastes everyone&apos;s evening. Pick the code and the board fills with
          people who already passed it.
        </p>
      </div>

      <div className="mt-8 space-y-8">
        {grouped.map((group) => (
          <section key={group.department}>
            <div className="flex items-baseline justify-between gap-3 border-b-2 border-ink pb-2">
              <h2 className="font-display text-[27px] leading-none text-ink">{group.department}</h2>
              <span className="font-mono text-[12px] uppercase tracking-[0.12em] text-ink-faint">
                {group.entries.length} courses
              </span>
            </div>

            <div className="mt-3 divide-y divide-ink/15 border-2 border-ink/15">
              {group.entries.map(({ course, helpers, doubts }) => (
                <div
                  key={course.code}
                  className="flex flex-col gap-2 px-4 py-3.5 sm:flex-row sm:items-center sm:gap-5"
                >
                  <span className="w-20 shrink-0 font-mono text-[13.5px] font-bold uppercase tracking-[0.06em] text-indigo">
                    {course.code}
                  </span>
                  <p className="min-w-0 flex-1 text-[17.5px] leading-snug text-ink">{course.title}</p>
                  <div className="flex flex-wrap items-center gap-3 font-mono text-[12px] uppercase tracking-[0.09em] text-ink-soft">
                    <span>{helpers} can help</span>
                    <span aria-hidden className="text-ink-faint">
                      ·
                    </span>
                    <span>{doubts} open</span>
                    <Link
                      href={`/browse?course=${course.code}`}
                      className="border-2 border-ink/25 px-2 py-1 text-ink hover:border-ink hover:bg-highlight"
                    >
                      board
                    </Link>
                    <Link
                      href={`/helpers?course=${course.code}`}
                      className="border-2 border-ink/25 px-2 py-1 text-ink hover:border-ink hover:bg-highlight"
                    >
                      people
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>

      <Sheet tone="paper-2" className="mt-10 border-2 border-ink px-5 py-5">
        <p className="max-w-[62ch] text-[17px] leading-relaxed text-ink-soft">
          Your course is missing? The list follows the VTU 2022 scheme for the CSE stream. On a live
          board the{" "}
          <span className="font-mono text-[14px] uppercase tracking-[0.06em] text-ink">courses</span> table
          is yours — add a code, a title and a department, and it appears here for everyone.
        </p>
      </Sheet>
    </div>
  );
}
