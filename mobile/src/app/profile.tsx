import { useCallback, useState } from "react";
import { ActivityIndicator, RefreshControl, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useFocusEffect } from "expo-router";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";

type Reward = { _id: string; score: number; totalQuestions: number };

export default function ProfileScreen() {
  const { user, logout, refreshUser, updatePoints } = useAuth();
  const [points, setPoints] = useState(user?.points ?? 0);
  const [completed, setCompleted] = useState(0);
  const [accuracy, setAccuracy] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const loadProfile = useCallback(async (quiet = false) => {
    if (quiet) setRefreshing(true);
    else setLoading(true);
    try {
      const [, rewardResponse] = await Promise.all([
        refreshUser(),
        api.get("/quiz/rewards"),
      ]);
      const totalPoints = rewardResponse.data?.totalPoints ?? user?.points ?? 0;
      const history: Reward[] = rewardResponse.data?.history || [];
      const totalCorrect = history.reduce((sum, item) => sum + item.score, 0);
      const totalQuestions = history.reduce((sum, item) => sum + item.totalQuestions, 0);
      setPoints(totalPoints);
      setCompleted(history.length);
      setAccuracy(totalQuestions ? Math.round((totalCorrect / totalQuestions) * 100) : 0);
      updatePoints(totalPoints);
    } catch (error) {
      console.log("Profile load error:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [refreshUser, updatePoints, user?.points]);

  useFocusEffect(
    useCallback(() => {
      loadProfile(false);
    }, [loadProfile])
  );

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await logout();
    } finally {
      setLoggingOut(false);
      router.replace("/(auth)/login");
    }
  };

  const initials = (user?.name || "L")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");

  const memberSince = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString(undefined, { month: "long", year: "numeric" })
    : null;

  if (loading && !user) {
    return (
      <View className="flex-1 items-center justify-center bg-[#F7F8F5]">
        <ActivityIndicator size="large" color="#237653" />
      </View>
    );
  }

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-[#F7F8F5]">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 14, paddingBottom: 36 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => loadProfile(true)} tintColor="#237653" />}
        showsVerticalScrollIndicator={false}
      >
        <TouchableOpacity
          onPress={() => router.back()}
          accessibilityRole="button"
          className="mb-6 self-start rounded-full border border-[#E6E9E3] bg-white px-4 py-2"
        >
          <Text className="font-semibold text-[#486454]">← Back</Text>
        </TouchableOpacity>

        <Text className="text-[29px] font-extrabold tracking-tight text-[#1D2922]">Your profile</Text>
        <Text className="mt-1 text-sm text-[#818981]">Account details and learning stats.</Text>

        <View className="mt-6 overflow-hidden rounded-[28px] bg-[#173F30] p-6">
          <View className="absolute -right-5 -top-6 h-32 w-32 rounded-full border-[20px] border-[#FFFFFF12]" />
          <View className="flex-row items-center">
            <View className="mr-4 h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#D7EF9B]">
              <Text className="text-2xl font-extrabold text-[#173F30]">{initials || "L"}</Text>
            </View>
            <View className="flex-1">
              <Text numberOfLines={1} className="text-xl font-extrabold text-white">
                {user?.name || "Learner"}
              </Text>
              <Text numberOfLines={1} className="mt-1 text-sm text-[#C4D7CB]">
                {user?.email || ""}
              </Text>
              {memberSince ? (
                <Text className="mt-1.5 text-xs font-semibold text-[#D7EF9B]">
                  Member since {memberSince}
                </Text>
              ) : null}
            </View>
          </View>
        </View>

        <View className="mt-4 flex-row gap-3">
          <View className="flex-1 rounded-2xl border border-[#ECEEE9] bg-white p-4">
            <Text className="text-xs font-semibold uppercase tracking-wider text-[#89918A]">Points</Text>
            <Text className="mt-2 text-2xl font-extrabold text-[#1D2922]">{points}</Text>
          </View>
          <View className="flex-1 rounded-2xl border border-[#ECEEE9] bg-white p-4">
            <Text className="text-xs font-semibold uppercase tracking-wider text-[#89918A]">Quizzes</Text>
            <Text className="mt-2 text-2xl font-extrabold text-[#1D2922]">{completed}</Text>
          </View>
          <View className="flex-1 rounded-2xl border border-[#ECEEE9] bg-white p-4">
            <Text className="text-xs font-semibold uppercase tracking-wider text-[#89918A]">Accuracy</Text>
            <Text className="mt-2 text-2xl font-extrabold text-[#1D2922]">{accuracy}%</Text>
          </View>
        </View>

        <View className="mt-6 rounded-[24px] border border-[#ECEEE9] bg-white p-5">
          <Text className="mb-3 text-xs font-extrabold uppercase tracking-[1.2px] text-[#89918A]">
            ACCOUNT DETAILS
          </Text>
          <View className="border-b border-[#F0F1ED] py-3">
            <Text className="text-xs font-semibold text-[#89918A]">Full Name</Text>
            <Text className="mt-1 text-base font-bold text-[#1D2922]">{user?.name || "Learner"}</Text>
          </View>
          <View className="py-3">
            <Text className="text-xs font-semibold text-[#89918A]">Email Address</Text>
            <Text className="mt-1 text-base font-bold text-[#1D2922]">{user?.email || "—"}</Text>
          </View>
        </View>

        <TouchableOpacity
          onPress={() => router.push("/rewards")}
          className="mt-4 flex-row items-center justify-between rounded-2xl border border-[#E6E9E3] bg-white p-4"
        >
          <Text className="font-bold text-[#294332]">View rewards & quiz history</Text>
          <Text className="font-bold text-[#237653]">→</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleLogout}
          disabled={loggingOut}
          className="mt-4 items-center rounded-2xl border border-[#F0DAD5] bg-[#FFF5F2] p-4"
        >
          {loggingOut ? (
            <ActivityIndicator color="#B65B3D" />
          ) : (
            <Text className="font-bold text-[#B65B3D]">Log out  ↪</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}
