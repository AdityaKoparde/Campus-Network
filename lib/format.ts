import type { HelpRequest, Review } from "./types";

const rupeesFormat = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export function rupees(amount: number | null | undefined) {
  if (amount === null || amount === undefined) return "—";
  return rupeesFormat.format(amount);
}

export function hoursLeft(deadline: string) {
  return (new Date(deadline).getTime() - Date.now()) / 36e5;
}

export type DeadlineTone = "past" | "urgent" | "soon" | "calm";

export function deadlineInfo(deadline: string): { text: string; tone: DeadlineTone; exact: string } {
  const h = hoursLeft(deadline);
  const exact = new Intl.DateTimeFormat("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Kolkata",
  }).format(new Date(deadline));

  if (h < 0) {
    return { text: "past due", tone: "past", exact };
  }
  if (h < 1) {
    const mins = Math.max(1, Math.round(h * 60));
    return { text: `${mins}m left`, tone: "urgent", exact };
  }
  if (h < 24) {
    return { text: `${Math.round(h)}h left`, tone: "urgent", exact };
  }
  if (h < 48) {
    return { text: "due tomorrow", tone: "soon", exact };
  }
  const days = Math.round(h / 24);
  return { text: `${days} days left`, tone: "calm", exact };
}

export function rewardShort(request: HelpRequest) {
  if (request.rewardType === "cash") return rupees(request.rewardAmount);
  if (request.rewardType === "upi") return `${rupees(request.rewardAmount)} UPI`;
  if (request.rewardType === "barter") return "Barter";
  return "Free";
}

export function rewardDetail(request: HelpRequest) {
  if (request.rewardType === "cash") {
    return { label: "Cash", value: rupees(request.rewardAmount), note: "Agreed directly between the two of you" };
  }
  if (request.rewardType === "upi") {
    return {
      label: "UPI",
      value: rupees(request.rewardAmount),
      note: "Shown from their own app at the meetup, or sent in the thread",
    };
  }
  if (request.rewardType === "barter") {
    return { label: "Barter", value: request.barterFor ?? "Something in return", note: "You settle the swap yourselves" };
  }
  return { label: "Free", value: "No charge", note: "Someone is just being decent about it" };
}

export function reputationFor(reviews: Review[], studentId: string) {
  const received = reviews.filter((review) => review.targetId === studentId);
  if (received.length === 0) {
    return { count: 0, average: 0, onTimeShare: 0 };
  }
  const total = received.reduce((sum, review) => sum + review.rating, 0);
  const onTime = received.filter((review) => review.onTime).length;
  return {
    count: received.length,
    average: total / received.length,
    onTimeShare: onTime / received.length,
  };
}

export function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.round(diff / 6e4);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days < 30) return `${days}d ago`;
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" }).format(
    new Date(iso),
  );
}

export function clockTime(iso: string) {
  return new Intl.DateTimeFormat("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Kolkata",
  }).format(new Date(iso));
}

export function memberSince(iso: string) {
  return new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric" }).format(new Date(iso));
}
