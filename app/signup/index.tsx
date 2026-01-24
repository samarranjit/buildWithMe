import { StatusToast, type FeedbackState } from "@/components/status-toast";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import { auth, db } from "@/lib/firebase";
import { router } from "expo-router";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import {
    ArrowRight,
    AtSign,
    Calendar,
    Chrome,
    Lock,
    Mail,
    MapPin,
    User,
    type LucideIcon,
} from "lucide-react-native";
import { useEffect, useState } from "react";
import { ScrollView, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const socialButtons = [
  { id: "google", label: "Continue with Google", icon: Chrome },
];

export default function Signup() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [birthday, setBirthday] = useState("");
  const [location, setLocation] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);

  useEffect(() => {
    if (!feedback) {
      return;
    }
    const timeout = setTimeout(() => setFeedback(null), 4500);
    return () => clearTimeout(timeout);
  }, [feedback]);

  const showError = (message: string) =>
    setFeedback({ message, tone: "error" });
  const showSuccess = (message: string) =>
    setFeedback({ message, tone: "success" });

  const handleSignup = async () => {
    const trimmedFirst = firstName.trim();
    const trimmedLast = lastName.trim();
    const trimmedUsername = username.trim();
    const trimmedEmail = email.trim();
    const trimmedBirthday = birthday.trim();
    const trimmedLocation = location.trim();

    if (
      !trimmedFirst ||
      !trimmedLast ||
      !trimmedUsername ||
      !trimmedEmail ||
      !password.trim() ||
      !confirmPassword.trim() ||
      !trimmedBirthday ||
      !trimmedLocation
    ) {
      showError("Please complete every field before continuing.");
      return;
    }

    if (/\s/.test(trimmedUsername)) {
      showError("Username cannot contain spaces.");
      return;
    }

    if (password !== confirmPassword) {
      showError("Passwords do not match.");
      return;
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmedBirthday)) {
      showError("Use YYYY-MM-DD format for your birthday.");
      return;
    }

    setSubmitting(true);
    setFeedback(null);

    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        trimmedEmail,
        password,
      );
      const displayName = `${trimmedFirst} ${trimmedLast}`.trim();
      if (displayName) {
        await updateProfile(userCredential.user, { displayName });
      }
      const now = new Date();
      const [isoDate, isoTime] = now.toISOString().split("T");
      const joinedDate = isoDate ?? "";
      const joinedTime = isoTime ? isoTime.replace("Z", " UTC") : "";
      await setDoc(doc(db, "Users", userCredential.user.uid), {
        userId: userCredential.user.uid,
        email: trimmedEmail,
        firstName: trimmedFirst,
        lastName: trimmedLast,
        birthday: trimmedBirthday,
        badges: [],
        tag: trimmedLocation,
        location: trimmedLocation,
        streak: 0,
        focusScore: 0,
        username: trimmedUsername,
        joinedDate,
        joinedTime,
        joinedAt: serverTimestamp(),
        Challenges: [],
      });
      showSuccess(`Welcome aboard, ${trimmedFirst}!`);
      await new Promise((resolve) => setTimeout(resolve, 700));
      router.replace("/(tabs)");
    } catch (error: any) {
      showError(error?.message ?? "Unable to sign up right now.");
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
              Create account
            </Text>
            <Text className="text-4xl font-bold text-[#0f172a]">
              Start a build streak in minutes.
            </Text>
            <Text className="text-base leading-6 text-[#475467]">
              Setup is lightweight—just tell us who you are and where to send
              the daily ritual prompts.
            </Text>
          </View>

          <View className="gap-4 rounded-3xl border border-white/80 bg-white p-6 shadow-md shadow-[#dbeafe]/60">
            <View className="flex-row gap-3">
              <View className="flex-1">
                <FormField
                  icon={User}
                  placeholder="First name"
                  autoCapitalize="words"
                  value={firstName}
                  onChangeText={setFirstName}
                />
              </View>
              <View className="flex-1">
                <FormField
                  icon={User}
                  placeholder="Last name"
                  autoCapitalize="words"
                  value={lastName}
                  onChangeText={setLastName}
                />
              </View>
            </View>
            <FormField
              icon={Mail}
              placeholder="Email address"
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={setEmail}
            />
            <FormField
              icon={AtSign}
              placeholder="Username"
              autoCapitalize="none"
              value={username}
              onChangeText={setUsername}
            />
            <FormField
              icon={MapPin}
              placeholder="Where do you build from?"
              autoCapitalize="words"
              value={location}
              onChangeText={setLocation}
            />
            <FormField
              icon={Lock}
              placeholder="Create password"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />
            <FormField
              icon={Lock}
              placeholder="Confirm password"
              secureTextEntry
              value={confirmPassword}
              onChangeText={setConfirmPassword}
            />
            <FormField
              icon={Calendar}
              placeholder="Birthday (YYYY-MM-DD)"
              keyboardType="numbers-and-punctuation"
              autoCapitalize="none"
              value={birthday}
              onChangeText={setBirthday}
            />

            <View className="rounded-2xl bg-[#f8f9ff] px-4 py-3">
              <Text className="text-xs font-semibold uppercase tracking-[0.35em] text-[#94a3b8]">
                Password tips
              </Text>
              <Text className="mt-2 text-sm text-[#475467]">
                8+ characters, mix letters and numbers. You can change it any
                time from settings.
              </Text>
            </View>
            <View className="rounded-2xl bg-[#f8f9ff] px-4 py-3">
              <Text className="text-xs font-semibold uppercase tracking-[0.35em] text-[#94a3b8]">
                Birthday format
              </Text>
              <Text className="mt-2 text-sm text-[#475467]">
                Use YYYY-MM-DD so we can highlight upcoming milestone builds.
              </Text>
            </View>

            <Button
              className="mt-2 h-12 rounded-2xl bg-[#2563eb]"
              onPress={handleSignup}
              disabled={submitting}
            >
              <View className="flex-row items-center justify-center gap-2">
                <Text className="text-base font-semibold text-white">
                  {submitting ? "Creating..." : "Create account"}
                </Text>
                <Icon as={ArrowRight} size={16} className="text-white" />
              </View>
            </Button>
          </View>

          <View className="items-center gap-4">
            <View className="flex-row items-center gap-4">
              <View className="h-px w-16 bg-[#dfe4f5]" />
              <Text className="text-xs font-semibold uppercase tracking-[0.3em] text-[#475467]">
                Or sign up with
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
            <Text className="text-sm text-[#475467]">
              Already have an account?
            </Text>
            <Text
              className="text-sm font-semibold text-[#2563eb]"
              onPress={() => router.push("/login")}
            >
              Log in to continue building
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
  keyboardType?:
    | "default"
    | "email-address"
    | "numeric"
    | "number-pad"
    | "numbers-and-punctuation";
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
