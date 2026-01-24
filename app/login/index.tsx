import { StatusToast, type FeedbackState } from "@/components/status-toast";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import { useAuth } from "@/providers/AuthProvider";
import { router } from "expo-router";
import {
    ArrowRight,
    Chrome,
    Lock,
    Mail,
    type LucideIcon,
} from "lucide-react-native";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const socialButtons = [
  { id: "google", label: "Continue with Google", icon: Chrome },
  //   { id: "apple", label: "Continue with Apple", icon: Apple },
];

export default function Login() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);

  useEffect(() => {
    if (!feedback) {
      return;
    }
    const timeout = setTimeout(() => setFeedback(null), 4000);
    return () => clearTimeout(timeout);
  }, [feedback]);

  const showError = (message: string) =>
    setFeedback({ message, tone: "error" });
  const showSuccess = (message: string) =>
    setFeedback({ message, tone: "success" });

  const handleLogin = async () => {
    const trimmedEmail = email.trim();

    if (!trimmedEmail || !password.trim()) {
      showError("Enter both email and password to continue.");
      return;
    }

    setSubmitting(true);
    setFeedback(null);

    try {
      await login(trimmedEmail, password);
      showSuccess("Welcome back! Redirecting...");
      await new Promise((resolve) => setTimeout(resolve, 600));
      router.replace("/(tabs)");
    } catch (error: any) {
      const friendly = mapFirebaseError(error?.code);
      showError(friendly);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-[#f5f7fb]">
      <StatusToast
        feedback={feedback}
        onDismiss={() => setFeedback(null)}
        offsetTop={96}
      />
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="gap-8 px-5 pt-12">
          <View className="gap-3">
            <Text className="text-xs font-semibold uppercase tracking-[0.4em] text-[#2563eb]">
              Welcome back
            </Text>
            <Text className="text-4xl font-bold text-[#0f172a]">
              Log in to keep the streak alive.
            </Text>
            <Text className="text-base leading-6 text-[#475467]">
              Keep recording the tiny wins so the community can cheer you on.
              Your dashboard remembers every ritual.
            </Text>
          </View>

          <View className="gap-4 rounded-3xl border border-white/80 bg-white p-6 shadow-md shadow-[#dbeafe]/60">
            <FormField
              icon={Mail}
              placeholder="Email address"
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={setEmail}
            />
            <FormField
              icon={Lock}
              placeholder="Password"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />

            <View className="flex-row items-center justify-between">
              <Pressable
                className="flex-row items-center gap-2"
                onPress={() => setRememberMe((prev) => !prev)}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: rememberMe }}
              >
                <View
                  className={`h-4 w-4 rounded border ${
                    rememberMe
                      ? "border-[#2563eb] bg-[#2563eb]"
                      : "border-[#d0d5dd]"
                  }`}
                />
                <Text className="text-sm text-[#475467]">Remember me</Text>
              </Pressable>
              <Text className="text-sm font-semibold text-[#2563eb]">
                Forgot password?
              </Text>
            </View>

            <Button
              className="mt-2 h-12 rounded-2xl bg-[#2563eb]"
              onPress={handleLogin}
              disabled={submitting}
            >
              <View className="flex-row items-center justify-center gap-2">
                <Text className="text-base font-semibold text-white">
                  {submitting ? "Signing in..." : "Continue"}
                </Text>
                <Icon as={ArrowRight} size={16} className="text-white" />
              </View>
            </Button>
          </View>

          <View className="items-center gap-4">
            <View className="flex-row items-center gap-4">
              <View className="h-px w-16 bg-[#dfe4f5]" />
              <Text className="text-xs font-semibold uppercase tracking-[0.3em] text-[#475467]">
                Or continue with
              </Text>
              <View className="h-px w-16 bg-[#dfe4f5]" />
            </View>
            <View className="w-full gap-3">
              {socialButtons.map((button) => (
                <Button
                  key={button.id}
                  variant="outline"
                  className="h-12 rounded-2xl border border-[#dfe4f5] bg-white"
                >
                  <View className="flex-row items-center justify-center gap-3">
                    <Icon
                      as={button.icon}
                      size={18}
                      className="text-[#0f172a]"
                    />
                    <Text className="text-base font-semibold text-[#0f172a]">
                      {button.label}
                    </Text>
                  </View>
                </Button>
              ))}
            </View>
          </View>

          <View className="items-center gap-1">
            <Text className="text-sm text-[#475467]">Need an account?</Text>
            <Text
              className="text-sm font-semibold text-[#2563eb]"
              onPress={() => router.push("/signup")}
            >
              Create one
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

type FormFieldProps = {
  icon: LucideIcon;
  placeholder: string;
  secureTextEntry?: boolean;
  keyboardType?: "default" | "email-address";
  autoCapitalize?: "none" | "sentences" | "words" | "characters";
  value: string;
  onChangeText: (text: string) => void;
};

function FormField({
  icon,
  placeholder,
  secureTextEntry,
  keyboardType,
  autoCapitalize,
  value,
  onChangeText,
}: FormFieldProps) {
  return (
    <View className="flex-row items-center gap-3 rounded-2xl border border-[#e4e7ec] bg-[#f8f9ff] px-4 py-3">
      <Icon as={icon} size={16} className="text-[#2563eb]" />
      <TextInput
        placeholder={placeholder}
        placeholderTextColor="#98a2b3"
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        value={value}
        onChangeText={onChangeText}
        className="flex-1 text-base text-[#0f172a]"
      />
    </View>
  );
}

function mapFirebaseError(code?: string): string {
  switch (code) {
    case "auth/user-not-found":
      return "We couldn't find an account with that email.";
    case "auth/wrong-password":
    case "auth/invalid-credential":
      return "That password doesn't match this account.";
    case "auth/too-many-requests":
      return "Too many attempts. Please wait and try again.";
    default:
      return "Unable to log in right now. Try again in a moment.";
  }
}
