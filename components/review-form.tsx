"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Button } from "./ui/button";
import { Field } from "./ui/field";
import { Textarea } from "./ui/input";

export function ReviewForm({
  requestId,
  targetId,
  targetName,
}: {
  requestId: string;
  targetId: string;
  targetName: string;
}) {
  const { addReview } = useStore();
  const [rating, setRating] = useState(5);
  const [body, setBody] = useState("");
  const [onTime, setOnTime] = useState(true);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (done) {
    return (
      <p className="border-2 border-dashed border-indigo/40 bg-paper-2 px-4 py-3 font-mono text-[13.5px] uppercase tracking-[0.1em] text-indigo">
        Mark left. {targetName.split(" ")[0]} can see it on their card now.
      </p>
    );
  }

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      await addReview({ requestId, targetId, rating, body, onTime });
      setDone(true);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "That review did not save.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="border-2 border-ink bg-paper-2 px-4 py-4 sm:px-5">
      <p className="font-mono text-[12.5px] font-bold uppercase tracking-[0.16em] text-ink">
        leave a mark on {targetName.split(" ")[0]}
      </p>
      <p className="mt-1.5 max-w-[48ch] text-[16px] leading-relaxed text-ink-soft">
        One line about whether it was on time and whether the work was actually usable. This is what the
        next person reads before they trust a stranger with ₹500.
      </p>

      <div className="mt-4 grid gap-4 sm:grid-cols-[auto_1fr] sm:items-start">
        <div>
          <span className="font-mono text-[12.5px] uppercase tracking-[0.14em] text-ink-soft">
            out of five
          </span>
          <div className="mt-1.5 flex gap-1">
            {[1, 2, 3, 4, 5].map((mark) => (
              <button
                key={mark}
                type="button"
                aria-label={`${mark} out of 5`}
                aria-pressed={rating === mark}
                onClick={() => setRating(mark)}
                className={cn(
                  "h-10 w-10 border-2 font-mono text-xs font-bold transition-colors sm:h-9 sm:w-9",
                  mark <= rating
                    ? "border-ink bg-ink text-paper"
                    : "border-ink/30 text-ink-soft hover:border-ink",
                )}
              >
                {mark}
              </button>
            ))}
          </div>
        </div>

        <Field label="what happened" htmlFor="review-body">
          <Textarea
            id="review-body"
            value={body}
            rows={3}
            onChange={(event) => setBody(event.target.value)}
            placeholder="Handed over a clean set at 8am, explained the sign convention without being asked."
          />
        </Field>
      </div>

      <label className="mt-4 flex cursor-pointer items-center gap-2.5">
        <input
          type="checkbox"
          checked={onTime}
          onChange={(event) => setOnTime(event.target.checked)}
          className="h-4 w-4 border-2 border-ink accent-indigo"
        />
        <span className="font-mono text-[13px] uppercase tracking-[0.1em] text-ink-soft">
          delivered before the deadline
        </span>
      </label>

      {error ? (
        <p className="mt-3 font-mono text-[12.5px] uppercase tracking-[0.08em] text-riso-red">{error}</p>
      ) : null}

      <div className="mt-4 flex items-center gap-3">
        <Button onClick={() => void submit()} disabled={busy}>
          {busy ? "saving…" : "Post the mark"}
        </Button>
        <span className="font-mono text-[12px] uppercase tracking-[0.1em] text-ink-faint">
          reviews cannot be edited
        </span>
      </div>
    </div>
  );
}
