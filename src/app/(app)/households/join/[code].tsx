import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Text, View } from "react-native";
import { Button } from "@/components/ui/Button";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { supabase } from "@/lib/supabase";

export default function JoinHouseholdScreen() {
  const { code } = useLocalSearchParams<{ code: string }>();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!code) return;
    supabase.rpc("redeem_invite", { p_code: code }).then(({ data, error }) => {
      if (error) {
        setError(error.message);
        return;
      }
      router.replace(`/households/${data}`);
    });
  }, [code]);

  if (!error) {
    return (
      <View className="flex-1 items-center justify-center py-12">
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <View className="gap-4">
      <ScreenHeader title="Impossible de rejoindre ce foyer" fallbackHref="/households" />
      <Text className="text-center text-sm text-neutral-500">{error}</Text>
      <Button variant="outline" onPress={() => router.replace("/households")}>
        Retour à mes foyers
      </Button>
    </View>
  );
}
