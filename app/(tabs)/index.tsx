import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { useUserAdditionalInfo } from "@/hooks/useUserAdditionalInfo";
import { useAuth } from "@/providers/AuthProvider";
import { router } from "expo-router";
import type { ReactNode } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type Challenge = {
  id: string;
  title: string;
  duration: string;
  people: number;
  color: string;
  accent: string;
};

const myChallenges: Challenge[] = [
  {
    id: "code",
    title: "100 Days of Code",
    duration: "Day 32/100",
    people: 2843,
    color: "#e0f2ff",
    accent: "#0ea5e9",
  },
  {
    id: "movement",
    title: "Morning Movement",
    duration: "Day 14/30",
    people: 1371,
    color: "#ecfccb",
    accent: "#65a30d",
  },
  {
    id: "writing",
    title: "30 Day Writing Sprint",
    duration: "Day 7/30",
    people: 812,
    color: "#ffe4e6",
    accent: "#db2777",
  },
];

const dailyPrompt = {
  title: "Share today’s small win",
  description:
    "Snap a quick photo or write two sentences about what you made progress on.",
  tag: "Consistency checks",
};

const heroStats = [
  { id: "streak", label: "🔥 Active streak", value: "12 days" },
  { id: "focus", label: "⚡ Focus score", value: "87%" },
];

export default function HomeScreen() {
  return (
    <SafeAreaView className="flex-1 bg-[#f5f7fb]">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="gap-8 px-5 pt-12">
          <HeroCard />
          <CallToActionRow />
          <SectionShell
            title="My challenges"
            actionLabel="See all"
            onActionPress={() => {}}
          >
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingRight: 20 }}
              className="-ml-1 flex-row"
            >
              {myChallenges.map((item) => (
                <ChallengeCard key={item.id} challenge={item} />
              ))}
            </ScrollView>
          </SectionShell>

          <SectionShell title="Today’s prompt" meta={dailyPrompt.tag}>
            <PromptCard />
          </SectionShell>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function HeroCard() {
  const { user } = useAuth();
  const {
    data: additionalUserInfo,
    loading,
    error,
  } = useUserAdditionalInfo(user?.uid || "");
  // console.log("User in HomeScreen:", user);
  // if (!loading && !error) {
  //   console.log("Additional User Info in HomeScreen:", additionalUserInfo);
  // }
  return (
    <View className=" rounded-[28px] border border-[#e4e7ec] bg-white p-6 pt-1 shadow-[0px_12px_24px_rgba(24,34,48,0.08)]">
      <View className="space-y-3">
        <Text className="text-xs font-semibold uppercase tracking-[0.4em] text-[#2563eb] py-2">
          BuildWithMe
        </Text>
        <Text className="text-4xl font-bold text-[#0f172a]">
          Welcome {user?.displayName?.split(" ")[0]}!
        </Text>
        <Text className="text-base leading-6 text-[#475467]">
          The world is cheering for you to win! Keep going to maintain the
          streak and show the world that you are on it!
        </Text>
      </View>

      <View className="mt-6 flex-row gap-3">
        <StatPill
          key={"streak"}
          label={"🔥 Active streak"}
          value={additionalUserInfo?.streak?.toString() || "..."}
        />
        <StatPill
          key={"focusScore"}
          label={"⚡ Focus score"}
          value={additionalUserInfo?.focusScore?.toString() || "..."}
        />
      </View>
    </View>
  );
}

function StatPill({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-1 rounded-3xl border border-[#e4e7ec] bg-[#f0f4ff] p-4">
      <Text className="text-xs font-semibold uppercase tracking-[0.3em] text-[#2563eb]">
        {label}
      </Text>
      <Text className="mt-1 text-2xl font-bold text-[#0f172a]">{value}</Text>
    </View>
  );
}

function CallToActionRow() {
  return (
    <View className="flex-row gap-3">
      <Button
        className="h-14 flex-1 rounded-2xl bg-[#2563eb] shadow-[0px_8px_18px_rgba(37,99,235,0.3)]"
        onPress={() => router.push("/createChallenge")}
      >
        <Text className="text-base font-semibold text-white">
          Start a challenge
        </Text>
      </Button>
      <Button
        variant="outline"
        className="h-14 flex-1 rounded-2xl border-[#e4e7ec] bg-white"
      >
        <Text className="text-base font-semibold text-[#0f172a]">Explore</Text>
      </Button>
    </View>
  );
}

function SectionShell({
  title,
  actionLabel,
  onActionPress,
  meta,
  children,
}: {
  title: string;
  actionLabel?: string;
  onActionPress?: () => void;
  meta?: string;
  children: ReactNode;
}) {
  return (
    <View>
      <View className="mb-3 flex-row items-center justify-between">
        <View className="flex-row items-center gap-3">
          <Text className="text-lg font-semibold text-[#0f172a]">{title}</Text>
          {meta ? (
            <View className="rounded-full bg-[#eef2ff] px-3 py-1">
              <Text className="text-xs font-semibold uppercase text-[#475467]">
                {meta}
              </Text>
            </View>
          ) : null}
        </View>
        {actionLabel ? (
          <Pressable onPress={onActionPress} className="active:opacity-70">
            <Text className="text-sm font-medium text-[#2563eb]">
              {actionLabel}
            </Text>
          </Pressable>
        ) : null}
      </View>
      {children}
    </View>
  );
}

function ChallengeCard({ challenge }: { challenge: Challenge }) {
  return (
    <View
      className="mr-3 w-[220px] rounded-3xl p-5"
      style={{ backgroundColor: challenge.color }}
    >
      <Text
        className="text-xs font-semibold uppercase tracking-wide"
        style={{ color: challenge.accent }}
      >
        {challenge.duration}
      </Text>
      <Text className="mt-2 text-xl font-bold text-[#0f172a]">
        {challenge.title}
      </Text>
      <Text className="mt-1 text-sm text-[#475467]">
        {challenge.people.toLocaleString()} builders inside
      </Text>
    </View>
  );
}

function PromptCard() {
  return (
    <View className="rounded-[24px] border border-[#e4e7ec] bg-white p-6">
      <Text className="text-xl font-bold text-[#0f172a]">
        {dailyPrompt.title}
      </Text>
      <Text className="mt-2 text-sm leading-6 text-[#475467]">
        {dailyPrompt.description}
      </Text>
      <Button className="mt-4 h-12 rounded-2xl bg-[#2563eb]">
        <Text className="text-base font-semibold text-white">Post update</Text>
      </Button>
    </View>
  );
}
