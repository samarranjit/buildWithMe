import { Icon } from "@/components/ui/icon";
import { useProgressUpdates } from "@/hooks/useProgressUpdates";
import { useUserAdditionalInfo } from "@/hooks/useUserAdditionalInfo";
import { db } from "@/lib/firebase";
import { toggleLikeUpdate } from "@/lib/progressService";
import { useAuth } from "@/providers/AuthProvider";
import { ProgressUpdate } from "@/types/progressTypes";
import { doc, getDoc } from "firebase/firestore";
import { Heart, MessageCircle } from "lucide-react-native";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    Image,
    Pressable,
    RefreshControl,
    ScrollView,
    Text,
    TextInput,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const feedTabs = ["friends", "worldwide"] as const;
type FeedTab = (typeof feedTabs)[number];

export default function FeedScreen() {
  const { user } = useAuth();
  const { data: profile, loading: profileLoading } = useUserAdditionalInfo(
    user?.uid,
  );
  const [refreshToken, setRefreshToken] = useState(0);

  const joinedChallengeIds = useMemo(
    () => profile?.Challenges ?? [],
    [profile?.Challenges],
  );

  const { challenges: joinedChallenges, loading: joinedChallengesLoading } =
    useJoinedChallenges(joinedChallengeIds, refreshToken);

  const sortedChallenges = useMemo(() => {
    return [...joinedChallenges].sort(
      (a, b) => getChallengeSortValue(b) - getChallengeSortValue(a),
    );
  }, [joinedChallenges]);

  const latestChallengeId = sortedChallenges[0]?.id ?? "";

  const {
    updates: challengeUpdates,
    loading: challengeUpdatesLoading,
    error: challengeUpdatesError,
  } = useProgressUpdates(latestChallengeId, 3);

  const updates = useMemo(() => {
    if (!latestChallengeId) return [];
    return challengeUpdates.slice(0, 3);
  }, [challengeUpdates, latestChallengeId]);

  const latestThreeChallenges = useMemo(
    () => sortedChallenges.slice(0, 3),
    [sortedChallenges],
  );

  const aggregatedMemberIds = useMemo(() => {
    const seen = new Set<string>();
    const ids: string[] = [];
    latestThreeChallenges.forEach((challenge) => {
      challenge.members.forEach((memberId) => {
        if (!memberId || seen.has(memberId)) return;
        seen.add(memberId);
        ids.push(memberId);
      });
    });
    return ids;
  }, [latestThreeChallenges]);

  const { members: builderTiles, loading: builderTilesLoading } =
    useMemberTiles(aggregatedMemberIds, 6, refreshToken);

  const updatesLoading = latestChallengeId ? challengeUpdatesLoading : false;
  const updateError = latestChallengeId ? challengeUpdatesError : null;
  const builderSectionLoading =
    builderTilesLoading || profileLoading || joinedChallengesLoading;
  const noChallengeContext =
    !profileLoading && !joinedChallengesLoading && !latestChallengeId;

  const [query, setQuery] = useState("");
  const [likedPosts, setLikedPosts] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useState<FeedTab>("worldwide");
  const [refreshing, setRefreshing] = useState(false);

  // Extract unique users from updates for the builder avatars
  const builders = builderTiles;

  const filteredBuilders = useMemo(() => {
    if (!query.trim()) {
      return builders;
    }
    return builders.filter((builder) =>
      builder.name.toLowerCase().includes(query.toLowerCase()),
    );
  }, [query, builders]);

  const filteredUpdates = useMemo(() => {
    if (!query.trim()) {
      return updates;
    }
    const lowerQuery = query.toLowerCase();
    return updates.filter(
      (update) =>
        update.content.toLowerCase().includes(lowerQuery) ||
        update.userSnapshot.username.toLowerCase().includes(lowerQuery) ||
        update.challengeSnapshot.title.toLowerCase().includes(lowerQuery),
    );
  }, [query, updates]);

  const handleToggleLike = useCallback(
    async (updateId: string) => {
      if (!user?.uid) return;

      // Optimistic update
      setLikedPosts((prev) => ({ ...prev, [updateId]: !prev[updateId] }));

      try {
        await toggleLikeUpdate(updateId, user.uid);
      } catch (err) {
        // Revert on error
        setLikedPosts((prev) => ({ ...prev, [updateId]: !prev[updateId] }));
        console.error("Failed to toggle like:", err);
      }
    },
    [user?.uid],
  );

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    setRefreshToken((prev) => prev + 1);
    setTimeout(() => setRefreshing(false), 1000);
  }, []);

  return (
    <SafeAreaView className="flex-1 bg-[#f5f7fb]">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
      >
        <View className="gap-6 px-5 pt-6">
          <View className="gap-2">
            <Text className="text-xs font-semibold uppercase tracking-[0.3em] text-[#2563eb]">
              Build log
            </Text>
            <Text className="text-3xl font-bold text-[#0f172a]">
              What everyone shipped
            </Text>
          </View>

          <View className="rounded-2xl border border-[#e4e7ec] bg-white p-4 shadow-sm shadow-black/5">
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search builders or posts"
              placeholderTextColor="#98a2b3"
              className="text-base text-[#0f172a]"
            />
          </View>

          {builderSectionLoading ? (
            <View className="items-center py-6">
              <ActivityIndicator size="small" color="#2563eb" />
              <Text className="mt-2 text-sm text-[#475467]">
                Gathering your crews...
              </Text>
            </View>
          ) : builders.length > 0 ? (
            <FlatList
              data={filteredBuilders}
              keyExtractor={(item) => item.id}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 14 }}
              renderItem={({ item }) => (
                <View className="items-center">
                  <View className="h-16 w-16 items-center justify-center rounded-2xl border border-white/60 bg-white shadow-sm shadow-black/5">
                    <AvatarPlaceholder size="md" badge={item.badge} />
                  </View>
                  <Text className="mt-2 text-xs font-semibold text-[#475467]">
                    {item.name.split(" ")[0]}
                  </Text>
                </View>
              )}
            />
          ) : (
            <View className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-4">
              <Text className="text-sm font-semibold text-slate-600">
                Join a challenge to surface fellow builders.
              </Text>
              <Text className="mt-1 text-xs text-slate-500">
                We highlight members from your three most recent squads.
              </Text>
            </View>
          )}

          <View className="flex-row gap-3 rounded-2xl bg-white/80 p-2">
            {feedTabs.map((tab) => {
              const isActive = tab === activeTab;
              return (
                <Pressable
                  key={tab}
                  onPress={() => setActiveTab(tab)}
                  className={`flex-1 rounded-xl px-4 py-3 ${
                    isActive ? "bg-[#2563eb]" : "bg-transparent"
                  }`}
                >
                  <Text
                    className={`text-center text-sm font-semibold ${
                      isActive ? "text-white" : "text-[#475467]"
                    }`}
                  >
                    {tab === "friends" ? "Friends" : "Worldwide"}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View className="gap-4">
            {noChallengeContext ? (
              <View className="items-center rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-6">
                <Text className="text-sm font-semibold text-slate-600">
                  Join a challenge to see its latest drops.
                </Text>
                <Text className="mt-1 text-xs text-slate-500">
                  We surface the top three updates from your freshest squad.
                </Text>
              </View>
            ) : updatesLoading && filteredUpdates.length === 0 ? (
              <View className="items-center py-12">
                <ActivityIndicator size="large" color="#2563eb" />
                <Text className="mt-4 text-sm text-[#475467]">
                  Loading updates...
                </Text>
              </View>
            ) : updateError ? (
              <View className="items-center rounded-2xl bg-rose-50 p-6">
                <Text className="text-sm font-semibold text-rose-600">
                  Failed to load updates
                </Text>
                <Text className="mt-1 text-xs text-rose-500">
                  {updateError.message}
                </Text>
              </View>
            ) : filteredUpdates.length === 0 ? (
              <View className="items-center rounded-2xl bg-slate-50 p-6">
                <Text className="text-sm font-semibold text-slate-600">
                  No updates yet
                </Text>
                <Text className="mt-1 text-xs text-slate-500">
                  Be the first to share your progress!
                </Text>
              </View>
            ) : (
              filteredUpdates.map((update) => (
                <FeedPostCard
                  key={update.id}
                  update={update}
                  isLiked={likedPosts[update.id] ?? false}
                  onToggleLike={() => handleToggleLike(update.id)}
                />
              ))
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

type FeedPostCardProps = {
  update: ProgressUpdate;
  isLiked: boolean;
  onToggleLike: () => void;
};

function FeedPostCard({ update, isLiked, onToggleLike }: FeedPostCardProps) {
  const formattedDate = update.createdAt?.toDate
    ? new Date(update.createdAt.toDate()).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      })
    : "";

  return (
    <View className="rounded-3xl border border-white/80 bg-white p-5 shadow-sm shadow-black/5">
      <View className="flex-row items-center justify-between gap-3">
        <View className="flex-row items-center gap-3">
          <AvatarPlaceholder size="sm" badge={update.userSnapshot.badge} />
          <View>
            <Text className="text-base font-semibold text-[#0f172a]">
              {update.userSnapshot.firstName ?? update.userSnapshot.username}
            </Text>
            <Text className="text-sm text-[#475467]">
              @{update.userSnapshot.username}
            </Text>
          </View>
        </View>
        <View className="items-end">
          <Text className="text-xs text-[#475467]">{formattedDate}</Text>
          <Text className="text-xs font-medium text-[#475467]">
            Day {update.dayNumber}
          </Text>
        </View>
      </View>

      <View className="mt-4 self-start rounded-full border border-[#d4dbff] bg-[#eef2ff] px-4 py-1">
        <Text className="text-xs font-semibold uppercase tracking-[0.2em] text-[#3c4cd8]">
          {update.challengeSnapshot.title}
        </Text>
      </View>

      <Text className="mt-4 text-[15px] leading-6 text-[#1d2939]">
        {update.content}
      </Text>

      {update.mediaUrls && update.mediaUrls.length > 0 ? (
        <Image
          source={{ uri: update.mediaUrls[0] }}
          className="mt-4 w-full rounded-2xl"
          style={{ aspectRatio: 4 / 3 }}
          resizeMode="cover"
        />
      ) : null}

      <View className="mt-3 flex-row items-center gap-4">
        <Pressable
          onPress={onToggleLike}
          className="flex-row items-center gap-2"
        >
          <Icon
            as={Heart}
            size={16}
            className={isLiked ? "text-[#ef476f]" : "text-[#475467]"}
          />
          <Text
            className={`text-sm font-semibold ${
              isLiked ? "text-[#ef476f]" : "text-[#475467]"
            }`}
          >
            {update.likesCount + (isLiked ? 1 : 0)}
          </Text>
        </Pressable>

        <View className="flex-row items-center gap-2">
          <Icon as={MessageCircle} size={16} className="text-[#475467]" />
          <Text className="text-sm font-semibold text-[#475467]">
            {update.commentsCount}
          </Text>
        </View>
      </View>
    </View>
  );
}

type AvatarPlaceholderProps = {
  size: "sm" | "md";
  badge?: string;
};

function AvatarPlaceholder({ size, badge }: AvatarPlaceholderProps) {
  const dimension = size === "md" ? "h-14 w-14" : "h-12 w-12";
  return (
    <View
      className={`${dimension} items-center justify-center rounded-2xl border border-[#dbeafe] bg-[#eff4ff]`}
    >
      <Text className="text-lg" aria-label="avatar placeholder">
        {badge ?? "👤"}
      </Text>
    </View>
  );
}

type JoinedChallengeMeta = {
  id: string;
  title: string;
  startDate?: string;
  createdAt: Date | null;
  members: string[];
};

function useJoinedChallenges(
  challengeIds: string[],
  refreshToken: number,
): { challenges: JoinedChallengeMeta[]; loading: boolean } {
  const [challenges, setChallenges] = useState<JoinedChallengeMeta[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!challengeIds.length) {
      setChallenges([]);
      setLoading(false);
      return;
    }

    let isMounted = true;
    setLoading(true);

    const load = async () => {
      try {
        const results = await Promise.all(
          challengeIds.map(async (challengeId) => {
            try {
              const snap = await getDoc(doc(db, "Challenges", challengeId));
              if (!snap.exists()) {
                return null;
              }
              const data = snap.data() ?? {};
              const rawCreated =
                typeof data.createdAt?.toDate === "function"
                  ? data.createdAt.toDate()
                  : data.createdAt instanceof Date
                    ? data.createdAt
                    : typeof data.createdAt === "string"
                      ? new Date(data.createdAt)
                      : null;
              const createdAt =
                rawCreated && !Number.isNaN(rawCreated.getTime())
                  ? rawCreated
                  : null;
              const members = Array.isArray(data.Members)
                ? (data.Members as unknown[]).filter(
                    (member): member is string =>
                      typeof member === "string" && member.trim().length > 0,
                  )
                : [];
              return {
                id: snap.id,
                title: data.title ?? "Untitled challenge",
                startDate: data.startDate,
                createdAt,
                members,
              } satisfies JoinedChallengeMeta;
            } catch (err) {
              console.error("Failed to fetch challenge", err);
              return null;
            }
          }),
        );
        if (!isMounted) return;
        setChallenges(results.filter(Boolean) as JoinedChallengeMeta[]);
      } catch (err) {
        if (!isMounted) return;
        console.error("Failed to load joined challenges", err);
        setChallenges([]);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    load();

    return () => {
      isMounted = false;
    };
  }, [challengeIds.join("|"), refreshToken]);

  return { challenges, loading };
}

function getChallengeSortValue(challenge: JoinedChallengeMeta): number {
  if (challenge.startDate) {
    const parsed = new Date(challenge.startDate);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.getTime();
    }
  }
  return challenge.createdAt?.getTime() ?? 0;
}

type MemberTile = {
  id: string;
  name: string;
  handle: string;
  badge?: string;
};

function useMemberTiles(
  memberIds: string[],
  limitCount: number,
  refreshToken: number,
): { members: MemberTile[]; loading: boolean } {
  const [members, setMembers] = useState<MemberTile[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const uniqueIds = Array.from(new Set(memberIds)).slice(0, limitCount);
    if (!uniqueIds.length) {
      setMembers([]);
      setLoading(false);
      return;
    }

    let isMounted = true;
    setLoading(true);

    const load = async () => {
      try {
        const results = await Promise.all(
          uniqueIds.map(async (memberId) => {
            try {
              const snap = await getDoc(doc(db, "Users", memberId));
              if (!snap.exists()) {
                return null;
              }
              const data = snap.data() ?? {};
              const username =
                typeof data.username === "string" && data.username.length
                  ? data.username
                  : "builder";
              const name =
                [data.firstName, data.lastName]
                  .filter(
                    (part): part is string =>
                      typeof part === "string" && part.length > 0,
                  )
                  .join(" ") || username;
              const badge = Array.isArray(data.badges)
                ? data.badges.find(
                    (badge): badge is string =>
                      typeof badge === "string" && badge.length > 0,
                  )
                : typeof data.badge === "string"
                  ? data.badge
                  : undefined;
              return {
                id: memberId,
                name,
                handle: `@${username}`,
                badge,
              } satisfies MemberTile;
            } catch (err) {
              console.error("Failed to fetch user profile", err);
              return null;
            }
          }),
        );
        if (!isMounted) return;
        setMembers(results.filter(Boolean) as MemberTile[]);
      } catch (err) {
        if (!isMounted) return;
        console.error("Failed to load member tiles", err);
        setMembers([]);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    load();

    return () => {
      isMounted = false;
    };
  }, [memberIds.join("|"), limitCount, refreshToken]);

  return { members, loading };
}
