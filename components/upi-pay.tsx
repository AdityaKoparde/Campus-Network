"use client";

import { Check, Copy, ImagePlus, MessageSquare, QrCode, ScanLine, Wallet } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { rupees } from "@/lib/format";
import { useStore } from "@/lib/store";
import type { Student } from "@/lib/types";
import { Avatar, Sheet, Stamp } from "./paper";
import { Button } from "./ui/button";

/**
 * UPI without a gateway and without generating anything.
 *
 * This site never prints its own QR. The person being paid shows the QR that
 * already lives inside their own UPI app at the meetup, or their UPI ID is
 * posted into the private thread. Money moves between the two students.
 */
export function UpiPay({
  amount,
  recipient,
  note,
  requestId,
}: {
  amount: number;
  recipient: Student;
  note: string;
  requestId: string;
}) {
  const { sendMessage, upiIdFor } = useStore();
  const [copied, setCopied] = useState(false);
  const [sending, setSending] = useState(false);
  const [vpa, setVpa] = useState("");
  const [checked, setChecked] = useState(false);

  // UPI IDs are held back from the public student rows; the store returns one
  // only for the student themselves or the other side of an accepted ticket.
  useEffect(() => {
    let alive = true;
    void upiIdFor(recipient.id).then((value) => {
      if (!alive) return;
      setVpa(value?.trim() ?? "");
      setChecked(true);
    });
    return () => {
      alive = false;
    };
  }, [recipient.id, upiIdFor]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(vpa);
      setCopied(true);
      toast.success("UPI ID copied");
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      toast.error("Clipboard is blocked here — long-press the UPI ID to copy it.");
    }
  };

  const sendToThread = async () => {
    setSending(true);
    try {
      await sendMessage(requestId, `UPI · ${rupees(amount)} to ${recipient.name}`, {
        meta: {
          kind: "upi",
          vpa,
          name: recipient.name,
          amount,
          note,
        },
      });
      toast.success("UPI details posted in the thread", {
        description: "They can pay to this ID, or you can attach a screenshot of your own QR.",
      });
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "That did not post. Try again.");
    } finally {
      setSending(false);
    }
  };

  if (!checked) {
    return (
      <Sheet tone="paper-2" className="border-2 border-ink/30 px-4 py-4">
        <p className="font-mono text-[11.5px] uppercase tracking-[0.14em] text-ink-faint">
          loading UPI details…
        </p>
      </Sheet>
    );
  }

  if (!vpa) {
    return (
      <Sheet tone="paper-2" className="border-2 border-ink/30 px-4 py-4">
        <Stamp tone="indigo" tilt={-1}>
          UPI
        </Stamp>
        <p className="mt-3 font-display text-xl leading-tight text-ink">
          {recipient.name.split(" ")[0]} has not added a UPI ID yet
        </p>
        <p className="mt-2 text-[16px] leading-relaxed text-ink-soft">
          Ask for it in the thread, or settle in cash. They can add their UPI ID on their card so the
          next one is easier.
        </p>
        <p className="mt-3 border-l-2 border-ink/20 pl-3 font-mono text-[11.5px] uppercase leading-relaxed tracking-[0.08em] text-ink-faint">
          Nothing is charged on this site. You pay each other.
        </p>
      </Sheet>
    );
  }

  return (
    <Sheet className="border-2 border-ink px-4 py-4">
      <div className="flex items-center justify-between gap-2">
        <p className="font-mono text-[12px] uppercase tracking-[0.16em] text-ink-faint">
          settle by UPI
        </p>
        <Stamp tone="highlight" tilt={1.5}>
          your own app
        </Stamp>
      </div>

      <div className="mt-2 flex items-end justify-between gap-3">
        <p className="font-display text-[40px] leading-none text-ink">{rupees(amount)}</p>
        <Wallet aria-hidden className="mb-1 h-5 w-5 text-ink-faint" strokeWidth={1.5} />
      </div>

      <div className="mt-3 flex items-center gap-2.5 border-t border-dashed border-ink/25 pt-3">
        <Avatar name={recipient.name} handle={recipient.handle} size="sm" />
        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-lg leading-none text-ink">{recipient.name}</p>
          <p className="mt-1 truncate font-mono text-[12.5px] lowercase tracking-[0.04em] text-ink-soft">
            {vpa}
          </p>
        </div>
        <button
          type="button"
          onClick={() => void copy()}
          aria-label="Copy the UPI ID"
          className="flex h-8 w-8 shrink-0 items-center justify-center border-2 border-ink/25 text-ink transition-colors hover:border-ink"
        >
          {copied ? (
            <Check aria-hidden className="h-3.5 w-3.5" strokeWidth={3} />
          ) : (
            <Copy aria-hidden className="h-3.5 w-3.5" strokeWidth={2.5} />
          )}
        </button>
      </div>

      <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">
        Show your preferred UPI QR when you meet face to face, send your UPI ID in the chat, or attach a
        screenshot of the QR from your own app in the thread. The QR comes from your GPay, PhonePe or
        Paytm — this site never makes one.
      </p>

      <Button size="sm" onClick={() => void sendToThread()} disabled={sending} className="mt-3 w-full">
        <MessageSquare aria-hidden className="h-3.5 w-3.5" strokeWidth={2.5} />
        {sending ? "posting…" : "Send it in the chat"}
      </Button>

      <ol className="mt-3 space-y-1.5 border-t border-dashed border-ink/25 pt-3 font-mono text-[11.5px] uppercase leading-relaxed tracking-[0.08em] text-ink-faint">
        <li className="flex gap-2">
          <QrCode aria-hidden className="mt-px h-3 w-3 shrink-0" strokeWidth={2.5} />
          Open your UPI app → your QR
        </li>
        <li className="flex gap-2">
          <ScanLine aria-hidden className="mt-px h-3 w-3 shrink-0" strokeWidth={2.5} />
          Meet up, they scan, you check the name
        </li>
        <li className="flex gap-2">
          <ImagePlus aria-hidden className="mt-px h-3 w-3 shrink-0" strokeWidth={2.5} />
          Or screenshot your QR and attach it in the thread
        </li>
        <li className="flex gap-2">
          <Check aria-hidden className="mt-px h-3 w-3 shrink-0" strokeWidth={3} />
          Pay after you have seen the pages
        </li>
      </ol>

      <p className="mt-3 border-l-2 border-ink/20 pl-3 font-mono text-[11.5px] uppercase leading-relaxed tracking-[0.08em] text-ink-faint">
        No gateway, no checkout, no fees taken here. This site never touches the money.
      </p>
    </Sheet>
  );
}
