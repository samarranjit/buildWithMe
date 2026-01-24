import { db } from "@/lib/firebase";
import { DocumentData, doc, getDoc, onSnapshot } from "firebase/firestore";
import { useEffect, useMemo, useState } from "react";

export type BadgeInfo = {
  id: string;
  name?: string;
  description?: string;
  icon?: string;
  color?: string;
  accent?: string;
  requirement?: string;
  [key: string]: any;
} | null;

type BadgeHookState = {
  badge: BadgeInfo;
  loading: boolean;
  error: Error | null;
};

const initialState: BadgeHookState = {
  badge: null,
  loading: true,
  error: null,
};

/**
 * Subscribes to a single badge document inside the Firestore `Badges` collection.
 * Returns the badge payload whenever it changes along with loading & error state.
 */
export function useBadge(badgeId?: string | null): BadgeHookState {
  const [state, setState] = useState<BadgeHookState>(initialState);

  useEffect(() => {
    if (!badgeId) {
      setState({ badge: null, loading: false, error: null });
      return;
    }

    setState((prev) => ({ ...prev, loading: true, error: null }));

    const unsubscribe = onSnapshot(
      doc(db, "Badges", badgeId),
      (snapshot) => {
        if (!snapshot.exists()) {
          setState({
            badge: null,
            loading: false,
            error: new Error("Badge not found"),
          });
          return;
        }

        const data = snapshot.data() as DocumentData;
        setState({
          badge: {
            id: snapshot.id,
            ...(data as Record<string, unknown>),
          },
          loading: false,
          error: null,
        });
      },
      (error) => {
        setState({ badge: null, loading: false, error });
      },
    );

    return () => unsubscribe();
  }, [badgeId]);

  return state;
}

type MultiBadgeState = {
  badges: BadgeInfo[];
  loading: boolean;
  error: Error | null;
};

const initialMultiState: MultiBadgeState = {
  badges: [],
  loading: true,
  error: null,
};

/**
 * Fetches multiple badges by id once and keeps the array ordered by the provided ids.
 */
export function useBadges(badgeIds?: string[] | null): MultiBadgeState {
  const [state, setState] = useState<MultiBadgeState>(initialMultiState);

  const badgeKey = useMemo(
    () => (badgeIds && badgeIds.length ? badgeIds.join("|") : ""),
    [badgeIds],
  );

  useEffect(() => {
    if (!badgeIds || badgeIds.length === 0) {
      setState({ badges: [], loading: false, error: null });
      return;
    }

    let cancelled = false;
    setState((prev) => ({ ...prev, loading: true, error: null }));

    const fetchBadges = async () => {
      try {
        const snapshots = await Promise.all(
          badgeIds.map((id) => getDoc(doc(db, "Badges", id))),
        );
        if (cancelled) return;

        const badges = snapshots
          .map((snapshot) =>
            snapshot.exists()
              ? ({
                  id: snapshot.id,
                  ...(snapshot.data() as Record<string, unknown>),
                } satisfies BadgeInfo)
              : null,
          )
          .filter((badge): badge is BadgeInfo => Boolean(badge));

        setState({ badges, loading: false, error: null });
      } catch (error: any) {
        if (cancelled) return;
        setState({ badges: [], loading: false, error });
      }
    };

    fetchBadges();

    return () => {
      cancelled = true;
    };
  }, [badgeKey]);

  return state;
}
