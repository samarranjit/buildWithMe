import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  runTransaction,
  serverTimestamp,
  setDoc,
  Timestamp,
} from "firebase/firestore";
import { db } from "./firebase";
import {
  AddCommentInput,
  Comment,
  CreateProgressUpdateInput,
  ProgressUpdate,
} from "@/types/progressTypes";

/**
 * Creates a new progress update with denormalized user and challenge snapshots
 */
export async function createProgressUpdate(
  input: CreateProgressUpdateInput
): Promise<string> {
  const { userId, challengeId, content, mediaUrls, type, dayNumber } = input;

  // Fetch user snapshot
  const userDoc = await getDoc(doc(db, "Users", userId));
  const userData = userDoc.data();
  const userSnapshot = {
    username: userData?.username ?? "Anonymous",
    firstName: userData?.firstName,
    badge: userData?.badge,
  };

  // Fetch challenge snapshot
  const challengeDoc = await getDoc(doc(db, "Challenges", challengeId));
  const challengeData = challengeDoc.data();
  const challengeSnapshot = {
    title: challengeData?.title ?? "Unknown Challenge",
    coverColor: challengeData?.coverColor ?? "#2563eb",
    accent: challengeData?.accent ?? "#60a5fa",
  };

  // Create the progress update document
  const updateData: Omit<ProgressUpdate, "id"> = {
    userId,
    challengeId,
    content,
    mediaUrls: mediaUrls ?? [],
    type,
    dayNumber,
    createdAt: serverTimestamp() as Timestamp,
    likesCount: 0,
    commentsCount: 0,
    userSnapshot,
    challengeSnapshot,
  };

  const docRef = await addDoc(collection(db, "Updates"), updateData);
  return docRef.id;
}

/**
 * Toggles a like on an update - adds if not liked, removes if already liked
 * Uses a transaction to ensure accurate count
 */
export async function toggleLikeUpdate(
  updateId: string,
  userId: string
): Promise<boolean> {
  const likeRef = doc(db, "Updates", updateId, "Likes", userId);
  const updateRef = doc(db, "Updates", updateId);

  return runTransaction(db, async (transaction) => {
    const likeDoc = await transaction.get(likeRef);
    const isLiked = likeDoc.exists();

    if (isLiked) {
      // Remove like
      transaction.delete(likeRef);
      transaction.update(updateRef, { likesCount: increment(-1) });
      return false;
    } else {
      // Add like
      transaction.set(likeRef, {
        userId,
        createdAt: serverTimestamp(),
      });
      transaction.update(updateRef, { likesCount: increment(1) });
      return true;
    }
  });
}

/**
 * Checks if a user has liked an update
 */
export async function hasUserLikedUpdate(
  updateId: string,
  userId: string
): Promise<boolean> {
  const likeRef = doc(db, "Updates", updateId, "Likes", userId);
  const likeDoc = await getDoc(likeRef);
  return likeDoc.exists();
}

/**
 * Adds a comment to an update
 * Uses a transaction to ensure accurate count
 */
export async function addComment(input: AddCommentInput): Promise<string> {
  const { updateId, userId, content, userSnapshot } = input;
  const updateRef = doc(db, "Updates", updateId);
  const commentsRef = collection(db, "Updates", updateId, "Comments");

  const commentData: Omit<Comment, "id"> = {
    userId,
    content,
    createdAt: serverTimestamp() as Timestamp,
    userSnapshot,
  };

  // Use transaction to add comment and increment count atomically
  let commentId = "";
  await runTransaction(db, async (transaction) => {
    // Create a new document reference for the comment
    const commentDocRef = doc(commentsRef);
    commentId = commentDocRef.id;

    transaction.set(commentDocRef, commentData);
    transaction.update(updateRef, { commentsCount: increment(1) });
  });

  return commentId;
}

/**
 * Deletes a comment from an update
 * Uses a transaction to ensure accurate count
 */
export async function deleteComment(
  updateId: string,
  commentId: string
): Promise<void> {
  const updateRef = doc(db, "Updates", updateId);
  const commentRef = doc(db, "Updates", updateId, "Comments", commentId);

  await runTransaction(db, async (transaction) => {
    const commentDoc = await transaction.get(commentRef);
    if (commentDoc.exists()) {
      transaction.delete(commentRef);
      transaction.update(updateRef, { commentsCount: increment(-1) });
    }
  });
}

/**
 * Fetches comments for an update
 */
export async function getComments(updateId: string): Promise<Comment[]> {
  const commentsRef = collection(db, "Updates", updateId, "Comments");
  const snapshot = await getDocs(commentsRef);
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as Comment[];
}

/**
 * Deletes a progress update and all its subcollections (likes, comments)
 */
export async function deleteUpdate(updateId: string): Promise<void> {
  // Delete all likes
  const likesRef = collection(db, "Updates", updateId, "Likes");
  const likesSnapshot = await getDocs(likesRef);
  const likeDeletes = likesSnapshot.docs.map((doc) => deleteDoc(doc.ref));

  // Delete all comments
  const commentsRef = collection(db, "Updates", updateId, "Comments");
  const commentsSnapshot = await getDocs(commentsRef);
  const commentDeletes = commentsSnapshot.docs.map((doc) => deleteDoc(doc.ref));

  // Wait for subcollection deletes
  await Promise.all([...likeDeletes, ...commentDeletes]);

  // Delete the main document
  await deleteDoc(doc(db, "Updates", updateId));
}

/**
 * Gets a single progress update by ID
 */
export async function getUpdateById(
  updateId: string
): Promise<ProgressUpdate | null> {
  const updateRef = doc(db, "Updates", updateId);
  const updateDoc = await getDoc(updateRef);

  if (!updateDoc.exists()) {
    return null;
  }

  return {
    id: updateDoc.id,
    ...updateDoc.data(),
  } as ProgressUpdate;
}
