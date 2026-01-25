import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  useChallengeById,
  useChallenges,
  useJoinChallenge,
} from "@/hooks/useChallenges";
import { useUserAdditionalInfo } from "@/hooks/useUserAdditionalInfo";
import { useAuth } from "@/providers/AuthProvider";
import { ChallengeResult } from "@/types/exploreTypes";
import { router } from "expo-router";
import { useMemo, useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const palette = {
  background: "#f5f7fb",
  card: "#ffffff",
  mutedCard: "#f8fbff",
  accent: "#2563eb",
  accentSoft: "#dbeafe",
  text: "#0f172a",
  muted: "#475467",
  border: "#e4e7ec",
  subtleBorder: "#eef2f6",
};

type Category = {
  id: string;
  label: string;
};

type SortOption = {
  id: string;
  label: string;
};

type FirestoreChallenge = Partial<ChallengeResult> & {
  tags?: string[] | string;
};

const categories: Category[] = [
  { id: "all", label: "All" },
  { id: "coding", label: "Coding" },
  { id: "fitness", label: "Fitness" },
  { id: "writing", label: "Writing" },
  { id: "wellness", label: "Wellness" },
  { id: "maker", label: "Maker" },
];

const sortOptions: SortOption[] = [
  { id: "trending", label: "Trending" },
  { id: "newest", label: "Newest" },
  { id: "ending", label: "Ending Soon" },
];

// Fallback sample data (shown if Firestore is empty OR blocked)
const challengeResults: ChallengeResult[] = [];

export default function ExploreScreen() {
  const { user } = useAuth();
  const { data: userAdditionalData } = useUserAdditionalInfo(user?.uid || "");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(categories[0].id);
  const [selectedSort, setSelectedSort] = useState(sortOptions[0].id);
  const { challenges, loading, error } = useChallenges();
  const [selectedChallengeId, setSelectedChallengeId] = useState<string | null>(
    null,
  );
  const visibleChallenges = useMemo(() => {
    let filtered = challenges;

    if (selectedCategory !== "all") {
      filtered = filtered.filter((c) => c.category === selectedCategory);
    }

    if (searchQuery.trim().length > 0) {
      const q = searchQuery.trim().toLowerCase();
      filtered = filtered.filter(
        (c) =>
          c.title.toLowerCase().includes(q) ||
          c.host.toLowerCase().includes(q) ||
          c.region.toLowerCase().includes(q),
      );
    }

    const sorted = [...filtered];
    switch (selectedSort) {
      case "newest":
        sorted.sort((a, b) => a.createdDaysAgo - b.createdDaysAgo);
        break;
      case "ending":
        sorted.sort((a, b) => a.daysRemaining - b.daysRemaining);
        break;
      default:
        sorted.sort((a, b) => b.trendScore - a.trendScore);
    }

    return sorted;
  }, [challenges, searchQuery, selectedCategory, selectedSort]);

  const {
    challenge: selectedChallenge,
    loading: selectedLoading,
    error: selectedError,
  } = useChallengeById(selectedChallengeId || "");

  const { addMemberToChallenge, joining, joinError, joinSuccess } =
    useJoinChallenge(); // ✅ hook called at top-level

  async function handleJoin(challengeId: string) {
    try {
      await addMemberToChallenge({
        challengeId,
        memberId: user?.uid, // or whatever your member id is
      });
      Alert.alert(
        "Joined challenge",
        "You’re in! Check the challenge feed for daily prompts.",
        [{ text: "Dismiss", style: "default" }],
      );
    } catch (e) {
      console.log("Join failed", e);
      Alert.alert(
        "Join failed",
        joinError ?? "We couldn’t add you right now. Try again shortly.",
        [{ text: "Dismiss", style: "destructive" }],
      );
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.kicker}>Explore</Text>
          <Text style={styles.title}>
            Discover public builds from everywhere.
          </Text>
          <Text style={styles.subtitle}>
            Search challenges curated by the community and join one that matches
            the habit you want to build.
          </Text>
        </View>

        <View style={styles.searchCard}>
          <View style={styles.searchField}>
            <TextInput
              placeholder="Search by challenge, host, or city"
              placeholderTextColor="#98a2b3"
              value={searchQuery}
              onChangeText={setSearchQuery}
              style={styles.searchInput}
            />
          </View>
          <Pressable style={styles.filterChip}>
            <Text style={styles.filterLabel}>Filters</Text>
          </Pressable>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryRow}
        >
          {categories.map((category) => {
            const isActive = category.id === selectedCategory;
            return (
              <Pressable
                key={category.id}
                onPress={() => setSelectedCategory(category.id)}
                style={[
                  styles.categoryPill,
                  isActive && styles.categoryPillActive,
                ]}
              >
                <Text style={{ color: isActive ? "#ffffff" : palette.muted }}>
                  {category.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={styles.sortRow}>
          {sortOptions.map((option) => {
            const isActive = option.id === selectedSort;
            return (
              <Pressable
                key={option.id}
                onPress={() => setSelectedSort(option.id)}
                style={[styles.sortChip, isActive && styles.sortChipActive]}
              >
                <Text style={{ color: isActive ? "#ffffff" : palette.muted }}>
                  {option.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.resultMeta}>
          <Text style={styles.resultCount}>
            {visibleChallenges.length} challenges
          </Text>
          <Text style={styles.resultHint}>Updated live • Auto-translated</Text>
        </View>

        {/* {loading && (
          <View style={styles.alertBannerInfo}>
            <Text style={styles.alertTextInfo}>Loading from Firebase…</Text>
          </View>
        )}

        {!loading && error && (
          <View style={styles.alertBanner}>
            <Text style={styles.alertText}>
              {"Couldn't sync challenges from Firebase. Showing sample data."}
            </Text>
            <Text style={[styles.alertText, { marginTop: 6, fontSize: 12 }]}>
              {error}
            </Text>
          </View>
        )}

        {!loading && !error && remoteChallenges.length === 0 && (
          <View style={styles.alertBannerInfo}>
            <Text style={styles.alertTextInfo}>
              No Firestore challenges found yet. Showing sample data.
            </Text>
          </View>
        )} */}

        <View style={styles.cardStack}>
          {visibleChallenges.map((challenge) => (
            <View
              key={challenge.id}
              style={[
                styles.challengeCard,
                { backgroundColor: challenge.coverColor },
              ]}
            >
              <View style={styles.challengeCardTop}>
                <Text
                  style={[styles.challengeRegion, { color: challenge.accent }]}
                >
                  {challenge.region}
                </Text>
                <Text style={styles.challengeParticipants}>
                  {Number(challenge.participants || 0).toLocaleString()} people
                </Text>
              </View>

              <Text
                style={styles.challengeTitle}
                onPress={() =>
                  router.push({
                    pathname: "/challenge",
                    params: { id: challenge.id },
                  })
                }
              >
                {challenge.title}
              </Text>

              <Text style={styles.challengeHost}>
                Hosted by {challenge.host}
              </Text>

              {!!challenge.streakHighlight && (
                <Text style={styles.challengeStreak}>
                  {challenge.streakHighlight}
                </Text>
              )}

              <View style={styles.challengeTags}>
                {(Array.isArray(challenge.tags) ? challenge.tags : []).map(
                  (tag) => (
                    <View key={tag} style={styles.tagPill}>
                      <Text style={styles.tagPillLabel}>{tag}</Text>
                    </View>
                  ),
                )}
              </View>

              <View style={styles.challengeFooter}>
                <Text style={styles.challengeDuration}>
                  Ends in {challenge.daysRemaining} days
                </Text>

                <Dialog>
                  <DialogTrigger>
                    {/* <Pressable style={styles.joinButton}> */}
                    {/* <Button> */}
                    {/* Join */}
                    <Text
                      className="bg-[#3b82f6] disabled:opacity-50 px-4 py-2 w-20 text-center rounded text-white"
                      onPress={() => handleJoin(challenge.id)}
                      disabled={userAdditionalData?.Challenges?.includes(
                        challenge.id,
                      )}
                    >
                      {!joining &&
                      userAdditionalData?.Challenges?.includes(challenge.id)
                        ? "Joined"
                        : joining
                          ? "..."
                          : "Join"}
                    </Text>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>You are already Joined!</DialogTitle>
                      <DialogDescription>
                        <Text className="block mb-4">
                          You have already joined this ritual. You can go to the
                          challenge from your profile or by clicking the ritual
                          title and start posting your updates.
                        </Text>
                      </DialogDescription>
                      <DialogDescription>
                        <Text className="block mt-4 font-medium">
                          Leave a ritual? Sorry, we do not allow leaving
                          rituals. Learn More
                        </Text>{" "}
                      </DialogDescription>
                    </DialogHeader>
                  </DialogContent>
                </Dialog>
              </View>
            </View>
          ))}
        </View>

        {/* {!loading && visibleChallenges.length === 0 && (
          <View style={{ marginTop: 20, alignItems: "center" }}>
            <Text style={{ color: palette.muted }}>
              No challenges match your filters.
            </Text>
          </View>
        )} */}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: palette.background },
  content: { paddingHorizontal: 20, paddingBottom: 40, paddingTop: 12 },

  header: { gap: 10, marginBottom: 24 },
  kicker: {
    color: palette.accent,
    fontSize: 14,
    letterSpacing: 1,
    textTransform: "uppercase",
    fontWeight: "600",
  },
  title: {
    color: palette.text,
    fontSize: 30,
    fontWeight: "700",
    lineHeight: 34,
  },
  subtitle: { color: palette.muted, fontSize: 16, lineHeight: 22 },

  searchCard: {
    backgroundColor: palette.card,
    borderRadius: 24,
    padding: 18,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderWidth: 1,
    borderColor: palette.border,
    shadowColor: "#cbd5f5",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.12,
    shadowRadius: 18,
  },
  searchField: {
    flex: 1,
    backgroundColor: palette.mutedCard,
    borderRadius: 18,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: palette.subtleBorder,
  },
  searchInput: { color: palette.text, fontSize: 15 },

  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.accentSoft,
  },
  filterLabel: { color: palette.accent, fontSize: 14, fontWeight: "600" },

  categoryRow: { marginTop: 20, gap: 12 },
  categoryPill: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.card,
  },
  categoryPillActive: {
    backgroundColor: palette.accent,
    borderColor: palette.accent,
  },

  sortRow: { flexDirection: "row", gap: 10, marginTop: 24 },
  sortChip: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: palette.border,
    paddingVertical: 10,
    alignItems: "center",
    backgroundColor: palette.card,
  },
  sortChipActive: {
    backgroundColor: palette.accent,
    borderColor: palette.accent,
  },

  resultMeta: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 24,
    alignItems: "center",
  },
  resultCount: { color: palette.text, fontSize: 15, fontWeight: "600" },
  resultHint: { color: palette.muted, fontSize: 13 },

  alertBanner: {
    backgroundColor: "#fee4e2",
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: "#fca5a5",
    marginTop: 16,
  },
  alertText: { color: "#b42318", fontSize: 13, textAlign: "center" },

  alertBannerInfo: {
    backgroundColor: "#e0f2fe",
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: "#7dd3fc",
    marginTop: 16,
  },
  alertTextInfo: { color: "#075985", fontSize: 13, textAlign: "center" },

  cardStack: { marginTop: 18, gap: 16 },
  challengeCard: {
    borderRadius: 28,
    padding: 20,
    borderWidth: 1,
    borderColor: palette.border,
    gap: 10,
  },
  challengeCardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  challengeRegion: { fontSize: 13, fontWeight: "600" },
  challengeParticipants: { color: palette.muted, fontSize: 13 },

  challengeTitle: { color: palette.text, fontSize: 22, fontWeight: "700" },
  challengeHost: { color: palette.muted, fontSize: 15 },
  challengeStreak: { color: palette.text, fontSize: 14, marginTop: 2 },

  challengeTags: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 4,
  },
  tagPill: {
    backgroundColor: palette.accentSoft,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  tagPillLabel: { color: palette.accent, fontSize: 13, fontWeight: "600" },

  challengeFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 6,
  },
  challengeDuration: { color: palette.muted, fontSize: 14 },
  joinButton: {
    backgroundColor: palette.accent,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 14,
    shadowColor: palette.accent,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 10,
  },
  joinLabel: { color: "#ffffff", fontSize: 15, fontWeight: "700" },
});
