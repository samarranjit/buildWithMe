import { db } from "@/lib/firebase";
import { ChallengeResult } from "@/types/exploreTypes";
import { collection, getDocs } from "firebase/firestore";
import { useEffect, useState } from "react";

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

import { doc, getDoc } from "firebase/firestore";

export function useChallengeById(challengeId: string) {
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
