import { makeRedirectUri, ResponseType } from "expo-auth-session";
import * as Google from "expo-auth-session/providers/google";
import { router } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import {
    createUserWithEmailAndPassword,
    GoogleAuthProvider,
    signInWithCredential,
    signInWithEmailAndPassword,
} from "firebase/auth";
import { useMemo, useState } from "react";
import {
    Alert,
    Platform,
    Pressable,
    Text,
    TextInput,
    View,
} from "react-native";
import { auth } from "../../lib/firebase";

WebBrowser.maybeCompleteAuthSession();

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const redirectUri = useMemo(
    () =>
      makeRedirectUri({
        scheme: "buildwithme",
      }),
    [],
  );

  const { config: googleRequestConfig, missingKeys: missingGoogleClientIds } =
    useMemo(() => {
      const expoClientId =
        process.env.EXPO_PUBLIC_GOOGLE_EXPO_CLIENT_ID ||
        "missing-expo-client-id";
      const iosClientId =
        process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID || expoClientId;
      const androidClientId =
        process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID || expoClientId;
      const webClientId =
        process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID || expoClientId;

      const missingKeys: string[] = [];
      if (!process.env.EXPO_PUBLIC_GOOGLE_EXPO_CLIENT_ID) {
        missingKeys.push("EXPO_PUBLIC_GOOGLE_EXPO_CLIENT_ID");
      }
      if (
        Platform.OS === "ios" &&
        !process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID
      ) {
        missingKeys.push("EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID");
      }
      if (
        Platform.OS === "android" &&
        !process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID
      ) {
        missingKeys.push("EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID");
      }
      if (
        Platform.OS === "web" &&
        !process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID
      ) {
        missingKeys.push("EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID");
      }

      return {
        config: {
          clientId: expoClientId,
          expoClientId,
          iosClientId,
          androidClientId,
          webClientId,
          responseType: ResponseType.IdToken,
          scopes: ["profile", "email"],
          redirectUri,
        },
        missingKeys,
      };
    }, [redirectUri]);

  const [request, , promptAsync] = Google.useAuthRequest(googleRequestConfig);
  const isGoogleConfigured = missingGoogleClientIds.length === 0;

  async function handleLogin() {
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      router.replace("/(tabs)");
    } catch (e: any) {
      Alert.alert("Login failed", e.message);
    }
  }

  async function handleSignup() {
    try {
      await createUserWithEmailAndPassword(auth, email.trim(), password);
      router.replace("/(tabs)");
    } catch (e: any) {
      Alert.alert("Signup failed", e.message);
    }
  }

  async function handleGoogleSignIn() {
    if (!isGoogleConfigured) {
      Alert.alert(
        "Missing Google config",
        `Set ${missingGoogleClientIds.join(", ")} in your env file to enable Google Sign-In.`,
      );
      return;
    }

    if (!request) {
      Alert.alert(
        "Google Sign-In unavailable",
        "Check your Google OAuth credentials and try again.",
      );
      return;
    }

    try {
      setIsGoogleLoading(true);
      const result = await promptAsync({
        useProxy: Platform.OS !== "web",
        showInRecents: true,
      });

      if (result.type !== "success" || !result.authentication?.idToken) {
        if (result.type !== "dismiss" && result.type !== "cancel") {
          Alert.alert("Google Sign-In cancelled", "Please try again.");
        }
        return;
      }

      const credential = GoogleAuthProvider.credential(
        result.authentication.idToken,
      );
      await signInWithCredential(auth, credential);
      router.replace("/(tabs)");
    } catch (e: any) {
      Alert.alert("Google Sign-In failed", e.message);
    } finally {
      setIsGoogleLoading(false);
    }
  }

  return (
    <View style={{ flex: 1, justifyContent: "center", padding: 20, gap: 12 }}>
      <Text style={{ fontSize: 28, fontWeight: "700" }}>BuildWithMe</Text>

      <TextInput
        placeholder="Email"
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
        style={{ borderWidth: 1, borderRadius: 10, padding: 12 }}
      />
      <TextInput
        placeholder="Password"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
        style={{ borderWidth: 1, borderRadius: 10, padding: 12 }}
      />

      <Pressable
        onPress={handleLogin}
        style={{ padding: 12, borderRadius: 10, backgroundColor: "black" }}
      >
        <Text
          style={{ color: "white", textAlign: "center", fontWeight: "600" }}
        >
          Log In
        </Text>
      </Pressable>

      <Pressable
        onPress={handleSignup}
        style={{ padding: 12, borderRadius: 10, borderWidth: 1 }}
      >
        <Text style={{ textAlign: "center", fontWeight: "600" }}>
          Create Account
        </Text>
      </Pressable>

      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <View style={{ flex: 1, height: 1, backgroundColor: "#e5e7eb" }} />
        <Text style={{ color: "#6b7280", fontSize: 12 }}>or</Text>
        <View style={{ flex: 1, height: 1, backgroundColor: "#e5e7eb" }} />
      </View>

      <Pressable
        onPress={handleGoogleSignIn}
        disabled={isGoogleLoading || !request || !isGoogleConfigured}
        style={{
          padding: 12,
          borderRadius: 10,
          borderWidth: 1,
          borderColor: "#d1d5db",
          backgroundColor: "#ffffff",
          flexDirection: "row",
          justifyContent: "center",
          gap: 8,
          opacity: isGoogleLoading || !request || !isGoogleConfigured ? 0.6 : 1,
        }}
      >
        <Text style={{ fontSize: 16 }}>✨</Text>
        <Text style={{ textAlign: "center", fontWeight: "600" }}>
          {isGoogleLoading ? "Signing in..." : "Continue with Google"}
        </Text>
      </Pressable>
    </View>
  );
}
