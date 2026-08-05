import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { Button } from "@/components/ui/Button";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { TextField } from "@/components/ui/TextField";
import type { Item } from "@/hooks/useRealtimeItems";
import { categoryIcon } from "@/lib/categoryIcons";
import { supabase } from "@/lib/supabase";
import type { Database } from "@/types/database.types";

type CategoryDefault = Database["public"]["Tables"]["category_defaults"]["Row"];

export default function EditItemScreen() {
  const { householdId, itemId } = useLocalSearchParams<{ householdId: string; itemId: string }>();
  const [item, setItem] = useState<Item | null | undefined>(undefined);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [categories, setCategories] = useState<CategoryDefault[]>([]);
  const [name, setName] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const [expirationDate, setExpirationDate] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!itemId || !householdId) return;

    async function load() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      const [{ data: itemData }, { data: memberData }, { data: categoryData }] = await Promise.all([
        supabase.from("items").select("*").eq("id", itemId).maybeSingle(),
        user
          ? supabase
              .from("household_members")
              .select("role")
              .eq("household_id", householdId)
              .eq("user_id", user.id)
              .maybeSingle()
          : Promise.resolve({ data: null }),
        supabase.from("category_defaults").select("*").order("sort_order", { ascending: true }),
      ]);

      setItem(itemData);
      setIsAdmin(memberData?.role === "admin");
      setCategories(categoryData ?? []);
      if (itemData) {
        setName(itemData.name);
        setCategory(itemData.category);
        setExpirationDate(itemData.expiration_date ?? "");
      }
    }
    load();
  }, [itemId, householdId]);

  async function handleSubmit() {
    if (!item) return;
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError("Le nom est requis.");
      return;
    }

    setError(null);
    setPending(true);
    const { error } = await supabase
      .from("items")
      .update({ name: trimmedName, category, expiration_date: expirationDate || null })
      .eq("id", item.id);
    setPending(false);
    if (error) {
      setError(error.message);
      return;
    }
    router.back();
  }

  if (item === undefined || isAdmin === null) {
    return (
      <View className="flex-1 items-center justify-center py-12">
        <ActivityIndicator />
      </View>
    );
  }

  if (!item) {
    return <Text className="text-sm text-neutral-500">Produit introuvable.</Text>;
  }

  if (!isAdmin) {
    return (
      <View className="gap-4">
        <ScreenHeader title="Modifier" />
        <Text className="text-center text-base text-neutral-500">
          Seul un administrateur du foyer peut modifier les détails d&apos;un item.
        </Text>
      </View>
    );
  }

  const relevantCategories = categories.filter((c) =>
    item.type === "leftover" ? c.category === "leftover" : c.category !== "leftover",
  );

  return (
    <View className="gap-6">
      <ScreenHeader title={item.type === "leftover" ? "Modifier le reste" : "Modifier le produit"} />

      <TextField label="Nom" value={name} onChangeText={setName} />

      {relevantCategories.length > 1 && (
        <View className="gap-2">
          <Text className="font-sans-medium text-sm text-neutral-700 dark:text-neutral-300">
            Catégorie
          </Text>
          <View className="flex-row flex-wrap gap-2">
            {relevantCategories.map((cat) => (
              <Pressable key={cat.category} onPress={() => setCategory(cat.category)}>
                <View
                  className={`rounded-full border px-3.5 py-2 ${
                    category === cat.category
                      ? "border-sage-600 bg-sage-600"
                      : "border-sage-200 dark:border-sage-700"
                  }`}
                >
                  <Text
                    className={`text-sm ${
                      category === cat.category ? "text-white" : "text-neutral-700 dark:text-neutral-300"
                    }`}
                  >
                    {categoryIcon(cat.category)} {cat.label_fr}
                  </Text>
                </View>
              </Pressable>
            ))}
          </View>
        </View>
      )}

      <TextField
        label={item.type === "leftover" ? "Date limite de consommation (AAAA-MM-JJ)" : "Date de péremption (AAAA-MM-JJ)"}
        value={expirationDate}
        onChangeText={setExpirationDate}
        placeholder="2026-08-15"
      />

      {item.type === "leftover" && item.prep_date && (
        <Text className="text-xs text-neutral-500">
          Préparé le {item.prep_date} — non modifiable.
        </Text>
      )}

      {error && <Text className="text-sm text-coral-600">{error}</Text>}

      <Button onPress={handleSubmit} loading={pending}>
        Enregistrer
      </Button>
    </View>
  );
}
