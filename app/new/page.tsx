"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { DeadlineChip } from "@/components/deadline-chip";
import { Sheet, Stamp } from "@/components/paper";
import { Button, buttonStyles } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input, Select, Textarea } from "@/components/ui/input";
import { formatBytes, isImage, makeAttachment, MAX_ATTACHMENTS } from "@/lib/files";
import { useStore } from "@/lib/store";
import type { Attachment, NewRequestInput, RewardType, Side } from "@/lib/types";
import { shortCollege } from "@/lib/utils";

function localInputValue(date: Date) {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours(),
  )}:${pad(date.getMinutes())}`;
}

const quickDeadlines = [
  { label: "tonight", hours: 6 },
  { label: "tomorrow 9am", hours: 18 },
  { label: "in 3 days", hours: 72 },
];

export default function NewRequestPage() {
  const router = useRouter();
  const { me, ready, courses, postRequest } = useStore();

  const [side, setSide] = useState<Side>("need");
  const [courseCode, setCourseCode] = useState("");
  const [subject, setSubject] = useState("");
  const [pages, setPages] = useState("4");
  const [deadline, setDeadline] = useState("");
  const [rewardType, setRewardType] = useState<RewardType>("cash");
  const [amount, setAmount] = useState("450");
  const [barter, setBarter] = useState("");
  const [notes, setNotes] = useState("");
  const [online, setOnline] = useState(false);
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [attachmentError, setAttachmentError] = useState<string | null>(null);
  const [busyFile, setBusyFile] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setDeadline(localInputValue(new Date(Date.now() + 24 * 60 * 60 * 1000)));
  }, []);

  const departments = Array.from(new Set(courses.map((course) => course.department)));

  const addFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setAttachmentError(null);
    setBusyFile(true);
    try {
      const room = MAX_ATTACHMENTS - attachments.length;
      if (room <= 0) throw new Error(`Three files is the limit. Remove one first.`);
      const picked = Array.from(files);
      if (picked.length > room) throw new Error(`Only ${room} more fit — three files per ticket.`);
      const made: Attachment[] = [];
      for (const file of picked) made.push(await makeAttachment(file));
      setAttachments((current) => [...current, ...made]);
    } catch (cause) {
      setAttachmentError(cause instanceof Error ? cause.message : "That file did not upload.");
    } finally {
      setBusyFile(false);
    }
  };

  const submit = async () => {
    setError(null);
    if (!me) {
      setError("Sign in first — the board needs a name on the ticket.");
      return;
    }
    if (!courseCode) {
      setError("Pick the course. It is how the right classmate finds you.");
      return;
    }
    if (subject.trim().length < 8) {
      setError("Give the doubt a real title. Eight characters at least.");
      return;
    }
    const when = new Date(deadline);
    if (Number.isNaN(when.getTime()) || when.getTime() < Date.now()) {
      setError("That deadline is in the past. Pick a future one — even if it is close.");
      return;
    }
    if ((rewardType === "cash" || rewardType === "upi") && (!amount || Number(amount) <= 0)) {
      setError("Put a number on the money, or switch to a favour.");
      return;
    }
    if (rewardType === "barter" && barter.trim().length < 4) {
      setError("Say what you are trading back. 'Will help with X' is enough.");
      return;
    }

    const input: NewRequestInput = {
      side,
      courseCode,
      subject: subject.trim(),
      pages: Number(pages) || 0,
      deadline: when.toISOString(),
      rewardType,
      rewardAmount: rewardType === "cash" || rewardType === "upi" ? Number(amount) : null,
      barterFor: rewardType === "barter" ? barter.trim() : null,
      notes: notes.trim(),
      attachments,
      online,
    };

    setBusy(true);
    try {
      const created = await postRequest(input);
      router.push(`/requests/${created.id}`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "That did not save.");
      setBusy(false);
    }
  };

  if (!ready) {
    return (
      <div className="mx-auto w-full max-w-6xl px-5 py-14">
        <p className="font-mono text-[13.5px] uppercase tracking-[0.14em] text-ink-faint">opening the form…</p>
      </div>
    );
  }

  if (!me) {
    return (
      <div className="mx-auto w-full max-w-2xl px-5 py-16">
        <Stamp tone="red" tilt={-2}>
          one thing first
        </Stamp>
        <h1 className="mt-4 font-display text-[44px] leading-[0.95] text-ink">
          You need a name on the ticket
        </h1>
        <p className="mt-4 max-w-[48ch] text-[17.5px] leading-relaxed text-ink-soft">
          The board only works because every doubt is attached to a real student at a real college. Sign
          in — no password to forget the night before a submission.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/signin" className={buttonStyles({ size: "lg" })}>
            Sign in to pin it
          </Link>
          <Link href="/browse" className={buttonStyles({ variant: "outline", size: "lg" })}>
            Back to the board
          </Link>
        </div>
      </div>
    );
  }

  const previewReward =
    rewardType === "cash"
      ? `₹${Number(amount) || 0}`
      : rewardType === "upi"
        ? `₹${Number(amount) || 0} UPI`
        : rewardType === "barter"
          ? "Barter"
          : "Free";

  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-10 sm:py-14">
      <div className="max-w-2xl">
        <Stamp tone="ink" tilt={-1}>
          two minutes
        </Stamp>
        <h1 className="mt-4 font-display text-[44px] leading-[0.95] text-ink sm:text-[54px]">
          Pin it to the board
        </h1>
        <p className="mt-3 text-[17.5px] leading-relaxed text-ink-soft">
          Say exactly what you need and exactly what you are giving back. Vague tickets sit on the board
          until they expire.
        </p>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
        <Sheet className="px-4 py-5 sm:px-6 sm:py-6">
          <Field label="this is a" htmlFor="side">
            <div className="flex">
              {(
                [
                  { key: "need", label: "doubt — I need help" },
                  { key: "offer", label: "offer — I can help" },
                ] as const
              ).map((option) => (
                <button
                  key={option.key}
                  type="button"
                  aria-pressed={side === option.key}
                  onClick={() => setSide(option.key)}
                  className={
                    side === option.key
                      ? "flex-1 border-2 border-ink bg-ink px-3 py-2.5 font-mono text-[12.5px] font-bold uppercase tracking-[0.08em] text-paper"
                      : "flex-1 border-2 border-ink/25 px-3 py-2.5 font-mono text-[12.5px] uppercase tracking-[0.08em] text-ink-soft hover:border-ink"
                  }
                >
                  {option.label}
                </button>
              ))}
            </div>
          </Field>

          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Field label="course" htmlFor="course" required>
              <Select id="course" value={courseCode} onChange={(event) => setCourseCode(event.target.value)}>
                <option value="">pick the course</option>
                {departments.map((department) => (
                  <optgroup key={department} label={department}>
                    {courses
                      .filter((course) => course.department === department)
                      .map((course) => (
                        <option key={course.code} value={course.code}>
                          {course.code} — {course.title}
                        </option>
                      ))}
                  </optgroup>
                ))}
              </Select>
            </Field>

            <Field label="pages / sheets" htmlFor="pages" hint="0 is fine for a call">
              <Input
                id="pages"
                type="number"
                min={0}
                max={200}
                value={pages}
                onChange={(event) => setPages(event.target.value)}
              />
            </Field>
          </div>

          <Field label="what is it" htmlFor="subject" className="mt-5" required>
            <Input
              id="subject"
              value={subject}
              onChange={(event) => setSubject(event.target.value)}
              placeholder="Normalisation proofs for the BCNF model paper"
              maxLength={110}
            />
          </Field>

          <Field label="deadline" htmlFor="deadline" className="mt-5" hint="clocks run on IST" required>
            <Input
              id="deadline"
              type="datetime-local"
              value={deadline}
              onChange={(event) => setDeadline(event.target.value)}
            />
            <div className="mt-2 flex flex-wrap gap-2">
              {quickDeadlines.map((quick) => (
                <button
                  key={quick.label}
                  type="button"
                  onClick={() =>
                    setDeadline(localInputValue(new Date(Date.now() + quick.hours * 60 * 60 * 1000)))
                  }
                  className="border-2 border-ink/25 px-2 py-1 font-mono text-[12px] uppercase tracking-[0.08em] text-ink-soft hover:border-ink hover:text-ink"
                >
                  {quick.label}
                </button>
              ))}
            </div>
          </Field>

          <Field
            label="how it is handed over"
            className="mt-5"
            hint="online opens it to other colleges"
          >
            <div className="grid gap-2 sm:grid-cols-2">
              {(
                [
                  { key: false, label: "handwritten / in person", note: "Only your own college sees it." },
                  { key: true, label: "soft copy / online", note: "Open to every college on the board." },
                ] as const
              ).map((option) => (
                <button
                  key={String(option.key)}
                  type="button"
                  aria-pressed={online === option.key}
                  onClick={() => setOnline(option.key)}
                  className={
                    online === option.key
                      ? "border-2 border-ink bg-highlight px-3 py-2 text-left"
                      : "border-2 border-ink/25 px-3 py-2 text-left hover:border-ink"
                  }
                >
                  <span className="block font-mono text-[12.5px] font-bold uppercase tracking-[0.08em] text-ink">
                    {option.label}
                  </span>
                  <span className="mt-0.5 block font-mono text-[11px] uppercase tracking-[0.06em] text-ink-soft">
                    {option.note}
                  </span>
                </button>
              ))}
            </div>
          </Field>

          <fieldset className="mt-5">
            <legend className="font-mono text-[13px] font-bold uppercase tracking-[0.14em] text-ink-soft">
              what you are giving back <span className="text-riso-red">*</span>
            </legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {(
                [
                  { key: "cash", label: "cash in hand" },
                  { key: "upi", label: "UPI" },
                  { key: "barter", label: "canteen favour" },
                  { key: "free", label: "free" },
                ] as const
              ).map((option) => (
                <button
                  key={option.key}
                  type="button"
                  aria-pressed={rewardType === option.key}
                  onClick={() => setRewardType(option.key)}
                  className={
                    rewardType === option.key
                      ? "border-2 border-ink bg-highlight px-3 py-2 font-mono text-[12.5px] font-bold uppercase tracking-[0.08em] text-ink"
                      : "border-2 border-ink/25 px-3 py-2 font-mono text-[12.5px] uppercase tracking-[0.08em] text-ink-soft hover:border-ink"
                  }
                >
                  {option.label}
                </button>
              ))}
            </div>

            {rewardType === "cash" || rewardType === "upi" ? (
              <div className="mt-3 max-w-56">
                <Field label="amount in ₹" htmlFor="amount">
                  <Input
                    id="amount"
                    type="number"
                    min={0}
                    step={50}
                    value={amount}
                    onChange={(event) => setAmount(event.target.value)}
                  />
                </Field>
                {rewardType === "upi" ? (
                  <p className="mt-2 font-mono text-[11.5px] uppercase leading-relaxed tracking-[0.08em] text-ink-soft">
                    No wallet, no fee. Once a hand is accepted, they show the QR inside their own UPI
                    app when you meet, or send their UPI ID or a screenshot of that QR in the thread.
                  </p>
                ) : null}
              </div>
            ) : null}

            {rewardType === "barter" ? (
              <div className="mt-3">
                <Field label="what you will do in return" htmlFor="barter">
                  <Input
                    id="barter"
                    value={barter}
                    onChange={(event) => setBarter(event.target.value)}
                    placeholder="I will do your thermodynamics lab record, neatly, by Thursday"
                  />
                </Field>
              </div>
            ) : null}

            {rewardType === "free" ? (
              <p className="mt-3 max-w-[52ch] font-mono text-[12px] uppercase leading-relaxed tracking-[0.09em] text-ink-soft">
                Free posts get picked up slower. Say why in the notes and people trust it more.
              </p>
            ) : null}
          </fieldset>

          <Field label="anything else" htmlFor="notes" className="mt-5" hint="handwriting, scope, delivery">
            <Textarea
              id="notes"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              rows={4}
              placeholder="Twelve questions, need the decomposition steps and not just the final tables. Handwriting does not matter, correctness does."
            />
          </Field>

          <div className="mt-5 border-2 border-dashed border-ink/35 px-3 py-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="font-mono text-[13px] font-bold uppercase tracking-[0.14em] text-ink-soft">
                the actual paper
              </p>
              <span className="font-mono text-[11.5px] uppercase tracking-[0.08em] text-ink-faint">
                {attachments.length}/{MAX_ATTACHMENTS} · photos or a PDF
              </span>
            </div>
            <p className="mt-1.5 max-w-[56ch] text-[15.5px] leading-relaxed text-ink-soft">
              Attach the question paper, the reference page, or a photo of what you have written so far. A
              classmate can then see exactly what to write and how much of it — which is how they decide
              whether they can learn it and do it tonight.
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <label
                className={
                  busyFile || attachments.length >= MAX_ATTACHMENTS
                    ? "inline-flex cursor-not-allowed items-center border-2 border-ink/25 bg-paper px-3 py-2 font-mono text-[12.5px] font-bold uppercase tracking-[0.1em] text-ink-faint"
                    : "inline-flex cursor-pointer items-center border-2 border-ink bg-highlight px-3 py-2 font-mono text-[12.5px] font-bold uppercase tracking-[0.1em] text-ink hover:bg-ink hover:text-highlight"
                }
              >
                {busyFile ? "reading the file…" : "add a photo or PDF"}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,application/pdf"
                  multiple
                  className="sr-only"
                  disabled={busyFile || attachments.length >= MAX_ATTACHMENTS}
                  onChange={(event) => {
                    void addFiles(event.target.files);
                    event.target.value = "";
                  }}
                />
              </label>
              <span className="font-mono text-[11.5px] uppercase leading-relaxed tracking-[0.08em] text-ink-faint">
                photos get shrunk automatically · 1 MB PDF max
              </span>
            </div>

            {attachments.length > 0 ? (
              <ul className="mt-3 grid gap-2 sm:grid-cols-3">
                {attachments.map((attachment) => (
                  <li key={attachment.id} className="border-2 border-ink/20 bg-paper-2 p-1.5">
                    {isImage(attachment) ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={attachment.url}
                        alt={attachment.name}
                        className="h-24 w-full object-cover object-top"
                      />
                    ) : (
                      <div className="flex h-24 items-center justify-center border border-ink/15 bg-paper font-mono text-[12.5px] uppercase tracking-[0.1em] text-indigo">
                        PDF
                      </div>
                    )}
                    <div className="mt-1.5 flex items-center gap-1.5">
                      <span className="min-w-0 flex-1 truncate font-mono text-[11px] uppercase tracking-[0.05em] text-ink-soft">
                        {attachment.name} · {formatBytes(attachment.size)}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setAttachments((current) =>
                            current.filter((entry) => entry.id !== attachment.id),
                          )
                        }
                        className="font-mono text-[11px] uppercase tracking-[0.06em] text-ink-faint hover:text-riso-red"
                      >
                        remove
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            ) : null}

            {attachmentError ? (
              <p className="mt-2 border-l-2 border-riso-red pl-2 font-mono text-[12px] uppercase leading-relaxed tracking-[0.08em] text-riso-red">
                {attachmentError}
              </p>
            ) : null}
          </div>

          {error ? (
            <p className="mt-4 border-l-2 border-riso-red pl-3 font-mono text-[13px] uppercase leading-relaxed tracking-[0.08em] text-riso-red">
              {error}
            </p>
          ) : null}

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <Button size="lg" onClick={() => void submit()} disabled={busy}>
              {busy ? "pinning…" : side === "need" ? "Pin the doubt" : "Post the offer"}
            </Button>
            <span className="font-mono text-[12px] uppercase tracking-[0.1em] text-ink-faint">
              posting as @{me.handle} · {shortCollege(me.college)}
            </span>
          </div>
        </Sheet>

        <div className="lg:sticky lg:top-24">
          <p className="font-mono text-[12px] uppercase tracking-[0.16em] text-ink-faint">
            this is what the board sees
          </p>
          <Sheet tilt={1.2} tape="right" className="mt-2 border-2 border-ink/20 px-4 py-4">
            <div className="flex flex-wrap items-center gap-2">
              <Stamp tone="indigo" tilt={-1.5}>
                {courseCode || "COURSE"}
              </Stamp>
              {deadline ? <DeadlineChip deadline={new Date(deadline).toISOString()} /> : null}
              {side === "offer" ? <Stamp tone="outline">offering help</Stamp> : null}
              <span className="ml-auto font-mono text-[13.5px] font-bold uppercase tracking-[0.06em] text-ink">
                {previewReward}
              </span>
            </div>
            <p className="mt-3 max-w-[40ch] font-display text-[22px] leading-[1.12] text-ink">
              {subject || "The title of your doubt goes here"}
            </p>
            <p className="mt-2 font-mono text-[12px] uppercase tracking-[0.09em] text-ink-soft">
              {pages || 0} pages · {online ? "online · soft copy" : "in person"} · @{me.handle}
            </p>
            {online ? (
              <p className="mt-1 font-mono text-[11.5px] uppercase tracking-[0.08em] text-indigo">
                visible to every college on the board
              </p>
            ) : (
              <p className="mt-1 font-mono text-[11.5px] uppercase tracking-[0.08em] text-ink-faint">
                visible to {shortCollege(me.college)} only
              </p>
            )}
            {attachments.length > 0 ? (
              <p className="mt-1 font-mono text-[11.5px] uppercase tracking-[0.08em] text-indigo">
                {attachments.length} {attachments.length === 1 ? "note" : "notes"} attached
              </p>
            ) : null}
          </Sheet>

          <div className="mt-5 border-l-2 border-ink/20 pl-3">
            <p className="font-mono text-[12px] uppercase leading-relaxed tracking-[0.1em] text-ink-soft">
              A good ticket names the course code, the exact scope, and the real deadline. If you are not
              sure how long it takes, say “estimate and tell me”.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
