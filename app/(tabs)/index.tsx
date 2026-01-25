import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { useChallenges } from "@/hooks/useChallenges";
import { useUserAdditionalInfo } from "@/hooks/useUserAdditionalInfo";
import { useAuth } from "@/providers/AuthProvider";
import { ChallengeResult } from "@/types/exploreTypes";
import { router } from "expo-router";
import { useMemo, type ReactNode } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const dailyPrompt = {
  title: "Share today’s small win",
  description:
    "Snap a quick photo or write two sentences about what you made progress on.",
  tag: "Consistency checks",
};

export default function HomeScreen() {
  const { user } = useAuth();
  const { data: profile, loading: profileLoading } = useUserAdditionalInfo(
    user?.uid || "",
  );
  const { challenges, loading: challengesLoading } = useChallenges();

  const userChallengeIds = profile?.Challenges ?? [];
  const enrolledChallenges = useMemo(() => {
    if (!userChallengeIds.length) return [];
    return challenges.filter((challenge) =>
      userChallengeIds.includes(challenge.id),
    );
  }, [challenges, userChallengeIds]);

  const myChallengesLoading = profileLoading || challengesLoading;

  return (
    <SafeAreaView className="flex-1 bg-[#f5f7fb]">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="gap-8 px-5 pt-12">
          <HeroCard user={user} profile={profile} />
          <CallToActionRow />
          <SectionShell
            title="My challenges"
            actionLabel="See all"
            onActionPress={() => {}}
          >
            {myChallengesLoading ? (
              <View className="rounded-3xl border border-dashed border-[#dbeafe] bg-white/60 p-5">
                <Text className="text-sm text-[#475467]">
                  Syncing your rituals...
                </Text>
              </View>
            ) : enrolledChallenges.length === 0 ? (
              <View className="rounded-3xl border border-dashed border-[#dbeafe] bg-white/60 p-5">
                <Text className="text-base font-semibold text-[#0f172a]">
                  No active challenges yet
                </Text>
                <Text className="text-sm text-[#475467]">
                  Join a ritual to see it appear here.
                </Text>
              </View>
            ) : (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ paddingRight: 20 }}
                className="-ml-1 flex-row"
              >
                {enrolledChallenges.map((challenge) => (
                  <ChallengeCard key={challenge.id} challenge={challenge} />
                ))}
              </ScrollView>
            )}
          </SectionShell>

          <SectionShell title="Today’s prompt" meta={dailyPrompt.tag}>
            <PromptCard />
          </SectionShell>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

type HeroCardProps = {
  user: ReturnType<typeof useAuth>["user"];
  profile: ReturnType<typeof useUserAdditionalInfo>["data"];
};

function HeroCard({ user, profile }: HeroCardProps) {
  const firstName = profile?.firstName || user?.displayName?.split(" ")[0];
  return (
    <View className=" rounded-[28px] border border-[#e4e7ec] bg-white p-6 pt-1 shadow-[0px_12px_24px_rgba(24,34,48,0.08)]">
      <View className="space-y-3">
        <Text className="text-xs font-semibold uppercase tracking-[0.4em] text-[#2563eb] py-2">
          BuildWithMe
        </Text>
        <Text className="text-4xl font-bold text-[#0f172a]">
          Welcome {firstName ?? "builder"}!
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
          value={profile?.streak?.toString() || "0"}
        />
        <StatPill
          key={"focusScore"}
          label={"⚡ Focus score"}
          value={profile?.focusScore?.toString() || "0"}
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

function ChallengeCard({ challenge }: { challenge: ChallengeResult }) {
  const elapsedDays = challenge.durationDays
    ? Math.max(0, challenge.durationDays - (challenge.daysRemaining ?? 0))
    : null;
  const durationLabel =
    elapsedDays !== null
      ? `Day ${elapsedDays}/${challenge.durationDays}`
      : `${challenge.daysRemaining ?? 0} days left`;
  return (
    <Pressable
      onPress={() =>
        router.push({ pathname: "/challenge", params: { id: challenge.id } })
      }
      className="mr-3 w-[220px] rounded-3xl p-5 active:opacity-80"
      style={{ backgroundColor: challenge.coverColor ?? "#eef2ff" }}
    >
      <Text
        className="text-xs font-semibold uppercase tracking-wide"
        style={{ color: challenge.accent ?? "#2563eb" }}
      >
        {durationLabel}
      </Text>
      <Text className="mt-2 text-xl font-bold text-[#0f172a]">
        {challenge.title}
      </Text>
      <Text className="mt-1 text-sm text-[#475467]">
        {Number(challenge.participants || 0).toLocaleString()} builders inside
      </Text>
    </Pressable>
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
