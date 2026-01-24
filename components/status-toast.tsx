import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import { AlertCircle, CheckCircle } from "lucide-react-native";
import { Pressable, View } from "react-native";

export type FeedbackState = {
  message: string;
  tone: "success" | "error";
};

export type StatusToastProps = {
  feedback: FeedbackState | null;
  onDismiss: () => void;
  offsetTop?: number;
};

export function StatusToast({
  feedback,
  onDismiss,
  offsetTop = 80,
}: StatusToastProps) {
  if (!feedback) {
    return null;
  }

  const isSuccess = feedback.tone === "success";
  const containerClasses = isSuccess
    ? "border-[#86efac] bg-[#ecfdf3]"
    : "border-[#fecdd3] bg-[#fef2f2]";
  const textClasses = isSuccess ? "text-[#065f46]" : "text-[#881337]";
  const iconColor = isSuccess ? "text-[#16a34a]" : "text-[#be123c]";

  return (
    <Pressable
      onPress={onDismiss}
      className="absolute left-5 right-5 z-50"
      accessibilityRole="alert"
      style={{ top: offsetTop }}
    >
      <View
        className={`flex-row items-center gap-3 rounded-2xl border px-4 py-3 shadow-lg shadow-black/10 ${containerClasses}`}
      >
        <Icon
          as={isSuccess ? CheckCircle : AlertCircle}
          size={18}
          className={iconColor}
        />
        <Text className={`flex-1 text-sm font-semibold ${textClasses}`}>
          {feedback.message}
        </Text>
        <Text className={`text-xs font-semibold uppercase ${textClasses}`}>
          Tap to dismiss
        </Text>
      </View>
    </Pressable>
  );
}
