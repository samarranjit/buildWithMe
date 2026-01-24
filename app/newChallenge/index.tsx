import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { router } from "expo-router";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function NewChallengeScreen() {
  return (
    <SafeAreaView className="flex-1 bg-[#f5f7fb]">
      <View className="flex-1 items-center justify-center gap-4 px-6">
        <Text className="text-center text-2xl font-bold text-[#0f172a]">
          Coming soon
        </Text>
        <Text className="text-center text-base text-[#475467]">
          This space will host advanced challenge launch tools. For now, tap
          below to head into the creation flow.
        </Text>
        <Button
          className="mt-2 h-12 w-full max-w-sm rounded-2xl bg-[#2563eb]"
          onPress={() => router.push("/createChallenge")}
        >
          <Text className="text-base font-semibold text-white">
            Create a challenge
          </Text>
        </Button>
      </View>
    </SafeAreaView>
  );
}
