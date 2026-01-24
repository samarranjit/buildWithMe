import { db } from "@/lib/firebase";
import { DocumentData, doc, onSnapshot } from "firebase/firestore";
import { useEffect, useState } from "react";

export type UserAdditionalInfo = {
  userId: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  username?: string;
  birthday?: string;
  badge?: string;
  tag?: string;
  streak?: number;
  joinedDate?: string;
  joinedTime?: string;
  joinedAt?: Date | null;
  focusScore?: number;
  Challenges?: Challenge[];
} | null;

type Challenge = {
  id?: string;
};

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
            data: null,
            loading: false,
            error: new Error("User info not found"),
          });
          return;
        }

        const data = snapshot.data() as DocumentData;
        setState({
          data: {
            userId: snapshot.id,
            ...data,
            joinedAt: data.joinedAt?.toDate
              ? data.joinedAt.toDate()
              : (data.joinedAt ?? null),
          },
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
