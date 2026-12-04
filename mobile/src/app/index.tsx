import { Redirect } from "expo-router";
import { ActivityIndicator, View } from "react-native";
import { useAuth } from "../../context/AuthContext";

export default function Index() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-[#F7F8F5]">
        <ActivityIndicator size="large" color="#237653" />
      </View>
    );
  }

  return user ? (
    <Redirect href="/home" />
  ) : (
    <Redirect href="/(auth)/login" />
  );
}