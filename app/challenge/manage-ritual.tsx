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
import { useChallengeById } from "@/hooks/useChallenges";
import { useProgressUpdates } from "@/hooks/useProgressUpdates";
import { useUserAdditionalInfo } from "@/hooks/useUserAdditionalInfo";
import { db } from "@/lib/firebase";
import { useAuth } from "@/providers/AuthProvider";
import { ProgressUpdate } from "@/types/progressTypes";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
    arrayRemove,
    arrayUnion,
    collection,
    doc,
    getDocs,
    limit,
    query,
    updateDoc,
    where,
} from "firebase/firestore";
import { ArrowLeft, Check, Loader2, Plus, Users, X } from "lucide-react-native";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Pressable,
    ScrollView,
    TextInput,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ManageRitualScreen() {
  const { user, initializing } = useAuth();
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();
  const challengeId = params.id ?? "";

  const { challenge, loading, error } = useChallengeById(challengeId);
  const { updates, loading: updatesLoading } = useProgressUpdates(challengeId);

  const [titleDraft, setTitleDraft] = useState("");
  const [ritualDraft, setRitualDraft] = useState<string[]>([]);
  const [newStep, setNewStep] = useState("");
  const [members, setMembers] = useState<string[]>([]);
  const [memberUsernameInput, setMemberUsernameInput] = useState("");
  const [removeUsernameInput, setRemoveUsernameInput] = useState("");
  const [savingTitle, setSavingTitle] = useState(false);
  const [savingRitual, setSavingRitual] = useState(false);
  const [memberActionLoading, setMemberActionLoading] = useState(false);
  const [memberActionMessage, setMemberActionMessage] = useState<string | null>(
    null,
  );
  const [rosterDialogOpen, setRosterDialogOpen] = useState(false);
  const [updatesDialogOpen, setUpdatesDialogOpen] = useState(false);

  useEffect(() => {
    if (!challenge) return;
    setTitleDraft(challenge.title ?? "");
    setRitualDraft(challenge.ritualSteps ?? []);
    setMembers(
      (challenge.Members ?? []).filter(
        (memberId): memberId is string =>
          typeof memberId === "string" && memberId.trim().length > 0,
      ),
    );
  }, [challenge]);

  const isCreator = Boolean(
    user?.uid && challenge?.creatorId && user.uid === challenge.creatorId,
  );

  const isBusy = initializing || loading;

  const handleBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/challenge");
    }
  }, [router]);

  const handleSaveTitle = useCallback(async () => {
    if (!challengeId) return;
    const trimmed = titleDraft.trim();
    if (!trimmed) {
      Alert.alert("Missing title", "Please provide a challenge title.");
      return;
    }
    try {
      setSavingTitle(true);
      await updateDoc(doc(db, "Challenges", challengeId), {
        title: trimmed,
      });
      Alert.alert("Updated", "Challenge title saved.");
    } catch (err) {
      console.error("Failed to save title", err);
      Alert.alert("Error", "Unable to update the title right now.");
    } finally {
      setSavingTitle(false);
    }
  }, [challengeId, titleDraft]);

  const handleCreateFreshRitual = useCallback(() => {
    setRitualDraft(["Outline the day", "Build", "Share learnings"]);
  }, []);

  const handleSaveRitual = useCallback(async () => {
    if (!challengeId) return;
    const cleaned = ritualDraft.map((step) => step.trim()).filter(Boolean);
    if (!cleaned.length) {
      Alert.alert("Need at least one step", "Add a ritual step before saving.");
      return;
    }

    try {
      setSavingRitual(true);
      await updateDoc(doc(db, "Challenges", challengeId), {
        ritualSteps: cleaned,
      });
      setRitualDraft(cleaned);
      Alert.alert("Ritual updated", "Your ritual steps are live.");
    } catch (err) {
      console.error("Failed to update ritual", err);
      Alert.alert("Error", "Could not update the ritual. Try again.");
    } finally {
      setSavingRitual(false);
    }
  }, [challengeId, ritualDraft]);

  const handleAddStep = useCallback(() => {
    const trimmed = newStep.trim();
    if (!trimmed) return;
    setRitualDraft((prev) => [...prev, trimmed]);
    setNewStep("");
  }, [newStep]);

  const handleEditStep = useCallback((index: number, value: string) => {
    setRitualDraft((prev) => {
      const next = [...prev];
      next[index] = value;
      return next;
    });
  }, []);

  const handleRemoveStep = useCallback((index: number) => {
    setRitualDraft((prev) => prev.filter((_, idx) => idx !== index));
  }, []);

  const findUserByUsername = useCallback(async (username: string) => {
    const trimmed = username.trim();
    if (!trimmed) return null;
    const normalized = trimmed.toLowerCase();
    const usersRef = collection(db, "Users");

    const attempts = [
      query(usersRef, where("username", "==", trimmed), limit(1)),
      query(usersRef, where("username", "==", normalized), limit(1)),
      query(usersRef, where("usernameLowercase", "==", normalized), limit(1)),
    ];

    for (const attempt of attempts) {
      try {
        const snapshot = await getDocs(attempt);
        if (!snapshot.empty) {
          const docSnap = snapshot.docs[0];
          return { id: docSnap.id, data: docSnap.data() };
        }
      } catch (err) {
        console.error("Username lookup failed", err);
      }
    }
    return null;
  }, []);

  const addMemberById = useCallback(
    async (memberId: string) => {
      if (!challengeId) return;
      await updateDoc(doc(db, "Challenges", challengeId), {
        Members: arrayUnion(memberId),
      });
      await updateDoc(doc(db, "Users", memberId), {
        Challenges: arrayUnion(challengeId),
      });
      setMembers((prev) =>
        prev.includes(memberId) ? prev : [...prev, memberId],
      );
    },
    [challengeId],
  );

  const removeMemberById = useCallback(
    async (memberId: string) => {
      if (!challengeId) return;
      await updateDoc(doc(db, "Challenges", challengeId), {
        Members: arrayRemove(memberId),
      });
      await updateDoc(doc(db, "Users", memberId), {
        Challenges: arrayRemove(challengeId),
      });
      setMembers((prev) => prev.filter((id) => id !== memberId));
    },
    [challengeId],
  );

  const handleMemberAction = useCallback(
    async (mode: "add" | "remove") => {
      const targetUsername =
        mode === "add" ? memberUsernameInput : removeUsernameInput;
      const trimmed = targetUsername.trim();
      if (!trimmed) {
        Alert.alert("Missing username", "Provide a username first.");
        return;
      }

      try {
        setMemberActionLoading(true);
        setMemberActionMessage(null);
        const result = await findUserByUsername(trimmed);
        if (!result) {
          Alert.alert("User not found", "No builder matches that username.");
          return;
        }

        if (mode === "add") {
          await addMemberById(result.id);
          setMemberUsernameInput("");
          setMemberActionMessage(`Added @${trimmed}`);
        } else {
          await removeMemberById(result.id);
          setRemoveUsernameInput("");
          setMemberActionMessage(`Removed @${trimmed}`);
        }
      } catch (err) {
        console.error("Member action failed", err);
        Alert.alert("Error", "Unable to update members right now.");
      } finally {
        setMemberActionLoading(false);
      }
    },
    [
      addMemberById,
      findUserByUsername,
      memberUsernameInput,
      removeUsernameInput,
      removeMemberById,
    ],
  );

  const memberCards = useMemo(() => members ?? [], [members]);

  if (isBusy) {
    return <BlockingState label="Loading challenge..." />;
  }

  if (!challengeId) {
    return <BlockingState label="Challenge not specified." />;
  }

  if (error || !challenge) {
    return <BlockingState label={error ?? "Challenge not found."} />;
  }

  if (!isCreator) {
    return (
      <SafeAreaView className="flex-1 bg-[#f5f7fb]">
        <View className="flex-1 items-center justify-center px-6">
          <Text className="text-center text-lg font-semibold text-slate-900">
            You need host privileges to manage this ritual.
          </Text>
          <Button onPress={handleBack} className="mt-6 h-12 w-40 bg-[#0f172a]">
            <Text className="text-base font-semibold text-white">Go back</Text>
          </Button>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-[#f5f7fb]">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 80 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="px-5 pt-6">
          <View className="flex-row items-center gap-3">
            <Pressable
              onPress={handleBack}
              className="h-11 w-11 items-center justify-center rounded-full bg-white shadow-sm"
            >
              <Icon as={ArrowLeft} size={18} className="text-slate-700" />
            </Pressable>
            <View className="flex-1">
              <Text className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-500">
                Ritual Control
              </Text>
              <Text className="text-2xl font-bold text-slate-900">
                {challenge.title}
              </Text>
            </View>
          </View>

          <View className="mt-6 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <Text className="text-sm text-slate-600">
              Update the ritual, manage members by username, and audit progress
              reports from everyone enrolled in this challenge.
            </Text>
          </View>

          <View className="mt-6 gap-5">
            <SectionCard
              title="Challenge title"
              description="Rename the ritual to reflect its latest mission."
            >
              <TextInput
                value={titleDraft}
                onChangeText={setTitleDraft}
                placeholder="Enter a new challenge title"
                placeholderTextColor="#94a3b8"
                className="mt-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-base text-slate-900"
              />
              <Button
                className="mt-4 h-12 rounded-2xl bg-[#0f172a]"
                disabled={savingTitle}
                onPress={handleSaveTitle}
              >
                {savingTitle ? (
                  <ActivityIndicator color="#ffffff" />
                ) : (
                  <Text className="text-base font-semibold text-white">
                    Save title
                  </Text>
                )}
              </Button>
            </SectionCard>

            <SectionCard
              title="Ritual blueprint"
              description="Create, edit, or reset the daily flow for your builders."
            >
              {ritualDraft.length === 0 ? (
                <View className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4">
                  <Text className="text-sm text-slate-600">
                    No ritual steps yet. Use the actions below to craft one.
                  </Text>
                </View>
              ) : (
                <View className="gap-3">
                  {ritualDraft.map((step, index) => (
                    <View
                      key={`step-${index}`}
                      className="flex-row items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm"
                    >
                      <Text className="text-sm font-semibold text-slate-500">
                        {index + 1}
                      </Text>
                      <TextInput
                        value={step}
                        onChangeText={(value) => handleEditStep(index, value)}
                        placeholder={`Ritual step ${index + 1}`}
                        placeholderTextColor="#94a3b8"
                        className="flex-1 text-base text-slate-900"
                      />
                      <Pressable
                        onPress={() => handleRemoveStep(index)}
                        className="rounded-full bg-slate-100 p-2"
                      >
                        <Icon as={X} size={16} className="text-slate-500" />
                      </Pressable>
                    </View>
                  ))}
                </View>
              )}

              <View className="mt-4 flex-row items-center gap-3">
                <TextInput
                  value={newStep}
                  onChangeText={setNewStep}
                  placeholder="Add a new ritual step"
                  placeholderTextColor="#94a3b8"
                  className="flex-1 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-900"
                />
                <Pressable
                  onPress={handleAddStep}
                  className="h-12 w-12 items-center justify-center rounded-2xl bg-[#0f172a]"
                >
                  <Icon as={Plus} size={18} className="text-white" />
                </Pressable>
              </View>

              <View className="mt-4 flex-row flex-wrap gap-3">
                <Pressable
                  onPress={handleCreateFreshRitual}
                  className="flex-1 min-w-[160px] items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"
                >
                  <Text className="text-sm font-semibold text-slate-700">
                    Create fresh ritual
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => setRitualDraft([])}
                  className="flex-1 min-w-[160px] items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"
                >
                  <Text className="text-sm font-semibold text-slate-700">
                    Clear steps
                  </Text>
                </Pressable>
              </View>

              <Button
                className="mt-4 h-12 rounded-2xl bg-[#0f172a]"
                disabled={savingRitual}
                onPress={handleSaveRitual}
              >
                {savingRitual ? (
                  <ActivityIndicator color="#ffffff" />
                ) : (
                  <Text className="text-base font-semibold text-white">
                    Save ritual
                  </Text>
                )}
              </Button>
            </SectionCard>

            <SectionCard
              title="Member access"
              description="Add or remove builders using their username, then review the roster."
            >
              <View className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <View className="flex-row items-center gap-2">
                  <Icon as={Users} size={18} className="text-slate-600" />
                  <Text className="text-sm font-semibold text-slate-900">
                    {memberCards.length} builders enrolled
                  </Text>
                </View>
                <Text className="mt-2 text-xs text-slate-600">
                  Open the roster manager to invite or remove members without
                  leaving this flow.
                </Text>
              </View>
              <Button
                className="h-12 rounded-2xl bg-[#0f172a]"
                onPress={() => setRosterDialogOpen(true)}
              >
                <Text className="text-base font-semibold text-white">
                  Manage roster
                </Text>
              </Button>
            </SectionCard>

            <SectionCard
              title="Challenge updates"
              description="Keep tabs on what members are shipping."
            >
              <View className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <Text className="text-sm font-semibold text-slate-900">
                  {updates.length} posts logged
                </Text>
                <Text className="mt-1 text-xs text-slate-600">
                  Launch the updates monitor to audit activity with full
                  scrollback.
                </Text>
              </View>
              <Button
                className="h-12 rounded-2xl bg-[#0f172a]"
                onPress={() => setUpdatesDialogOpen(true)}
              >
                <Text className="text-base font-semibold text-white">
                  Review updates
                </Text>
              </Button>
            </SectionCard>
          </View>
        </View>
      </ScrollView>
      <RosterManagerDialog
        open={rosterDialogOpen}
        onOpenChange={setRosterDialogOpen}
        memberUsernameInput={memberUsernameInput}
        onChangeMemberUsername={setMemberUsernameInput}
        removeUsernameInput={removeUsernameInput}
        onChangeRemoveUsername={setRemoveUsernameInput}
        memberActionLoading={memberActionLoading}
        memberActionMessage={memberActionMessage}
        onAddMember={() => handleMemberAction("add")}
        onRemoveMemberUsername={() => handleMemberAction("remove")}
        memberIds={memberCards}
        onRemoveMember={removeMemberById}
      />
      <UpdatesDialog
        open={updatesDialogOpen}
        onOpenChange={setUpdatesDialogOpen}
        updates={updates}
        loading={updatesLoading}
      />
    </SafeAreaView>
  );
}

