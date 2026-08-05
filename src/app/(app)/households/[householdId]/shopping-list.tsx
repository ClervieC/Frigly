import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { useRealtimeShoppingList } from "@/hooks/useRealtimeShoppingList";
import { supabase } from "@/lib/supabase";

type Suggestion = { name: string; count: number };

export default function ShoppingListScreen() {
  const { householdId } = useLocalSearchParams<{ householdId: string }>();
  const items = useRealtimeShoppingList(householdId);
  const [newItem, setNewItem] = useState("");
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);

  useEffect(() => {
    if (!householdId || items === null) return;

    async function loadSuggestions() {
      const [{ data: events }, { data: activeItems }] = await Promise.all([
        supabase
          .from("item_events")
          .select("items(name)")
          .eq("household_id", householdId!)
          .eq("action", "consumed")
          .order("created_at", { ascending: false })
          .limit(200),
        supabase.from("items").select("name").eq("household_id", householdId!).eq("status", "active"),
      ]);

      const excluded = new Set([
        ...(activeItems ?? []).map((i) => i.name.toLowerCase()),
        ...(items ?? [])
          .filter((i) => !i.checked)
          .map((i) => i.name.toLowerCase()),
      ]);

      const counts = new Map<string, number>();
      for (const event of events ?? []) {
        const name = (event.items as unknown as { name: string } | null)?.name;
        if (!name || excluded.has(name.toLowerCase())) continue;
        counts.set(name, (counts.get(name) ?? 0) + 1);
      }

      const ranked = [...counts.entries()]
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);
      setSuggestions(ranked);
    }
    loadSuggestions();
  }, [householdId, items]);

  async function addItem(name: string) {
    const trimmed = name.trim();
    if (!trimmed || !householdId) return;
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;
    await supabase.from("shopping_list_items").insert({
      household_id: householdId,
      name: trimmed,
      added_by: user.id,
    });
    setNewItem("");
  }

  async function toggleChecked(id: string, checked: boolean) {
    await supabase.from("shopping_list_items").update({ checked: !checked }).eq("id", id);
  }

  async function removeChecked() {
    if (!householdId) return;
    await supabase
      .from("shopping_list_items")
      .delete()
      .eq("household_id", householdId)
      .eq("checked", true);
  }

  const hasChecked = (items ?? []).some((i) => i.checked);

  return (
    <View className="gap-6">
      <ScreenHeader title="Liste de courses" />

      {suggestions.length > 0 && (
        <View className="gap-2">
          <Text className="text-sm font-semibold text-sage-700 dark:text-sage-400">💡 Suggestions</Text>
          <View className="flex-row flex-wrap gap-2">
            {suggestions.map((s) => (
              <Pressable key={s.name} onPress={() => addItem(s.name)}>
                <View className="rounded-full border border-sage-300 px-3 py-1.5 dark:border-sage-700">
                  <Text className="text-sm text-sage-800 dark:text-sage-200">+ {s.name}</Text>
                </View>
              </Pressable>
            ))}
          </View>
        </View>
      )}

      <View className="flex-row gap-2">
        <TextInput
          value={newItem}
          onChangeText={setNewItem}
          onSubmitEditing={() => addItem(newItem)}
          placeholder="Ajouter un article…"
          placeholderTextColor="#a3a3a3"
          className="flex-1 rounded-xl border border-sage-200 bg-white px-4 py-3.5 text-base text-neutral-900 focus:border-sage-500 dark:border-sage-800 dark:bg-cream-950 dark:text-neutral-100"
        />
        <Pressable onPress={() => addItem(newItem)}>
          <View className="items-center justify-center rounded-xl bg-sage-600 px-5 py-3.5">
            <Text className="font-sans-semibold text-white">Ajouter</Text>
          </View>
        </Pressable>
      </View>

      <Card className="py-0">
        {(items ?? []).length === 0 ? (
          <View className="items-center gap-2 py-6">
            <Text className="text-2xl">🛒</Text>
            <Text className="text-sm text-neutral-500">Liste vide.</Text>
          </View>
        ) : (
          (items ?? []).map((item, index) => (
            <Pressable key={item.id} onPress={() => toggleChecked(item.id, item.checked)}>
              <View
                className={`flex-row items-center gap-3 py-2.5 ${index === 0 ? "" : "border-t border-sage-100 dark:border-sage-800"}`}
              >
                <View
                  className={`h-5 w-5 items-center justify-center rounded border ${
                    item.checked
                      ? "border-sage-600 bg-sage-600"
                      : "border-neutral-300 dark:border-neutral-600"
                  }`}
                >
                  {item.checked && <Text className="text-xs text-white">✓</Text>}
                </View>
                <Text
                  className={`text-base ${
                    item.checked
                      ? "text-neutral-400 line-through"
                      : "text-neutral-900 dark:text-neutral-100"
                  }`}
                >
                  {item.name}
                </Text>
              </View>
            </Pressable>
          ))
        )}
      </Card>

      {hasChecked && (
        <Pressable onPress={removeChecked}>
          <Text className="text-center text-sm text-neutral-500 underline">
            Retirer les articles cochés
          </Text>
        </Pressable>
      )}
    </View>
  );
}
