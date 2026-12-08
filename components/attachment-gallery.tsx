"use client";

import { formatBytes, isImage } from "@/lib/files";
import { safeFileUrl } from "@/lib/utils";
import type { Attachment } from "@/lib/types";
import { Sheet } from "./paper";

export function AttachmentGallery({
  attachments,
  label = "what came with the ticket",
}: {
  attachments: Attachment[];
  label?: string;
}) {
  // A private ticket file is only useful once the store has signed its URL.
  const usable = attachments.filter((attachment) => Boolean(attachment.url));
  if (usable.length === 0) return null;

  const photos = usable.filter(isImage);
  const files = usable.filter((attachment) => !isImage(attachment));

  return (
    <section className="mt-6 border-t-2 border-ink pt-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="font-mono text-[12px] uppercase tracking-[0.16em] text-ink-faint">{label}</p>
        <span className="font-mono text-[11.5px] uppercase tracking-[0.09em] text-ink-soft">
          {usable.length} {usable.length === 1 ? "file" : "files"} · open before you raise a hand
        </span>
      </div>

      {photos.length > 0 ? (
        <ul className="mt-3 grid gap-3 sm:grid-cols-2">
          {photos.map((photo) => (
            <li key={photo.id}>
              <a
                href={safeFileUrl(photo.url)}
                target="_blank"
                rel="noreferrer noopener"
                className="group block border-2 border-ink/20 bg-paper-2 p-1.5 hover:border-ink"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={safeFileUrl(photo.url)}
                  alt={photo.name}
                  className="h-52 w-full object-cover object-top"
                />
                <span className="mt-1.5 flex items-center justify-between gap-2 px-1 font-mono text-[11.5px] uppercase tracking-[0.08em] text-ink-soft group-hover:text-ink">
                  <span className="truncate">{photo.name}</span>
                  <span aria-hidden>open ↗</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      ) : null}

      {files.length > 0 ? (
        <ul className="mt-3 space-y-2">
          {files.map((file) => (
            <li key={file.id}>
              <a
                href={safeFileUrl(file.url)}
                target="_blank"
                rel="noreferrer noopener"
                download={file.name}
                className="flex flex-wrap items-center gap-3 border-2 border-ink/20 px-3 py-2.5 hover:border-ink"
              >
                <span className="font-mono text-[11.5px] font-bold uppercase tracking-[0.1em] text-indigo">
                  {file.type === "application/pdf" ? "pdf" : file.type.split("/")[1] || "file"}
                </span>
                <span className="min-w-0 flex-1 truncate text-[16px] text-ink">{file.name}</span>
                <span className="font-mono text-[11.5px] uppercase tracking-[0.08em] text-ink-faint">
                  {formatBytes(file.size)}
                </span>
              </a>
            </li>
          ))}
        </ul>
      ) : null}

      <p className="mt-2.5 font-mono text-[11.5px] uppercase leading-relaxed tracking-[0.08em] text-ink-faint">
        Read the brief and the paper before you quote a price. That is the whole point of the board.
      </p>
    </section>
  );
}

export function AttachmentStrip({ attachments }: { attachments: Attachment[] }) {
  if (attachments.length === 0) return null;
  return (
    <Sheet tone="paper-2" className="mt-4 border-2 border-ink/25 px-3 py-3">
      <p className="font-mono text-[11.5px] uppercase tracking-[0.14em] text-ink-faint">
        attached to this ticket
      </p>
      <ul className="mt-2 flex flex-wrap gap-2">
        {attachments.map((attachment) => (
          <li
            key={attachment.id}
            className="max-w-full truncate border border-ink/25 bg-paper px-2 py-1 font-mono text-[11.5px] uppercase tracking-[0.06em] text-ink-soft"
          >
            {isImage(attachment) ? "photo" : "file"} · {attachment.name}
          </li>
        ))}
      </ul>
    </Sheet>
  );
}
