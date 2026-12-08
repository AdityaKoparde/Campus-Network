"use client";

import type { SupabaseClient } from "@supabase/supabase-js";
import { useCallback, useEffect, useMemo, useState } from "react";
import { dataUrlToBlob } from "./files";
import { createClient } from "./supabase/client";
import type {
  Attachment,
  Claim,
  Course,
  HelpRequest,
  Message,
  MessageExtra,
  NewProfileInput,
  NewRequestInput,
  Notification,
  Review,
  SavedSearch,
  StoreValue,
  Student,
  UpiMeta,
} from "./types";

type StudentRow = {
  id: string;
  handle: string;
  name: string;
  email: string | null;
  college: string;
  bio: string | null;
  can_help: string[] | null;
  studies: string[] | null;
  upi_id: string | null;
  created_at: string;
};

type RequestRow = {
  id: string;
  author_id: string;
  side: "need" | "offer";
  college: string;
  course_code: string;
  subject: string;
  pages: number;
  deadline: string;
  reward_type: "cash" | "upi" | "barter" | "free";
  reward_amount: number | null;
  barter_for: string | null;
  notes: string | null;
  attachments: Omit<Attachment, "id">[] | null;
  online: boolean | null;
  status: "open" | "claimed" | "done";
  accepted_helper_id: string | null;
  created_at: string;
};

type ClaimRow = {
  id: string;
  request_id: string;
  helper_id: string;
  message: string | null;
  status: "pending" | "accepted" | "declined";
  created_at: string;
};

type MessageRow = {
  id: string;
  request_id: string;
  sender_id: string;
  body: string;
  kind?: "text" | "upi" | null;
  meta?: UpiMeta | null;
  attachment?: Omit<Attachment, "id"> | null;
  created_at: string;
};

type ReviewRow = {
  id: string;
  request_id: string;
  author_id: string;
  target_id: string;
  rating: number;
  body: string | null;
  on_time: boolean | null;
  created_at: string;
};

type SavedSearchRow = {
  id: string;
  student_id: string;
  label: string;
  course_code: string | null;
  college: string | null;
  max_price: number | null;
  created_at: string;
};

type NotificationRow = {
  id: string;
  student_id: string;
  kind: Notification["kind"];
  body: string;
  href: string;
  read: boolean;
  created_at: string;
};

type CourseRow = { code: string; title: string; department: string };

function toStudent(row: StudentRow): Student {
  return {
    id: row.id,
    handle: row.handle,
    name: row.name,
    // Never selected from the database; kept on the type for demo mode.
    email: row.email ?? "",
    college: row.college,
    bio: row.bio ?? "",
    canHelp: row.can_help ?? [],
    studies: row.studies ?? [],
    upiId: row.upi_id ?? null,
    createdAt: row.created_at,
  };
}

function toRequest(row: RequestRow): HelpRequest {
  return {
    id: row.id,
    authorId: row.author_id,
    side: row.side,
    college: row.college,
    courseCode: row.course_code,
    subject: row.subject,
    pages: row.pages,
    deadline: row.deadline,
    rewardType: row.reward_type,
    rewardAmount: row.reward_amount,
    barterFor: row.barter_for,
    notes: row.notes ?? "",
    attachments: (row.attachments ?? []).map((file, index) => ({
      ...file,
      id: `${row.id}-file-${index}`,
    })),
    online: row.online ?? false,
    status: row.status,
    acceptedHelperId: row.accepted_helper_id,
    createdAt: row.created_at,
  };
}

/**
 * Ticket papers live in a private bucket, so every attachment is signed for an
 * hour before it reaches a component. Rows written before this change carry a
 * public URL and are passed through untouched.
 */
async function withSignedAttachments(
  client: SupabaseClient,
  rows: RequestRow[],
): Promise<RequestRow[]> {
  return Promise.all(
    rows.map(async (row) => {
      const files = Array.isArray(row.attachments) ? row.attachments : [];
      if (files.length === 0) return row;
      const signed = await Promise.all(
        files.map(async (file) => {
          // Only storage paths are rendered: a hand-crafted row cannot turn an
          // attachment into a third-party image that tracks who opened it.
          if (!file.path) return { ...file, url: "" };
          const { data } = await client.storage.from("notes").createSignedUrl(file.path, 60 * 60);
          return { ...file, url: data?.signedUrl ?? "" };
        }),
      );
      return { ...row, attachments: signed };
    }),
  );
}

