import { COURSES } from "./site";
import type {
  Claim,
  Course,
  HelpRequest,
  Message,
  Notification,
  Review,
  SavedSearch,
  Student,
} from "./types";

/**
 * The board ships empty.
 *
 * Earlier versions seeded a fictional campus (ten students, fifteen tickets,
 * threads and reviews). That is gone: a deployment should start with nothing
 * but the course catalogue, so the first thing anyone sees is a real, empty
 * board rather than somebody else's invented classmates.
 *
 * Courses are not demo data — they are the university's own subject list and
 * the searchable picker depends on them.
 */
export type SeedDB = {
  students: Student[];
  courses: Course[];
  requests: HelpRequest[];
  claims: Claim[];
  messages: Message[];
  reviews: Review[];
  savedSearches: SavedSearch[];
  notifications: Notification[];
  currentId: string | null;
};

export function buildSeed(): SeedDB {
  return {
    students: [],
    courses: COURSES,
    requests: [],
    claims: [],
    messages: [],
    reviews: [],
    savedSearches: [],
    notifications: [],
    currentId: null,
  };
}
