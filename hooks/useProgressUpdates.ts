import { db } from "@/lib/firebase";
import { ProgressUpdate } from "@/types/progressTypes";
import {
    collection,
    DocumentSnapshot,
    limit,
    onSnapshot,
    orderBy,
    query,
    QueryConstraint,
    startAfter,
    where,
} from "firebase/firestore";
import { useCallback, useEffect, useMemo, useState } from "react";

type UseProgressUpdatesResult = {
  updates: ProgressUpdate[];
  loading: boolean;
  error: Error | null;
  hasMore: boolean;
  loadMore: () => void;
};

/**
 * Fetches progress updates for a specific challenge with real-time updates
 */
export function useProgressUpdates(
  challengeId: string,
  limitCount = 20,
): UseProgressUpdatesResult {
  const constraints = useMemo(
    () => [
      where("challengeId", "==", challengeId),
      orderBy("createdAt", "desc"),
    ],
    [challengeId],
  );

  return useUpdatesQuery(
    constraints,
    limitCount,
    Boolean(challengeId),
    challengeId,
  );
}

/**
 * Fetches progress updates for a specific user with real-time updates
 */
export function useUserUpdates(
  userId: string,
  limitCount = 20,
): UseProgressUpdatesResult {
  const constraints = useMemo(
    () => [where("userId", "==", userId), orderBy("createdAt", "desc")],
    [userId],
  );

  return useUpdatesQuery(constraints, limitCount, Boolean(userId), userId);
}

/**
 * Fetches global feed of progress updates with real-time updates
 */
export function useGlobalFeed(limitCount = 20): UseProgressUpdatesResult {
  const constraints = useMemo(() => [orderBy("createdAt", "desc")], []);

  return useUpdatesQuery(constraints, limitCount, true, "global");
}

/**
 * Internal hook for querying updates with pagination support
 */
function useUpdatesQuery(
  constraints: QueryConstraint[],
  limitCount: number,
  enabled: boolean,
  dependencyKey: string | number = "global",
): UseProgressUpdatesResult {
  const [updates, setUpdates] = useState<ProgressUpdate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [lastDoc, setLastDoc] = useState<DocumentSnapshot | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  // Initial load with real-time subscription
  useEffect(() => {
    if (!enabled) {
      setUpdates([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    const q = query(
      collection(db, "Updates"),
      ...constraints,
      limit(limitCount),
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const data = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as ProgressUpdate[];

        setUpdates(data);
        setLastDoc(snapshot.docs[snapshot.docs.length - 1] ?? null);
        setHasMore(snapshot.docs.length === limitCount);
        setLoading(false);
      },
      (err) => {
        setError(err);
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, [enabled, limitCount, dependencyKey, constraints]);

  // Load more function for pagination
  const loadMore = useCallback(() => {
    if (!enabled || !lastDoc || loadingMore || !hasMore) {
      return;
    }

    setLoadingMore(true);

    const q = query(
      collection(db, "Updates"),
      ...constraints,
      startAfter(lastDoc),
      limit(limitCount),
    );

    // For pagination, we use a one-time fetch rather than subscription
    // to avoid complex merge logic with the real-time initial data
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const newData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as ProgressUpdate[];

        setUpdates((prev) => {
          // Dedupe by id in case of race conditions
          const existingIds = new Set(prev.map((u) => u.id));
          const uniqueNew = newData.filter((u) => !existingIds.has(u.id));
          return [...prev, ...uniqueNew];
        });

        setLastDoc(snapshot.docs[snapshot.docs.length - 1] ?? null);
        setHasMore(snapshot.docs.length === limitCount);
        setLoadingMore(false);
        unsubscribe();
      },
      (err) => {
        setError(err);
        setLoadingMore(false);
        unsubscribe();
      },
    );
  }, [
    enabled,
    lastDoc,
    loadingMore,
    hasMore,
    constraints,
    limitCount,
    dependencyKey,
  ]);

  return { updates, loading: loading || loadingMore, error, hasMore, loadMore };
}

/**
 * Hook to check if current user has liked an update
 */
export function useHasLiked(
  updateId: string,
  userId: string | undefined,
): { hasLiked: boolean; loading: boolean } {
  const [hasLiked, setHasLiked] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!updateId || !userId) {
      setHasLiked(false);
      setLoading(false);
      return;
    }

    const likeRef = collection(db, "Updates", updateId, "Likes");
    const q = query(likeRef, where("userId", "==", userId), limit(1));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        setHasLiked(!snapshot.empty);
        setLoading(false);
      },
      () => {
        setHasLiked(false);
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, [updateId, userId]);

  return { hasLiked, loading };
}