function toClaim(row: ClaimRow): Claim {
  return {
    id: row.id,
    requestId: row.request_id,
    helperId: row.helper_id,
    message: row.message ?? "",
    status: row.status,
    createdAt: row.created_at,
  };
}

function toMessage(row: MessageRow): Message {
  return {
    id: row.id,
    requestId: row.request_id,
    senderId: row.sender_id,
    body: row.body,
    kind: row.kind ?? "text",
    meta: row.meta ?? null,
    attachment: row.attachment ? { ...row.attachment, id: `${row.id}-photo` } : null,
    createdAt: row.created_at,
  };
}

function toReview(row: ReviewRow): Review {
  return {
    id: row.id,
    requestId: row.request_id,
    authorId: row.author_id,
    targetId: row.target_id,
    rating: row.rating,
    body: row.body ?? "",
    onTime: Boolean(row.on_time),
    createdAt: row.created_at,
  };
}

function toSavedSearch(row: SavedSearchRow): SavedSearch {
  return {
    id: row.id,
    studentId: row.student_id,
    label: row.label,
    courseCode: row.course_code,
    college: row.college,
    maxPrice: row.max_price,
    createdAt: row.created_at,
  };
}

function toNotification(row: NotificationRow): Notification {
  return {
    id: row.id,
    studentId: row.student_id,
    kind: row.kind,
    body: row.body,
    href: row.href,
    read: row.read,
    createdAt: row.created_at,
  };
}

function fail(message: string): never {
  throw new Error(message);
}