function SectionCard({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <View className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <Text className="text-base font-semibold text-slate-900">{title}</Text>
      <Text className="mt-1 text-sm text-slate-500">{description}</Text>
      <View className="mt-4 gap-3">{children}</View>
    </View>
  );
}

function BlockingState({ label }: { label: string }) {
  return (
    <SafeAreaView className="flex-1 bg-[#f5f7fb]">
      <View className="flex-1 items-center justify-center gap-3 px-6">
        <ActivityIndicator size="large" color="#0f172a" />
        <Text className="text-center text-sm text-slate-600">{label}</Text>
      </View>
    </SafeAreaView>
  );
}

function MemberManageRow({
  memberId,
  onRemove,
  disabled,
}: {
  memberId: string;
  onRemove: (memberId: string) => Promise<void>;
  disabled: boolean;
}) {
  const { data, loading } = useUserAdditionalInfo(memberId);
  const initials = useMemo(() => {
    const source =
      [data?.firstName, data?.lastName].filter(Boolean).join(" ") ||
      data?.username ||
      memberId;
    return source
      .split(" ")
      .filter(Boolean)
      .map((segment) => segment[0]?.toUpperCase())
      .join("")
      .slice(0, 2);
  }, [data?.firstName, data?.lastName, data?.username, memberId]);

  return (
    <View className="flex-row items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3">
      <View className="h-10 w-10 items-center justify-center rounded-full bg-[#0f172a]">
        <Text className="text-sm font-semibold text-white">
          {loading ? "" : initials || "BU"}
        </Text>
      </View>
      <View className="flex-1">
        <Text className="text-sm font-semibold text-slate-900">
          {loading
            ? "Loading..."
            : data?.username
              ? `@${data.username}`
              : memberId}
        </Text>
        <Text className="text-xs text-slate-500">
          {loading ? "Fetching badge" : (data?.tag ?? "Remote")}
        </Text>
      </View>
      <Pressable
        disabled={disabled}
        onPress={() => onRemove(memberId)}
        className="flex-row items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5"
      >
        <Icon as={X} size={14} className="text-slate-600" />
        <Text className="text-xs font-semibold text-slate-700">Remove</Text>
      </Pressable>
    </View>
  );
}

type RosterManagerDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  memberUsernameInput: string;
  onChangeMemberUsername: (value: string) => void;
  removeUsernameInput: string;
  onChangeRemoveUsername: (value: string) => void;
  memberActionLoading: boolean;
  memberActionMessage: string | null;
  onAddMember: () => void;
  onRemoveMemberUsername: () => void;
  memberIds: string[];
  onRemoveMember: (memberId: string) => Promise<void>;
};

function RosterManagerDialog({
  open,
  onOpenChange,
  memberUsernameInput,
  onChangeMemberUsername,
  removeUsernameInput,
  onChangeRemoveUsername,
  memberActionLoading,
  memberActionMessage,
  onAddMember,
  onRemoveMemberUsername,
  memberIds,
  onRemoveMember,
}: RosterManagerDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="h-[620px] w-full max-w-[calc(100%-1rem)] rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl shadow-slate-600/10 sm:w-[640px] sm:max-w-[640px]">
        <DialogHeader>
          <DialogTitle className="text-slate-900">Roster manager</DialogTitle>
          <DialogDescription className="text-slate-500">
            Add or remove builders, then audit the full member list without
            leaving this screen.
          </DialogDescription>
        </DialogHeader>

        <View className="mt-4 flex-1">
          <ScrollView
            className="flex-1"
            contentContainerStyle={{ paddingBottom: 12 }}
            showsVerticalScrollIndicator={false}
          >
            <View className="gap-5">
              <View>
                <Text className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-500">
                  Add member by username
                </Text>
                <View className="mt-2 flex-row items-center gap-3">
                  <TextInput
                    value={memberUsernameInput}
                    onChangeText={onChangeMemberUsername}
                    autoCapitalize="none"
                    placeholder="e.g. buildqueen"
                    placeholderTextColor="#94a3b8"
                    className="flex-1 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-900"
                  />
                  <Pressable
                    disabled={memberActionLoading}
                    onPress={onAddMember}
                    className="h-12 w-12 items-center justify-center rounded-2xl bg-[#0f172a]"
                  >
                    {memberActionLoading ? (
                      <Icon
                        as={Loader2}
                        size={18}
                        className="animate-spin text-white"
                      />
                    ) : (
                      <Icon as={Check} size={18} className="text-white" />
                    )}
                  </Pressable>
                </View>
              </View>

              <View>
                <Text className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-500">
                  Remove member by username
                </Text>
                <View className="mt-2 flex-row items-center gap-3">
                  <TextInput
                    value={removeUsernameInput}
                    onChangeText={onChangeRemoveUsername}
                    autoCapitalize="none"
                    placeholder="e.g. buildermax"
                    placeholderTextColor="#94a3b8"
                    className="flex-1 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-900"
                  />
                  <Pressable
                    disabled={memberActionLoading}
                    onPress={onRemoveMemberUsername}
                    className="h-12 w-12 items-center justify-center rounded-2xl bg-rose-500"
                  >
                    {memberActionLoading ? (
                      <Icon
                        as={Loader2}
                        size={18}
                        className="animate-spin text-white"
                      />
                    ) : (
                      <Icon as={X} size={18} className="text-white" />
                    )}
                  </Pressable>
                </View>
              </View>

              {memberActionMessage ? (
                <View className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3">
                  <Text className="text-xs font-semibold text-emerald-700">
                    {memberActionMessage}
                  </Text>
                </View>
              ) : null}

              <View className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <View className="mb-3 flex-row items-center gap-2">
                  <Icon as={Users} size={18} className="text-slate-600" />
                  <Text className="text-sm font-semibold text-slate-900">
                    Current roster ({memberIds.length})
                  </Text>
                </View>
                <View className="gap-3">
                  {memberIds.length === 0 ? (
                    <Text className="text-sm text-slate-600">
                      No builders enrolled yet.
                    </Text>
                  ) : (
                    memberIds.map((memberId) => (
                      <MemberManageRow
                        key={memberId}
                        memberId={memberId}
                        onRemove={onRemoveMember}
                        disabled={memberActionLoading}
                      />
                    ))
                  )}
                </View>
              </View>
            </View>
          </ScrollView>
        </View>
      </DialogContent>
    </Dialog>
  );
}

type UpdatesDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  updates: ProgressUpdate[];
  loading: boolean;
};

function UpdatesDialog({
  open,
  onOpenChange,
  updates,
  loading,
}: UpdatesDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="h-[620px] w-full max-w-[calc(100%-1rem)] rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl shadow-slate-600/10 sm:w-[640px] sm:max-w-[640px]">
        <DialogHeader>
          <DialogTitle className="text-slate-900">Updates monitor</DialogTitle>
          <DialogDescription className="text-slate-500">
            Scroll through every progress post shared in this challenge.
          </DialogDescription>
        </DialogHeader>

        <View className="mt-4 flex-1">
          <ScrollView
            className="flex-1"
            contentContainerStyle={{ paddingBottom: 12 }}
            showsVerticalScrollIndicator={false}
          >
            <UpdatesBoard updates={updates} loading={loading} />
          </ScrollView>
        </View>
      </DialogContent>
    </Dialog>
  );
}

function UpdatesBoard({
  updates,
  loading,
}: {
  updates: ProgressUpdate[];
  loading: boolean;
}) {
  if (loading) {
    return (
      <View className="items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-4">
        <ActivityIndicator size="small" color="#0f172a" />
        <Text className="text-xs text-slate-600">Loading updates...</Text>
      </View>
    );
  }

  if (updates.length === 0) {
    return (
      <View className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-4 py-6">
        <Text className="text-sm text-slate-600">
          No updates yet. Encourage your builders to share their progress.
        </Text>
      </View>
    );
  }

  return (
    <View className="gap-4">
      {updates.map((update) => (
        <View
          key={update.id}
          className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
        >
          <Text className="text-sm font-semibold text-slate-900">
            {update.userSnapshot.firstName ?? update.userSnapshot.username}
          </Text>
          <Text className="text-xs text-slate-500">
            Day {update.dayNumber} · {update.type}
          </Text>
          <Text className="mt-2 text-sm text-slate-700">{update.content}</Text>
        </View>
      ))}
    </View>
  );
}
