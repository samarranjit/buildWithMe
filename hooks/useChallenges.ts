import { db } from "@/lib/firebase";
import { ChallengeResult } from "@/types/exploreTypes";
import {
  Timestamp,
  arrayUnion,
  collection,
  doc,
  getDoc,
  getDocs,
  updateDoc,
} from "firebase/firestore";
import { useCallback, useEffect, useState } from "react";

type ChallengeFirestore = {
  creatorId: string | undefined;
  title?: string;
  tagline?: string;
  description?: string;
  host?: string;
  participants?: number;
  category?: string;
  region?: string;
  place?: string;
  tags?: string[] | string;
  perks?: string[] | string;
  ritualSteps?: string[] | string;
  streakHighlight?: string;
  daysRemaining?: number;
  createdDaysAgo?: number;
  trendScore?: number;
  coverColor?: string;
  accent?: string;
  Members?: string[];
  checkIns?: string[];
  createdAt?: Timestamp | Date;
  durationDays?: number;
  startDate?: string;
  maxParticipants?: number;
  heroImageUrl?: string;
  dailyFocusMinutes?: number;
};

const DAY_MS = 1000 * 60 * 60 * 24;

const ensureArray = (input?: string[] | string): string[] => {
  if (!input) return [];
  if (Array.isArray(input))
    return input.filter(Boolean).map((item) => item.trim());
  return input
    .split(/[,\n]/)
    .map((item) => item.trim())
    .filter(Boolean);
};

const safeNumber = (value: unknown, fallback: number): number => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const calculateDaysRemaining = (startDate?: string, durationDays?: number) => {
  const duration = safeNumber(durationDays, 30);
  const start = startDate ? new Date(startDate) : new Date();
  if (Number.isNaN(start.getTime())) {
    return duration;
  }
  const end = new Date(start);
  end.setDate(end.getDate() + duration);
  const diff = Math.ceil((end.getTime() - Date.now()) / DAY_MS);
  return Math.max(0, diff);
};

const calculateCreatedDaysAgo = (createdAt?: Timestamp | Date) => {
  if (!createdAt) return 0;
  const date = createdAt instanceof Timestamp ? createdAt.toDate() : createdAt;
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return 0;
  return Math.max(0, Math.floor((Date.now() - date.getTime()) / DAY_MS));
};

const computeTrendScore = (
  participants: number,
  tagsCount: number,
  daysRemaining: number,
) => {
  return participants * 2 + tagsCount * 3 + Math.max(0, 30 - daysRemaining);
};

const buildStreakHighlight = (participants: number, durationDays: number) => {
  const streak = Math.max(3, Math.round(durationDays / 2));
  const cohort = Math.max(1, Math.round(participants / 5));
  return `${cohort} builders on a ${streak}-day streak`;
};

const normalizeChallengeResult = (
  id: string,
  data: ChallengeFirestore,
): ChallengeResult => {
  const tags = ensureArray(data.tags);
  const perks = ensureArray(data.perks).length ? ensureArray(data.perks) : tags;
  const ritualSteps = ensureArray(data.ritualSteps);
  const participants = safeNumber(data.participants, 0);
  const durationDays = safeNumber(data.durationDays, 30);
  const startDate = data.startDate ?? new Date().toISOString();
  const daysRemaining = calculateDaysRemaining(startDate, durationDays);

  return {
    id,
    title: data.title ?? "Untitled challenge",
    tagline: data.tagline ?? undefined,
    description: data.description ?? "",
    host: data.host ?? "BuildWithMe",
    participants,
    category: data.category ?? "general",
    region: data.region ?? data.place ?? "Remote",
    regionLabel: data.place,
    tags,
    perks,
    coverColor: data.coverColor ?? "#f8fafc",
    accent: data.accent ?? "#2563eb",
    Members: data.Members ?? [],
    checkIns: data.checkIns ?? [],
    creatorId: data.creatorId,
    createdAt:
      data.createdAt instanceof Timestamp
        ? data.createdAt.toDate()
        : data.createdAt,
    durationDays,
    maxParticipants: data.maxParticipants,
    place: data.place,
    ritualSteps: ritualSteps.length ? ritualSteps : ["Ship one improvement"],
    startDate,
    heroImageUrl: data.heroImageUrl ?? null,
    dailyFocusMinutes: data.dailyFocusMinutes ?? 23,
    streakHighlight:
      data.streakHighlight ?? buildStreakHighlight(participants, durationDays),
    daysRemaining,
    createdDaysAgo:
      data.createdDaysAgo ?? calculateCreatedDaysAgo(data.createdAt),
    trendScore:
      data.trendScore ??
      computeTrendScore(participants, tags.length, daysRemaining),
  };
};