export function useSupabaseStore(): StoreValue {
  const client = useMemo<SupabaseClient>(() => createClient(), []);
  const [ready, setReady] = useState(false);
  const [studentRows, setStudentRows] = useState<StudentRow[]>([]);
  const [courseRows, setCourseRows] = useState<CourseRow[]>([]);
  const [requestRows, setRequestRows] = useState<RequestRow[]>([]);
  const [claimRows, setClaimRows] = useState<ClaimRow[]>([]);
  const [messageRows, setMessageRows] = useState<MessageRow[]>([]);
  const [reviewRows, setReviewRows] = useState<ReviewRow[]>([]);
  const [savedRows, setSavedRows] = useState<SavedSearchRow[]>([]);
  const [notificationRows, setNotificationRows] = useState<NotificationRow[]>([]);
  const [sessionEmail, setSessionEmail] = useState<string | null>(null);
  const [hasSession, setHasSession] = useState(false);

  const refresh = useCallback(
    async (active: SupabaseClient) => {
      const { data: auth } = await active.auth.getUser();
      setHasSession(Boolean(auth.user));
      setSessionEmail(auth.user?.email ?? null);

      const [students, courses, requests, claims, messages, reviews, saved, notifications] =
        await Promise.all([
          // Deliberately no email: the column is revoked for signed-in readers.
          active
            .from("students")
            .select("id, handle, name, college, bio, can_help, studies, created_at")
            .order("created_at", { ascending: true }),
          active.from("courses").select("*").order("code", { ascending: true }),
          active.from("requests").select("*").order("deadline", { ascending: true }),
          active.from("claims").select("*").order("created_at", { ascending: false }),
          active.from("messages").select("*").order("created_at", { ascending: true }),
          active.from("reviews").select("*").order("created_at", { ascending: false }),
          active.from("saved_searches").select("*").order("created_at", { ascending: false }),
          active.from("notifications").select("*").order("created_at", { ascending: false }),
        ]);

      setStudentRows((students.data ?? []) as StudentRow[]);
      setCourseRows((courses.data ?? []) as CourseRow[]);
      setRequestRows(await withSignedAttachments(active, (requests.data ?? []) as RequestRow[]));
      setClaimRows((claims.data ?? []) as ClaimRow[]);
      setMessageRows((messages.data ?? []) as MessageRow[]);
      setReviewRows((reviews.data ?? []) as ReviewRow[]);
      setSavedRows((saved.data ?? []) as SavedSearchRow[]);
      setNotificationRows((notifications.data ?? []) as NotificationRow[]);
      setReady(true);
    },
    [],
  );

  useEffect(() => {
    void refresh(client);

    const { data: authListener } = client.auth.onAuthStateChange(() => {
      void refresh(client);
    });

    const channel = client.channel("campus-network-changes");
    channel.on("postgres_changes", { event: "*", schema: "public" }, () => {
      void refresh(client);
    });
    channel.subscribe();

    return () => {
      authListener.subscription.unsubscribe();
      void client.removeChannel(channel);
    };
  }, [client, refresh]);

  const students = useMemo(() => studentRows.map(toStudent), [studentRows]);
  const requests = useMemo(() => requestRows.map(toRequest), [requestRows]);
  const claims = useMemo(() => claimRows.map(toClaim), [claimRows]);
  const messages = useMemo(() => messageRows.map(toMessage), [messageRows]);
  const reviews = useMemo(() => reviewRows.map(toReview), [reviewRows]);
  const savedSearches = useMemo(() => savedRows.map(toSavedSearch), [savedRows]);
  const notifications = useMemo(() => notificationRows.map(toNotification), [notificationRows]);
  const courses = useMemo<Course[]>(
    () =>
      courseRows.map((row) => ({
        code: row.code,
        title: row.title,
        department: row.department,
      })),
    [courseRows],
  );

  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    const readUser = async () => {
      const { data } = await client.auth.getUser();
      setUserId(data.user?.id ?? null);
    };
    void readUser();
    const { data: listener } = client.auth.onAuthStateChange(() => {
      void readUser();
    });
    return () => listener.subscription.unsubscribe();
  }, [client]);

  const me = useMemo(
    () => students.find((student) => student.id === userId) ?? null,
    [students, userId],
  );

  const signInDemo = useCallback(() => {
    fail("Demo sign-in is not available on a Supabase deployment.");
  }, []);

  const signOut = useCallback(async () => {
    await client.auth.signOut();
    setReady(false);
    void refresh(client);
  }, [client, refresh]);

  const sendMagicLink = useCallback(
    async (email: string, next?: string) => {
      // Same-site paths only: the value comes from the URL, so it must never be
      // able to point the callback at another origin.
      const destination = next && next.startsWith("/") && !next.startsWith("//") ? next : "/signin";
      const { error } = await client.auth.signInWithOtp({
        email: email.trim(),
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(destination)}`,
        },
      });
      if (error) return { ok: false, message: error.message };
      return { ok: true, message: "Check your college inbox — the link is on its way." };
    },
    [client],
  );

  const createProfile = useCallback(
    async (input: NewProfileInput) => {
      const { data: auth } = await client.auth.getUser();
      const user = auth.user;
      if (!user) return { ok: false, message: "The sign-in link has expired. Request a new one." };

      const handle = input.handle.trim().toLowerCase().replace(/[^a-z0-9._-]/g, "");
      const { error } = await client.from("students").insert({
        id: user.id,
        handle,
        name: input.name.trim(),
        email: user.email,
        college: input.college,
        bio: input.bio.trim(),
        can_help: input.canHelp,
        studies: input.studies,
        upi_id: input.upiId.trim().toLowerCase() || null,
      });

      if (error) {
        if (error.code === "23505") {
          return { ok: false, message: "That handle is taken. Try another one." };
        }
        return { ok: false, message: error.message };
      }
      await refresh(client);
      return { ok: true };
    },
    [client, refresh],
  );

  const postRequest = useCallback(
    async (input: NewRequestInput) => {
      if (!me) fail("Sign in first.");

      const attachments: Attachment[] = [];
      for (const file of input.attachments) {
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
        const path = `${me.id}/${crypto.randomUUID()}-${safeName}`;
        const { error: uploadError } = await client.storage
          .from("notes")
          .upload(path, await dataUrlToBlob(file.url), { contentType: file.type });
        if (uploadError) fail(`Could not upload ${file.name}: ${uploadError.message}`);
        // Keep the storage path only: the bucket is private and the file is
        // served through a short-lived signed URL.
        attachments.push({ ...file, path, url: "" });
      }

      const { data, error } = await client
        .from("requests")
        .insert({
          author_id: me.id,
          side: input.side,
          college: me.college,
          course_code: input.courseCode,
          subject: input.subject.trim(),
          pages: input.pages,
          deadline: input.deadline,
          reward_type: input.rewardType,
          reward_amount:
            input.rewardType === "cash" || input.rewardType === "upi" ? input.rewardAmount : null,
          barter_for: input.rewardType === "barter" ? input.barterFor : null,
          notes: input.notes.trim(),
          attachments: attachments.map((file) => ({
            name: file.name,
            type: file.type,
            size: file.size,
            path: file.path ?? null,
            url: "",
          })),
          online: input.online,
          status: "open",
        })
        .select("*")
        .single();

      if (error) fail(error.message);
      await refresh(client);
      return toRequest(data as RequestRow);
    },
    [client, me, refresh],
  );

  const claimRequest = useCallback(
    async (requestId: string, body: string) => {
      if (!me) fail("Sign in first.");
      const target = requests.find((candidate) => candidate.id === requestId);
      if (target && target.authorId === me.id) fail("You cannot raise a hand on your own ticket.");
      if (body.trim().length > 1000) fail("Keep the note under 1,000 characters.");
      const { error } = await client
        .from("claims")
        .insert({ request_id: requestId, helper_id: me.id, message: body.trim() });
      if (error) fail(error.message);

      const request = requests.find((candidate) => candidate.id === requestId);
      if (request) {
        await client.from("notifications").insert({
          student_id: request.authorId,
          kind: "claim",
          body: `${me.name} raised a hand on "${request.subject}".`,
          href: `/requests/${request.id}`,
        });
      }
      await refresh(client);
    },
    [client, me, refresh, requests],
  );

  const acceptClaim = useCallback(
    async (claimId: string) => {
      const claim = claims.find((candidate) => candidate.id === claimId);
      if (!claim) return;
      const request = requests.find((candidate) => candidate.id === claim.requestId);
      if (!request) return;

      const { error } = await client
        .from("claims")
        .update({ status: "accepted" })
        .eq("id", claimId);
      if (error) fail(error.message);

      await client
        .from("claims")
        .update({ status: "declined" })
        .eq("request_id", request.id)
        .eq("status", "pending");

      const { error: requestError } = await client
        .from("requests")
        .update({ status: "claimed", accepted_helper_id: claim.helperId })
        .eq("id", request.id);
      if (requestError) fail(requestError.message);

      await client.from("messages").insert({
        request_id: request.id,
        sender_id: request.authorId,
        body: "You're on. Send the first update here — and tell me if anything is unclear before you start.",
      });

      await client.from("notifications").insert({
        student_id: claim.helperId,
        kind: "accepted",
        body: `Your hand was raised on "${request.subject}". Chat is open.`,
        href: `/requests/${request.id}`,
      });

      await refresh(client);
    },
    [claims, client, refresh, requests],
  );

  const declineClaim = useCallback(
    async (claimId: string) => {
      const claim = claims.find((candidate) => candidate.id === claimId);
      if (!claim) return;
      const request = requests.find((candidate) => candidate.id === claim.requestId);
      const { error } = await client
        .from("claims")
        .update({ status: "declined" })
        .eq("id", claimId);
      if (error) fail(error.message);

      if (request) {
        await client.from("notifications").insert({
          student_id: claim.helperId,
          kind: "claim",
          body: `Your hand was politely lowered on "${request.subject}".`,
          href: `/requests/${request.id}`,
        });
      }
      await refresh(client);
    },
    [claims, client, refresh, requests],
  );

  const completeRequest = useCallback(
    async (requestId: string) => {
      const request = requests.find((candidate) => candidate.id === requestId);
      if (!request) return;
      const { error } = await client
        .from("requests")
        .update({ status: "done" })
        .eq("id", requestId);
      if (error) fail(error.message);

      const participants = [request.authorId, request.acceptedHelperId].filter(
        (candidate): candidate is string => Boolean(candidate),
      );
      if (participants.length > 0) {
        await client.from("notifications").insert(
          participants.map((studentId) => ({
            student_id: studentId,
            kind: "review",
            body: `"${request.subject}" is marked done. Leave a mark on how it went.`,
            href: `/requests/${request.id}`,
          })),
        );
      }
      await refresh(client);
    },
    [client, refresh, requests],
  );

  const sendMessage = useCallback(
    async (requestId: string, body: string, extra?: MessageExtra) => {
      if (!me) fail("Sign in first.");
      const meta = extra?.meta ?? null;
      const photo = extra?.attachment ?? null;
      const text = body.trim() || (photo ? "shared a photo" : "");
      if (!text) return;
      if (text.length > 4000) fail("That message is too long. Keep it under 4,000 characters.");

      // A screenshot of the helper's own UPI QR is an ordinary image upload;
      // the site still generates nothing. It goes to the private `threads`
      // bucket, readable only by the two participants of this ticket.
      let attachment: Omit<Attachment, "id"> | null = null;
      if (photo) {
        const safeName = photo.name.replace(/[^a-zA-Z0-9._-]/g, "-") || "photo.jpg";
        const path = `${requestId}/${me.id}/${crypto.randomUUID()}-${safeName}`;
        const { error: uploadError } = await client.storage
          .from("threads")
          .upload(path, await dataUrlToBlob(photo.url), { contentType: photo.type });
        if (uploadError) {
          fail(`Could not upload the photo: ${uploadError.message}. Check the threads bucket exists.`);
        }
        attachment = {
          name: photo.name,
          type: photo.type,
          size: photo.size,
          url: "",
          path,
        };
      }

      const { error } = await client.from("messages").insert({
        request_id: requestId,
        sender_id: me.id,
        body: text,
        kind: meta ? "upi" : "text",
        meta,
        attachment,
      });
      if (error) fail(error.message);

      const request = requests.find((candidate) => candidate.id === requestId);
      const otherId =
        request && me.id === request.authorId ? request.acceptedHelperId : request?.authorId;

      if (otherId) {
        await client.from("notifications").insert({
          student_id: otherId,
          kind: "message",
          body: `${me.name}: ${text.slice(0, 70)}${text.length > 70 ? "…" : ""}`,
          href: `/requests/${requestId}`,
        });
      }
      await refresh(client);
    },
    [client, me, refresh, requests],
  );

  const addReview = useCallback(
    async (input: {
      requestId: string;
      targetId: string;
      rating: number;
      body: string;
      onTime: boolean;
    }) => {
      if (!me) fail("Sign in first.");
      const { error } = await client.from("reviews").insert({
        request_id: input.requestId,
        author_id: me.id,
        target_id: input.targetId,
        rating: input.rating,
        body: input.body.trim(),
        on_time: input.onTime,
      });
      if (error) fail(error.message);

      const target = students.find((student) => student.id === input.targetId);
      await client.from("notifications").insert({
        student_id: input.targetId,
        kind: "review",
        body: `${me.name} left you ${input.rating} out of 5.`,
        href: target ? `/profile/${target.handle}` : "/browse",
      });
      await refresh(client);
    },
    [client, me, refresh, students],
  );

  const saveSearch = useCallback(
    async (input: {
      label: string;
      courseCode: string | null;
      college: string | null;
      maxPrice: number | null;
    }) => {
      if (!me) fail("Sign in first.");
      const { error } = await client.from("saved_searches").insert({
        student_id: me.id,
        label: input.label.trim() || "Untitled search",
        course_code: input.courseCode,
        college: input.college,
        max_price: input.maxPrice,
      });
      if (error) fail(error.message);
      await refresh(client);
    },
    [client, me, refresh],
  );

  const removeSavedSearch = useCallback(
    async (searchId: string) => {
      const { error } = await client.from("saved_searches").delete().eq("id", searchId);
      if (error) fail(error.message);
      await refresh(client);
    },
    [client, refresh],
  );

  const attachmentUrl = useCallback(
    async (attachment: Attachment) => {
      if (!attachment.path) return attachment.url;
      const { data, error } = await client.storage
        .from("threads")
        .createSignedUrl(attachment.path, 60 * 60);
      if (error || !data?.signedUrl) {
        fail(error?.message ?? "That photo is no longer available.");
      }
      return data.signedUrl;
    },
    [client],
  );

  const upiIdFor = useCallback(
    async (studentId: string) => {
      const { data, error } = await client.rpc("student_upi", { target: studentId });
      if (error) return null;
      return (data as string | null) ?? null;
    },
    [client],
  );

  const markNotificationsRead = useCallback(async () => {
    if (!me) return;
    const { error } = await client
      .from("notifications")
      .update({ read: true })
      .eq("student_id", me.id)
      .eq("read", false);
    if (error) fail(error.message);
    await refresh(client);
  }, [client, me, refresh]);

  return useMemo<StoreValue>(
    () => ({
      mode: "supabase",
      ready,
      me,
      needsProfile: hasSession && !me,
      sessionEmail,
      students,
      courses,
      requests,
      claims,
      messages,
      reviews,
      savedSearches,
      notifications,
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
      ready,
      me,
      hasSession,
      sessionEmail,
      students,
      courses,
      requests,
      claims,
      messages,
      reviews,
      savedSearches,
      notifications,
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
