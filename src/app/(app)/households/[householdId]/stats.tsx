import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { supabase } from "@/lib/supabase";

function formatKg(grams: number | null) {
  return ((grams ?? 0) / 1000).toLocaleString("fr-FR", { maximumFractionDigits: 1 });
}

export default function StatsScreen() {
  const { householdId } = useLocalSearchParams<{ householdId: string }>();
  const [stats, setStats] = useState<
    { grams_saved: number | null; grams_wasted: number | null } | undefined
  >(undefined);

  useEffect(() => {
    if (!householdId) return;
    const now = new Date();
    const monthStart = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-01`;

    supabase
      .from("v_household_monthly_stats")
      .select("grams_saved, grams_wasted, month")
      .eq("household_id", householdId)
      .then(({ data }) => {
        const row = data?.find((r) => r.month?.startsWith(monthStart));
        setStats(row ?? { grams_saved: 0, grams_wasted: 0 });
      });
  }, [householdId]);

  if (stats === undefined) {
    return (
      <View className="flex-1 items-center justify-center py-12">
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <View className="gap-6">
      <ScreenHeader title="Statistiques du mois" />

      <View className="flex-row gap-3">
        <Card className="flex-1 items-center gap-1">
          <Text className="text-2xl">🌱</Text>
          <Text className="text-2xl font-serif text-emerald-600">{formatKg(stats.grams_saved)} kg</Text>
          <Text className="text-sm text-neutral-500">sauvés</Text>
        </Card>
        <Card className="flex-1 items-center gap-1">
          <Text className="text-2xl">🗑️</Text>
          <Text className="text-2xl font-serif text-coral-600">{formatKg(stats.grams_wasted)} kg</Text>
          <Text className="text-sm text-neutral-500">jetés</Text>
        </Card>
      </View>

      <Text className="text-sm text-neutral-500">
        Calculé à partir des produits marqués consommés ou jetés ce mois-ci par tout le foyer.
      </Text>
    </View>
  );
}
