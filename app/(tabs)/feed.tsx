import { Icon } from "@/components/ui/icon";
import { Heart } from "lucide-react-native";
import { useMemo, useState } from "react";
import {
  FlatList,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type Builder = {
  id: string;
  name: string;
  handle: string;
};

type FeedPost = {
  id: string;
  user: Builder;
  body: string;
  imageLabel: string;
  challenge: string;
  badgeEmoji: string;
};

const feedTabs = ["friends", "worldwide"] as const;
type FeedTab = (typeof feedTabs)[number];

const builders: Builder[] = [
  {
    id: "samar",
    name: "Samar Ranjit",
    handle: "@buildwithme",
  },
  {
    id: "aria",
    name: "Aria Chen",
    handle: "@aria.codes",
  },
  {
    id: "luca",
    name: "Luca Ramirez",
    handle: "@studio-luca",
  },
  {
    id: "nina",
    name: "Nina D'Souza",
    handle: "@productnina",
  },
];

const posts: FeedPost[] = [
  {
    id: "1",
    user: builders[0],
    body: "Day 12/30: shipped the challenge detail surface and hooked up portals for the join dialog.",
    imageLabel: "👩🏻‍💻  Streak dashboard",
    challenge: "Build Your Operating System",
    badgeEmoji: "✨",
  },
  {
    id: "2",
    user: builders[1],
    body: "Sketching a lighter palette for the feed so screenshots pop without fighting the UI chrome.",
    imageLabel: "🎨  Palette study",
    challenge: "Morning Movement",
    badgeEmoji: "🏅",
  },
  {
    id: "3",
    user: builders[2],
    body: "Testing an auto-caption workflow for daily build logs. Target: under 90 seconds from record to post.",
    imageLabel: "🎥  Loom mock",
    challenge: "Daily Loom Stories",
    badgeEmoji: "🚀",
  },
];

export default function FeedScreen() {
  const [query, setQuery] = useState("");
  const [likedPosts, setLikedPosts] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useState<FeedTab>("friends");
  const filteredBuilders = useMemo(() => {
    if (!query.trim()) {
      return builders;
    }
    return builders.filter((builder) =>
      builder.name.toLowerCase().includes(query.toLowerCase()),
    );
  }, [query]);

  const toggleLike = (postId: string) => {
    setLikedPosts((prev) => ({ ...prev, [postId]: !prev[postId] }));
  };

  return (
    <SafeAreaView className="flex-1 bg-[#f5f7fb]">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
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

          <FlatList
            data={filteredBuilders}
            keyExtractor={(item) => item.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 14 }}
            renderItem={({ item }) => (
              <View className="items-center">
                <View className="h-16 w-16 items-center justify-center rounded-2xl border border-white/60 bg-white shadow-sm shadow-black/5">
                  <AvatarPlaceholder size="md" />
                </View>
                <Text className="mt-2 text-xs font-semibold text-[#475467]">
                  {item.name.split(" ")[0]}
                </Text>
              </View>
            )}
          />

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
            {posts.map((post) => {
              const isLiked = likedPosts[post.id];
              return (
                <View
                  key={post.id}
                  className="rounded-3xl border border-white/80 bg-white p-5 shadow-sm shadow-black/5"
                >
                  <View className="flex-row items-center justify-between gap-3">
                    <View className="flex-row items-center gap-3">
                      <AvatarPlaceholder size="sm" />
                      <View>
                        <Text className="text-base font-semibold text-[#0f172a]">
                          {post.user.name}
                        </Text>
                        <Text className="text-sm text-[#475467]">
                          {post.user.handle}
                        </Text>
                      </View>
                    </View>
                    <View className="h-12 w-12 items-center justify-center rounded-2xl border border-[#e4e7ec]">
                      <Text className="text-xl" aria-label="profile badge">
                        {post.badgeEmoji}
                      </Text>
                    </View>
                  </View>

                  <View className="mt-4 self-start rounded-full border border-[#d4dbff] bg-[#eef2ff] px-4 py-1">
                    <Text className="text-xs font-semibold uppercase tracking-[0.2em] text-[#3c4cd8]">
                      {post.challenge}
                    </Text>
                  </View>

                  <Text className="mt-4 text-[15px] leading-6 text-[#1d2939]">
                    {post.body}
                  </Text>

                  <View
                    className="mt-4 w-full items-center justify-center rounded-2xl border border-dashed border-[#c7d7fb] bg-[#eff4ff]"
                    style={{ aspectRatio: 4 / 3 }}
                  >
                    <Text className="text-sm font-semibold text-[#2563eb]">
                      {post.imageLabel}
                    </Text>
                  </View>

                  <Pressable
                    onPress={() => toggleLike(post.id)}
                    className="mt-3 flex-row items-center gap-2"
                  >
                    <Icon
                      as={Heart}
                      size={16}
                      className={isLiked ? "text-[#ef476f]" : "text-[#475467]"}
                    />
                    <Text
                      className={
                        isLiked
                          ? "text-sm font-semibold text-[#ef476f]"
                          : "text-sm font-semibold text-[#475467]"
                      }
                    >
                      {isLiked ? "Liked" : "Like"}
                    </Text>
                  </Pressable>
                </View>
              );
            })}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

type AvatarPlaceholderProps = {
  size: "sm" | "md";
};

function AvatarPlaceholder({ size }: AvatarPlaceholderProps) {
  const dimension = size === "md" ? "h-14 w-14" : "h-12 w-12";
  return (
    <View
      className={`${dimension} items-center justify-center rounded-2xl border border-[#dbeafe] bg-[#eff4ff]`}
    >
      <Text className="text-lg" aria-label="avatar placeholder">
        👤
      </Text>
    </View>
  );
}
