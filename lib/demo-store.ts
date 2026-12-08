"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { buildSeed, type SeedDB } from "./seed";
import type {
  Attachment,
  MessageExtra,
  NewProfileInput,
  NewRequestInput,
  StoreValue,
  Student,
} from "./types";

const KEY = "campus-network/demo/v1";

function newId(prefix: string) {
  const random =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : Math.random().toString(36).slice(2);
  return `${prefix}-${random}`;
}

function now() {
  return new Date().toISOString();
}

function load(): SeedDB {
  if (typeof window === "undefined") return buildSeed();
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return buildSeed();
    const parsed = JSON.parse(raw) as SeedDB;
    if (!parsed || !Array.isArray(parsed.students) || parsed.students.length === 0) {
      return buildSeed();
    }
    return {
      ...parsed,
      students: parsed.students.map((student) => ({ ...student, upiId: student.upiId ?? null })),
      requests: parsed.requests.map((request) => ({
        ...request,
        attachments: request.attachments ?? [],
        online: request.online ?? false,
      })),
      messages: parsed.messages.map((message) => ({
        ...message,
        attachment: message.attachment ?? null,
      })),
    };
  } catch {
    return buildSeed();
  }
}

export function useDemoStore(): StoreValue {
  const [db, setDb] = useState<SeedDB | null>(null);

  useEffect(() => {
    setDb(load());
  }, []);

  useEffect(() => {
    if (!db) return;
    try {
      window.localStorage.setItem(KEY, JSON.stringify(db));
    } catch {
      /* storage full or blocked — the demo still works for this session */
    }
  }, [db]);

  const update = useCallback((change: (current: SeedDB) => SeedDB) => {
    setDb((current) => (current ? change(current) : current));
  }, []);

  const me = useMemo<Student | null>(() => {
    if (!db?.currentId) return null;
    return db.students.find((student) => student.id === db.currentId) ?? null;
  }, [db]);

  const signInDemo = useCallback(
    (handle: string) => {
      update((current) => {
        const student = current.students.find((candidate) => candidate.handle === handle);
        return student ? { ...current, currentId: student.id } : current;
      });
    },
    [update],
  );

  const signOut = useCallback(() => {
    update((current) => ({ ...current, currentId: null }));
  }, [update]);

  const requireMe = useCallback(() => {
    if (!db?.currentId) throw new Error("Sign in first.");
    const student = db.students.find((candidate) => candidate.id === db.currentId);
    if (!student) throw new Error("Sign in first.");
    return student;
  }, [db]);

  const sendMagicLink = useCallback(async () => {
    return {
      ok: false,
      message:
        "No link needed here — pick a saved card below or make a new profile to step in.",
    };
  }, []);

  const createProfile = useCallback(
    async (input: NewProfileInput) => {
      const handle = input.handle.trim().toLowerCase().replace(/[^a-z0-9._-]/g, "");
      if (handle.length < 3) return { ok: false, message: "Handles need at least three characters." };
      if (!input.name.trim()) return { ok: false, message: "Add your name." };
      if (!input.college) return { ok: false, message: "Pick your college." };
      const upiId = input.upiId.trim().toLowerCase();
      if (upiId && !/^[a-z0-9][a-z0-9._-]{1,}@[a-z]{2,}$/.test(upiId)) {
        return { ok: false, message: "That UPI ID reads wrong. It looks like riya@okhdfcbank." };
      }

      let failure: string | null = null;
      update((current) => {
        if (current.students.some((student) => student.handle === handle)) {
          failure = "That handle is taken on this board. Try another.";
          return current;
        }
        const student: Student = {
          id: newId("s"),
          handle,
          name: input.name.trim(),
          email: `${handle}@${input.college.split(",")[0]?.toLowerCase().replace(/[^a-z]/g, "") || "college"}.edu`,
          college: input.college,
          bio: input.bio.trim() || "New here. Still figuring out which subjects are going to hurt.",
          canHelp: input.canHelp,
          studies: input.studies,
          upiId: upiId || null,
          createdAt: now(),
        };
        return { ...current, students: [...current.students, student], currentId: student.id };
      });
      return failure ? { ok: false, message: failure } : { ok: true };
    },
    [update],
  );

  const postRequest = useCallback(
    async (input: NewRequestInput) => {
      const student = requireMe();
      const request = {
        id: newId("r"),
        authorId: student.id,
        side: input.side,
        college: student.college,
        courseCode: input.courseCode,
        subject: input.subject.trim(),
        pages: input.pages,
        deadline: input.deadline,
        rewardType: input.rewardType,
        rewardAmount:
          input.rewardType === "cash" || input.rewardType === "upi" ? input.rewardAmount : null,
        barterFor: input.rewardType === "barter" ? input.barterFor : null,
        notes: input.notes.trim(),
        attachments: input.attachments,
        online: input.online,
        status: "open" as const,
        acceptedHelperId: null,
        createdAt: now(),
      };
      update((current) => ({ ...current, requests: [request, ...current.requests] }));
      return request;
    },
    [requireMe, update],
  );

  const claimRequest = useCallback(
    async (requestId: string, message: string) => {
      const student = requireMe();
      update((current) => {
        const target = current.requests.find((candidate) => candidate.id === requestId);
        if (target && target.authorId === student.id) {
          throw new Error("You cannot raise a hand on your own ticket.");
        }
        if (
          current.claims.some(
            (claim) =>
              claim.requestId === requestId &&
              claim.helperId === student.id &&
              claim.status !== "declined",
          )
        ) {
          return current;
        }
        const request = current.requests.find((candidate) => candidate.id === requestId);
        const claim = {
          id: newId("c"),
          requestId,
          helperId: student.id,
          message: message.trim(),
          status: "pending" as const,
          createdAt: now(),
        };
        const notification = request
          ? [
              {
                id: newId("n"),
                studentId: request.authorId,
                kind: "claim" as const,
                body: `${student.name} raised a hand on "${request.subject}".`,
                href: `/requests/${request.id}`,
                read: false,
                createdAt: now(),
              },
            ]
          : [];
        return {
          ...current,
          claims: [claim, ...current.claims],
          notifications: [...notification, ...current.notifications],
        };
      });
    },
    [requireMe, update],
  );

  const acceptClaim = useCallback(
    async (claimId: string) => {
      update((current) => {
        const claim = current.claims.find((candidate) => candidate.id === claimId);
        if (!claim) return current;
        const request = current.requests.find((candidate) => candidate.id === claim.requestId);
        if (!request) return current;
        const opener = {
          id: newId("m"),
          requestId: request.id,
          senderId: request.authorId,
          body: "You're on. Send the first update here — and tell me if anything is unclear before you start.",
          createdAt: now(),
        };
        return {
          ...current,
          claims: current.claims.map((candidate) => {
            if (candidate.id === claimId) return { ...candidate, status: "accepted" as const };
            if (candidate.requestId === claim.requestId && candidate.status === "pending") {
              return { ...candidate, status: "declined" as const };
            }
            return candidate;
          }),
          requests: current.requests.map((candidate) =>
            candidate.id === request.id
              ? { ...candidate, status: "claimed" as const, acceptedHelperId: claim.helperId }
              : candidate,
          ),
          messages: [...current.messages, opener],
          notifications: [
            {
              id: newId("n"),
              studentId: claim.helperId,
              kind: "accepted" as const,
              body: `Your hand was raised on "${request.subject}". Chat is open.`,
              href: `/requests/${request.id}`,
              read: false,
              createdAt: now(),
            },
          ],
        };
      });
    },
    [],
  );

  const declineClaim = useCallback(
    async (claimId: string) => {
      update((current) => {
        const claim = current.claims.find((candidate) => candidate.id === claimId);
        if (!claim) return current;
        const request = current.requests.find((candidate) => candidate.id === claim.requestId);
        return {
          ...current,
          claims: current.claims.map((candidate) =>
            candidate.id === claimId ? { ...candidate, status: "declined" as const } : candidate,
          ),
          notifications: request
            ? [
                {
                  id: newId("n"),
                  studentId: claim.helperId,
                  kind: "claim" as const,
                  body: `Your hand was politely lowered on "${request.subject}".`,
                  href: `/requests/${request.id}`,
                  read: false,
                  createdAt: now(),
                },
                ...current.notifications,
              ]
            : current.notifications,
        };
      });
    },
    [update],
  );

  const completeRequest = useCallback(
    async (requestId: string) => {
      update((current) => {
        const request = current.requests.find((candidate) => candidate.id === requestId);
        if (!request) return current;
        const participants = [request.authorId, request.acceptedHelperId].filter(
          (candidate): candidate is string => Boolean(candidate),
        );
        return {
          ...current,
          requests: current.requests.map((candidate) =>
            candidate.id === requestId ? { ...candidate, status: "done" as const } : candidate,
          ),
          notifications: [
            ...participants.map((studentId) => ({
              id: newId("n"),
              studentId,
              kind: "review" as const,
              body: `"${request.subject}" is marked done. Leave a mark on how it went.`,
              href: `/requests/${request.id}`,
              read: false,
              createdAt: now(),
            })),
            ...current.notifications,
          ],
        };
      });
    },
    [update],
  );

  const sendMessage = useCallback(
    async (requestId: string, body: string, extra?: MessageExtra) => {
      const student = requireMe();
      const meta = extra?.meta ?? null;
      const attachment = extra?.attachment ?? null;
      const text = body.trim() || (attachment ? "shared a photo" : "");
      if (!text) return;
      if (text.length > 4000) throw new Error("That message is too long. Keep it under 4,000 characters.");
      update((current) => {
        const request = current.requests.find((candidate) => candidate.id === requestId);
        if (!request) return current;
        const otherId =
          student.id === request.authorId ? request.acceptedHelperId : request.authorId;
        const message = {
          id: newId("m"),
          requestId,
          senderId: student.id,
          body: text,
          kind: meta ? ("upi" as const) : ("text" as const),
          meta,
          attachment,
          createdAt: now(),
        };
        return {
          ...current,
          messages: [...current.messages, message],
          notifications: otherId
            ? [
                {
                  id: newId("n"),
                  studentId: otherId,
                  kind: "message" as const,
                  body: `${student.name}: ${text.slice(0, 70)}${text.length > 70 ? "…" : ""}`,
                  href: `/requests/${requestId}`,
                  read: false,
                  createdAt: now(),
                },
                ...current.notifications,
              ]
            : current.notifications,
        };
      });
    },
    [requireMe, update],
  );

  const addReview = useCallback(
    async (input: {
      requestId: string;
      targetId: string;
      rating: number;
      body: string;
      onTime: boolean;
    }) => {
      const student = requireMe();
      update((current) => ({
        ...current,
        reviews: [
          {
            id: newId("v"),
            requestId: input.requestId,
            authorId: student.id,
            targetId: input.targetId,
            rating: input.rating,
            body: input.body.trim(),
            onTime: input.onTime,
            createdAt: now(),
          },
          ...current.reviews,
        ],
        notifications: [
          {
            id: newId("n"),
            studentId: input.targetId,
            kind: "review" as const,
            body: `${student.name} left you ${input.rating} out of 5.`,
            href: `/profile/${current.students.find((s) => s.id === input.targetId)?.handle ?? ""}`,
            read: false,
            createdAt: now(),
          },
          ...current.notifications,
        ],
      }));
    },
    [requireMe, update],
  );

  const saveSearch = useCallback(
    async (input: {
      label: string;
      courseCode: string | null;
      college: string | null;
      maxPrice: number | null;
    }) => {
      const student = requireMe();
      update((current) => ({
        ...current,
        savedSearches: [
          {
            id: newId("ss"),
            studentId: student.id,
            label: input.label.trim() || "Untitled search",
            courseCode: input.courseCode,
            college: input.college,
            maxPrice: input.maxPrice,
            createdAt: now(),
          },
          ...current.savedSearches,
        ],
      }));
    },
    [requireMe, update],
  );

  const removeSavedSearch = useCallback(
    async (searchId: string) => {
      update((current) => ({
        ...current,
        savedSearches: current.savedSearches.filter((search) => search.id !== searchId),
      }));
    },
    [update],
  );

  const attachmentUrl = useCallback(async (attachment: Attachment) => attachment.url, []);

  const upiIdFor = useCallback(
    async (studentId: string) =>
      db?.students.find((student) => student.id === studentId)?.upiId ?? null,
    [db?.students],
  );

  const markNotificationsRead = useCallback(async () => {
    if (!db?.currentId) return;
    update((current) => ({
      ...current,
      notifications: current.notifications.map((notification) =>
        notification.studentId === current.currentId
          ? { ...notification, read: true }
          : notification,
      ),
    }));
  }, [db?.currentId, update]);

  return useMemo<StoreValue>(
    () => ({
      mode: "demo",
      ready: db !== null,
      me,
      needsProfile: false,
      sessionEmail: null,
      students: db?.students ?? [],
      courses: db?.courses ?? [],
      requests: db?.requests ?? [],
      claims: db?.claims ?? [],
      messages: db?.messages ?? [],
      reviews: db?.reviews ?? [],
      savedSearches: db?.savedSearches ?? [],
      notifications: db?.notifications ?? [],
      signInDemo,
      signOut,
      sendMagicLink,
      createProfile,
      postRequest,
      claimRequest,
      acceptClaim,
      declineClaim,
      completeRequest,
      sendMessage,
      addReview,
      saveSearch,
      removeSavedSearch,
      markNotificationsRead,
      attachmentUrl,
      upiIdFor,
    }),
    [
      db,
      me,
      signInDemo,
      signOut,
      sendMagicLink,
      createProfile,
      postRequest,
      claimRequest,
      acceptClaim,
      declineClaim,
      completeRequest,
      sendMessage,
      addReview,
      saveSearch,
      removeSavedSearch,
      markNotificationsRead,
      attachmentUrl,
      upiIdFor,
    ],
  );
}
