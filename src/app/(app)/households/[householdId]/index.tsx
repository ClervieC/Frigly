import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { UrgencyList } from "@/components/fridge/UrgencyList";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { supabase } from "@/lib/supabase";

type Household = { id: string; name: string; status: "active" | "paused" };

function NavLink({ icon, label, onPress }: { icon: string; label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} hitSlop={6} className="flex-row items-center gap-1">
      <Text className="text-xs">{icon}</Text>
      <Text className="font-sans-medium text-sm text-sage-700 underline dark:text-sage-400">
        {label}
      </Text>
    </Pressable>
  );
}

export default function HouseholdScreen() {
  const { householdId } = useLocalSearchParams<{ householdId: string }>();
  const router = useRouter();
  const [household, setHousehold] = useState<Household | null | undefined>(undefined);

  useEffect(() => {
    if (!householdId) return;
    supabase
      .from("households")
      .select("id, name, status")
      .eq("id", householdId)
      .maybeSingle()
      .then(({ data }) => setHousehold(data as Household | null));
  }, [householdId]);

  if (household === undefined) {
    return (
      <View className="flex-1 items-center justify-center py-12">
        <ActivityIndicator />
      </View>
    );
  }

  if (!household) {
    return (
      <View className="gap-4">
        <Text className="text-base text-neutral-500">Foyer introuvable.</Text>
      </View>
    );
  }

  return (
    <View className="gap-7">
      <View className="gap-3">
        <ScreenHeader
          title={household.name}
          subtitle={household.status === "paused" ? "en pause" : undefined}
        />
        <View className="flex-row flex-wrap justify-center gap-x-4 gap-y-1.5">
          <NavLink icon="🛒" label="Courses" onPress={() => router.push(`/households/${household.id}/shopping-list`)} />
          <NavLink icon="📊" label="Stats" onPress={() => router.push(`/households/${household.id}/stats`)} />
          <NavLink icon="👥" label="Membres" onPress={() => router.push(`/households/${household.id}/members`)} />
        </View>
      </View>

      <View className="flex-row justify-center gap-2.5">
        <Pressable
          onPress={() => router.push(`/households/${household.id}/products/new`)}
          hitSlop={4}
          className="flex-row items-center gap-1.5 rounded-full bg-sage-600 py-2 pl-3 pr-4 active:opacity-80 dark:bg-sage-500"
        >
          <Text className="text-sm">🥕</Text>
          <Text className="font-sans-semibold text-sm text-white">Produit</Text>
        </Pressable>
        <Pressable
          onPress={() => router.push(`/households/${household.id}/leftovers/new`)}
          hitSlop={4}
          className="flex-row items-center gap-1.5 rounded-full border border-coral-300 py-2 pl-3 pr-4 active:opacity-70 dark:border-coral-700"
        >
          <Text className="text-sm">🍲</Text>
          <Text className="font-sans-semibold text-sm text-coral-700 dark:text-coral-400">Reste</Text>
        </Pressable>
      </View>

      <UrgencyList householdId={household.id} />
    </View>
  );
}
