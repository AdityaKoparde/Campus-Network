"use client";

import { ImagePlus, Lock, Paperclip, Send, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { clockTime, rupees, timeAgo } from "@/lib/format";
import { makeAttachment } from "@/lib/files";
import { useStore } from "@/lib/store";
import type { Attachment } from "@/lib/types";
import { useMounted } from "@/lib/use-mounted";
import { cn } from "@/lib/utils";
import { Button } from "./ui/button";
import { Textarea } from "./ui/input";

/**
 * The private two-person thread. Either side can attach a photo — the common
 * case is the helper sending a screenshot of the QR that already lives in their
 * own UPI app, because this site never produces one.
 */
export function ChatPanel({ requestId }: { requestId: string }) {
  const { messages, students, me, sendMessage, attachmentUrl } = useStore();
  const [draft, setDraft] = useState("");
  const [photo, setPhoto] = useState<Attachment | null>(null);
  const [urls, setUrls] = useState<Record<string, string>>({});
  const [urlError, setUrlError] = useState<string | null>(null);
  const [busyFile, setBusyFile] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const mounted = useMounted();

  const thread = messages
    .filter((message) => message.requestId === requestId)
    .slice()
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));

  const lookup = new Map(students.map((student) => [student.id, student]));

  useEffect(() => {
    if (!mounted) return;
    const node = listRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [mounted, thread.length]);

  // Photos in a live board live in a private bucket, so each one is resolved to
  // a short-lived signed URL for the two participants only.
  useEffect(() => {
    if (!mounted) return;
    const missing = thread
      .map((message) => message.attachment)
      .filter((file): file is Attachment => Boolean(file))
      .filter((file) => !urls[file.id]);
    if (missing.length === 0) return;
    let cancelled = false;
    void Promise.all(
      missing.map(async (file) => {
        const url = await attachmentUrl(file);
        if (!cancelled) setUrls((current) => ({ ...current, [file.id]: url }));
      }),
    ).catch((cause: unknown) => {
      if (!cancelled) {
        setUrlError(cause instanceof Error ? cause.message : "A photo could not be opened.");
      }
    });
    return () => {
      cancelled = true;
    };
  }, [attachmentUrl, mounted, thread, urls]);

  const addPhoto = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    if (!file.type.startsWith("image/")) {
      setError("Attach a screenshot as a JPG, PNG or WebP.");
      return;
    }
    setBusyFile(true);
    try {
      setPhoto(await makeAttachment(file));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "That photo did not attach.");
    } finally {
      setBusyFile(false);
    }
  };

  const submit = async () => {
    if (!draft.trim() && !photo) return;
    setBusy(true);
    setError(null);
    try {
      await sendMessage(requestId, draft, { attachment: photo });
      setDraft("");
      setPhoto(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "That message did not go through.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="border-2 border-ink bg-paper shadow-[4px_4px_0_var(--color-paper-3)]">
      <div className="flex items-center justify-between border-b-2 border-ink bg-paper-2 px-4 py-2.5">
        <span className="flex items-center gap-1.5 font-mono text-[12.5px] font-bold uppercase tracking-[0.16em] text-ink">
          <Lock aria-hidden className="h-3 w-3" strokeWidth={2.5} />
          the thread
        </span>
        <span className="font-mono text-[12px] uppercase tracking-[0.12em] text-ink-faint">
          only the two of you
        </span>
      </div>

      <div ref={listRef} className="max-h-80 space-y-3 overflow-y-auto px-4 py-4">
        {thread.length === 0 ? (
          <p className="max-w-[42ch] text-[16.5px] leading-relaxed text-ink-soft">
            Nothing said yet. Say what you need, or what you have already done — it saves both of you a
            day.
          </p>
        ) : null}

        {thread.map((message) => {
          const mine = message.senderId === me?.id;
          const sender = lookup.get(message.senderId);
          const name = mine ? "you" : (sender?.name ?? "classmate");
          const stamp = mounted
            ? `${clockTime(message.createdAt)} · ${timeAgo(message.createdAt)}`
            : "";

          if (message.meta) {
            const meta = message.meta;
            return (
              <div key={message.id} className={cn("flex flex-col", mine ? "items-end" : "items-start")}>
                <div className="w-full max-w-[300px] border-2 border-ink bg-paper px-3 py-2.5 shadow-[3px_3px_0_var(--color-ink)]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11.5px] font-bold uppercase tracking-[0.14em] text-ink">
                      UPI details
                    </span>
                    <span className="font-display text-lg leading-none text-ink">
                      {rupees(meta.amount)}
                    </span>
                  </div>
                  <p className="mt-2 font-display text-[18.5px] leading-none text-ink">{meta.name}</p>
                  <p className="mt-1 break-words border-t border-dashed border-ink/25 pt-1.5 font-mono text-[12.5px] lowercase tracking-[0.04em] text-ink-soft">
                    {meta.vpa}
                  </p>
                  <p className="mt-1.5 font-mono text-[11px] uppercase leading-relaxed tracking-[0.08em] text-ink-faint">
                    Pay to this ID, or ask for a screenshot of the QR from their own app.
                  </p>
                </div>
                <p className="mt-1 font-mono text-[12px] uppercase tracking-[0.1em] text-ink-faint">
                  {name}
                  {stamp ? ` · ${stamp}` : ""}
                </p>
              </div>
            );
          }

          return (
            <div key={message.id} className={cn("flex flex-col", mine ? "items-end" : "items-start")}>
              <div
                className={cn(
                  "max-w-[85%] border-2 px-3 py-2",
                  mine ? "border-ink bg-highlight text-ink" : "border-ink/20 bg-paper-2 text-ink",
                )}
              >
                {message.attachment ? (
                  urls[message.attachment.id] ? (
                    <a
                      href={urls[message.attachment.id]}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="mb-2 block border border-ink/25 bg-paper"
                      title="Open the full size photo"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={urls[message.attachment.id]}
                        alt={message.attachment.name}
                        className="max-h-64 w-full object-contain"
                      />
                    </a>
                  ) : (
                    <p className="mb-2 border border-dashed border-ink/30 px-2 py-3 font-mono text-[13.5px] uppercase tracking-[0.08em] text-ink-faint">
                      opening the photo…
                    </p>
                  )
                ) : null}
                <p className="whitespace-pre-wrap break-words text-[16.5px] leading-relaxed">
                  {message.body}
                </p>
              </div>
              <p className="mt-1 font-mono text-[12px] uppercase tracking-[0.1em] text-ink-faint">
                {name}
                {stamp ? ` · ${stamp}` : ""}
              </p>
            </div>
          );
        })}
      </div>

      <div className="border-t-2 border-ink px-3 py-3">
        <label htmlFor="chat-draft" className="sr-only">
          Message
        </label>
        <Textarea
          id="chat-draft"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
              event.preventDefault();
              void submit();
            }
          }}
          rows={2}
          placeholder="Send an update, or ask the one question that is blocking you…"
          className="min-h-16"
        />

        {photo ? (
          <div className="mt-2 flex items-start gap-2 border-2 border-ink/25 bg-paper-2 p-1.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photo.url}
              alt={photo.name}
              className="h-16 w-16 shrink-0 border border-ink/20 object-cover"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate font-mono text-[11.5px] uppercase tracking-[0.08em] text-ink-soft">
                {photo.name}
              </p>
              <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.06em] text-ink-faint">
                goes in the thread as a photo
              </p>
            </div>
            <button
              type="button"
              onClick={() => setPhoto(null)}
              aria-label="Remove the attached photo"
              className="flex h-8 w-8 shrink-0 items-center justify-center border-2 border-ink/25 text-ink-soft hover:border-ink hover:text-ink"
            >
              <X aria-hidden className="h-3 w-3" strokeWidth={3} />
            </button>
          </div>
        ) : null}

        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <label
              className={cn(
                "inline-flex cursor-pointer items-center gap-1.5 border-2 px-2 py-1.5 font-mono text-[11.5px] font-bold uppercase tracking-[0.08em]",
                busyFile || photo
                  ? "cursor-not-allowed border-ink/25 text-ink-faint"
                  : "border-ink/25 text-ink hover:border-ink hover:bg-paper-2",
              )}
            >
              <ImagePlus aria-hidden className="h-3.5 w-3.5" strokeWidth={2.5} />
              {busyFile ? "reading…" : photo ? "photo attached" : "attach a QR screenshot"}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                disabled={busyFile || Boolean(photo)}
                onChange={(event) => {
                  void addPhoto(event.target.files?.[0]);
                  event.target.value = "";
                }}
              />
            </label>
            <p className="font-mono text-[11.5px] uppercase tracking-[0.1em] text-ink-faint">
              Ctrl + Enter to send
            </p>
          </div>
          <Button
            size="sm"
            onClick={() => void submit()}
            disabled={busy || (!draft.trim() && !photo)}
          >
            <Send aria-hidden className="h-3 w-3" strokeWidth={2.5} />
            {busy ? "sending…" : "Send"}
          </Button>
        </div>

        {photo ? (
          <p className="mt-2 flex items-start gap-1.5 font-mono text-[11px] uppercase leading-relaxed tracking-[0.07em] text-ink-faint">
            <Paperclip aria-hidden className="mt-px h-3 w-3 shrink-0" strokeWidth={2.5} />
            A screenshot of your own UPI app is fine. This site does not generate a QR.
          </p>
        ) : null}

        {error ? (
          <p className="mt-2 font-mono text-[12.5px] uppercase tracking-[0.08em] text-riso-red">
            {error}
          </p>
        ) : null}
        {urlError ? (
          <p className="mt-2 font-mono text-[12.5px] uppercase tracking-[0.08em] text-riso-red">
            {urlError}
          </p>
        ) : null}
      </div>
    </div>
  );
}
