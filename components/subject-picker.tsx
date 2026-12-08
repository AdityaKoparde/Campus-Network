"use client";

import { Check, Search, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Course } from "@/lib/types";
import { cn } from "@/lib/utils";

/**
 * Search-first subject picker.
 *
 * The VTU catalogue is around seventy subjects, which makes a wall of chips
 * useless. Type any part of a code ("bcs4") or a title ("dbms", "machine") and
 * the matching subjects appear; pick one and it becomes a removable chip.
 */
export function SubjectPicker({
  id,
  label,
  hint,
  courses,
  value,
  onChange,
  tone = "ink",
  max = 12,
}: {
  id: string;
  label: string;
  hint?: string;
  courses: Course[];
  value: string[];
  onChange: (next: string[]) => void;
  tone?: "ink" | "indigo";
  max?: number;
}) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const boxRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const byCode = useMemo(() => new Map(courses.map((course) => [course.code, course])), [courses]);

  const results = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return [];
    return courses
      .filter((course) => !value.includes(course.code))
      .filter(
        (course) =>
          course.code.toLowerCase().includes(needle) ||
          course.title.toLowerCase().includes(needle),
      )
      .slice(0, 8);
  }, [courses, query, value]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (!boxRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [open]);

  useEffect(() => {
    setActive(0);
  }, [query]);

  const add = (code: string) => {
    if (value.includes(code) || value.length >= max) return;
    onChange([...value, code]);
    setQuery("");
    setOpen(false);
    inputRef.current?.focus();
  };

  const remove = (code: string) => onChange(value.filter((entry) => entry !== code));

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      setActive((current) => Math.min(current + 1, Math.max(results.length - 1, 0)));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((current) => Math.max(current - 1, 0));
    } else if (event.key === "Enter") {
      if (results[active]) {
        event.preventDefault();
        add(results[active].code);
      }
    } else if (event.key === "Escape") {
      setOpen(false);
    } else if (event.key === "Backspace" && query === "" && value.length > 0) {
      remove(value[value.length - 1]);
    }
  };

  const atLimit = value.length >= max;

  return (
    <fieldset className="mt-5">
      <legend className="font-mono text-[14px] font-bold uppercase tracking-[0.14em] text-ink-soft">
        {label}
      </legend>
      {hint ? (
        <p className="mt-1 font-mono text-[13.5px] uppercase tracking-[0.08em] text-ink-faint">{hint}</p>
      ) : null}

      {value.length > 0 ? (
        <ul className="mt-2 flex flex-wrap gap-1.5">
          {value.map((code) => (
            <li key={code}>
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 border-2 py-1 pl-2 pr-1",
                  tone === "indigo" ? "border-indigo bg-highlight" : "border-ink bg-ink text-paper",
                )}
              >
                <span className="font-mono text-[14px] font-bold uppercase tracking-[0.06em]">
                  {code}
                </span>
                <span
                  className={cn(
                    "max-w-[14rem] truncate text-[14.5px]",
                    tone === "indigo" ? "text-ink" : "text-paper/75",
                  )}
                >
                  {byCode.get(code)?.title ?? "unknown subject"}
                </span>
                <button
                  type="button"
                  aria-label={`Remove ${code}`}
                  onClick={() => remove(code)}
                  className={cn(
                    "flex h-5 w-5 items-center justify-center border",
                    tone === "indigo"
                      ? "border-ink/30 text-ink-soft hover:border-ink hover:text-ink"
                      : "border-paper/30 text-paper/70 hover:border-paper hover:text-paper",
                  )}
                >
                  <X aria-hidden className="h-3 w-3" strokeWidth={3} />
                </button>
              </span>
            </li>
          ))}
        </ul>
      ) : null}

      <div ref={boxRef} className="relative mt-2">
        <div className="flex items-center gap-2 border-2 border-ink/25 bg-paper px-2.5 focus-within:border-ink">
          <Search aria-hidden className="h-3.5 w-3.5 shrink-0 text-ink-faint" strokeWidth={2.5} />
          <input
            ref={inputRef}
            id={id}
            type="text"
            role="combobox"
            aria-expanded={open}
            aria-controls={`${id}-list`}
            aria-autocomplete="list"
            autoComplete="off"
            spellCheck={false}
            value={query}
            disabled={atLimit}
            placeholder={atLimit ? `That is ${max} subjects — remove one to add another` : "Type a code or subject name…"}
            onChange={(event) => {
              setQuery(event.target.value);
              setOpen(true);
            }}
            onFocus={() => query && setOpen(true)}
            onKeyDown={onKeyDown}
            className="w-full bg-transparent py-2.5 text-[17.5px] text-ink outline-none placeholder:text-ink-faint disabled:cursor-not-allowed"
          />
        </div>

        {open && query.trim() ? (
          <ul
            id={`${id}-list`}
            role="listbox"
            aria-label={label}
            className="absolute z-20 mt-1 max-h-64 w-full overflow-y-auto border-2 border-ink bg-paper shadow-[3px_3px_0_var(--color-ink)]"
          >
            {results.length === 0 ? (
              <li className="px-3 py-3 text-[16px] leading-relaxed text-ink-soft">
                No VTU subject matches “{query.trim()}”. Check the code with your scheme copy, or ask
                your class coordinator.
              </li>
            ) : (
              results.map((course, index) => (
                <li key={course.code} role="option" aria-selected={index === active}>
                  <button
                    type="button"
                    onMouseEnter={() => setActive(index)}
                    onClick={() => add(course.code)}
                    className={cn(
                      "flex w-full items-center gap-3 px-3 py-2.5 text-left",
                      index === active ? "bg-highlight" : "hover:bg-paper-2",
                    )}
                  >
                    <span className="w-24 shrink-0 font-mono text-[14px] font-bold uppercase tracking-[0.05em] text-indigo">
                      {course.code}
                    </span>
                    <span className="min-w-0 flex-1 text-[16.5px] leading-snug text-ink">
                      {course.title}
                    </span>
                    <span className="shrink-0 font-mono text-[12.5px] uppercase tracking-[0.08em] text-ink-faint">
                      {course.department}
                    </span>
                    {value.includes(course.code) ? (
                      <Check aria-hidden className="h-3.5 w-3.5 text-ink" strokeWidth={3} />
                    ) : null}
                  </button>
                </li>
              ))
            )}
          </ul>
        ) : null}
      </div>
    </fieldset>
  );
}
