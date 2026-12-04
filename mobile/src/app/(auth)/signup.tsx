
import { ComponentRef, useRef, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Link, router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../../../context/AuthContext";

export default function SignupScreen() {
  const { signup } = useAuth();
  const emailInputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const passwordInputRef = useRef<ComponentRef<typeof TextInput>>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSignup = async () => {
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName || !trimmedEmail || !password) {
      setErrorMessage("Please fill in your name, email, and password.");
      return;
    }

    if (trimmedName.length < 2 || trimmedName.length > 60) {
      setErrorMessage("Name must be between 2 and 60 characters.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMessage("Please enter a valid email address.");
      return;
    }

    if (password.length < 8) {
      setErrorMessage("Password must contain at least 8 characters.");
      return;
    }

    try {
      setErrorMessage(null);
      setLoading(true);
      await signup(trimmedName, trimmedEmail, password);
      router.replace("/home");
    } catch (error: any) {
      setErrorMessage(
        error.response?.data?.message || "Unable to create account. Try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-[#F7F8F5]">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, justifyContent: "center", paddingHorizontal: 20, paddingVertical: 40 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View className="mb-7 overflow-hidden rounded-[28px] bg-[#173F30] p-6">
          <View className="absolute -right-5 -top-7 h-36 w-36 rounded-full border-[22px] border-[#FFFFFF12]" />
          <View className="self-start rounded-full bg-[#FFFFFF18] px-3 py-1.5">
            <Text className="text-xs font-bold tracking-wide text-[#D8E8DE]">START LEARNING</Text>
          </View>
          <Text className="mt-5 text-[30px] font-extrabold leading-9 text-white">
            Create your{"\n"}account.
          </Text>
          <Text className="mt-2 text-sm text-[#C4D7CB]">
            Join and earn +10 points for every correct quiz answer.
          </Text>
        </View>

        <View className="rounded-[26px] border border-[#ECEEE9] bg-white p-5">
          {errorMessage ? (
            <View className="mb-4 rounded-2xl border border-[#F0DAD5] bg-[#FFF5F2] px-4 py-3">
              <Text className="text-sm font-semibold text-[#B65B3D]">{errorMessage}</Text>
            </View>
          ) : null}

          <Text className="mb-2 text-xs font-extrabold uppercase tracking-[1.2px] text-[#69736B]">
            Full Name
          </Text>
          <TextInput
            className="mb-4 rounded-2xl border border-[#E6E9E3] bg-[#F7F8F5] px-4 py-3.5 text-base text-[#1D2922]"
            placeholder="Your name"
            placeholderTextColor="#9AA39C"
            autoCapitalize="words"
            autoComplete="name"
            returnKeyType="next"
            onSubmitEditing={() => emailInputRef.current?.focus()}
            value={name}
            onChangeText={(value) => {
              setName(value);
              if (errorMessage) setErrorMessage(null);
            }}
          />

          <Text className="mb-2 text-xs font-extrabold uppercase tracking-[1.2px] text-[#69736B]">
            Email Address
          </Text>
          <TextInput
            ref={emailInputRef}
            className="mb-4 rounded-2xl border border-[#E6E9E3] bg-[#F7F8F5] px-4 py-3.5 text-base text-[#1D2922]"
            placeholder="you@example.com"
            placeholderTextColor="#9AA39C"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            returnKeyType="next"
            onSubmitEditing={() => passwordInputRef.current?.focus()}
            value={email}
            onChangeText={(value) => {
              setEmail(value);
              if (errorMessage) setErrorMessage(null);
            }}
          />

          <Text className="mb-2 text-xs font-extrabold uppercase tracking-[1.2px] text-[#69736B]">
            Password
          </Text>
          <View className="mb-2 flex-row items-center rounded-2xl border border-[#E6E9E3] bg-[#F7F8F5] px-4">
            <TextInput
              ref={passwordInputRef}
              className="flex-1 py-3.5 text-base text-[#1D2922]"
              placeholder="Minimum 8 characters"
              placeholderTextColor="#9AA39C"
              secureTextEntry={!showPassword}
              autoComplete="new-password"
              returnKeyType="done"
              onSubmitEditing={handleSignup}
              value={password}
              onChangeText={(value) => {
                setPassword(value);
                if (errorMessage) setErrorMessage(null);
              }}
            />
            <TouchableOpacity
              onPress={() => setShowPassword((prev) => !prev)}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel={showPassword ? "Hide password" : "Show password"}
            >
              <Text className="text-xs font-bold text-[#237653]">
                {showPassword ? "Hide" : "Show"}
              </Text>
            </TouchableOpacity>
          </View>
          <Text className="mb-6 text-xs text-[#89918A]">
            Use at least 8 characters to keep your account safe.
          </Text>

          <TouchableOpacity
            onPress={handleSignup}
            disabled={loading}
            activeOpacity={0.85}
            className={loading ? "items-center rounded-2xl bg-[#63A67C] p-4" : "items-center rounded-2xl bg-[#237653] p-4"}
          >
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text className="text-base font-bold text-white">Create account</Text>
            )}
          </TouchableOpacity>
        </View>

        <View className="mt-6 flex-row items-center justify-center">
          <Text className="text-sm text-[#69736B]">Already have an account? </Text>
          <Link href="/(auth)/login" className="text-sm font-bold text-[#237653]">
            Log in
          </Link>
        </View>
      </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
