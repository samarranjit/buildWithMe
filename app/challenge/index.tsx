import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import { seeIfMember, useChallengeById } from "@/hooks/useChallenges";
import { useProgressUpdates } from "@/hooks/useProgressUpdates";
import { useUserAdditionalInfo } from "@/hooks/useUserAdditionalInfo";
import {
  generateTempUpdateId,
  uploadProgressImage,
} from "@/lib/imageUploadService";
import { createProgressUpdate, toggleLikeUpdate } from "@/lib/progressService";
import { useAuth } from "@/providers/AuthProvider";
import { ProgressUpdate } from "@/types/progressTypes";
import * as ImagePicker from "expo-image-picker";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  ArrowLeft,
  CalendarDays,
  ChevronRight,
  Clock,
  Flame,
  Heart,
  ImagePlus,
  MapPin,
  MessageCircle,
  SendHorizonal,
  Sparkles,
  Users,
  X,
} from "lucide-react-native";
import React, { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  ScrollView,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ChallengeScreen() {
  const { user, initializing } = useAuth();
  const params = useLocalSearchParams<{ id?: string }>();
  const router = useRouter();
  const challengeId = params.id ?? "";

  const handleBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/(tabs)");
    }
  }, [router]);

  const { challenge, loading, error } = useChallengeById(challengeId);
  const { checkMembership, membershipLoading, membershipError } = seeIfMember(
    challengeId,
    user?.uid ?? "",
  );
  const { updates, loading: updatesLoading } = useProgressUpdates(challengeId);

  const [postText, setPostText] = useState("");
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isPosting, setIsPosting] = useState(false);
  const [likedPosts, setLikedPosts] = useState<Record<string, boolean>>({});
  const [membersDialogOpen, setMembersDialogOpen] = useState(false);

  const isLoading = initializing || loading;
  const hasChallenge = Boolean(challenge);
  const showError = Boolean(error) || (!isLoading && !hasChallenge);
  const isMember = Boolean(checkMembership);
  const memberIds = useMemo(
    () =>
      (challenge?.Members ?? []).filter(
        (memberId): memberId is string =>
          typeof memberId === "string" && memberId.trim().length > 0,
      ),
    [challenge?.Members],
  );
  const isCreator = Boolean(
    user?.uid && challenge?.creatorId && user.uid === challenge.creatorId,
  );

  const handlePickImage = useCallback(async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setSelectedImage(result.assets[0].uri);
    }
  }, []);

  const handleRemoveImage = useCallback(() => {
    setSelectedImage(null);
  }, []);

  const handlePostUpdate = useCallback(async () => {
    if (!user?.uid || !challengeId || !postText.trim()) {
      return;
    }

    setIsPosting(true);
    try {
      let mediaUrls: string[] = [];

      // Upload image if selected
      if (selectedImage) {
        const tempId = generateTempUpdateId();
        const imageUrl = await uploadProgressImage(
          user.uid,
          tempId,
          selectedImage,
        );
        mediaUrls = [imageUrl];
      }

      // Calculate day number (simplified - could be based on challenge start date)
      const dayNumber = updates.length + 1;

      await createProgressUpdate({
        userId: user.uid,
        challengeId,
        content: postText.trim(),
        mediaUrls,
        type: "progress",
        dayNumber,
      });

      // Clear form
      setPostText("");
      setSelectedImage(null);
    } catch (err) {
      console.error("Failed to post update:", err);
      Alert.alert("Error", "Failed to post update. Please try again.");
    } finally {
      setIsPosting(false);
    }
  }, [user?.uid, challengeId, postText, selectedImage, updates.length]);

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

  const ritualSteps = useMemo(() => {
    if (challenge?.ritualSteps?.length) {
      return challenge.ritualSteps.map((title) => ({
        title,
        description: "Stick to the ritual and log your progress.",
        time: "Daily",
      }));
    }
    return [];
  }, [challenge?.ritualSteps]);

  const perks = useMemo(() => {
    return challenge?.perks?.length ? challenge.perks : [];
  }, [challenge?.perks]);

  if (isLoading) {
    return <LoadingState />;
  }

  if (showError || !challenge) {
    return <ErrorState message={error ?? "Challenge not found."} />;
  }

  return (
    <SafeAreaView className="flex-1 bg-[#f5f7fb]">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 48 }}
        showsVerticalScrollIndicator={false}
      >
        <ChallengeHero
          challenge={challenge}
          isMember={isMember}
          membershipChecking={membershipLoading}
          onBack={handleBack}
        />

        {isMember && !membershipLoading ? (
          <MemberComposer
            postText={postText}
            onChangePost={setPostText}
            selectedImage={selectedImage}
            onPickImage={handlePickImage}
            onRemoveImage={handleRemoveImage}
            onPostUpdate={handlePostUpdate}
            isPosting={isPosting}
          />
        ) : null}

        {(isMember || isCreator) && !membershipLoading ? (
          <ChallengeRosterCard
            memberCount={memberIds.length}
            onOpenRoster={() => setMembersDialogOpen(true)}
            canManage={isCreator}
            onManageRitual={() =>
              router.push({
                pathname: "/challenge/manage-ritual",
                params: { id: challengeId },
              })
            }
          />
        ) : null}

        <View className="gap-5 px-5 pt-6">
          <StatsGrid
            participants={challenge.participants ?? 0}
            durationDays={challenge.durationDays ?? 0}
            focusMinutes={challenge.dailyFocusMinutes ?? 23}
          />

          <RitualList rituals={ritualSteps} />

          <PerksList items={perks} />

          {isMember && updates.length > 0 ? (
            <UpdatesList
              updates={updates}
              loading={updatesLoading}
              likedPosts={likedPosts}
              onToggleLike={handleToggleLike}
            />
          ) : null}

          {!isMember && !membershipLoading ? <JoinCallToAction /> : null}

          {membershipLoading ? (
            <View className="items-center rounded-2xl border border-slate-200 bg-white p-5">
              <ActivityIndicator size="small" color="#2563eb" />
              <Text className="mt-2 text-sm text-slate-500">
                Checking your membership status...
              </Text>
            </View>
          ) : null}

          {membershipError ? (
            <View className="rounded-2xl border border-rose-100 bg-rose-50 p-4">
              <Text className="text-sm font-semibold text-rose-600">
                Unable to check membership
              </Text>
              <Text className="mt-1 text-xs text-rose-500">
                {membershipError}
              </Text>
            </View>
          ) : null}
        </View>
      </ScrollView>
      <ChallengeMembersDialog
        open={membersDialogOpen}
        onOpenChange={setMembersDialogOpen}
        memberIds={memberIds}
      />
    </SafeAreaView>
  );
}

