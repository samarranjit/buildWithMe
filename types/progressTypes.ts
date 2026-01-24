import { Timestamp } from "firebase/firestore";

/**
 * Progress update posted by a user in a challenge
 */
export interface ProgressUpdate {
  id: string; // Document ID (auto-generated)

  // Core references
  userId: string; // Firebase Auth UID
  challengeId: string; // Reference to challenge

  // Content
  content: string; // Text content (markdown supported)
  mediaUrls?: string[]; // Optional images/videos (Firebase Storage URLs)

  // Metadata
  type: "progress" | "milestone" | "checkin" | "reflection";
  dayNumber: number; // Which day of the challenge (1, 2, 3...)

  // Timestamps
  createdAt: Timestamp; // Firestore server timestamp
  updatedAt?: Timestamp; // If edited

  // Engagement (denormalized for fast reads)
  likesCount: number;
  commentsCount: number;

  // User snapshot (denormalized for feed rendering without joins)
  userSnapshot: {
    username: string;
    firstName?: string;
    badge?: string;
  };

  // Challenge snapshot (denormalized)
  challengeSnapshot: {
    title: string;
    coverColor: string;
    accent: string;
  };
}

/**
 * Like on a progress update - stored in Updates/{updateId}/Likes subcollection
 */
export interface Like {
  userId: string;
  createdAt: Timestamp;
}

/**
 * Comment on a progress update - stored in Updates/{updateId}/Comments subcollection
 */
export interface Comment {
  id: string;
  userId: string;
  content: string;
  createdAt: Timestamp;
  userSnapshot: {
    username: string;
    badge?: string;
  };
}

/**
 * Input data for creating a new progress update
 */
export interface CreateProgressUpdateInput {
  userId: string;
  challengeId: string;
  content: string;
  mediaUrls?: string[];
  type: ProgressUpdate["type"];
  dayNumber: number;
}

/**
 * Input data for adding a comment
 */
export interface AddCommentInput {
  updateId: string;
  userId: string;
  content: string;
  userSnapshot: {
    username: string;
    badge?: string;
  };
}
