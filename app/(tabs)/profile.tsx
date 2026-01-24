import { useMemo } from "react";
import { Alert, Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Text } from "@/components/ui/text";
import { useBadges } from "@/hooks/useBadges";
import { useChallengeById } from "@/hooks/useChallenges";
import { useUserAdditionalInfo } from "@/hooks/useUserAdditionalInfo";
import { useAuth } from "@/providers/AuthProvider";
import { router } from "expo-router";
import { signOut } from "firebase/auth";
import { auth } from "../../lib/firebase";

const ACCENT_COLOR = "#2563eb";

const cardShadow = {
  shadowColor: "#d2dae7",
  shadowOffset: { width: 0, height: 14 },
  shadowOpacity: 0.12,
  shadowRadius: 24,
  elevation: 8,
};

const primaryButtonShadow = {
  shadowColor: ACCENT_COLOR,
  shadowOffset: { width: 0, height: 8 },
  shadowOpacity: 0.2,
  shadowRadius: 16,
  elevation: 6,
};

type QuickLink = {
  id: string;
  label: string;
  helper: string;
};

const quickLinks: QuickLink[] = [
  { id: "profile", label: "Edit profile", helper: "Bio, links, timezone" },
  {
    id: "challenge",
    label: "Create challenge",
    helper: "Set rules, invite friends",
  },
  {
    id: "notifications",
    label: "Notification settings",
    helper: "Reminders & digests",
  },
  { id: "account", label: "Account & billing", helper: "Connected apps" },
];

type UserChallengeMeta = {
  cadence?: string;
  progress?: string;
  teammates?: number;
  coverColor?: string;
  accent?: string;
  joinedAt?: string;
  status?: string;
};

type UserChallengeMap = Record<string, UserChallengeMeta>;

type SectionHeaderProps = {
  title: string;
  actionLabel?: string;
  hint?: string;
  onActionPress?: () => void;
};