type LoadingStateProps = {
  label?: string;
};

function LoadingState({ label = "Loading challenge..." }: LoadingStateProps) {
  return (
    <SafeAreaView className="flex-1 bg-[#f5f7fb]">
      <View className="flex-1 items-center justify-center">
        <ActivityIndicator size="large" color="#2563eb" />
        <Text className="mt-4 text-base text-slate-500">{label}</Text>
      </View>
    </SafeAreaView>
  );
}

type ErrorStateProps = {
  message: string;
};

function ErrorState({ message }: ErrorStateProps) {
  return (
    <SafeAreaView className="flex-1 bg-[#f5f7fb]">
      <View className="flex-1 items-center justify-center px-6">
        <Text className="text-xl font-semibold text-slate-800">
          Something went wrong
        </Text>
        <Text className="mt-2 text-center text-sm text-slate-500">
          {message}
        </Text>
      </View>
    </SafeAreaView>
  );
}

type ChallengeHeroProps = {
  challenge: ReturnType<typeof useChallengeById>["challenge"];
  isMember: boolean;
  membershipChecking: boolean;
  onBack: () => void;
};

function ChallengeHero({
  challenge,
  isMember,
  membershipChecking,
  onBack,
}: ChallengeHeroProps) {
  return (
    <View className="bg-[#0f172a] px-5 pb-8 pt-6">
      <Pressable
        onPress={onBack}
        className="mb-4 h-11 w-11 items-center justify-center rounded-full bg-white/10"
      >
        <Icon as={ArrowLeft} size={18} className="text-white" />
      </Pressable>
      <Text className="text-xs font-semibold uppercase tracking-[0.4em] text-sky-300">
        Build spotlight
      </Text>
      <Text className="mt-3 text-3xl font-bold text-white">
        {challenge?.title}
      </Text>
      {challenge?.tagline ? (
        <Text className="mt-2 text-base leading-6 text-slate-200">
          {challenge.tagline}
        </Text>
      ) : null}

      <View className="mt-5 flex-row flex-wrap gap-2">
        {challenge?.region ? (
          <MetaPill icon={MapPin} label={challenge.region} />
        ) : null}
        {challenge?.startDate ? (
          <MetaPill
            icon={CalendarDays}
            label={new Date(challenge.startDate).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
          />
        ) : null}
        {challenge?.durationDays ? (
          <MetaPill
            icon={Clock}
            label={`${challenge.durationDays} day cadence`}
          />
        ) : (
          <MetaPill icon={Clock} label="Daily rhythm" />
        )}
      </View>

      <View className="mt-5 rounded-2xl bg-white/10 p-4">
        <Text className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">
          Hosted by
        </Text>
        <Text className="mt-1 text-lg font-semibold text-white">
          {challenge?.host ?? "BuildWithMe"}
        </Text>
      </View>
    </View>
  );
}

type MemberComposerProps = {
  postText: string;
  onChangePost: (value: string) => void;
  selectedImage: string | null;
  onPickImage: () => void;
  onRemoveImage: () => void;
  onPostUpdate: () => void;
  isPosting: boolean;
};

function MemberComposer({
  postText,
  onChangePost,
  selectedImage,
  onPickImage,
  onRemoveImage,
  onPostUpdate,
  isPosting,
}: MemberComposerProps) {
  const canPost = postText.trim().length > 0 && !isPosting;
  return (
    <View className="mx-5 mt-6 rounded-3xl border border-white/70 bg-white p-5 shadow-sm shadow-[#dbeafe]/60">
      <Text className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-500">
        Share progress
      </Text>
      <TextInput
        className="mt-3 min-h-[90px] rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-base text-slate-900"
        placeholder="What did you build today?"
        placeholderTextColor="#94a3b8"
        multiline
        textAlignVertical="top"
        value={postText}
        onChangeText={onChangePost}
        editable={!isPosting}
      />

      {selectedImage ? (
        <View className="relative mt-3">
          <Image
            source={{ uri: selectedImage }}
            className="h-40 w-full rounded-2xl"
            resizeMode="cover"
          />
          <Pressable
            onPress={onRemoveImage}
            className="absolute right-2 top-2 rounded-full bg-black/60 p-1.5"
          >
            <Icon as={X} size={16} className="text-white" />
          </Pressable>
        </View>
      ) : null}

      <View className="mt-3 flex-row items-center justify-between">
        <Pressable
          onPress={onPickImage}
          disabled={isPosting}
          className="flex-row items-center gap-2 rounded-2xl border border-dashed border-slate-300 px-4 py-2.5"
        >
          <Icon as={ImagePlus} size={18} className="text-slate-600" />
          <Text className="text-sm font-medium text-slate-600">
            {selectedImage ? "Change image" : "Add image"}
          </Text>
        </Pressable>
        <Pressable
          onPress={onPostUpdate}
          disabled={!canPost}
          className={`flex-row items-center gap-2 rounded-2xl px-5 py-2.5 ${
            canPost ? "bg-[#2563eb]" : "bg-[#2563eb]/50"
          }`}
        >
          {isPosting ? (
            <ActivityIndicator size="small" color="#ffffff" />
          ) : (
            <>
              <Text className="text-sm font-semibold text-white">
                Post update
              </Text>
              <Icon as={SendHorizonal} size={16} className="text-white" />
            </>
          )}
        </Pressable>
      </View>
    </View>
  );
}

type MetaPillProps = {
  icon: typeof MapPin;
  label: string;
};

function MetaPill({ icon, label }: MetaPillProps) {
  return (
    <View className="flex-row items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5">
      <Icon as={icon} size={14} className="text-white/80" />
      <Text className="text-xs font-medium text-white/90">{label}</Text>
    </View>
  );
}

type StatsGridProps = {
  participants: number;
  durationDays: number;
  focusMinutes: number;
};

function StatsGrid({
  participants,
  durationDays,
  focusMinutes,
}: StatsGridProps) {
  const formattedParticipants = new Intl.NumberFormat("en-US").format(
    participants || 0,
  );

  return (
    <View className="rounded-3xl border border-white/70 bg-white p-5 shadow-sm shadow-[#dbeafe]/60">
      <View className="flex-row items-center justify-between">
        <Text className="text-lg font-semibold text-slate-900">
          Signal board
        </Text>
        <View className="flex-row items-center gap-1 rounded-full bg-emerald-50 px-3 py-1">
          <View className="h-2 w-2 rounded-full bg-emerald-500" />
          <Text className="text-xs font-semibold text-emerald-600">Live</Text>
        </View>
      </View>

      <View className="mt-4 gap-3">
        <View className="flex-row gap-3">
          <StatCard
            icon={Users}
            label="Builders live"
            value={formattedParticipants}
            tone="text-sky-500"
          />
          <StatCard
            icon={Flame}
            label="Median streak"
            value={`${Math.max(1, Math.round(durationDays / 2))} days`}
            tone="text-orange-500"
          />
        </View>
        <View className="flex-row gap-3">
          <StatCard
            icon={Clock}
            label="Daily focus"
            value={`${focusMinutes} min`}
            tone="text-emerald-500"
          />
          <StatCard
            icon={CalendarDays}
            label="Week progress"
            value="Week 3"
            tone="text-violet-500"
          />
        </View>
      </View>
    </View>
  );
}

type StatCardProps = {
  icon: typeof Users;
  label: string;
  value: string;
  tone: string;
};

function StatCard({ icon, label, value, tone }: StatCardProps) {
  return (
    <View className="flex-1 rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
      <Icon as={icon} size={18} className={tone} />
      <Text className="mt-2 text-xs uppercase tracking-[0.3em] text-slate-500">
        {label}
      </Text>
      <Text className="mt-1 text-2xl font-semibold text-slate-900">
        {value}
      </Text>
    </View>
  );
}

type RitualListProps = {
  rituals: { title: string; description: string; time: string }[];
};

function RitualList({ rituals }: RitualListProps) {
  return (
    <View className="rounded-3xl border border-white/70 bg-white p-5">
      <View className="mb-4 flex-row items-center justify-between">
        <Text className="text-lg font-semibold text-slate-900">
          Daily ritual
        </Text>
        <View className="rounded-full bg-slate-100 px-3 py-1">
          <Text className="text-xs font-semibold text-slate-600">
            {rituals.length} steps
          </Text>
        </View>
      </View>
      <View className="gap-3">
        {rituals.map((ritual) => (
          <View
            key={ritual.title}
            className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4"
          >
            <View className="flex-row items-center justify-between">
              <Text className="text-base font-semibold text-slate-900">
                {ritual.title}
              </Text>
              <View className="rounded-full bg-white px-3 py-1">
                <Text className="text-xs font-semibold text-slate-600">
                  {ritual.time}
                </Text>
              </View>
            </View>
            <Text className="mt-2 text-sm text-slate-600">
              {ritual.description}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

type PerksListProps = {
  items: string[];
};

function PerksList({ items }: PerksListProps) {
  return (
    <View className="rounded-3xl border border-white/70 bg-white p-5">
      <View className="mb-4 flex-row items-center justify-between">
        <Text className="text-lg font-semibold text-slate-900">
          What you unlock
        </Text>
        <View className="rounded-full bg-amber-50 px-3 py-1">
          <Text className="text-xs font-semibold text-amber-600">Perks</Text>
        </View>
      </View>
      <View className="gap-2.5">
        {items.map((item) => (
          <View
            key={item}
            className="flex-row items-center gap-3 rounded-2xl bg-slate-50/60 px-4 py-3"
          >
            <View className="rounded-full bg-emerald-100 p-1.5">
              <Icon as={Sparkles} size={16} className="text-emerald-600" />
            </View>
            <Text className="flex-1 text-sm text-slate-700">{item}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

function JoinCallToAction() {
  return (
    <View className="rounded-3xl border border-white/70 bg-white p-5">
      <Text className="text-lg font-semibold text-slate-900">
        Ready to commit?
      </Text>
      <Text className="mt-1 text-sm text-slate-600">
        Join the build log to get reminders, feedback nudges, and support from
        the host team.
      </Text>
      <Button className="mt-4 h-12 rounded-2xl bg-[#2563eb]">
        <Text className="text-base font-semibold text-white">
          Join this challenge
        </Text>
      </Button>
    </View>
  );
}

type ChallengeRosterCardProps = {
  memberCount: number;
  onOpenRoster: () => void;
  canManage?: boolean;
  onManageRitual?: () => void;
};

function ChallengeRosterCard({
  memberCount,
  onOpenRoster,
  canManage = false,
  onManageRitual,
}: ChallengeRosterCardProps) {
  const memberLabel = memberCount === 1 ? "member" : "members";
  return (
    <View className="mx-5 mt-4 rounded-3xl border border-white/10 bg-[#0f172a] p-5 shadow-lg shadow-[#0f172a]/40">
      <View className="flex-row items-start justify-between">
        <View className="flex-1 gap-1">
          <Text className="text-xs font-semibold uppercase tracking-[0.4em] text-sky-300">
            Member Access
          </Text>
          <Text className="text-2xl font-semibold text-white">
            Ritual Information
          </Text>
          <Text className="text-sm text-slate-300">
            See who is building alongside you and how they are doing.
          </Text>
        </View>
        <View className="rounded-full bg-white/10 px-3 py-1">
          <Text className="text-xs font-semibold text-white">
            {memberCount} {memberLabel}
          </Text>
        </View>
      </View>
      <View className="mt-4 flex-col gap-3 sm:flex-row">
        <Pressable
          onPress={onOpenRoster}
          className="flex-1 flex-row items-center justify-center gap-2 rounded-2xl border border-white/20 bg-white/10 px-4 py-3"
        >
          <Icon as={Users} size={18} className="text-white" />
          <Text className="text-sm font-semibold text-white">View Ritual</Text>
          <Icon as={ChevronRight} size={18} className="text-white" />
        </Pressable>

        {canManage && onManageRitual ? (
          <Pressable
            onPress={onManageRitual}
            className="flex-1 flex-row items-center justify-center gap-2 rounded-2xl border border-white/20 bg-white px-4 py-3"
          >
            <Icon as={Sparkles} size={18} className="text-[#0f172a]" />
            <Text className="text-sm font-semibold text-[#0f172a]">
              Manage Ritual
            </Text>
            <Icon as={ChevronRight} size={18} className="text-[#0f172a]" />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

type ChallengeMembersDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  memberIds: string[];
};

function ChallengeMembersDialog({
  open,
  onOpenChange,
  memberIds,
}: ChallengeMembersDialogProps) {
  const [expandedMemberId, setExpandedMemberId] = useState<string | null>(null);

  const handleToggleMember = useCallback((memberId: string) => {
    setExpandedMemberId((prev) => (prev === memberId ? null : memberId));
  }, []);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="h-[520px] w-full max-w-[calc(100%-1rem)] rounded-3xl border border-slate-100 bg-white p-6 shadow-xl shadow-slate-900/5 sm:w-[560px] sm:max-w-[560px]">
        <DialogHeader>
          <DialogTitle>Challenge roster</DialogTitle>
          <DialogDescription>
            Tap a builder to peek at their current streak.
          </DialogDescription>
        </DialogHeader>

        {memberIds.length === 0 ? (
          <View className="mt-4 rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 p-4">
            <Text className="text-sm text-slate-600">
              No members yet. Share the challenge link to invite builders.
            </Text>
          </View>
        ) : (
          <View className="mt-4 flex-1">
            <ScrollView
              className="flex-1"
              contentContainerStyle={{ paddingBottom: 8 }}
              showsVerticalScrollIndicator={false}
            >
              <View className="gap-3">
                {memberIds.map((memberId) => (
                  <MemberListItem
                    key={memberId}
                    memberId={memberId}
                    isExpanded={expandedMemberId === memberId}
                    onToggle={handleToggleMember}
                  />
                ))}
              </View>
            </ScrollView>
          </View>
        )}
      </DialogContent>
    </Dialog>
  );
}

type MemberListItemProps = {
  memberId: string;
  isExpanded: boolean;
  onToggle: (memberId: string) => void;
};

function MemberListItem({
  memberId,
  isExpanded,
  onToggle,
}: MemberListItemProps) {
  const { data, loading } = useUserAdditionalInfo(memberId);

  const resolvedName = loading
    ? ""
    : [data?.firstName, data?.lastName].filter(Boolean).join(" ") ||
      data?.username ||
      memberId;

  const safeName = resolvedName.trim().length ? resolvedName : memberId;
  const initialsSource = safeName.trim().length ? safeName : "Builder";
  const initials =
    initialsSource
      .split(" ")
      .filter(Boolean)
      .map((segment) => segment[0]?.toUpperCase())
      .join("")
      .slice(0, 2) || "BU";

  const subtitle = loading
    ? "Loading participation..."
    : (data?.tag ?? "Remote");

  return (
    <View className="rounded-2xl border border-slate-200 bg-slate-50/70">
      <Pressable
        onPress={() => onToggle(memberId)}
        disabled={loading}
        className={`flex-row items-center gap-3 px-4 py-4 ${
          loading ? "opacity-70" : "active:bg-slate-100"
        }`}
      >
        <View className="h-10 w-10 items-center justify-center rounded-full bg-[#eff4ff]">
          <Text className="text-sm font-semibold text-slate-700">
            {initials}
          </Text>
        </View>
        <View className="flex-1">
          <Text className="text-base font-semibold text-slate-900">
            {loading ? "Fetching builder..." : safeName}
          </Text>
          <Text className="text-xs text-slate-500">{subtitle}</Text>
        </View>
        <Icon
          as={ChevronRight}
          size={16}
          className={`text-slate-400 transition-transform ${
            isExpanded ? "rotate-90" : ""
          }`}
        />
      </Pressable>

      {isExpanded ? (
        <View className="border-t border-slate-100 bg-[#0f172a] px-4 py-4">
          <Text className="text-xs font-semibold uppercase tracking-[0.4em] text-sky-300">
            Current streak
          </Text>
          <Text className="mt-2 text-2xl font-semibold text-white">
            {loading ? "--" : `${Math.max(0, data?.streak ?? 0)} days`}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

type UpdatesListProps = {
  updates: ProgressUpdate[];
  loading: boolean;
  likedPosts: Record<string, boolean>;
  onToggleLike: (updateId: string) => void;
};

function UpdatesList({
  updates,
  loading,
  likedPosts,
  onToggleLike,
}: UpdatesListProps) {
  if (loading && updates.length === 0) {
    return (
      <View className="items-center rounded-3xl border border-white/70 bg-white p-5">
        <ActivityIndicator size="small" color="#2563eb" />
        <Text className="mt-2 text-sm text-slate-500">Loading updates...</Text>
      </View>
    );
  }

  return (
    <View className="rounded-3xl border border-white/70 bg-white p-5">
      <View className="mb-4 flex-row items-center justify-between">
        <Text className="text-lg font-semibold text-slate-900">
          Recent updates
        </Text>
        <View className="rounded-full bg-slate-100 px-3 py-1">
          <Text className="text-xs font-semibold text-slate-600">
            {updates.length} posts
          </Text>
        </View>
      </View>

      <View className="gap-4">
        {updates.map((update) => (
          <UpdateCard
            key={update.id}
            update={update}
            isLiked={likedPosts[update.id] ?? false}
            onToggleLike={() => onToggleLike(update.id)}
          />
        ))}
      </View>
    </View>
  );
}

type UpdateCardProps = {
  update: ProgressUpdate;
  isLiked: boolean;
  onToggleLike: () => void;
};

function UpdateCard({ update, isLiked, onToggleLike }: UpdateCardProps) {
  const formattedDateTime = update.createdAt?.toDate
    ? new Date(update.createdAt.toDate()).toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
      })
    : "";

  return (
    <View className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
      <View className="flex-row items-center gap-3">
        <View className="h-10 w-10 items-center justify-center rounded-full bg-[#eff4ff]">
          <Text className="text-sm">{"👤"}</Text>
        </View>
        <View className="flex-1">
          <Text className="text-sm font-semibold text-slate-900">
            {update.userSnapshot.firstName ?? update.userSnapshot.username}
          </Text>
          <Text className="text-xs text-slate-500">
            Day {update.dayNumber} · {formattedDateTime}
          </Text>
        </View>
        <View className="rounded-full bg-slate-200 px-2 py-0.5">
          <Text className="text-xs font-medium capitalize text-slate-600">
            {update.type}
          </Text>
        </View>
      </View>

      <Text className="mt-3 text-sm leading-5 text-slate-700">
        {update.content}
      </Text>

      {update.mediaUrls && update.mediaUrls.length > 0 ? (
        <Image
          source={{ uri: update.mediaUrls[0] }}
          className="mt-3 h-40 w-full rounded-xl"
          resizeMode="cover"
        />
      ) : null}

      <View className="mt-3 flex-row items-center gap-4">
        <Pressable
          onPress={onToggleLike}
          className="flex-row items-center gap-1.5"
        >
          <Icon
            as={Heart}
            size={16}
            className={isLiked ? "text-rose-500" : "text-slate-400"}
          />
          <Text
            className={`text-xs font-medium ${
              isLiked ? "text-rose-500" : "text-slate-500"
            }`}
          >
            {update.likesCount + (isLiked ? 1 : 0)}
          </Text>
        </Pressable>

        <View className="flex-row items-center gap-1.5">
          <Icon as={MessageCircle} size={16} className="text-slate-400" />
          <Text className="text-xs font-medium text-slate-500">
            {update.commentsCount}
          </Text>
        </View>
      </View>
    </View>
  );
}
