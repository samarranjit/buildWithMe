import {
    Alert,
    Pressable,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";

import { router } from "expo-router";
import { signOut } from "firebase/auth";
import { auth } from "../../lib/firebase";

const palette = {
  background: "#f5f7fb",
  card: "#ffffff",
  mutedCard: "#f4f5fb",
  accent: "#2563eb",
  accentSoft: "#dbeafe",
  text: "#0f172a",
  muted: "#475467",
  border: "#e4e7ec",
  neutralBorder: "#f1f3f9",
};

type Badge = {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  accent: string;
};

type Challenge = {
  id: string;
  title: string;
  cadence: string;
  progress: string;
  teammates: number;
  color: string;
  accent: string;
};

type QuickLink = {
  id: string;
  label: string;
  helper: string;
};

const badges: Badge[] = [
  {
    id: "streak-30",
    name: "30 Day Flame",
    description: "Completed a 30 day streak",
    icon: "🔥",
    color: "#fff8e1",
    accent: "#d97706",
  },
  {
    id: "mentor",
    name: "Community Host",
    description: "Facilitated 3 public challenges",
    icon: "🌍",
    color: "#e0f2ff",
    accent: "#0284c7",
  },
  {
    id: "maker",
    name: "Maker Mode",
    description: "Shared hardware builds for 14 days",
    icon: "🛠",
    color: "#f3e8ff",
    accent: "#9333ea",
  },
];

const ongoingChallenges: Challenge[] = [
  {
    id: "bw100",
    title: "Build in Public 100",
    cadence: "Daily log • Day 42/100",
    progress: "Streak: 12 days",
    teammates: 1843,
    color: "#e0f2ff",
    accent: "#0284c7",
  },
  {
    id: "movement",
    title: "Sunrise Movement",
    cadence: "Weekday check-in • Day 18/60",
    progress: "Streak: 5 days",
    teammates: 673,
    color: "#ecfccb",
    accent: "#65a30d",
  },
];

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

export default function ProfileScreen() {
  const handleSignOut = async () => {
    try {
      await signOut(auth);

      // replace so user can't go "back" into tabs
      router.replace("/auth");
      // or: router.replace("/auth/login");
    } catch (e: any) {
      Alert.alert("Sign out failed", e.message);
    }
  };
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarInitials}>SR</Text>
          </View>
          <Text style={styles.name}>Samar Ranjit</Text>
          <Text style={styles.username}>@buildwithsamar</Text>
          <Text style={styles.location}>Kathmandu, Nepal</Text>

          <View style={styles.actionsRow}>
            <Pressable style={styles.primaryAction}>
              <Text style={styles.primaryActionLabel}>Post update</Text>
            </Pressable>
            <Pressable style={styles.secondaryAction}>
              <Text style={styles.secondaryActionLabel}>Organize</Text>
            </Pressable>
          </View>

          <View style={styles.statsRow}>
            <View style={styles.statBlock}>
              <Text style={styles.statValue}>12</Text>
              <Text style={styles.statLabel}>Day streak</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statBlock}>
              <Text style={styles.statValue}>86</Text>
              <Text style={styles.statLabel}>Logs shared</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statBlock}>
              <Text style={styles.statValue}>5</Text>
              <Text style={styles.statLabel}>Badges won</Text>
            </View>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Badges</Text>
          <Pressable>
            <Text style={styles.link}>View all</Text>
          </Pressable>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.badgeRow}
        >
          {badges.map((badge) => (
            <View
              key={badge.id}
              style={[styles.badgeCard, { backgroundColor: badge.color }]}
            >
              <Text style={styles.badgeIcon}>{badge.icon}</Text>
              <Text style={[styles.badgeTitle, { color: badge.accent }]}>
                {badge.name}
              </Text>
              <Text style={styles.badgeDescription}>{badge.description}</Text>
            </View>
          ))}
        </ScrollView>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Ongoing challenges</Text>
          <Pressable>
            <Text style={styles.link}>Manage</Text>
          </Pressable>
        </View>
        <View style={styles.challengeList}>
          {ongoingChallenges.map((challenge) => (
            <View
              key={challenge.id}
              style={[
                styles.challengeCard,
                { backgroundColor: challenge.color },
              ]}
            >
              <Text
                style={[styles.challengeCadence, { color: challenge.accent }]}
              >
                {challenge.cadence}
              </Text>
              <Text style={styles.challengeTitle}>{challenge.title}</Text>
              <Text style={styles.challengeProgress}>{challenge.progress}</Text>
              <Text style={styles.challengeMeta}>
                {challenge.teammates.toLocaleString()} people building with you
              </Text>
              <View style={styles.challengeActions}>
                <Pressable style={styles.hollowButton}>
                  <Text style={styles.hollowLabel}>View log</Text>
                </Pressable>
                <Pressable style={styles.joinButton}>
                  <Text style={styles.joinLabel}>Share recap</Text>
                </Pressable>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Workspace</Text>
          <Text style={styles.sectionHint}>
            Keep your BuildWithMe space tidy
          </Text>
        </View>
        <View style={styles.quickLinks}>
          {quickLinks.map((link) => (
            <Pressable key={link.id} style={styles.quickRow}>
              <View>
                <Text style={styles.quickLabel}>{link.label}</Text>
                <Text style={styles.quickHelper}>{link.helper}</Text>
              </View>
              <Text style={styles.quickChevron}>›</Text>
            </Pressable>
          ))}
        </View>

        <View
          style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            gap: 12,
          }}
        >
          <Text style={{ fontSize: 22, fontWeight: "600" }}>Profile</Text>

          <Pressable
            onPress={handleSignOut}
            style={{ padding: 12, borderRadius: 10, backgroundColor: "black" }}
          >
            <Text style={{ color: "white", fontWeight: "600" }}>Sign out</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: palette.background,
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 48,
    paddingTop: 12,
    gap: 24,
  },
  profileCard: {
    backgroundColor: palette.card,
    borderRadius: 28,
    padding: 24,
    alignItems: "center",
    gap: 12,
    borderWidth: 1,
    borderColor: palette.border,
    shadowColor: "#d2dae7",
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
  },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: palette.mutedCard,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: palette.accentSoft,
  },
  avatarInitials: {
    color: palette.accent,
    fontSize: 32,
    fontWeight: "700",
  },
  name: {
    color: palette.text,
    fontSize: 24,
    fontWeight: "700",
  },
  username: {
    color: palette.muted,
    fontSize: 15,
  },
  location: {
    color: palette.muted,
    fontSize: 14,
  },
  actionsRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 8,
  },
  primaryAction: {
    flex: 1,
    backgroundColor: palette.accent,
    paddingVertical: 12,
    borderRadius: 18,
    alignItems: "center",
    shadowColor: palette.accent,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
  },
  primaryActionLabel: {
    color: "#ffffff",
    fontSize: 15,
    fontWeight: "700",
  },
  secondaryAction: {
    flex: 1,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: palette.border,
    paddingVertical: 12,
    alignItems: "center",
    backgroundColor: palette.card,
  },
  secondaryActionLabel: {
    color: palette.text,
    fontSize: 15,
    fontWeight: "600",
  },
  statsRow: {
    flexDirection: "row",
    marginTop: 12,
    paddingHorizontal: 12,
    alignItems: "center",
  },
  statBlock: {
    alignItems: "center",
    flex: 1,
    gap: 4,
  },
  statDivider: {
    width: 1,
    height: 32,
    backgroundColor: palette.border,
  },
  statValue: {
    color: palette.text,
    fontSize: 20,
    fontWeight: "700",
  },
  statLabel: {
    color: palette.muted,
    fontSize: 12,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionTitle: {
    color: palette.text,
    fontSize: 18,
    fontWeight: "600",
  },
  sectionHint: {
    color: palette.muted,
    fontSize: 13,
  },
  link: {
    color: palette.accent,
    fontSize: 14,
    fontWeight: "600",
  },
  badgeRow: {
    gap: 14,
  },
  badgeCard: {
    width: 200,
    borderRadius: 20,
    padding: 18,
    marginRight: 14,
    borderWidth: 1,
    borderColor: palette.border,
    gap: 6,
  },
  badgeIcon: {
    fontSize: 26,
  },
  badgeTitle: {
    fontSize: 17,
    fontWeight: "700",
  },
  badgeDescription: {
    color: palette.muted,
    fontSize: 14,
  },
  challengeList: {
    gap: 16,
  },
  challengeCard: {
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: palette.border,
    gap: 8,
  },
  challengeCadence: {
    fontSize: 13,
    fontWeight: "600",
  },
  challengeTitle: {
    color: palette.text,
    fontSize: 20,
    fontWeight: "700",
  },
  challengeProgress: {
    color: palette.text,
    fontSize: 14,
  },
  challengeMeta: {
    color: palette.muted,
    fontSize: 13,
  },
  challengeActions: {
    flexDirection: "row",
    gap: 12,
    marginTop: 4,
  },
  hollowButton: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: palette.border,
    paddingVertical: 10,
    alignItems: "center",
    backgroundColor: palette.card,
  },
  hollowLabel: {
    color: palette.text,
    fontSize: 14,
    fontWeight: "600",
  },
  joinButton: {
    flex: 1,
    borderRadius: 14,
    backgroundColor: palette.accent,
    paddingVertical: 10,
    alignItems: "center",
    shadowColor: palette.accent,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 12,
  },
  joinLabel: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "700",
  },
  quickLinks: {
    borderRadius: 24,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.card,
  },
  quickRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 18,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: palette.neutralBorder,
  },
  quickLabel: {
    color: palette.text,
    fontSize: 16,
    fontWeight: "600",
  },
  quickHelper: {
    color: palette.muted,
    fontSize: 13,
    marginTop: 2,
  },
  quickChevron: {
    color: palette.accent,
    fontSize: 24,
  },
});
