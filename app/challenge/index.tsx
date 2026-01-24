import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import { seeIfMember, useChallengeById } from "@/hooks/useChallenges";
import { useAuth } from "@/providers/AuthProvider";
import { useLocalSearchParams } from "expo-router";
import {
  CalendarDays,
  Clock,
  Flame,
  LucideIcon,
  MapPin,
  Sparkles,
  Users,
} from "lucide-react-native";
import React, { ReactNode } from "react";
import { ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "../../components/ui/button";
const challengeDetails = {
  title: "Build Your Operating System",
  subtitle:
    "30 micro habits to design, build, and share your progress in public.",
  host: "Indie Founder Collective",
  region: "Remote • Async",
  cadence: "Daily check-ins",
  window: "Jan 12 → Feb 10",
};

const stats = [
  {
    icon: Users,
    label: "Builders live",
    value: "2,431",
    accent: "text-sky-400",
  },
  {
    icon: Flame,
    label: "Median streak",
    value: "18 days",
    accent: "text-orange-400",
  },
  {
    icon: Clock,
    label: "Daily focus",
    value: "23 min",
    accent: "text-emerald-400",
  },
  {
    icon: CalendarDays,
    label: "Week progress",
    value: "Week 3",
    accent: "text-violet-400",
  },
];

const rituals = [
  {
    title: "Ship one visible improvement",
    description:
      "Document a tangible change—UI tweak, refactor, or customer note.",
    time: "10 min",
  },
  {
    title: "Record a 60s loom update",
    description:
      "Share context, blockers, and what help you need from the squad.",
    time: "5 min",
  },
  {
    title: "Post your scoreboard",
    description: "Upload a screenshot or metric so others can cheer you on.",
    time: "3 min",
  },
];

const milestones = [
  {
    title: "Week 1 — Systems audit",
    detail: "Map current rituals, energy, and the assets you show publicly.",
  },
  {
    title: "Week 2 — Narrative clarity",
    detail:
      "Craft a clean build log template and commit to your daily channel.",
  },
  {
    title: "Week 3 — Signal boosting",
    detail:
      "Collaborate with another builder, swap feedback, and cross-promote.",
  },
];

const unlocks = [
  "Private templates for async stand-ups",
  "Weekly founder office hours and pairing sessions",
  "Showcase slot in the BuildWithMe feed",
];

type JoinButtonProps = {
  isMember: boolean;
  loading: boolean;
};

// function JoinButton({ isMember, loading }: JoinButtonProps) {
//   if (loading) {
//     return (
//       <View className="rounded-3xl border border-white/70 bg-white/80 p-5">
//         <Text className="text-sm text-slate-500">Checking membership...</Text>
//       </View>
//     );
//   }

//   return (
//     <View className="gap-4 rounded-3xl border border-white/80 bg-white p-5 shadow-sm shadow-black/5">
//       {!isMember ? (
//         <View>
//           <Text className="text-lg font-semibold text-slate-900">
//             Join to participate
//           </Text>
//           <Text className="mt-1 text-sm text-slate-600">
//             Become a member to share your progress and connect with other
//             builders.
//           </Text>
//           <Dialog>
//             <DialogTrigger asChild>
//               <Button className="mt-4 h-12 rounded-2xl bg-[#2563eb]">
//                 <Text className="text-base font-semibold text-white">
//                   Join the challenge
//                 </Text>
//               </Button>
//             </DialogTrigger>
//             <DialogContent className="gap-5 bg-white">
//               <DialogHeader>
//                 <DialogTitle className="text-left text-2xl font-semibold text-slate-900">
//                   Send a public commitment
//                 </DialogTitle>
//                 <DialogDescription className="text-left text-slate-600">
//                   We will create your first entry and notify the host community
//                   so they can welcome you in.
//                 </DialogDescription>
//               </DialogHeader>
//               <DialogFooter className="gap-3">
//                 <Button
//                   variant="secondary"
//                   className="h-11 rounded-2xl bg-slate-100"
//                 >
//                   <Text className="text-sm font-semibold text-slate-700">
//                     Maybe later
//                   </Text>
//                 </Button>
//                 <Button className="h-11 flex-1 rounded-2xl bg-[#2563eb]">
//                   <Text className="text-sm font-semibold text-white">
//                     Share pledge
//                   </Text>
//                 </Button>
//               </DialogFooter>
//             </DialogContent>
//           </Dialog>
//         </View>
//       ) : (
//         <View>
//           <Text className="text-lg font-semibold text-slate-900">
//             Share your progress
//           </Text>
//           <View className="mt-4 gap-3 rounded-2xl border border-slate-200 bg-slate-50/50 p-4">
//             <View className="rounded-xl border border-slate-200 bg-white px-4 py-3">
//               <Text className="text-xs uppercase tracking-[0.3em] text-slate-500">
//                 What's on your mind?
//               </Text>
//             </View>
//             <View className="flex-row gap-2">
//               <View className="flex-1 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white py-3">
//                 <Text className="text-xs font-semibold text-slate-600">
//                   + Add image
//                 </Text>
//               </View>
//             </View>
//             <Button className="h-11 rounded-2xl bg-[#2563eb]">
//               <Text className="text-sm font-semibold text-white">
//                 Publish post
//               </Text>
//             </Button>
//           </View>
//         </View>
//       )}
//     </View>
//   );
// }

export default function ChallengeScreen() {
  const { user, initializing } = useAuth();
  // console.log("Current user:", user?.uid);
  const { id: challengeId } = useLocalSearchParams<{ id?: string }>();
  //   console.log("Challenge ID from params:", challengeId);
  const { challenge, loading, error } = useChallengeById(challengeId || "");
  const { checkMembership, membershipLoading, membershipError } = seeIfMember(
    challengeId || "",
    user?.uid || "",
  );

  return (
    <SafeAreaView className="flex-1 bg-[#f5f7fb]">
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {loading && (
          <View className="flex-1 items-center justify-center p-10">
            <Text className="text-base text-slate-600">Loading...</Text>
          </View>
        )}
        {loading == false && challenge && (
          <View className="gap-6 px-5 pb-16 pt-6">
            <View className="rounded-3xl bg-[#0f172a] p-6">
              <Text className="text-xs font-semibold uppercase tracking-[0.4em] text-sky-200">
                Build spotlight
              </Text>
              <Text className="mt-3 text-3xl font-bold text-white">
                {challenge.title}
              </Text>
              <Text className="mt-2 text-base leading-6 text-slate-200">
                {challenge?.tagline}
              </Text>
              <View className="mt-6 flex-row flex-wrap gap-3">
                <Pill icon={MapPin} label={challenge.region} />
                <Pill
                  icon={CalendarDays}
                  label={new Date(
                    challenge?.startDate || "",
                  ).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "numeric",
                    day: "numeric",
                    timeZone: "UTC",
                  })}
                />
                <Pill icon={Clock} label={challengeDetails.cadence} />
              </View>

              {/* <JoinButton
                isMember={checkMembership}
                loading={membershipLoading}
              /> */}

              <View>
                {!initializing &&
                  !membershipLoading &&
                  (checkMembership ? (
                    <View>
                      <Text>You are a member</Text>
                    </View>
                  ) : (
                    <View>
                      <Text>You are not a member</Text>
                    </View>
                  ))}
              </View>

              <View className="mt-6 rounded-2xl bg-white/10 p-4">
                <Text className="text-sm uppercase tracking-[0.3em] text-slate-200">
                  Hosted by
                </Text>
                <Text className="mt-2 text-lg font-semibold text-white">
                  {challenge?.host ?? challengeDetails.host}
                </Text>
              </View>
            </View>

            <View className="gap-4 rounded-3xl border border-white/70 bg-white p-5">
              <View className="flex-row items-center justify-between">
                <Text className="text-lg font-semibold text-slate-900">
                  Signal board
                </Text>
                <View className="flex-row items-center gap-1 rounded-full bg-indigo-50 px-3 py-1">
                  <Icon as={Sparkles} size={16} className="text-indigo-500" />
                  <Text className="text-xs font-semibold text-indigo-500">
                    Live
                  </Text>
                </View>
              </View>

              <View className="gap-3">
                {Array.from({ length: 2 }).map((_, row) => (
                  <View key={row} className="flex-row gap-3">
                    {stats.slice(row * 2, row * 2 + 2).map((stat) => (
                      <View
                        key={stat.label}
                        className="flex-1 rounded-2xl border border-slate-100 bg-slate-50/60 p-4"
                      >
                        <Icon
                          as={stat.icon}
                          className={stat.accent}
                          size={18}
                        />
                        <Text className="mt-2 text-xs uppercase tracking-[0.3em] text-slate-500">
                          {stat.label}
                        </Text>
                        <Text className="mt-1 text-2xl font-semibold text-slate-900">
                          {stat.value}
                        </Text>
                      </View>
                    ))}
                  </View>
                ))}
              </View>
            </View>

            <SectionCard title="Daily ritual" badge="Consistency kit">
              <View className="gap-4">
                {rituals.map((ritual) => (
                  <View
                    key={ritual.title}
                    className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4"
                  >
                    <View className="flex-row items-center justify-between">
                      <Text className="text-base font-semibold text-slate-900">
                        {ritual.title}
                      </Text>
                      <View className="rounded-full bg-white/80 px-3 py-1">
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
            </SectionCard>

            {/* <SectionCard title="Milestone runway" badge="Week-by-week">
              <View className="gap-4">
                {milestones.map((milestone, index) => (
                  <View key={milestone.title} className="flex-row gap-3">
                    <View className="items-center">
                      <View className="rounded-full bg-indigo-100 p-2">
                        <Icon
                          as={CheckCircle2}
                          className="text-indigo-500"
                          size={18}
                        />
                      </View>
                      {index < milestones.length - 1 && (
                        <View className="w-px flex-1 self-center bg-slate-200" />
                      )}
                    </View>
                    <View className="flex-1 rounded-2xl border border-slate-100 bg-white p-4">
                      <Text className="text-base font-semibold text-slate-900">
                        {milestone.title}
                      </Text>
                      <Text className="mt-1 text-sm text-slate-600">
                        {milestone.detail}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            </SectionCard> */}

            <SectionCard title="What you unlock" badge="Member perks">
              <View className="gap-3">
                {unlocks.map((item) => (
                  <View
                    key={item}
                    className="flex-row items-center gap-3 rounded-2xl border border-slate-100 bg-white/70 px-4 py-3"
                  >
                    <View className="rounded-full bg-emerald-100 p-2">
                      <Icon
                        as={Sparkles}
                        className="text-emerald-500"
                        size={16}
                      />
                    </View>
                    <Text className="flex-1 text-sm text-slate-700">
                      {item}
                    </Text>
                  </View>
                ))}
              </View>
            </SectionCard>

            <View className="rounded-3xl border border-slate-100 bg-white p-5">
              <Text className="text-lg font-semibold text-slate-900">
                Ready to commit?
              </Text>
              <Text className="mt-1 text-sm text-slate-600">
                Join the build log and receive reminders plus feedback nudges
                from the host team.
              </Text>

              <Dialog>
                <DialogTrigger asChild>
                  <Button className="mt-5 h-12 rounded-2xl bg-[#2563eb]">
                    <Text className="text-base font-semibold text-white">
                      Join this challenge
                    </Text>
                  </Button>
                </DialogTrigger>
                <DialogContent className="gap-5 bg-white">
                  <DialogHeader>
                    <DialogTitle className="text-left text-2xl font-semibold text-slate-900">
                      Send a public commitment
                    </DialogTitle>
                    <DialogDescription className="text-left text-slate-600">
                      We will create your first entry and notify the host
                      community so they can welcome you in.
                    </DialogDescription>
                  </DialogHeader>
                  <DialogFooter className="gap-3">
                    <Button
                      variant="secondary"
                      className="h-11 rounded-2xl bg-slate-100"
                    >
                      <Text className="text-sm font-semibold text-slate-700">
                        Maybe later
                      </Text>
                    </Button>
                    <Button className="h-11 flex-1 rounded-2xl bg-[#2563eb]">
                      <Text className="text-sm font-semibold text-white">
                        Share pledge
                      </Text>
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </View>
          </View>
        )}
        {error && (
          <View className="flex-1 items-center justify-center p-10">
            <Text className="text-base text-red-500">{error}</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

type PillProps = {
  icon: LucideIcon;
  label: string;
};

function Pill({ icon, label }: PillProps) {
  return (
    <View className="flex-row items-center gap-2 rounded-full bg-white/10 px-4 py-2">
      <Icon as={icon} size={16} className="text-white/90" />
      <Text className="text-xs font-medium uppercase tracking-[0.25em] text-white">
        {label}
      </Text>
    </View>
  );
}

type SectionCardProps = {
  title: string;
  badge: string;
  children: ReactNode;
};

function SectionCard({ title, badge, children }: SectionCardProps) {
  return (
    <View className="rounded-3xl border border-white/80 bg-white p-5 shadow-sm shadow-black/5">
      <View className="mb-4 flex-row items-center justify-between">
        <Text className="text-lg font-semibold text-slate-900">{title}</Text>
        <View className="rounded-full bg-slate-100 px-3 py-1">
          <Text className="text-xs font-semibold uppercase tracking-wide text-slate-600">
            {badge}
          </Text>
        </View>
      </View>
      {children}
    </View>
  );
}
