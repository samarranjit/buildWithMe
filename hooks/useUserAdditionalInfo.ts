import { db } from "@/lib/firebase";
import { UserProfile, UserProfileDocument } from "@/types/userTypes";
import { DocumentData, doc, onSnapshot } from "firebase/firestore";
import { useEffect, useState } from "react";

export type UserAdditionalInfo = UserProfile | null;

type HookState = {
  data: UserAdditionalInfo;
  loading: boolean;
  error: Error | null;
};

const initialState: HookState = {
  data: null,
  loading: true,
  error: null,
};

const createDefaultProfile = (
  overrides: Partial<UserProfile> = {},
): UserProfile => ({
  userId: "",
  email: "",
  firstName: "",
  lastName: "",
  username: "",
  birthday: "",
  badges: [],
  tag: "Remote",
  streak: 0,
  focusScore: 0,
  joinedDate: "",
  joinedTime: "",
  joinedAt: null,
  Challenges: [],
  ...overrides,
});

const toSafeNumber = (value: unknown, fallback = 0): number => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const normalizeBadges = (data: UserProfileDocument): string[] => {
  if (Array.isArray(data.badges)) {
    return data.badges.filter(
      (badge): badge is string => typeof badge === "string" && badge.length > 0,
    );
  }

  if (Array.isArray(data.badge)) {
    return data.badge.filter(
      (badge): badge is string => typeof badge === "string" && badge.length > 0,
    );
  }

  if (typeof data.badge === "string") {
    return data.badge.length ? [data.badge] : [];
  }

  return [];
};

const normalizeChallenges = (
  rawChallenges: UserProfileDocument["Challenges"],
): string[] => {
  if (Array.isArray(rawChallenges)) {
    return rawChallenges.filter(
      (challengeId): challengeId is string =>
        typeof challengeId === "string" && challengeId.length > 0,
    );
  }

  if (rawChallenges && typeof rawChallenges === "object") {
    return Object.keys(rawChallenges);
  }

  return [];
};

const normalizeSnapshot = (userId: string, data: DocumentData): UserProfile => {
  const typed = data as UserProfileDocument;
  const joinedAtValue = typed.joinedAt?.toDate
    ? typed.joinedAt.toDate()
    : typed.joinedAt instanceof Date
      ? typed.joinedAt
      : null;

  return createDefaultProfile({
    userId,
    email: typed.email ?? "",
    firstName: typed.firstName ?? "",
    lastName: typed.lastName ?? "",
    username: typed.username ?? "",
    birthday: typed.birthday ?? "",
    badges: normalizeBadges(typed),
    tag: typed.tag ?? typed.location ?? "Remote",
    streak: toSafeNumber(typed.streak, 0),
    focusScore: toSafeNumber(typed.focusScore, 0),
    joinedDate: typed.joinedDate ?? "",
    joinedTime: typed.joinedTime ?? "",
    joinedAt: joinedAtValue,
    Challenges: normalizeChallenges(typed.Challenges),
  });
};

export function useUserAdditionalInfo(userId?: string | null): HookState {
  const [state, setState] = useState<HookState>(initialState);

  useEffect(() => {
    if (!userId) {
      setState({ data: null, loading: false, error: null });
      return;
    }

    setState((prev) => ({ ...prev, loading: true, error: null }));

    const unsubscribe = onSnapshot(
      doc(db, "Users", userId),
      (snapshot) => {
        if (!snapshot.exists()) {
          setState({
            data: createDefaultProfile({ userId }),
            loading: false,
            error: new Error("User info not found"),
          });
          return;
        }

        const data = snapshot.data() as DocumentData;
        setState({
          data: normalizeSnapshot(snapshot.id, data),
          loading: false,
          error: null,
        });
      },
      (error) => {
        setState({ data: null, loading: false, error });
      },
    );

    return () => unsubscribe();
  }, [userId]);

  return state;
}
