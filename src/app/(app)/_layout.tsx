import { LinearGradient } from "expo-linear-gradient";
import { Redirect, Slot, useRouter } from "expo-router";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import { Logo } from "@/components/ui/Logo";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { useAuth } from "@/lib/auth-context";
import { supabase } from "@/lib/supabase";

const GRADIENT_LIGHT = ["#E7EEE4", "#FBF7EF", "#FBF7EF"] as const;
const GRADIENT_DARK = ["#242A20", "#1C1B16", "#1C1B16"] as const;

export default function AppLayout() {
  const { session, loading } = useAuth();
  const router = useRouter();
  const isDark = useColorScheme() === "dark";

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-cream-100 dark:bg-cream-900">
        <ActivityIndicator />
      </View>
    );
  }

  if (!session) return <Redirect href="/login" />;

  async function handleLogout() {
    await supabase.auth.signOut();
    router.replace("/login");
  }

  return (
    <View className="flex-1">
      <LinearGradient
        colors={isDark ? GRADIENT_DARK : GRADIENT_LIGHT}
        locations={[0, 0.35, 1]}
        style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }}
      />
      <View className="flex-row items-center justify-between border-b border-sage-100 px-5 py-3.5 dark:border-sage-800">
        <Pressable onPress={() => router.push("/households")}>
          <Logo size={44} />
        </Pressable>
        <Pressable onPress={handleLogout}>
          <Text className="text-sm text-neutral-500">Déconnexion</Text>
        </Pressable>
      </View>
      <ScrollView contentContainerClassName="mx-auto w-full max-w-2xl flex-1" className="flex-1">
        <View className="p-5">
          <Slot />
        </View>
      </ScrollView>
    </View>
  );
}
