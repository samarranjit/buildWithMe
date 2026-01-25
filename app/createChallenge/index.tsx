import { StatusToast, type FeedbackState } from "@/components/status-toast";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { db } from "@/lib/firebase";
import { useAuth } from "@/providers/AuthProvider";
import { router } from "expo-router";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { useEffect, useMemo, useState } from "react";
import { Modal, Pressable, ScrollView, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type ChallengeFormState = {
  title: string;
  tagline: string;
  category: string;
  region: string;
  durationDays: string;
  startDate: string;
  maxParticipants: string;
  tags: string;
  perks: string;
  description: string;
  coverColor: string;
  accent: string;
  heroImageUrl: string;
  dailyFocusMinutes: string;
  ritualSteps: string[];
};

type ChallengeFormStringKey = keyof Omit<ChallengeFormState, "ritualSteps">;

const buildInitialFormState = (): ChallengeFormState => ({
  title: "",
  tagline: "",
  category: "",
  region: "Remote",
  durationDays: "30",
  startDate: "",
  maxParticipants: "100",
  tags: "Build in public, Accountability",
  perks: "Private templates, Weekly office hours",
  description: "",
  coverColor: "#e0f2ff",
  accent: "#2563eb",
  heroImageUrl: "",
  dailyFocusMinutes: "25",
  ritualSteps: [""],
});

// Prevents the ritual editor from becoming unwieldy on mobile.
const MAX_RITUAL_STEPS = 8;

export default function CreateChallenge() {
  const { user } = useAuth();
  const [form, setForm] = useState<ChallengeFormState>(buildInitialFormState);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);

  useEffect(() => {
    if (!feedback) return;
    const timeout = setTimeout(() => setFeedback(null), 4500);
    return () => clearTimeout(timeout);
  }, [feedback]);

  const handleChange = (key: ChallengeFormStringKey) => (value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleStepChange = (index: number, value: string) => {
    setForm((prev) => {
      const nextSteps = [...prev.ritualSteps];
      nextSteps[index] = value;
      return { ...prev, ritualSteps: nextSteps };
    });
  };

  const handleAddStep = () => {
    setForm((prev) => {
      if (prev.ritualSteps.length >= MAX_RITUAL_STEPS) {
        return prev;
      }
      return { ...prev, ritualSteps: [...prev.ritualSteps, ""] };
    });
  };

  const handleRemoveStep = (index: number) => {
    setForm((prev) => {
      if (prev.ritualSteps.length === 1) {
        const cleared = [...prev.ritualSteps];
        cleared[0] = "";
        return { ...prev, ritualSteps: cleared };
      }

      const filtered = prev.ritualSteps.filter(
        (_, stepIndex) => stepIndex !== index,
      );
      return { ...prev, ritualSteps: filtered };
    });
  };

  const requiredFields = useMemo<ChallengeFormStringKey[]>(
    () => [
      "title",
      "tagline",
      "category",
      "region",
      "durationDays",
      "startDate",
      "description",
    ],
    [],
  );

  const resetForm = () => setForm(buildInitialFormState());

  const validate = () => {
    for (const field of requiredFields) {
      if (!form[field].trim()) {
        return `Please fill the ${field} field.`;
      }
    }

    if (Number.isNaN(Number(form.durationDays))) {
      return "Duration must be a number.";
    }

    if (Number.isNaN(Number(form.maxParticipants))) {
      return "Max participants must be a number.";
    }

    if (Number.isNaN(Number(form.dailyFocusMinutes))) {
      return "Daily focus minutes must be a number.";
    }

    const hasRitualStep = form.ritualSteps.some(
      (step) => step.trim().length > 0,
    );
    if (!hasRitualStep) {
      return "Add at least one ritual step.";
    }

    return null;
  };

  const parseListInput = (value: string) =>
    value
      .split(/[\n,]/)
      .map((entry) => entry.trim())
      .filter(Boolean);

  const handleSubmit = async () => {
    const validationError = validate();
    if (validationError) {
      setFeedback({ message: validationError, tone: "error" });
      return;
    }

    setSubmitting(true);
    setFeedback(null);

    try {
      const tags = parseListInput(form.tags);
      const perks = parseListInput(form.perks);
      const ritualSteps = form.ritualSteps
        .map((step) => step.trim())
        .filter((step) => step.length > 0);
      const dailyFocusMinutes = Number(form.dailyFocusMinutes) || 25;
      const durationDays = Number(form.durationDays);
      const maxParticipants = Number(form.maxParticipants) || 100;
      const hostHandle = user?.displayName
        ? `@${user.displayName}`
        : (user?.email ?? "@anonymous");

      const payload = {
        title: form.title.trim(),
        tagline: form.tagline.trim(),
        category: form.category.trim(),
        durationDays,
        startDate: form.startDate.trim(),
        maxParticipants,
        region: form.region.trim(),
        description: form.description.trim(),
        tags,
        perks,
        coverColor: form.coverColor.trim() || "#ffffff",
        accent: form.accent.trim() || "#2563eb",
        heroImageUrl: form.heroImageUrl.trim() || null,
        ritualSteps,
        host: hostHandle,
        creatorId: user?.uid ?? null,
        participants: 1,
        Members: user?.uid ? [user.uid] : [],
        dailyFocusMinutes,
        createdAt: serverTimestamp(),
        trendScore: 0,
        streakHighlight: `${hostHandle} is live for ${durationDays} days`,
      };

      await addDoc(collection(db, "Challenges"), payload);
      setFeedback({ message: "Challenge drafted!", tone: "success" });
      resetForm();
      setTimeout(() => router.replace("/(tabs)/explore"), 600);
    } catch (error: any) {
      setFeedback({
        message: error?.message ?? "Unable to create challenge right now.",
        tone: "error",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-[#f5f7fb]">
      <StatusToast
        feedback={feedback}
        onDismiss={() => setFeedback(null)}
        offsetTop={90}
      />
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="gap-6 px-5 pt-10">
          <View className="gap-2">
            <Text className="text-xs font-semibold uppercase tracking-[0.4em] text-[#2563eb]">
              Launch a ritual
            </Text>
            <Text className="text-4xl font-bold text-[#0f172a]">
              Draft your new challenge.
            </Text>
            <Text className="text-base leading-6 text-[#475467]">
              Give us the essentials so the community knows what to expect.
            </Text>
          </View>

          <View className="gap-5 rounded-[28px] border border-white/80 bg-white p-6 shadow-md shadow-[#dbeafe]/60">
            <FormField
              label="Challenge title"
              placeholder="Build your first SaaS"
              value={form.title}
              onChangeText={handleChange("title")}
            />
            <FormField
              label="Tagline"
              placeholder="Give participants a reason to join"
              value={form.tagline}
              onChangeText={handleChange("tagline")}
            />
            <FormField
              label="Region / City"
              placeholder="Eg. Remote, San Francisco, Global"
              value={form.region}
              onChangeText={handleChange("region")}
            />
            <View className="flex-row gap-4">
              <View className="flex-1">
                <FormField
                  label="Category"
                  placeholder="Design, build, wellness..."
                  value={form.category}
                  onChangeText={handleChange("category")}
                />
              </View>
              <View className="flex-1">
                <FormField
                  label="Duration (days)"
                  placeholder="30"
                  keyboardType="number-pad"
                  value={form.durationDays}
                  onChangeText={handleChange("durationDays")}
                />
              </View>
            </View>
            <View className="flex-row gap-4">
              <View className="flex-1">
                <FormField
                  label="Start date"
                  placeholder="2026-01-20"
                  value={form.startDate}
                  onChangeText={handleChange("startDate")}
                />
              </View>
              <View className="flex-1">
                <FormField
                  label="Max participants"
                  placeholder="100"
                  keyboardType="number-pad"
                  value={form.maxParticipants}
                  onChangeText={handleChange("maxParticipants")}
                />
              </View>
            </View>
            <FormField
              label="Daily focus minutes"
              placeholder="25"
              keyboardType="number-pad"
              value={form.dailyFocusMinutes}
              onChangeText={handleChange("dailyFocusMinutes")}
            />
            <FormField
              label="Tags"
              placeholder="Comma separated"
              value={form.tags}
              onChangeText={handleChange("tags")}
            />
            <FormField
              label="Perks (comma or newline separated)"
              placeholder="Private templates, Weekly office hours"
              value={form.perks}
              onChangeText={handleChange("perks")}
              multiline
              numberOfLines={3}
            />
            <FormField
              label="Description"
              placeholder="Describe the daily ritual and expectations."
              value={form.description}
              onChangeText={handleChange("description")}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />

            <RitualStepsField
              steps={form.ritualSteps}
              onChangeStep={handleStepChange}
              onAddStep={handleAddStep}
              onRemoveStep={handleRemoveStep}
              maxReached={form.ritualSteps.length >= MAX_RITUAL_STEPS}
            />

            <ColorPickerField
              label="Cover color"
              value={form.coverColor}
              onChange={handleChange("coverColor")}
              presets={["#e0f2ff", "#fef3c7", "#fee2e2", "#f5ecff"]}
            />
            <ColorPickerField
              label="Accent color"
              value={form.accent}
              onChange={handleChange("accent")}
              presets={["#2563eb", "#db2777", "#0ea5e9", "#65a30d"]}
            />
            <FormField
              label="Hero image URL (optional)"
              placeholder="https://..."
              value={form.heroImageUrl}
              onChangeText={handleChange("heroImageUrl")}
              autoCapitalize="none"
            />

            <Button
              className="mt-2 h-14 rounded-2xl bg-[#2563eb]"
              onPress={handleSubmit}
              disabled={submitting}
            >
              <Text className="text-base font-semibold text-white">
                {submitting ? "Publishing..." : "Create challenge"}
              </Text>
            </Button>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

type FormFieldProps = {
  label: string;
  placeholder?: string;
  value: string;
  onChangeText: (text: string) => void;
  multiline?: boolean;
  numberOfLines?: number;
  keyboardType?: "default" | "email-address" | "number-pad" | "numeric";
  autoCapitalize?: "none" | "sentences" | "words" | "characters";
  textAlignVertical?: "auto" | "top" | "bottom" | "center";
};

function FormField({
  label,
  placeholder,
  value,
  onChangeText,
  multiline,
  numberOfLines,
  keyboardType,
  autoCapitalize,
  textAlignVertical,
}: FormFieldProps) {
  return (
    <View className="gap-2">
      <Text className="text-sm font-semibold text-[#0f172a]">{label}</Text>
      <TextInput
        className="rounded-2xl border border-[#e4e7ec] bg-[#f8f9ff] px-4 py-3 text-base text-[#0f172a]"
        placeholder={placeholder}
        placeholderTextColor="#98a2b3"
        value={value}
        onChangeText={onChangeText}
        multiline={multiline}
        numberOfLines={numberOfLines}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        textAlignVertical={textAlignVertical}
      />
    </View>
  );
}

type RitualStepsFieldProps = {
  steps: string[];
  onChangeStep: (index: number, value: string) => void;
  onAddStep: () => void;
  onRemoveStep: (index: number) => void;
  maxReached: boolean;
};

function RitualStepsField({
  steps,
  onChangeStep,
  onAddStep,
  onRemoveStep,
  maxReached,
}: RitualStepsFieldProps) {
  return (
    <View className="gap-3">
      <View className="gap-1">
        <Text className="text-sm font-semibold text-[#0f172a]">
          Daily ritual steps
        </Text>
        <Text className="text-xs text-[#475467]">
          Lay out the rules and micro-actions participants repeat every day.
        </Text>
      </View>
      <View className="gap-3">
        {steps.map((step, index) => (
          <View
            key={`ritual-step-${index}`}
            className="rounded-2xl border border-[#e4e7ec] bg-[#f8f9ff] p-4"
          >
            <View className="mb-2 flex-row items-center justify-between">
              <Text className="text-xs font-semibold uppercase tracking-[0.3em] text-[#2563eb]">
                Step {index + 1}
              </Text>
              {steps.length > 1 ? (
                <Pressable onPress={() => onRemoveStep(index)}>
                  <Text className="text-xs font-semibold text-[#ef4444]">
                    Remove
                  </Text>
                </Pressable>
              ) : null}
            </View>
            <TextInput
              className="rounded-2xl border border-[#e4e7ec] bg-white/70 px-4 py-3 text-base text-[#0f172a]"
              placeholder="Describe what needs to happen"
              placeholderTextColor="#98a2b3"
              value={step}
              multiline
              onChangeText={(text) => onChangeStep(index, text)}
              textAlignVertical="top"
            />
          </View>
        ))}
      </View>
      <Pressable
        className={`items-center justify-center rounded-2xl border border-dashed border-[#94a3b8] px-4 py-3 ${maxReached ? "opacity-40" : "opacity-100"}`}
        onPress={onAddStep}
        disabled={maxReached}
      >
        <Text className="text-sm font-semibold text-[#2563eb]">
          {maxReached ? "Step limit reached" : "+ Add another step"}
        </Text>
      </Pressable>
    </View>
  );
}

type ColorPickerFieldProps = {
  label: string;
  value: string;
  onChange: (color: string) => void;
  presets: string[];
};

function ColorPickerField({
  label,
  value,
  onChange,
  presets,
}: ColorPickerFieldProps) {
  const [showPalette, setShowPalette] = useState(false);
  const paletteOptions = useMemo(() => {
    const defaults = [
      "#2563eb",
      "#1d4ed8",
      "#0ea5e9",
      "#22d3ee",
      "#a855f7",
      "#9333ea",
      "#db2777",
      "#f472b6",
      "#fb7185",
      "#f97316",
      "#facc15",
      "#84cc16",
      "#65a30d",
      "#10b981",
      "#14b8a6",
      "#0f766e",
      "#ecfccb",
      "#d9f99d",
      "#e0f2ff",
      "#c7d2fe",
      "#fef3c7",
      "#fee2e2",
      "#f5ecff",
      "#dbeafe",
    ];
    const merged = [...presets, ...defaults];
    return Array.from(new Set(merged.map((color) => color.toLowerCase())));
  }, [presets]);

  return (
    <View className="gap-2">
      <Text className="text-sm font-semibold text-[#0f172a]">{label}</Text>
      <View className="flex-row items-center gap-3">
        <View
          className="h-12 w-12 rounded-2xl border border-[#e4e7ec]"
          style={{ backgroundColor: value || "#ffffff" }}
        />
        <TextInput
          className="flex-1 rounded-2xl border border-[#e4e7ec] bg-[#f8f9ff] px-4 py-3 text-base text-[#0f172a]"
          autoCapitalize="characters"
          value={value}
          onChangeText={onChange}
          placeholder="#ffffff"
          placeholderTextColor="#98a2b3"
        />
        <Pressable
          onPress={() => setShowPalette(true)}
          className="rounded-2xl border border-[#dbeafe] bg-[#eef2ff] px-3 py-2"
        >
          <Text className="text-xs font-semibold uppercase tracking-[0.3em] text-[#2563eb]">
            Palette
          </Text>
        </Pressable>
      </View>
      <ColorPaletteModal
        visible={showPalette}
        options={paletteOptions}
        selected={value}
        onSelect={(color) => {
          onChange(color);
          setShowPalette(false);
        }}
        onClose={() => setShowPalette(false)}
      />
    </View>
  );
}

type ColorPaletteModalProps = {
  visible: boolean;
  options: string[];
  selected: string;
  onSelect: (color: string) => void;
  onClose: () => void;
};

function ColorPaletteModal({
  visible,
  options,
  selected,
  onSelect,
  onClose,
}: ColorPaletteModalProps) {
  return (
    <Modal
      animationType="fade"
      transparent
      visible={visible}
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-black/30">
        <Pressable className="flex-1" onPress={onClose} />
        <View className="mx-6 rounded-3xl bg-white p-5">
          <Text className="text-lg font-semibold text-[#0f172a]">
            Pick a color
          </Text>
          <View className="mt-4 flex-row flex-wrap justify-between">
            {options.map((color) => {
              const isActive = selected.toLowerCase() === color.toLowerCase();
              return (
                <Pressable
                  key={color}
                  onPress={() => onSelect(color)}
                  className={`mb-3 h-12 w-12 rounded-full border ${
                    isActive ? "border-[#2563eb]" : "border-transparent"
                  }`}
                  style={{ backgroundColor: color }}
                />
              );
            })}
          </View>
          <Button
            className="mt-2 h-12 rounded-2xl bg-[#2563eb]"
            onPress={onClose}
          >
            <Text className="text-base font-semibold text-white">Done</Text>
          </Button>
        </View>
        <Pressable className="flex-1" onPress={onClose} />
      </View>
    </Modal>
  );
}
