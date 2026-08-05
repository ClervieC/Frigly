import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Image, Pressable, Text, View } from "react-native";
import { Button } from "@/components/ui/Button";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import type { Item } from "@/hooks/useRealtimeItems";
import { categoryIcon } from "@/lib/categoryIcons";
import { supabase } from "@/lib/supabase";

export default function ItemDetailScreen() {
  const { householdId, itemId } = useLocalSearchParams<{ householdId: string; itemId: string }>();
  const [item, setItem] = useState<Item | null | undefined>(undefined);
  const [isAdmin, setIsAdmin] = useState(false);
  const [units, setUnits] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!itemId || !householdId) return;

    async function load() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      const [{ data: itemData }, { data: memberData }] = await Promise.all([
        supabase.from("items").select("*").eq("id", itemId).maybeSingle(),
        user
          ? supabase
              .from("household_members")
              .select("role")
              .eq("household_id", householdId)
              .eq("user_id", user.id)
              .maybeSingle()
          : Promise.resolve({ data: null }),
      ]);

      setItem(itemData);
      setIsAdmin(memberData?.role === "admin");
      if (itemData) setUnits(itemData.quantity_unit_count);
    }
    load();
  }, [itemId, householdId]);

  async function handleMark(action: "consumed" | "wasted") {
    if (!item) return;
    setError(null);
    setPending(true);
    const { error } = await supabase.rpc("mark_item_progress", {
      p_item_id: item.id,
      p_action: action,
      p_units: units,
    });
    setPending(false);
    if (error) {
      setError(error.message);
      return;
    }
    router.back();
  }

  if (item === undefined) {
    return (
      <View className="flex-1 items-center justify-center py-12">
        <ActivityIndicator />
      </View>
    );
  }

  if (!item) {
    return (
      <View className="gap-4">
        <Text className="text-sm text-neutral-500">Produit introuvable.</Text>
      </View>
    );
  }

  return (
    <View className="gap-6">
      <View className="gap-2">
        <ScreenHeader title={item.name} />
        {isAdmin && (
          <Pressable
            onPress={() => router.push(`/households/${householdId}/items/${itemId}/edit`)}
            className="self-center"
          >
            <Text className="text-sm text-sage-700 underline dark:text-sage-400">✎ Modifier</Text>
          </Pressable>
        )}
      </View>

      {item.photo_url && (
        <Image
          source={{ uri: item.photo_url }}
          className="h-44 w-full rounded-xl"
          resizeMode="cover"
        />
      )}

      <View className="items-center">
        <View className="-rotate-1 rounded-md bg-sage-100 px-2.5 py-1 dark:bg-sage-800">
          <Text className="text-xs font-sans-bold uppercase tracking-wide text-sage-700 dark:text-sage-300">
            {categoryIcon(item.category)} {item.type === "leftover" ? "Reste" : "Produit"}
          </Text>
        </View>
      </View>

      <Text className="text-center text-sm text-neutral-500">
        Quantité restante : {item.quantity_unit_count}
      </Text>

      <View className="items-center gap-3">
        <Text className="font-sans-medium text-sm text-neutral-700 dark:text-neutral-300">
          Quantité à traiter
        </Text>
        <View className="flex-row items-center gap-5">
          <Pressable
            onPress={() => setUnits((u) => Math.max(1, u - 1))}
            className="h-11 w-11 items-center justify-center rounded-full border border-neutral-300 dark:border-neutral-600"
          >
            <Text className="text-lg text-neutral-900 dark:text-neutral-100">−</Text>
          </Pressable>
          <Text className="min-w-8 text-center text-lg text-neutral-900 dark:text-neutral-100">
            {units}
          </Text>
          <Pressable
            onPress={() => setUnits((u) => Math.min(item.quantity_unit_count, u + 1))}
            className="h-11 w-11 items-center justify-center rounded-full border border-neutral-300 dark:border-neutral-600"
          >
            <Text className="text-lg text-neutral-900 dark:text-neutral-100">+</Text>
          </Pressable>
        </View>
      </View>

      {error && <Text className="text-center text-sm text-coral-600">{error}</Text>}

      <View className="gap-3">
        <Button onPress={() => handleMark("consumed")} loading={pending}>
          Consommé
        </Button>
        <Button variant="outline" onPress={() => handleMark("wasted")} loading={pending}>
          Jeté
        </Button>
      </View>
    </View>
  );
}
