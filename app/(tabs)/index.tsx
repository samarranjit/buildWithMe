import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
const palette = {
  background: "#f5f7fb",
  card: "#ffffff",
  cardMuted: "#eef2ff",
  accent: "#2563eb",
  accentSoft: "#dbeafe",
  text: "#0f172a",
  muted: "#475467",
  border: "#e4e7ec",
  pillBg: "#f0f4ff",
  glow: "#ecfeff",
};

type Challenge = {
  id: string;
  title: string;
  duration: string;
  people: number;
  color: string;
  accent: string;
};

const featuredChallenges: Challenge[] = [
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

export default function HomeScreen() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.heroCard}>
          <View style={styles.heroCopy}>
            <Text style={styles.kicker}>BuildWithMe</Text>
            <Text style={styles.title}>Welcome Samar!</Text>
            <Text style={styles.subtitle}>
              The world is cheering for you to win! Keep going to maintain the
              streak and show the world that you are on it!
            </Text>
          </View>
          <View style={styles.streakRow}>
            <View style={[styles.streakPill, styles.streakPillHalf]}>
              <Text style={styles.pillLabel}>🔥 Active streak</Text>
              <Text style={styles.pillValue}>12 days</Text>
            </View>
            <View style={[styles.streakPill, styles.streakPillHalf]}>
              <Text style={styles.pillLabel}>⚡ Focus score</Text>
              <Text style={styles.pillValue}>87%</Text>
            </View>
          </View>
        </View>

        <View style={styles.ctaRow}>
          <Pressable style={styles.primaryCta}>
            <Text style={styles.primaryCtaLabel}>Start a challenge</Text>
          </Pressable>
          <Pressable style={styles.secondaryCta}>
            <Text style={styles.secondaryCtaLabel}>Explore</Text>
          </Pressable>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Featured challenges</Text>
            <Pressable>
              <Text style={styles.linkLabel}>See all</Text>
            </Pressable>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.challengeRow}
          >
            {featuredChallenges.map((item) => (
              <View
                key={item.id}
                style={[styles.challengeCard, { backgroundColor: item.color }]}
              >
                <Text style={[styles.challengeLabel, { color: item.accent }]}>
                  {item.duration}
                </Text>
                <Text style={styles.challengeTitle}>{item.title}</Text>
                <Text style={styles.challengeMeta}>
                  {item.people.toLocaleString()} builders inside
                </Text>
              </View>
            ))}
          </ScrollView>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Today’s prompt</Text>
            <Text style={styles.tag}>{dailyPrompt.tag}</Text>
          </View>
          <View style={styles.promptCard}>
            <Text style={styles.promptTitle}>{dailyPrompt.title}</Text>
            <Text style={styles.promptBody}>{dailyPrompt.description}</Text>
            <Pressable style={styles.promptButton}>
              <Text style={styles.promptButtonLabel}>Post update</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
    // <SafeAreaView>
    //   <View className="flex-1 text-2xl items-center justify-center bg-red-200">
    //     <Text className="text-2xl font-bold text-blue-500">
    //       Welcome to Nativewind!{" "}
    //     </Text>
    //   </View>
    // </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: palette.background,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 32,
  },
  heroCard: {
    backgroundColor: palette.card,
    borderRadius: 28,
    padding: 24,
    marginTop: 8,
    gap: 20,
    borderWidth: 1,
    borderColor: palette.border,
    shadowColor: "#182230",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.08,
    shadowRadius: 24,
  },
  heroCopy: {
    gap: 10,
  },
  kicker: {
    color: palette.accent,
    fontSize: 14,
    letterSpacing: 1,
    textTransform: "uppercase",
    fontWeight: "600",
  },
  title: {
    color: palette.text,
    fontSize: 32,
    fontWeight: "700",
    lineHeight: 36,
  },
  subtitle: {
    color: palette.muted,
    fontSize: 16,
    lineHeight: 22,
  },
  streakRow: {
    flexDirection: "row",
    gap: 12,
  },
  streakPill: {
    backgroundColor: palette.pillBg,
    borderRadius: 24,
    padding: 16,
    borderWidth: 1,
    borderColor: palette.border,
  },
  streakPillHalf: {
    flex: 1,
  },
  pillLabel: {
    color: palette.accent,
    fontSize: 13,
    marginBottom: 4,
    fontWeight: "600",
  },
  pillValue: {
    color: palette.text,
    fontSize: 24,
    fontWeight: "700",
  },
  ctaRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 22,
  },
  primaryCta: {
    flex: 1,
    backgroundColor: palette.accent,
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: "center",
    shadowColor: palette.accent,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
  },
  primaryCtaLabel: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "700",
  },
  secondaryCta: {
    flex: 1,
    backgroundColor: palette.card,
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: "center",
    borderWidth: 1,
    borderColor: palette.border,
  },
  secondaryCtaLabel: {
    color: palette.text,
    fontSize: 16,
    fontWeight: "600",
  },
  section: {
    marginTop: 28,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionTitle: {
    color: palette.text,
    fontSize: 18,
    fontWeight: "600",
  },
  linkLabel: {
    color: palette.accent,
    fontSize: 14,
    fontWeight: "500",
  },
  challengeRow: {
    gap: 14,
  },
  challengeCard: {
    width: 220,
    borderRadius: 24,
    padding: 20,
    marginRight: 12,
  },
  challengeLabel: {
    fontSize: 13,
    fontWeight: "600",
  },
  challengeTitle: {
    color: palette.text,
    fontSize: 20,
    fontWeight: "700",
    marginTop: 8,
  },
  challengeMeta: {
    color: palette.muted,
    marginTop: 6,
    fontSize: 14,
  },
  tag: {
    color: palette.muted,
    fontSize: 14,
    fontWeight: "500",
  },
  promptCard: {
    backgroundColor: palette.card,
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: palette.border,
    gap: 10,
  },
  promptTitle: {
    color: palette.text,
    fontSize: 20,
    fontWeight: "700",
  },
  promptBody: {
    color: palette.muted,
    fontSize: 15,
    lineHeight: 22,
  },
  promptButton: {
    marginTop: 8,
    backgroundColor: palette.accent,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: "center",
  },
  promptButtonLabel: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "700",
  },
});
