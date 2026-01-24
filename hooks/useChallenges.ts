import { db } from "@/lib/firebase";
import { ChallengeResult } from "@/types/exploreTypes";
import {
  arrayUnion,
  collection,
  doc,
  getDoc,
  getDocs,
  updateDoc,
} from "firebase/firestore";
import { useCallback, useEffect, useState } from "react";

export function useChallenges() {
  const [challenges, setChallenges] = useState<ChallengeResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const snapshot = await getDocs(collection(db, "Challenges"));
        setChallenges(
          snapshot.docs.map((doc) => ({ id: doc.id, ...(doc.data() as any) })),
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
          snap.exists() ? { id: snap.id, ...(snap.data() as any) } : null,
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