function SectionHeader({
  title,
  actionLabel,
  hint,
  onActionPress,
}: SectionHeaderProps) {
  return (
    <View className="flex-row items-center justify-between">
      <View className="flex-1">
        <Text className="text-lg font-semibold text-[#0f172a]">{title}</Text>
        {hint ? <Text className="text-xs text-[#475467]">{hint}</Text> : null}
      </View>
      {actionLabel ? (
        <Pressable hitSlop={8} onPress={onActionPress}>
          <Text className="text-sm font-semibold text-[#2563eb]">
            {actionLabel}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

type UserChallengeCardProps = {
  challengeId: string;
  meta?: UserChallengeMeta;
};

function UserChallengeCard({ challengeId }: UserChallengeCardProps) {
  // console.log("Rendering UserChallengeCard for:", challengeId);
  const { challenge, loading, error } = useChallengeById(challengeId);
  // console.log("Challenge data:", challenge);

  if (loading) {
    return (
      <View className="rounded-3xl border border-[#e4e7ec] bg-white/70 p-5">
        <View className="h-4 w-24 rounded-full bg-[#e2e8f0]" />
        <View className="mt-3 h-6 w-40 rounded-full bg-[#cbd5f5]" />
        <View className="mt-2 h-4 w-56 rounded-full bg-[#e2e8f0]" />
        <View className="mt-4 h-9 rounded-2xl bg-[#e4e7f3]" />
      </View>
    );
  }

  if (error) {
    return (
      <View className="rounded-3xl border border-red-200 bg-white/70 p-5">
        <Text className="text-base font-semibold text-[#b91c1c]">
          Could not load challenge
        </Text>
        <Text className="text-sm text-[#991b1b]">{error}</Text>
      </View>
    );
  }

  if (!challenge) {
    return (
      <View className="rounded-3xl border border-[#e4e7ec] bg-white p-5">
        <Text className="text-base font-semibold text-[#0f172a]">
          Challenge unavailable
        </Text>
        <Text className="text-sm text-[#475467]">
          It might have been archived or removed.
        </Text>
      </View>
    );
  }

  const accentColor = challenge.accent || ACCENT_COLOR;
  const coverColor = challenge.coverColor || "#f8fafc";
  const cadenceLabel = challenge.tags?.[0]
    ? `${challenge.tags[0]} ritual`
    : challenge.category || "Daily ritual";
  challenge.tags?.[0]
    ? `${challenge.tags[0]} ritual`
    : challenge.category || "Daily ritual";
  const progressLabel =
    typeof challenge.daysRemaining === "number"
      ? `${challenge.daysRemaining} days remaining`
      : `Hosted by ${challenge.host}`;
  const teammateCount =
    typeof challenge.participants === "number"
      ? challenge.participants
      : undefined;

  // console.log("Challenges ");

  return (
    <View
      className="rounded-3xl border border-[#e4e7ec] p-5"
      style={{ backgroundColor: coverColor }}
    >
      <Text
        className="text-xs font-semibold uppercase tracking-[0.3em]"
        style={{ color: accentColor }}
      >
        {cadenceLabel}
      </Text>
      <Text className="mt-1 text-2xl font-bold text-[#0f172a]">
        {challenge.title}
      </Text>
      <Text className="text-base text-[#0f172a]">{progressLabel}</Text>
      {typeof teammateCount === "number" ? (
        <Text className="text-sm text-[#475467]">
          {teammateCount.toLocaleString()} people building with you
        </Text>
      ) : null}
      <View className="mt-3 flex-row gap-3">
        <Pressable
          className="flex-1 items-center rounded-2xl  bg-[#2563eb]  py-2.5"
          onPress={() =>
            router.push({ pathname: "/challenge", params: { id: challengeId } })
          }
        >
          <Text className="text-sm font-semibold text-white">
            View Challenge
          </Text>
        </Pressable>
        <Pressable className="flex-1 items-center rounded-2xl border border-[#1f2937]/20 bg-white/60 py-2.5">
          <Text className="text-sm font-semibold text-[#0f172a]">
            Share recap
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

export default function ProfileScreen() {
  const { user } = useAuth();
  const { data, loading, error } = useUserAdditionalInfo(user?.uid || "");
  // console.log("User additional info data:", data);
  const badgeIds = Array.isArray(data?.badge) ? (data?.badge as string[]) : [];
  // console.log("badgeIds:", badgeIds);
  const { badges: badgeDetails, loading: badgesLoading } = useBadges(badgeIds);

  const displayName = useMemo(() => {
    const additional = [data?.firstName, data?.lastName]
      .filter(Boolean)
      .join(" ");
    return additional || user?.displayName || user?.email || "BuildWith Maker";
  }, [data?.firstName, data?.lastName, user?.displayName, user?.email]);

  const username =
    data?.username || user?.email?.split("@")[0] || "buildwithsamar";

  const initials = useMemo(() => {
    const source = displayName?.trim() || user?.email || "BW";
    const parts = source.split(/\s+/).filter(Boolean);
    if (parts.length === 1) {
      return parts[0].slice(0, 2).toUpperCase();
    }
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }, [displayName, user?.email]);

  const locationLabel = data?.tag || "Kathmandu, Nepal";

  const statBlocks = [
    { label: "Day streak", value: String(data?.streak ?? "...") },
    { label: "Focus score", value: String(data?.focusScore ?? "...") },
    { label: "Badges won", value: String(badgeIds.length || 0) },
  ];

  // console.log("data?.Challenges:", data?.Challenges);

  // const userChallengeEntries = useMemo<[string, UserChallengeMeta][]>(
  //   () => Object.entries((data?.Challenges ?? {}) as UserChallengeMap),
  //   [data?.Challenges],
  // );

  const userChallengeEntries = data?.Challenges || [];
  // console.log("userChallengeEntries:", userChallengeEntries);

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      router.push("/login");
    } catch (e: any) {
      Alert.alert("Sign out failed", e?.message ?? "Please try again.");
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-[#f5f7fb]">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 48 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="gap-6 px-5 pt-3">
          {loading ? (
            <Text className="text-center text-xs uppercase tracking-[0.3em] text-[#94a3b8]">
              Syncing profile...
            </Text>
          ) : null}

          <View
            className="items-center gap-3 rounded-[28px] border border-[#e4e7ec] bg-white p-6"
            style={cardShadow}
          >
            <View className="h-24 w-24 items-center justify-center rounded-full border-2 border-[#dbeafe] bg-[#f4f5fb]">
              <Text className="text-3xl font-bold text-[#2563eb]">
                {initials}
              </Text>
            </View>
            <Text className="text-2xl font-bold text-[#0f172a]">
              {displayName}
            </Text>
            <Text className="text-base text-[#475467]">@{username}</Text>
            <Text className="text-sm text-[#475467]">{locationLabel}</Text>

            <View className="mt-2 w-full flex-row gap-3 items-center align-center">
              <Pressable
                className="flex-1 items-center rounded-2xl bg-[#2563eb] py-3 align-center"
                style={primaryButtonShadow}
              >
                <Text className="text-base font-semibold text-white">
                  Post update
                </Text>
              </Pressable>
              <Pressable className="flex-1 items-center rounded-2xl border border-[#e4e7ec] bg-white py-3">
                <Text className="text-base font-semibold text-[#0f172a]">
                  Organize
                </Text>
              </Pressable>
            </View>

            <View className="mt-4 w-full flex-row items-center px-3 text-center align-center">
              {statBlocks.map((stat, index) => (
                <View
                  key={stat.label}
                  className="relative flex-1 items-center gap-2 mx-2"
                >
                  <Text className="text-xl font-bold text-[#0f172a]">
                    {stat.value}
                  </Text>
                  <Text className="text-[11px] align-center text-center uppercase tracking-[0.15em] text-[#475467]">
                    {stat.label}
                  </Text>
                  {index < statBlocks.length - 1 ? (
                    <View className="absolute right-0 top-1 h-8 w-px bg-[#e4e7ec]" />
                  ) : null}
                </View>
              ))}
            </View>
          </View>

          <SectionHeader title="Badges" actionLabel="View all" />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingVertical: 4, paddingRight: 20 }}
          >
            {badgesLoading ? (
              <View className="w-48 items-center justify-center rounded-2xl border border-dashed border-[#dbeafe] bg-white/70 p-5">
                <Text className="text-xs uppercase tracking-[0.3em] text-[#94a3b8]">
                  Loading...
                </Text>
              </View>
            ) : badgeDetails.length === 0 ? (
              <View className="w-60 rounded-2xl border border-dashed border-[#dbeafe] bg-white/60 p-5">
                <Text className="text-base font-semibold text-[#0f172a]">
                  No badges yet
                </Text>
                <Text className="text-sm text-[#475467]">
                  Join a challenge and keep logging to unlock your first badge.
                </Text>
              </View>
            ) : (
              badgeDetails.map((badge, index) => {
                const badgeTitle =
                  (badge?.name as string) ||
                  (badge?.Badge_Name as string) ||
                  "New badge";
                const badgeDescription =
                  (badge?.description as string) ||
                  (badge?.Status as string) ||
                  "Keep showing up to keep it glowing.";
                const badgeColor = (badge?.color as string) || "#f8fafc";
                const badgeAccent = (badge?.accent as string) || ACCENT_COLOR;
                const badgeIcon = (badge?.icon as string) || "🏅";

                return (
                  <View
                    key={badge?.id ?? `${badgeTitle}-${index}`}
                    className="w-48 rounded-2xl border border-[#e4e7ec] p-5"
                    style={{
                      backgroundColor: badgeColor,
                      marginRight: index === badgeDetails.length - 1 ? 0 : 16,
                    }}
                  >
                    <Text className="text-5xl text-center">{badgeIcon}</Text>
                    <Text
                      className="text-lg font-semibold"
                      style={{ color: badgeAccent }}
                    >
                      {badgeTitle}
                    </Text>
                    <Text className="text-sm text-[#475467]">
                      {badgeDescription}
                    </Text>
                  </View>
                );
              })
            )}
          </ScrollView>

          <SectionHeader title="Ongoing challenges" actionLabel="Manage" />
          <View className="gap-4">
            {userChallengeEntries.length === 0 ? (
              <View className="rounded-3xl border border-dashed border-[#dbeafe] bg-white/70 p-5">
                <Text className="text-base font-semibold text-[#0f172a]">
                  No active challenges yet
                </Text>
                <Text className="text-sm text-[#475467]">
                  Join a BuildWithMe ritual to see it show up here.
                </Text>
              </View>
            ) : (
              userChallengeEntries.map((challengeId) => {
                // console.log("Challenges ", challengeId);
                return (
                  <UserChallengeCard
                    key={challengeId}
                    challengeId={challengeId}
                    // meta={meta}
                  />
                );
              })
            )}
          </View>

          <SectionHeader
            title="Workspace"
            hint="Keep your BuildWithMe space tidy"
          />
          <View className="rounded-[26px] border border-[#e4e7ec] bg-white">
            {quickLinks.map((link, index) => {
              const isLast = index === quickLinks.length - 1;
              return (
                <Pressable
                  key={link.id}
                  className={`flex-row items-center justify-between px-5 py-4 ${
                    isLast ? "" : "border-b border-[#f1f3f9]"
                  }`}
                >
                  <View>
                    <Text className="text-base font-semibold text-[#0f172a]">
                      {link.label}
                    </Text>
                    <Text className="text-sm text-[#475467]">
                      {link.helper}
                    </Text>
                  </View>
                  <Text className="text-2xl text-[#2563eb]">›</Text>
                </Pressable>
              );
            })}
          </View>

          {error ? (
            <Text className="text-center text-sm text-red-500">
              {error.message}
            </Text>
          ) : null}

          <View className="items-center justify-center gap-3 py-8">
            <Text className="text-lg font-semibold text-[#0f172a]">
              Need a breather?
            </Text>
            <Pressable
              onPress={handleSignOut}
              className="rounded-2xl bg-black px-6 py-3"
            >
              <Text className="text-base font-semibold text-white">
                Sign out
              </Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