export function useChallenges() {
  const [challenges, setChallenges] = useState<ChallengeResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const snapshot = await getDocs(collection(db, "Challenges"));
        setChallenges(
          snapshot.docs.map((docSnap) =>
            normalizeChallengeResult(
              docSnap.id,
              docSnap.data() as ChallengeFirestore,
            ),
          ),
        );
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return { challenges, loading, error };
}

export function useChallengeById(challengeId: string) {
  // console.log("useChallengeById", challengeId);
  const [challenge, setChallenge] = useState<ChallengeResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // If no challengeId, set loading to false and return
    if (!challengeId) {
      setLoading(false);
      setChallenge(null);
      return;
    }

    setLoading(true); // Reset loading when challengeId changes

    const load = async () => {
      try {
        const snap = await getDoc(doc(db, "Challenges", challengeId));
        setChallenge(
          snap.exists()
            ? normalizeChallengeResult(
                snap.id,
                snap.data() as ChallengeFirestore,
              )
            : null,
        );
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [challengeId]);

  return { challenge, loading, error };
}

export function seeIfMember(challengeId: string, userId: string) {
  const [loading, setLoading] = useState(true);
  const [isMember, setIsMember] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // If no challengeId or userId, set loading to false and return
    if (!challengeId || !userId) {
      setLoading(false);
      setIsMember(false);
      return;
    }

    setLoading(true); // Reset loading when params change

    const checkMembership = async () => {
      try {
        const snap = await getDoc(doc(db, "Challenges", challengeId));
        if (snap.exists()) {
          const data = snap.data();
          const members: string[] = data.Members || [];
          setIsMember(members.includes(userId));
        } else {
          setIsMember(false);
        }
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    checkMembership();
  }, [challengeId, userId]);

  return {
    checkMembership: isMember,
    membershipLoading: loading,
    membershipError: error,
  };
}

type JoinChallengeArgs = {
  challengeId: string;
  memberId: string;
};

export function useJoinChallenge(
  initialChallengeId?: string,
  initialMemberId?: string,
) {
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const addMemberToChallenge = useCallback(
    async (override?: Partial<JoinChallengeArgs>) => {
      const challengeId = override?.challengeId ?? initialChallengeId;
      const memberId = override?.memberId ?? initialMemberId;

      if (!challengeId || !memberId) {
        setError("Missing challengeId or memberId");
        return;
      }

      setJoining(true);
      setError(null);
      setSuccess(false);

      try {
        const challengeRef = doc(db, "Challenges", challengeId);
        await updateDoc(challengeRef, {
          Members: arrayUnion(memberId),
        });

        const userRef = doc(db, "Users", memberId);
        await updateDoc(userRef, {
          Challenges: arrayUnion(challengeId),
        });

        setSuccess(true);
      } catch (err: any) {
        const message = err?.message ?? "Unable to join challenge";
        setError(message);
        throw err;
      } finally {
        setJoining(false);
      }
    },
    [initialChallengeId, initialMemberId],
  );

  return {
    addMemberToChallenge,
    joining,
    joinError: error,
    joinSuccess: success,
  };
}
