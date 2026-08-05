import { LinearGradient } from "expo-linear-gradient";
import { Redirect, Slot } from "expo-router";
import { ActivityIndicator, KeyboardAvoidingView, Platform, View } from "react-native";
import Animated, { FadeIn, FadeInUp } from "react-native-reanimated";
import { Logo } from "@/components/ui/Logo";
import { useAuth } from "@/lib/auth-context";

export default function AuthLayout() {
  const { session, loading } = useAuth();

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-cream-100 dark:bg-cream-900">
        <ActivityIndicator />
      </View>
    );
  }

  if (session) return <Redirect href="/households" />;

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      className="flex-1"
    >
      <LinearGradient
        colors={["#E7EEE4", "#FBF7EF", "#FBF7EF"]}
        locations={[0, 0.55, 1]}
        style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }}
      />
      {/* Halo décoratif — écho de l'insigne circulaire du logo */}
      <View
        pointerEvents="none"
        className="absolute -top-24 -right-24 h-72 w-72 rounded-full bg-coral-100/40"
      />
      <View
        pointerEvents="none"
        className="absolute -bottom-32 -left-16 h-80 w-80 rounded-full bg-sage-200/40"
      />

      <View className="flex-1 items-center justify-center p-6">
        <View className="w-full max-w-sm gap-6">
          <Animated.View entering={FadeIn.duration(700)} className="items-center pb-2">
            <Logo size={140} />
          </Animated.View>
          <Animated.View entering={FadeInUp.delay(180).duration(650)}>
            <Slot />
          </Animated.View>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
