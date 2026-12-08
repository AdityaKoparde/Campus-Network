"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { useDemoStore } from "./demo-store";
import { useSupabaseStore } from "./supabase-store";
import type { Claim, HelpRequest, Review, StoreValue, Student } from "./types";

const StoreContext = createContext<StoreValue | null>(null);

export const supabaseConfigured = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
);

function DemoProvider({ children }: { children: ReactNode }) {
  const value = useDemoStore();
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

function SupabaseProvider({ children }: { children: ReactNode }) {
  const value = useSupabaseStore();
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function StoreProvider({ children }: { children: ReactNode }) {
  return supabaseConfigured ? (
    <SupabaseProvider>{children}</SupabaseProvider>
  ) : (
    <DemoProvider>{children}</DemoProvider>
  );
}

export function useStore() {
  const value = useContext(StoreContext);
  if (!value) throw new Error("useStore must be used inside StoreProvider");
  return value;
}

export function useStudent(id: string | null | undefined) {
  const { students } = useStore();
  return useMemo(() => students.find((student) => student.id === id) ?? null, [students, id]);
}

export function useRequest(id: string | null | undefined) {
  const { requests } = useStore();
  return useMemo(() => requests.find((request) => request.id === id) ?? null, [requests, id]);
}

export type EnrichedRequest = HelpRequest & { author: Student | null };

export function useEnrichedRequests(): EnrichedRequest[] {
  const { requests, students } = useStore();
  return useMemo(() => {
    const lookup = new Map(students.map((student) => [student.id, student]));
    return requests.map((request) => ({
      ...request,
      author: lookup.get(request.authorId) ?? null,
    }));
  }, [requests, students]);
}

export type EnrichedClaim = Claim & { helper: Student | null };

export function useClaimsFor(requestId: string): EnrichedClaim[] {
  const { claims, students } = useStore();
  return useMemo(() => {
    const lookup = new Map(students.map((student) => [student.id, student]));
    return claims
      .filter((claim) => claim.requestId === requestId)
      .map((claim) => ({ ...claim, helper: lookup.get(claim.helperId) ?? null }));
  }, [claims, requestId, students]);
}

export function useReviewsFor(studentId: string): Review[] {
  const { reviews, students } = useStore();
  return useMemo(() => {
    const lookup = new Map(students.map((student) => [student.id, student]));
    return reviews
      .filter((review) => review.targetId === studentId)
      .map((review) => ({ ...review, author: lookup.get(review.authorId) ?? undefined }));
  }, [reviews, studentId, students]);
}

export function useMyNotifications() {
  const { notifications, me } = useStore();
  return useMemo(
    () => (me ? notifications.filter((notification) => notification.studentId === me.id) : []),
    [me, notifications],
  );
}

export function useInvitee(request: HelpRequest) {
  return useStudent(request.acceptedHelperId);
}
