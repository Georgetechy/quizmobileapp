import { useCallback, useMemo, useRef, useState } from "react";
import { ActivityIndicator, RefreshControl, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useFocusEffect } from "expo-router";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";

type Reward = { _id: string; quizId?: string; quizTitle: string; score: number; totalQuestions: number; pointsEarned: number; createdAt: string };

export default function RewardsScreen() {
  const { updatePoints } = useAuth();
  const [points, setPoints] = useState(0);
  const [history, setHistory] = useState<Reward[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(false);
  const hasLoadedRef = useRef(false);

  const loadRewards = useCallback(async (mode: "initial" | "pull" | "silent" = "initial") => {
    if (mode === "pull") setRefreshing(true);
    else if (mode === "initial") setLoading(true);
    try {
      const response = await api.get("/quiz/rewards");
      const totalPoints = response.data?.totalPoints ?? 0;
      setPoints(totalPoints);
      setHistory(response.data?.history || []);
      updatePoints(totalPoints);
      setError(false);
      hasLoadedRef.current = true;
    } catch (loadError) {
      console.log("Rewards loading error:", loadError);
      if (!hasLoadedRef.current) setError(true);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [updatePoints]);

  useFocusEffect(
    useCallback(() => {
      loadRewards(hasLoadedRef.current ? "silent" : "initial");
    }, [loadRewards])
  );

  const completed = history.length;
  const correct = history.reduce((sum, item) => sum + item.score, 0);
  const questions = history.reduce((sum, item) => sum + item.totalQuestions, 0);
  const accuracy = questions ? Math.round((correct / questions) * 100) : 0;
  const hasPerfectScore = history.some((item) => item.totalQuestions > 0 && item.score === item.totalQuestions);

  const milestones = useMemo(
    () => [
      { id: "first", icon: "🌱", label: "First Quiz", unlocked: completed >= 1 },
      { id: "sharp", icon: "🎯", label: "80%+ Accuracy", unlocked: completed >= 1 && accuracy >= 80 },
      { id: "perfect", icon: "🏆", label: "Perfect Round", unlocked: hasPerfectScore },
      { id: "century", icon: "✨", label: "100+ Points", unlocked: points >= 100 },
    ],
    [completed, accuracy, hasPerfectScore, points]
  );

  if (loading) return <View className="flex-1 items-center justify-center bg-[#F7F8F5]"><ActivityIndicator size="large" color="#237653" /></View>;

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-[#F7F8F5]">
      <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: 32 }} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => loadRewards("pull")} tintColor="#237653" />} showsVerticalScrollIndicator={false}>
        <View className="px-5 pt-4">
        <TouchableOpacity onPress={() => router.back()} accessibilityRole="button" className="mb-6 self-start rounded-full border border-[#E6E9E3] bg-white px-4 py-2"><Text className="font-semibold text-[#486454]">← Back</Text></TouchableOpacity>
        <Text className="text-[29px] font-extrabold tracking-tight text-[#1D2922]">Your progress</Text>
        <Text className="mt-1 text-sm text-[#818981]">Every quiz is a step forward.</Text>

        <View className="mt-6 overflow-hidden rounded-[28px] bg-[#173F30] p-6">
          <View className="absolute -right-5 -top-6 h-32 w-32 rounded-full border-[20px] border-[#FFFFFF12]" />
          <Text className="text-xs font-bold uppercase tracking-[1.5px] text-[#C4D7CB]">TOTAL POINTS</Text>
          <View className="mt-2 flex-row items-end"><Text className="text-5xl font-extrabold text-white">{points}</Text><Text className="mb-2 ml-2 text-lg">✨</Text></View>
          <Text className="mt-2 text-sm text-[#C4D7CB]">Earn 10 points for every correct answer.</Text>
        </View>

        <View className="mt-4 flex-row gap-3">
          <View className="flex-1 rounded-2xl border border-[#ECEEE9] bg-white p-4"><Text className="text-xs font-semibold uppercase tracking-wider text-[#89918A]">Quizzes done</Text><Text className="mt-2 text-2xl font-extrabold text-[#1D2922]">{completed}</Text></View>
          <View className="flex-1 rounded-2xl border border-[#ECEEE9] bg-white p-4"><Text className="text-xs font-semibold uppercase tracking-wider text-[#89918A]">Accuracy</Text><Text className="mt-2 text-2xl font-extrabold text-[#1D2922]">{accuracy}<Text className="text-base">%</Text></Text></View>
        </View>

        <View className="mt-7">
          <Text className="text-xl font-extrabold text-[#1D2922]">Milestones</Text>
          <Text className="mt-1 text-sm text-[#818981]">Unlock badges as you keep playing</Text>
          <View className="mt-3 flex-row flex-wrap justify-between">
            {milestones.map((badge) => (
              <View
                key={badge.id}
                className={badge.unlocked ? "mb-2.5 w-[48.5%] flex-row items-center rounded-2xl border border-[#CBE2D2] bg-[#EAF4EF] p-3.5" : "mb-2.5 w-[48.5%] flex-row items-center rounded-2xl border border-[#ECEEE9] bg-white p-3.5 opacity-60"}
              >
                <Text className="mr-2.5 text-xl">{badge.icon}</Text>
                <View className="flex-1">
                  <Text numberOfLines={1} className={badge.unlocked ? "text-xs font-extrabold text-[#1D3929]" : "text-xs font-bold text-[#69736B]"}>{badge.label}</Text>
                  <Text className="mt-0.5 text-[10px] font-semibold text-[#66776A]">{badge.unlocked ? "Unlocked" : "Locked"}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        <View className="mb-4 mt-8 flex-row items-end justify-between"><View><Text className="text-xl font-extrabold text-[#1D2922]">Quiz history</Text><Text className="mt-1 text-sm text-[#818981]">Your latest completed quizzes</Text></View><Text className="text-xs font-semibold text-[#89918A]">LATEST 50</Text></View>
        {error ? (
          <View className="items-center rounded-3xl border border-[#ECEEE9] bg-white p-6"><Text className="text-base font-bold text-[#253129]">Couldn’t load your history</Text><Text className="mt-1 text-center text-sm text-[#818981]">Check your connection and try again.</Text><TouchableOpacity onPress={() => loadRewards("initial")} className="mt-4 rounded-full bg-[#237653] px-5 py-3"><Text className="font-bold text-white">Try again</Text></TouchableOpacity></View>
        ) : history.length === 0 ? (
          <View className="items-center rounded-3xl border border-[#ECEEE9] bg-white px-6 py-9"><Text className="text-4xl">🎯</Text><Text className="mt-3 text-lg font-bold text-[#253129]">Your story starts here</Text><Text className="mt-1 text-center text-sm leading-5 text-[#818981]">Finish a quiz to see your score and earned points here.</Text><TouchableOpacity onPress={() => router.replace("/home")} className="mt-5 rounded-full bg-[#237653] px-5 py-3"><Text className="font-bold text-white">Find a quiz</Text></TouchableOpacity></View>
        ) : history.map((item) => {
          const percent = item.totalQuestions ? Math.round((item.score / item.totalQuestions) * 100) : 0;
          const date = new Date(item.createdAt);
          return <TouchableOpacity
            key={item._id}
            disabled={!item.quizId}
            activeOpacity={item.quizId ? 0.78 : 1}
            onPress={() => item.quizId && router.push({ pathname: "/quiz/[id]", params: { id: item.quizId } })}
            className="mb-3 rounded-[20px] border border-[#ECEEE9] bg-white p-4"
          >
            <View className="flex-row items-center">
              <View className="mr-3 h-12 w-12 items-center justify-center rounded-2xl bg-[#EAF2E9]"><Text className="text-2xl">✦</Text></View>
              <View className="flex-1"><Text numberOfLines={1} className="font-bold text-[#253129]">{item.quizTitle}</Text><Text className="mt-1 text-xs text-[#818981]">{date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}</Text></View>
              <Text className="font-extrabold text-[#237653]">+{item.pointsEarned} pts</Text>
            </View>
            <View className="mt-4 flex-row items-center justify-between border-t border-[#F0F1ED] pt-3">
              <Text className="text-sm font-semibold text-[#455148]">Score  {item.score}/{item.totalQuestions}</Text>
              <Text className="text-xs font-semibold text-[#818981]">{percent}% accuracy{item.quizId ? "  ·  Play again →" : ""}</Text>
            </View>
          </TouchableOpacity>;
        })}
        <TouchableOpacity onPress={() => router.replace("/home")} className="mt-4 items-center rounded-2xl bg-[#237653] p-4"><Text className="font-bold text-white">Back to quizzes</Text></TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
