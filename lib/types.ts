export type Side = "need" | "offer";
export type RewardType = "cash" | "upi" | "barter" | "free";
export type RequestStatus = "open" | "claimed" | "done";
export type ClaimStatus = "pending" | "accepted" | "declined";

export type Attachment = {
  id: string;
  name: string;
  type: string;
  size: number;
  /** data URL in demo mode, public storage URL on Supabase */
  url: string;
  /** Private-bucket object path, when the file is not publicly readable. */
  path?: string;
};

export type Student = {
  id: string;
  handle: string;
  name: string;
  email: string;
  college: string;
  bio: string;
  canHelp: string[];
  studies: string[];
  /** where a classmate can send money, e.g. riya@okhdfcbank */
  upiId: string | null;
  createdAt: string;
};

export type Course = {
  code: string;
  title: string;
  department: string;
};

export type HelpRequest = {
  id: string;
  authorId: string;
  author?: Student | null;
  side: Side;
  college: string;
  courseCode: string;
  subject: string;
  pages: number;
  deadline: string;
  rewardType: RewardType;
  rewardAmount: number | null;
  barterFor: string | null;
  notes: string;
  attachments: Attachment[];
  /** Soft copy accepted: open to helpers from other colleges. */
  online: boolean;
  status: RequestStatus;
  acceptedHelperId: string | null;
  createdAt: string;
};

export type Claim = {
  id: string;
  requestId: string;
  helperId: string;
  helper?: Student | null;
  message: string;
  status: ClaimStatus;
  createdAt: string;
};

/** UPI details posted into the private thread as a card. */
export type UpiMeta = {
  kind: "upi";
  vpa: string;
  name: string;
  amount: number;
  note: string;
};

export type Message = {
  id: string;
  requestId: string;
  senderId: string;
  sender?: Student | null;
  body: string;
  kind?: "text" | "upi";
  meta?: UpiMeta | null;
  /** A photo shared in the thread — e.g. a screenshot of the sender's own UPI QR. */
  attachment?: Attachment | null;
  createdAt: string;
};

export type MessageExtra = {
  meta?: UpiMeta | null;
  attachment?: Attachment | null;
};

export type Review = {
  id: string;
  requestId: string;
  authorId: string;
  targetId: string;
  author?: Student;
  target?: Student;
  rating: number;
  body: string;
  onTime: boolean;
  createdAt: string;
};

export type SavedSearch = {
  id: string;
  studentId: string;
  label: string;
  courseCode: string | null;
  college: string | null;
  maxPrice: number | null;
  createdAt: string;
};

export type Notification = {
  id: string;
  studentId: string;
  kind: "claim" | "accepted" | "message" | "review" | "match";
  body: string;
  href: string;
  read: boolean;
  createdAt: string;
};

export type NewRequestInput = {
  side: Side;
  courseCode: string;
  subject: string;
  pages: number;
  deadline: string;
  rewardType: RewardType;
  rewardAmount: number | null;
  barterFor: string | null;
  notes: string;
  attachments: Attachment[];
  online: boolean;
};

export type NewProfileInput = {
  handle: string;
  name: string;
  college: string;
  bio: string;
  canHelp: string[];
  studies: string[];
  upiId: string;
};

export type StoreValue = {
  mode: "demo" | "supabase";
  ready: boolean;
  me: Student | null;
  needsProfile: boolean;
  sessionEmail: string | null;
  students: Student[];
  courses: Course[];
  requests: HelpRequest[];
  claims: Claim[];
  messages: Message[];
  reviews: Review[];
  savedSearches: SavedSearch[];
  notifications: Notification[];
  signInDemo: (handle: string) => void;
  signOut: () => Promise<void> | void;
  sendMagicLink: (email: string, next?: string) => Promise<{ ok: boolean; message: string }>;
  createProfile: (input: NewProfileInput) => Promise<{ ok: boolean; message?: string }>;
  postRequest: (input: NewRequestInput) => Promise<HelpRequest>;
  claimRequest: (requestId: string, message: string) => Promise<void>;
  acceptClaim: (claimId: string) => Promise<void>;
  declineClaim: (claimId: string) => Promise<void>;
  completeRequest: (requestId: string) => Promise<void>;
  sendMessage: (requestId: string, body: string, extra?: MessageExtra) => Promise<void>;
  addReview: (input: {
    requestId: string;
    targetId: string;
    rating: number;
    body: string;
    onTime: boolean;
  }) => Promise<void>;
  saveSearch: (input: {
    label: string;
    courseCode: string | null;
    college: string | null;
    maxPrice: number | null;
  }) => Promise<void>;
  removeSavedSearch: (id: string) => Promise<void>;
  markNotificationsRead: () => Promise<void>;
  /** Resolve a displayable URL for an attachment (signed URL for private files). */
  attachmentUrl: (attachment: Attachment) => Promise<string>;
  /**
   * A student's UPI ID, or null when the viewer is not allowed to see it.
   * Resolved on demand so the whole board never ships every student's VPA.
   */
  upiIdFor: (studentId: string) => Promise<string | null>;
};
