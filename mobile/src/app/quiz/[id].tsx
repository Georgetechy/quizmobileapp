import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ActivityIndicator, Modal, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import { useAuth } from "../../../context/AuthContext";
import api from "../../../services/api";

type Question = { id: string; question: string; options: string[] };
type Quiz = { id: string; title: string; subject: string; totalQuestions: number; questions: Question[] };
type Review = { questionId: string; question: string; options: string[]; selectedOption: number; correctOption: number; isCorrect: boolean };
type QuizResult = { score: number; totalQuestions: number; pointsEarned: number; totalPoints: number; review: Review[] };

const letters = ["A", "B", "C", "D", "E", "F"];
const QUIZ_DURATION_SECONDS = 60;

export default function QuizScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { updatePoints } = useAuth();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [result, setResult] = useState<QuizResult | null>(null);
  const [showResultPopup, setShowResultPopup] = useState(false);
  const [reviewFilter, setReviewFilter] = useState<"all" | "incorrect" | "correct">("all");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmMode, setConfirmMode] = useState<"exit" | null>(null);
  const [timeLeft, setTimeLeft] = useState(QUIZ_DURATION_SECONDS);
  const [gameKey, setGameKey] = useState(0);
  const submittingRef = useRef(false);
  const timeoutAttemptedRef = useRef(false);
  const deadlineRef = useRef(0);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setLoadError(null);
    setSubmitError(null);
    setQuiz(null);
    setShowResultPopup(false);
    setTimeLeft(QUIZ_DURATION_SECONDS);
    timeoutAttemptedRef.current = false;
    api.get("/quiz/" + id)
      .then((response) => {
        if (mounted) {
          deadlineRef.current = Date.now() + QUIZ_DURATION_SECONDS * 1000;
          setTimeLeft(QUIZ_DURATION_SECONDS);
          setQuiz(response.data);
        }
      })
      .catch((error: any) => {
        if (mounted) {
          setLoadError(error?.response?.data?.message || "Check your connection and try again.");
        }
      })
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, [gameKey, id]);

  const submitQuiz = useCallback(async () => {
    if (!quiz || submittingRef.current) return;
    submittingRef.current = true;
    setSubmitError(null);
    const answerList = quiz.questions.map((question) => ({ questionId: question.id, selectedOption: answers[question.id] ?? -1 }));
    setSubmitting(true);
    try {
      const response = await api.post("/quiz/" + id + "/submit", { answers: answerList });
      setResult(response.data);
      setReviewFilter("all");
      setShowResultPopup(true);
      if (typeof response.data?.totalPoints === "number") {
        updatePoints(response.data.totalPoints);
      }
    } catch (error: any) {
      setSubmitError(error.response?.data?.message || "Couldn't submit quiz. Check your connection and try again.");
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }, [answers, id, quiz, updatePoints]);

  useEffect(() => {
    if (!quiz || result || submitting) return;
    const timer = setInterval(() => setTimeLeft(Math.max(0, Math.ceil((deadlineRef.current - Date.now()) / 1000))), 1000);
    return () => clearInterval(timer);
  }, [quiz, result, submitting]);

  useEffect(() => {
    if (timeLeft === 0 && quiz && !result && !submitting && !timeoutAttemptedRef.current) {
      timeoutAttemptedRef.current = true;
      submitQuiz();
    }
  }, [timeLeft, quiz, result, submitting, submitQuiz]);

  const startNewRound = useCallback(() => {
    setShowResultPopup(false);
    setResult(null);
    setAnswers({});
    setCurrent(0);
    setLoading(true);
    setGameKey((key) => key + 1);
  }, []);

  const indexedReview = useMemo(() => {
    const items = (result?.review || []).map((item, index) => ({ ...item, number: index + 1 }));
    if (reviewFilter === "incorrect") return items.filter((item) => !item.isCorrect);
    if (reviewFilter === "correct") return items.filter((item) => item.isCorrect);
    return items;
  }, [result, reviewFilter]);

  if (loading) return <View className="flex-1 items-center justify-center bg-[#F7F8F5]"><ActivityIndicator size="large" color="#237653" /></View>;

  if (loadError || !quiz) {
    return (
      <SafeAreaView edges={["top", "bottom"]} className="flex-1 items-center justify-center bg-[#F7F8F5] px-6">
        <View className="w-full items-center rounded-[28px] border border-[#ECEEE9] bg-white p-6">
          <Text className="text-4xl">📡</Text>
          <Text className="mt-3 text-xl font-extrabold text-[#1D2922]">Couldn’t open quiz</Text>
          <Text className="mt-2 text-center text-sm text-[#818981]">{loadError || "Quiz unavailable."}</Text>
          <View className="mt-6 w-full flex-row gap-3">
            <TouchableOpacity onPress={() => router.back()} className="flex-1 items-center rounded-2xl border border-[#E6E9E3] bg-white p-4">
              <Text className="font-bold text-[#486454]">Go back</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setGameKey((key) => key + 1)} className="flex-1 items-center rounded-2xl bg-[#237653] p-4">
              <Text className="font-bold text-white">Try again</Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  if (result) {
    const percentage = result.totalQuestions ? Math.round((result.score / result.totalQuestions) * 100) : 0;
    const title = timeLeft === 0 ? "Time’s up!" : percentage === 100 ? "Perfect score!" : percentage >= 60 ? "Nicely done!" : "Keep practicing!";
    const incorrectCount = (result.review || []).filter((item) => !item.isCorrect).length;
    const correctCount = (result.review || []).length - incorrectCount;

    return (
      <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-[#F7F8F5]">
        <ScrollView className="flex-1" contentContainerStyle={{ padding: 20, paddingTop: 16, paddingBottom: 32 }} showsVerticalScrollIndicator={false}>
          <View className="items-center rounded-[28px] bg-[#173F30] px-6 py-7">
            <Text className="text-5xl">{percentage === 100 ? "🏆" : percentage >= 60 ? "🌟" : "🌱"}</Text>
            <Text className="mt-4 text-center text-3xl font-extrabold text-white">{title}</Text>
            <Text className="mt-2 text-center text-sm text-[#C4D7CB]">{quiz.title}</Text>
            <View className="mt-6 w-full flex-row items-center justify-center rounded-2xl bg-[#FFFFFF14] p-4">
              <View className="flex-1 items-center px-2"><Text className="text-3xl font-extrabold text-white">{result.score}/{result.totalQuestions}</Text><Text className="mt-1 text-xs text-[#C4D7CB]">correct</Text></View>
              <View className="h-10 w-px bg-[#FFFFFF30]" />
              <View className="flex-1 items-center px-2"><Text className="text-3xl font-extrabold text-[#D7EF9B]">+{result.pointsEarned}</Text><Text className="mt-1 text-xs text-[#C4D7CB]">points earned</Text></View>
            </View>
            <Text className="mt-4 text-center text-sm text-[#C4D7CB]">{percentage}% correct  ·  {result.totalPoints} points total</Text>
            <TouchableOpacity onPress={() => setShowResultPopup(true)} className="mt-4 rounded-full bg-[#FFFFFF1E] px-4 py-2">
              <Text className="text-xs font-bold text-[#D7EF9B]">Open correct answers popup</Text>
            </TouchableOpacity>
          </View>
          <View className="mb-3 mt-7 flex-row items-end justify-between"><View className="flex-1 pr-2"><Text className="text-xl font-extrabold text-[#1D2922]">Answer review</Text><Text className="mt-1 text-sm text-[#818981]">Learn from every question.</Text></View><Text className="text-sm font-bold text-[#237653]">{result.score}/{result.totalQuestions}</Text></View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4" contentContainerStyle={{ gap: 8 }}>
            <TouchableOpacity onPress={() => setReviewFilter("all")} className={reviewFilter === "all" ? "rounded-full bg-[#237653] px-3.5 py-2" : "rounded-full border border-[#E6E9E3] bg-white px-3.5 py-2"}>
              <Text className={reviewFilter === "all" ? "text-xs font-bold text-white" : "text-xs font-bold text-[#69736B]"}>All ({(result.review || []).length})</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setReviewFilter("incorrect")} className={reviewFilter === "incorrect" ? "rounded-full bg-[#B65B3D] px-3.5 py-2" : "rounded-full border border-[#E6E9E3] bg-white px-3.5 py-2"}>
              <Text className={reviewFilter === "incorrect" ? "text-xs font-bold text-white" : "text-xs font-bold text-[#69736B]"}>To review ({incorrectCount})</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setReviewFilter("correct")} className={reviewFilter === "correct" ? "rounded-full bg-[#237653] px-3.5 py-2" : "rounded-full border border-[#E6E9E3] bg-white px-3.5 py-2"}>
              <Text className={reviewFilter === "correct" ? "text-xs font-bold text-white" : "text-xs font-bold text-[#69736B]"}>Correct ({correctCount})</Text>
            </TouchableOpacity>
          </ScrollView>
          {indexedReview.length === 0 ? (
            <View className="mb-3 items-center rounded-[20px] border border-[#ECEEE9] bg-white p-6">
              <Text className="text-sm font-semibold text-[#818981]">
                {reviewFilter === "incorrect" ? "No missed questions in this round!" : "No questions match this filter."}
              </Text>
            </View>
          ) : indexedReview.map((item) => (
            <View key={item.questionId} className="mb-3 rounded-[20px] border border-[#ECEEE9] bg-white p-4">
              <View className="mb-2 flex-row items-center"><View className={item.isCorrect ? "mr-2 rounded-full bg-[#E8F4EB] px-2 py-1" : "mr-2 rounded-full bg-[#FFF0EA] px-2 py-1"}><Text className={item.isCorrect ? "text-xs font-bold text-[#237653]" : "text-xs font-bold text-[#B65B3D]"}>{item.isCorrect ? "✓ Correct" : "↗ Review"}</Text></View><Text className="text-xs font-semibold text-[#89918A]">QUESTION {item.number}</Text></View>
              <Text className="text-base font-bold leading-6 text-[#253129]">{item.question}</Text>
              {!item.isCorrect && <Text className="mt-2 text-sm text-[#7B857D]">Your answer: <Text className="text-[#B65B3D]">{item.selectedOption < 0 ? "No answer" : item.options[item.selectedOption]}</Text></Text>}
              <Text className="mt-1 text-sm font-semibold text-[#237653]">Correct answer: {item.options[item.correctOption]}</Text>
            </View>
          ))}
          <TouchableOpacity onPress={startNewRound} className="mt-3 items-center rounded-2xl bg-[#237653] p-4"><Text className="font-bold text-white">Play a new random round</Text></TouchableOpacity>
          <TouchableOpacity onPress={() => router.replace("/home")} className="mt-3 items-center rounded-2xl border border-[#E6E9E3] bg-white p-4"><Text className="font-bold text-[#294332]">Choose another quiz</Text></TouchableOpacity>
          <TouchableOpacity onPress={() => router.push("/rewards")} className="mt-3 items-center p-3"><Text className="font-semibold text-[#237653]">View my rewards →</Text></TouchableOpacity>
        </ScrollView>

        <Modal visible={showResultPopup} transparent animationType="slide" onRequestClose={() => setShowResultPopup(false)}>
          <View className="flex-1 items-center justify-center bg-[#00000066] px-4 py-8">
            <View className="max-h-[86%] w-full max-w-md overflow-hidden rounded-[28px] border border-[#ECEEE9] bg-[#F7F8F5]">
              <View className="flex-row items-center justify-between bg-[#173F30] px-5 py-4">
                <View className="flex-1 pr-3">
                  <Text className="text-xs font-bold uppercase tracking-[1.2px] text-[#D7EF9B]">QUIZ SUBMITTED</Text>
                  <Text className="mt-0.5 text-xl font-extrabold text-white">{title}  ({result.score}/{result.totalQuestions})</Text>
                </View>
                <TouchableOpacity
                  onPress={() => setShowResultPopup(false)}
                  accessibilityRole="button"
                  accessibilityLabel="Close answer popup"
                  className="h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FFFFFF20]"
                >
                  <Text className="text-lg font-bold text-white">×</Text>
                </TouchableOpacity>
              </View>

              <View className="flex-row items-center justify-between border-b border-[#E6E9E3] bg-white px-5 py-3">
                <Text className="text-sm font-bold text-[#1D2922]">Correct Answers</Text>
                <View className="rounded-full bg-[#EAF2E9] px-3 py-1">
                  <Text className="text-xs font-extrabold text-[#237653]">+{result.pointsEarned} pts earned</Text>
                </View>
              </View>

              <ScrollView className="px-4 py-3" showsVerticalScrollIndicator={false}>
                {(result.review || []).map((item, index) => (
                  <View key={item.questionId} className="mb-3 rounded-2xl border border-[#ECEEE9] bg-white p-4">
                    <View className="mb-1.5 flex-row items-center justify-between">
                      <Text className="text-xs font-extrabold text-[#89918A]">QUESTION {index + 1}</Text>
                      <View className={item.isCorrect ? "rounded-full bg-[#E8F4EB] px-2.5 py-0.5" : "rounded-full bg-[#FFF0EA] px-2.5 py-0.5"}>
                        <Text className={item.isCorrect ? "text-[11px] font-bold text-[#237653]" : "text-[11px] font-bold text-[#B65B3D]"}>
                          {item.isCorrect ? "✓ Correct" : item.selectedOption < 0 ? "⏱ Unanswered" : "✕ Incorrect"}
                        </Text>
                      </View>
                    </View>
                    <Text className="text-sm font-bold leading-5 text-[#1D2922]">{item.question}</Text>
                    {!item.isCorrect ? (
                      <Text className="mt-2 text-xs font-medium text-[#7B857D]">
                        Your answer:{" "}
                        <Text className="font-bold text-[#B65B3D]">
                          {item.selectedOption < 0 ? "No answer" : item.options[item.selectedOption]}
                        </Text>
                      </Text>
                    ) : null}
                    <View className="mt-2 rounded-xl bg-[#EAF4EF] px-3 py-2">
                      <Text className="text-xs font-bold text-[#237653]">
                        ✓ Correct answer: {item.options[item.correctOption]}
                      </Text>
                    </View>
                  </View>
                ))}
              </ScrollView>

              <View className="flex-row gap-3 border-t border-[#E6E9E3] bg-white px-4 py-3.5">
                <TouchableOpacity onPress={() => setShowResultPopup(false)} className="flex-1 items-center rounded-2xl border border-[#E6E9E3] bg-white py-3.5">
                  <Text numberOfLines={1} className="font-bold text-[#486454]">Close</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={startNewRound} className="flex-1 items-center rounded-2xl bg-[#237653] py-3.5">
                  <Text numberOfLines={1} className="font-bold text-white">Play again</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    );
  }

  const question = quiz.questions[current];
  if (!question) return <SafeAreaView edges={["top", "bottom"]} className="flex-1 items-center justify-center bg-[#F7F8F5] p-6"><Text className="text-center text-lg font-bold text-[#253129]">This quiz has no questions yet.</Text><TouchableOpacity onPress={() => router.back()} className="mt-5 rounded-2xl bg-[#237653] px-6 py-3"><Text className="font-bold text-white">Go back</Text></TouchableOpacity></SafeAreaView>;
  const selected = answers[question.id];
  const answeredCount = Object.keys(answers).length;
  const progress = Math.round((answeredCount / quiz.questions.length) * 100);
  const lastQuestion = current === quiz.questions.length - 1;
  const isTimedOut = timeLeft === 0;
  const isLowTime = timeLeft <= 15;
  const canSubmit = (answeredCount === quiz.questions.length || isTimedOut) && !submitting;
  const timerLabel = String(Math.floor(timeLeft / 60)).padStart(2, "0") + ":" + String(timeLeft % 60).padStart(2, "0");
  const confirmExit = () => {
    if (answeredCount === 0 && !isTimedOut) { router.back(); return; }
    setConfirmMode("exit");
  };

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-[#F7F8F5]">
      <ScrollView className="flex-1" contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 14, paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
        <View className="mb-6 flex-row items-center justify-between gap-2">
          <TouchableOpacity onPress={confirmExit} accessibilityRole="button" accessibilityLabel="Close quiz" className="h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#E6E9E3] bg-white"><Text className="text-lg text-[#486454]">×</Text></TouchableOpacity>
          <View className="flex-1 items-center px-1">
            <Text numberOfLines={1} className="text-xs font-extrabold uppercase tracking-[1.5px] text-[#237653]">{quiz.subject}</Text>
            <Text numberOfLines={1} className="mt-0.5 text-center font-bold text-[#253129]">{quiz.title}</Text>
          </View>
          <View className="shrink-0 items-center">
            <View className={isLowTime ? "items-center rounded-[18px] bg-[#FFF0EA] px-3.5 py-2" : "items-center rounded-[18px] bg-[#EAF2E9] px-3.5 py-2"}>
              <Text className={isLowTime ? "text-[10px] font-extrabold tracking-wider text-[#B65B3D]" : "text-[10px] font-extrabold tracking-wider text-[#237653]"}>TIME LEFT</Text>
              <Text className={isLowTime ? "mt-0.5 text-lg font-extrabold text-[#B65B3D]" : "mt-0.5 text-lg font-extrabold text-[#237653]"}>◷ {timerLabel}</Text>
            </View>
            <Text className="mt-1 text-[10px] font-semibold text-[#89918A]">{answeredCount}/{quiz.questions.length} answered</Text>
          </View>
        </View>
        {submitError ? (
          <View className="mb-4 rounded-2xl border border-[#F0DAD5] bg-[#FFF5F2] p-4">
            <Text className="text-sm font-bold text-[#B65B3D]">{submitError}</Text>
            {isTimedOut ? (
              <TouchableOpacity onPress={submitQuiz} disabled={submitting} className="mt-3 self-start rounded-full bg-[#B65B3D] px-4 py-2">
                <Text className="text-xs font-bold text-white">Retry submission</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        ) : null}
        <View className="mb-6 rounded-[22px] border border-[#ECEEE9] bg-white p-4">
          <View className="mb-3 flex-row items-center justify-between"><Text className="text-sm font-bold text-[#253129]">Your progress</Text><Text className="text-xs font-extrabold text-[#237653]">10 PTS / CORRECT</Text></View>
          <View className="h-2 overflow-hidden rounded-full bg-[#EEF0EC]"><View className="h-2 rounded-full bg-[#63A67C]" style={{ width: `${progress}%` }} /></View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mt-4" contentContainerStyle={{ gap: 8 }}>
            {quiz.questions.map((item, index) => {
              const active = current === index;
              const done = answers[item.id] !== undefined;
              const buttonClass = active ? "h-9 w-9 items-center justify-center rounded-full bg-[#237653]" : done ? "h-9 w-9 items-center justify-center rounded-full bg-[#E8F4EB]" : "h-9 w-9 items-center justify-center rounded-full bg-[#F2F3F0]";
              const textClass = active ? "text-sm font-bold text-white" : done ? "text-sm font-bold text-[#237653]" : "text-sm font-semibold text-[#818981]";
              return <TouchableOpacity key={item.id} onPress={() => setCurrent(index)} accessibilityLabel={"Go to question " + (index + 1) + (done ? ", answered" : ", unanswered")} className={buttonClass}><Text className={textClass}>{index + 1}</Text></TouchableOpacity>;
            })}
          </ScrollView>
        </View>
        <Text className="mb-3 text-xs font-extrabold uppercase tracking-[1.5px] text-[#89918A]">QUESTION {current + 1} OF {quiz.questions.length}</Text>
        <View className="mb-5 rounded-[26px] border border-[#ECEEE9] bg-white p-5">
          <Text className="text-[22px] font-extrabold leading-8 text-[#1D2922]">{question.question}</Text>
          <Text className="mb-2 mt-3 text-sm text-[#89918A]">Choose one answer</Text>
          {question.options.map((option, index) => {
            const isSelected = selected === index;
            return <TouchableOpacity key={question.id + "-" + index} onPress={() => setAnswers((previous) => ({ ...previous, [question.id]: index }))} accessibilityRole="radio" accessibilityState={{ selected: isSelected }} className={isSelected ? "mt-3 flex-row items-center rounded-2xl border-2 border-[#237653] bg-[#F0F6F0] p-4" : "mt-3 flex-row items-center rounded-2xl border border-[#E8EAE5] bg-white p-4"}>
              <View className={isSelected ? "mr-3 h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#237653]" : "mr-3 h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F2F3F0]"}><Text className={isSelected ? "font-bold text-white" : "font-bold text-[#69736B]"}>{letters[index] || String(index + 1)}</Text></View>
              <Text className={isSelected ? "flex-1 font-semibold leading-5 text-[#237653]" : "flex-1 font-semibold leading-5 text-[#455148]"}>{option}</Text>
              {isSelected && <Text className="ml-2 shrink-0 font-bold text-[#237653]">✓</Text>}
            </TouchableOpacity>;
          })}
        </View>
      </ScrollView>
      <View className="border-t border-[#E8EAE5] bg-[#F7F8F5] px-5 pb-4 pt-3">
        <View className="flex-row gap-3">
          <TouchableOpacity disabled={current === 0} onPress={() => setCurrent((value) => value - 1)} className={current === 0 ? "flex-1 items-center rounded-2xl bg-[#ECEEE9] px-3 py-4" : "flex-1 items-center rounded-2xl border border-[#E6E9E3] bg-white px-3 py-4"}><Text numberOfLines={1} className={current === 0 ? "font-bold text-[#A6ADA7]" : "font-bold text-[#486454]"}>← Previous</Text></TouchableOpacity>
          {lastQuestion || isTimedOut ? (
            <TouchableOpacity
              disabled={!canSubmit}
              onPress={submitQuiz}
              className={canSubmit ? "flex-1 items-center rounded-2xl bg-[#237653] px-3 py-4" : "flex-1 items-center rounded-2xl bg-[#A8BDAE] px-3 py-4"}
            >
              {submitting ? <ActivityIndicator color="white" /> : <Text numberOfLines={1} className="font-bold text-white">{isTimedOut ? "Submit now ✓" : "Submit & see score ✓"}</Text>}
            </TouchableOpacity>
          ) : (
            <TouchableOpacity onPress={() => setCurrent((value) => value + 1)} className="flex-1 items-center rounded-2xl bg-[#237653] px-3 py-4"><Text numberOfLines={1} className="font-bold text-white">Next question →</Text></TouchableOpacity>
          )}
        </View>
        {lastQuestion && !isTimedOut && answeredCount < quiz.questions.length && <Text className="mt-2 text-center text-xs text-[#818981]">Answer every question to finish.</Text>}
      </View>

      <Modal visible={confirmMode !== null} transparent animationType="fade" onRequestClose={() => setConfirmMode(null)}>
        <View className="flex-1 items-center justify-center bg-[#00000055] px-6">
          <View className="w-full max-w-sm rounded-[26px] border border-[#ECEEE9] bg-white p-6">
            <Text className="text-xl font-extrabold text-[#1D2922]">Leave this quiz?</Text>
            <Text className="mt-2 text-sm leading-5 text-[#69736B]">Your answers in this attempt will be lost.</Text>
            <View className="mt-6 flex-row gap-3">
              <TouchableOpacity onPress={() => setConfirmMode(null)} className="flex-1 items-center rounded-2xl border border-[#E6E9E3] bg-white p-3.5">
                <Text numberOfLines={1} className="font-bold text-[#486454]">Keep playing</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  setConfirmMode(null);
                  router.back();
                }}
                className="flex-1 items-center rounded-2xl bg-[#B65B3D] p-3.5"
              >
                <Text numberOfLines={1} className="font-bold text-white">Leave</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
