import { useCallback, useMemo, useRef, useState } from "react";
import { ActivityIndicator, Modal, Pressable, RefreshControl, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useFocusEffect } from "expo-router";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";

type Quiz = { id: string; title: string; subject: string; description: string; totalQuestions: number };
type RewardItem = { _id: string; quizId?: string; quizTitle: string; score: number; totalQuestions: number; pointsEarned: number };

const subjectStyles: Record<string, { icon: string; tint: string; accent: string }> = {
  General: { icon: "🌍", tint: "#EAF4EF", accent: "#237653" },
  Science: { icon: "🧪", tint: "#F2EDFF", accent: "#7656CC" },
  Technology: { icon: "⌘", tint: "#E8F1FF", accent: "#3569B8" },
  Mathematics: { icon: "∑", tint: "#FFF4E3", accent: "#B86B11" },
  History: { icon: "🏛", tint: "#FCEEEB", accent: "#B65B3D" },
};

export default function HomeScreen() {
  const { user, logout, updatePoints } = useAuth();
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [history, setHistory] = useState<RewardItem[]>([]);
  const [points, setPoints] = useState(user?.points ?? 0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(false);
  const [filter, setFilter] = useState("All");
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const hasLoadedRef = useRef(false);

  const loadDashboard = useCallback(async (mode: "initial" | "pull" | "silent" = "initial") => {
    if (mode === "pull") setRefreshing(true);
    else if (mode === "initial") setLoading(true);
    try {
      const [quizResponse, rewardResponse] = await Promise.all([api.get("/quiz"), api.get("/quiz/rewards")]);
      setQuizzes(quizResponse.data || []);
      const totalPoints = rewardResponse.data?.totalPoints ?? 0;
      setPoints(totalPoints);
      setHistory(rewardResponse.data?.history || []);
      updatePoints(totalPoints);
      setError(false);
      hasLoadedRef.current = true;
    } catch (loadError) {
      console.log("Dashboard error:", loadError);
      if (!hasLoadedRef.current) setError(true);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [updatePoints]);

  useFocusEffect(
    useCallback(() => {
      loadDashboard(hasLoadedRef.current ? "silent" : "initial");
    }, [loadDashboard])
  );

  const bestScoreByQuiz = useMemo(() => {
    const map: Record<string, { score: number; totalQuestions: number }> = {};
    for (const item of history) {
      if (!item.quizId) continue;
      const existing = map[item.quizId];
      if (!existing || item.score > existing.score) {
        map[item.quizId] = { score: item.score, totalQuestions: item.totalQuestions };
      }
    }
    return map;
  }, [history]);

  const subjects = useMemo(() => ["All", ...new Set(quizzes.map((quiz) => quiz.subject))], [quizzes]);
  const visibleQuizzes = filter === "All" ? quizzes : quizzes.filter((quiz) => quiz.subject === filter);
  const openQuiz = (id: string) => router.push({ pathname: "/quiz/[id]", params: { id } });

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await logout();
    } finally {
      setLoggingOut(false);
      setProfileMenuOpen(false);
      router.replace("/(auth)/login");
    }
  };

  const initials = (user?.name || "L")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");

  if (loading) return <View className="flex-1 items-center justify-center bg-[#F7F8F5]"><ActivityIndicator size="large" color="#237653" /></View>;

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-[#F7F8F5]">
      <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: 32 }} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => loadDashboard("pull")} tintColor="#237653" />} showsVerticalScrollIndicator={false}>
        <View className="px-5 pt-4">
          <View className="mb-6 flex-row items-center justify-between gap-3">
            <View className="flex-1 pr-2">
              <Text numberOfLines={1} className="text-xs font-semibold tracking-wider text-[#788078]">A FRESH DAY TO LEARN</Text>
              <Text numberOfLines={1} className="mt-1 text-[26px] font-extrabold tracking-tight text-[#1D2922]">Hey, {user?.name?.split(" ")[0] || "Learner"} 👋</Text>
            </View>
            <TouchableOpacity
              onPress={() => setProfileMenuOpen(true)}
              accessibilityRole="button"
              accessibilityLabel="Open profile menu"
              className="shrink-0 flex-row items-center rounded-full border border-[#E6E9E3] bg-white py-1.5 pl-1.5 pr-3"
            >
              <View className="mr-2 h-8 w-8 items-center justify-center rounded-full bg-[#173F30]">
                <Text className="text-xs font-extrabold text-[#D7EF9B]">{initials || "L"}</Text>
              </View>
              <Text className="text-sm font-bold text-[#1D2922]">Profile ▾</Text>
            </TouchableOpacity>
          </View>

          <View className="mb-6 overflow-hidden rounded-[28px] bg-[#173F30] p-6">
            <View className="absolute -right-5 -top-7 h-36 w-36 rounded-full border-[22px] border-[#FFFFFF12]" />
            <View className="flex-row items-center justify-between"><View className="rounded-full bg-[#FFFFFF18] px-3 py-1.5"><Text className="text-xs font-bold tracking-wide text-[#D8E8DE]">YOUR LEARNING JOURNEY</Text></View><Text className="text-xl">✦</Text></View>
            <Text className="mt-5 text-[26px] font-extrabold leading-8 text-white">A little progress,{"\n"}every day.</Text>
            <View className="mt-5 flex-row items-center justify-between gap-3">
              <Text className="flex-1 text-sm text-[#C4D7CB]">You’ve earned <Text className="font-bold text-white">{points} points</Text> so far</Text>
              <TouchableOpacity onPress={() => router.push("/rewards")} className="shrink-0 rounded-full bg-[#D7EF9B] px-4 py-2.5"><Text numberOfLines={1} className="text-sm font-bold text-[#1D3929]">My rewards  →</Text></TouchableOpacity>
            </View>
          </View>

          <View className="mb-6 flex-row gap-3">
            <View className="flex-1 rounded-2xl border border-[#ECEEE9] bg-white p-4"><Text className="text-xs font-semibold uppercase tracking-wider text-[#89918A]">Ready to play</Text><Text className="mt-2 text-2xl font-extrabold text-[#1D2922]">{quizzes.length}<Text className="text-base font-semibold text-[#818981]"> quizzes</Text></Text></View>
            <TouchableOpacity onPress={() => router.push("/rewards")} className="flex-1 rounded-2xl border border-[#ECEEE9] bg-white p-4"><Text className="text-xs font-semibold uppercase tracking-wider text-[#89918A]">Your score</Text><Text className="mt-2 text-2xl font-extrabold text-[#1D2922]">{points}<Text className="text-base"> ✨</Text></Text></TouchableOpacity>
          </View>

          <View className="mb-4 flex-row items-end justify-between gap-2"><View className="flex-1"><Text className="text-[23px] font-extrabold tracking-tight text-[#1D2922]">Pick your next quiz</Text><Text className="mt-1 text-sm text-[#818981]">Curiosity looks good on you.</Text></View><Text className="shrink-0 pb-1 text-xs font-semibold text-[#89918A]">{visibleQuizzes.length} available</Text></View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-5 mb-4" contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}>
            {subjects.map((subject) => {
              const active = filter === subject;
              return <TouchableOpacity key={subject} onPress={() => setFilter(subject)} className={active ? "rounded-full bg-[#237653] px-4 py-2.5" : "rounded-full border border-[#E6E9E3] bg-white px-4 py-2.5"}><Text className={active ? "text-sm font-semibold text-white" : "text-sm font-semibold text-[#69736B]"}>{subject}</Text></TouchableOpacity>;
            })}
          </ScrollView>

          {error ? (
            <View className="items-center rounded-3xl border border-[#ECEEE9] bg-white px-6 py-9">
              <Text className="text-4xl">📡</Text>
              <Text className="mt-3 text-lg font-bold text-[#253129]">Couldn’t load quizzes</Text>
              <Text className="mt-1 text-center text-sm text-[#818981]">Check that your server is running and try again.</Text>
              <TouchableOpacity onPress={() => loadDashboard("initial")} className="mt-4 rounded-full bg-[#237653] px-5 py-3"><Text className="font-bold text-white">Try again</Text></TouchableOpacity>
            </View>
          ) : visibleQuizzes.length === 0 ? <View className="items-center rounded-3xl border border-[#ECEEE9] bg-white px-6 py-10"><Text className="text-4xl">📚</Text><Text className="mt-3 text-lg font-bold text-[#1D2922]">More quizzes soon</Text><Text className="mt-1 text-center text-sm text-[#818981]">Check back for a fresh set of questions.</Text></View> : visibleQuizzes.map((quiz) => {
            const style = subjectStyles[quiz.subject] ?? { icon: "✦", tint: "#EEF2EA", accent: "#55735E" };
            const best = bestScoreByQuiz[quiz.id];
            return <TouchableOpacity key={quiz.id} onPress={() => openQuiz(quiz.id)} activeOpacity={0.78} className="mb-3 flex-row items-center rounded-[22px] border border-[#ECEEE9] bg-white p-4">
              <View style={{ backgroundColor: style.tint }} className="mr-4 h-[58px] w-[58px] shrink-0 items-center justify-center rounded-[18px]"><Text style={{ color: style.accent }} className="text-[26px] font-bold">{style.icon}</Text></View>
              <View className="flex-1 pr-2">
                <Text style={{ color: style.accent }} className="text-[10px] font-extrabold uppercase tracking-[1.5px]">{quiz.subject}</Text>
                <Text numberOfLines={1} className="mt-1 text-base font-bold text-[#253129]">{quiz.title}</Text>
                <Text numberOfLines={1} className="mt-1 text-xs text-[#89918A]">{quiz.description}</Text>
                <View className="mt-3 flex-row flex-wrap gap-2">
                  <View className="rounded-full bg-[#EAF2E9] px-2.5 py-1.5"><Text className="text-[11px] font-extrabold text-[#237653]">{quiz.totalQuestions} QUESTIONS</Text></View>
                  <View className="rounded-full bg-[#FFF4D9] px-2.5 py-1.5"><Text className="text-[11px] font-extrabold text-[#8A6415]">1 MINUTE</Text></View>
                  {best ? <View className="rounded-full bg-[#F2EDFF] px-2.5 py-1.5"><Text className="text-[11px] font-extrabold text-[#7656CC]">BEST {best.score}/{best.totalQuestions}</Text></View> : null}
                </View>
                <Text className="mt-2 text-xs font-bold text-[#455148]">+10 points for every correct answer</Text>
              </View>
              <View className="h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F3F5F1]"><Text className="text-base text-[#486454]">→</Text></View>
            </TouchableOpacity>;
          })}
          <TouchableOpacity onPress={() => router.push("/rewards")} className="mt-3 flex-row items-center justify-between rounded-[22px] bg-[#EBF1E9] p-5"><View className="flex-1 pr-4"><Text className="text-base font-bold text-[#294332]">Your learning journey</Text><Text className="mt-1 text-sm text-[#66776A]">See your quiz history and celebrate your progress.</Text></View><Text className="text-2xl">🏆</Text></TouchableOpacity>
        </View>
      </ScrollView>

      <Modal visible={profileMenuOpen} transparent animationType="fade" onRequestClose={() => setProfileMenuOpen(false)}>
        <Pressable onPress={() => setProfileMenuOpen(false)} className="flex-1 items-center justify-center bg-[#00000055] px-6">
          <Pressable onPress={() => {}} className="w-full max-w-sm overflow-hidden rounded-[26px] border border-[#ECEEE9] bg-white p-5">
            <View className="flex-row items-center border-b border-[#F0F1ED] pb-4">
              <View className="mr-3 h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#173F30]">
                <Text className="text-base font-extrabold text-[#D7EF9B]">{initials || "L"}</Text>
              </View>
              <View className="flex-1">
                <Text numberOfLines={1} className="text-base font-extrabold text-[#1D2922]">{user?.name || "Learner"}</Text>
                <Text numberOfLines={1} className="mt-0.5 text-xs text-[#818981]">{user?.email || ""}</Text>
              </View>
            </View>

            <TouchableOpacity
              onPress={() => {
                setProfileMenuOpen(false);
                router.push("/profile");
              }}
              className="mt-3 flex-row items-center justify-between rounded-2xl bg-[#F7F8F5] px-4 py-3.5"
            >
              <View className="flex-row items-center">
                <Text className="mr-3 text-lg">👤</Text>
                <Text className="text-sm font-bold text-[#1D2922]">View profile</Text>
              </View>
              <Text className="font-bold text-[#237653]">→</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleLogout}
              disabled={loggingOut}
              className="mt-2.5 flex-row items-center justify-between rounded-2xl border border-[#F0DAD5] bg-[#FFF5F2] px-4 py-3.5"
            >
              <View className="flex-row items-center">
                <Text className="mr-3 text-lg">↪</Text>
                <Text className="text-sm font-bold text-[#B65B3D]">{loggingOut ? "Logging out..." : "Log out"}</Text>
              </View>
              {loggingOut ? <ActivityIndicator size="small" color="#B65B3D" /> : null}
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setProfileMenuOpen(false)}
              className="mt-3 items-center py-2"
            >
              <Text className="text-xs font-bold text-[#89918A]">Cancel</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}
