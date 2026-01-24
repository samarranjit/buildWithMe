import { Icon } from "@/components/ui/icon";
import { useGlobalFeed } from "@/hooks/useProgressUpdates";
import { toggleLikeUpdate } from "@/lib/progressService";
import { useAuth } from "@/providers/AuthProvider";
import { ProgressUpdate } from "@/types/progressTypes";
import { Heart, MessageCircle } from "lucide-react-native";
import { useCallback, useMemo, useState } from "react";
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
  const { updates, loading, error, hasMore, loadMore } = useGlobalFeed(20);

  const [query, setQuery] = useState("");
  const [likedPosts, setLikedPosts] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useState<FeedTab>("worldwide");
  const [refreshing, setRefreshing] = useState(false);

  // Extract unique users from updates for the builder avatars
  const builders = useMemo(() => {
    const seen = new Set<string>();
    return updates
      .filter((update) => {
        if (seen.has(update.userId)) return false;
        seen.add(update.userId);
        return true;
      })
      .slice(0, 6)
      .map((update) => ({
        id: update.userId,
        name: update.userSnapshot.firstName ?? update.userSnapshot.username,
        handle: `@${update.userSnapshot.username}`,
        badge: update.userSnapshot.badge,
      }));
  }, [updates]);

  const filteredBuilders = useMemo(() => {
    if (!query.trim()) {
      return builders;
    }
    return builders.filter((builder) =>
      builder.name.toLowerCase().includes(query.toLowerCase())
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
        update.challengeSnapshot.title.toLowerCase().includes(lowerQuery)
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
    [user?.uid]
  );

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    // The hook will automatically refresh due to re-render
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

          {builders.length > 0 ? (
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
          ) : null}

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

          {loading && filteredUpdates.length === 0 ? (
            <View className="items-center py-12">
              <ActivityIndicator size="large" color="#2563eb" />
              <Text className="mt-4 text-sm text-[#475467]">
                Loading updates...
              </Text>
            </View>
          ) : error ? (
            <View className="items-center rounded-2xl bg-rose-50 p-6">
              <Text className="text-sm font-semibold text-rose-600">
                Failed to load updates
              </Text>
              <Text className="mt-1 text-xs text-rose-500">
                {error.message}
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
            <View className="gap-4">
              {filteredUpdates.map((update) => (
                <FeedPostCard
                  key={update.id}
                  update={update}
                  isLiked={likedPosts[update.id] ?? false}
                  onToggleLike={() => handleToggleLike(update.id)}
                />
              ))}

              {hasMore ? (
                <Pressable
                  onPress={loadMore}
                  className="items-center rounded-2xl bg-slate-100 py-4"
                >
                  <Text className="text-sm font-semibold text-slate-600">
                    Load more
                  </Text>
                </Pressable>
              ) : null}
            </View>
          )}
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
