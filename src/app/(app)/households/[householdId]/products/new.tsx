import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Button } from "@/components/ui/Button";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { TextField } from "@/components/ui/TextField";
import { categoryIcon } from "@/lib/categoryIcons";
import { supabase } from "@/lib/supabase";
import { addDays, todayDateOnly } from "@/lib/urgency";
import type { Database } from "@/types/database.types";

type CategoryDefault = Database["public"]["Tables"]["category_defaults"]["Row"];

export default function NewProductScreen() {
  const { householdId, barcode, name: prefillName, category: prefillCategory, quantity: prefillQuantity, totalWeight: prefillWeight } =
    useLocalSearchParams<{
      householdId: string;
      barcode?: string;
      name?: string;
      category?: string;
      quantity?: string;
      totalWeight?: string;
    }>();
  const [categories, setCategories] = useState<CategoryDefault[]>([]);
  const [name, setName] = useState(prefillName ?? "");
  const [category, setCategory] = useState<string | null>(prefillCategory || null);
  const [quantity, setQuantity] = useState(prefillQuantity || "1");
  const [totalWeight, setTotalWeight] = useState(prefillWeight ?? "");
  const [expirationDate, setExpirationDate] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notFoundNotice, setNotFoundNotice] = useState(false);
  const [pending, setPending] = useState(false);

  const selectedCategory = categories.find((c) => c.category === category);
  const isNonPerishable = selectedCategory?.default_expiry_days == null;

  useEffect(() => {
    supabase
      .from("category_defaults")
      .select("*")
      .neq("category", "leftover")
      .order("sort_order", { ascending: true })
      .then(({ data }) => {
        const list = data ?? [];
        setCategories(list);
        if (prefillCategory) {
          const match = list.find((c) => c.category === prefillCategory);
          if (match?.default_expiry_days != null) {
            setExpirationDate(addDays(todayDateOnly(), match.default_expiry_days));
          }
        }
        if (barcode && !prefillCategory) setNotFoundNotice(true);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleSelectCategory(cat: CategoryDefault) {
    setCategory(cat.category);
    setExpirationDate(cat.default_expiry_days != null ? addDays(todayDateOnly(), cat.default_expiry_days) : "");
  }

  async function handleSubmit() {
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError("Le nom du produit est requis.");
      return;
    }
    if (!category) {
      setError("Choisissez une catégorie.");
      return;
    }
    if (!isNonPerishable && !expirationDate) {
      setError("La date de péremption est requise.");
      return;
    }

    const qty = Number(quantity.replace(",", ".")) || 1;
    const weight = totalWeight ? Number(totalWeight.replace(",", ".")) : null;
    const weightPerUnit = weight && qty > 0 ? weight / qty : (selectedCategory?.default_weight_grams ?? null);

    setError(null);
    setPending(true);
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setPending(false);
      setError("Session expirée.");
      return;
    }
    const { error } = await supabase.from("items").insert({
      household_id: householdId!,
      added_by: user.id,
      type: "product",
      name: trimmedName,
      category,
      barcode: barcode || null,
      quantity_unit_count: qty,
      initial_unit_count: qty,
      weight_grams_per_unit: weightPerUnit,
      expiration_date: isNonPerishable ? null : expirationDate,
    });
    setPending(false);
    if (error) {
      setError(error.message);
      return;
    }
    router.back();
  }

  return (
    <View className="gap-6">
      <View className="gap-2">
        <ScreenHeader title="Ajouter un produit" />
        <Pressable
          onPress={() => router.push(`/households/${householdId}/products/scan`)}
          className="self-center"
        >
          <Text className="text-sm text-sage-700 underline dark:text-sage-400">
            📷 Scanner un code-barres
          </Text>
        </Pressable>
      </View>

      {notFoundNotice && (
        <Text className="text-sm text-neutral-500">
          Produit non trouvé dans Open Food Facts — complétez les informations manuellement.
        </Text>
      )}

      <TextField label="Nom" value={name} onChangeText={setName} placeholder="Ex. Yaourts nature" />

      <View className="gap-2">
        <Text className="font-sans-medium text-sm text-neutral-700 dark:text-neutral-300">
          Catégorie
        </Text>
        <View className="flex-row flex-wrap gap-2">
          {categories.map((cat) => (
            <Pressable key={cat.category} onPress={() => handleSelectCategory(cat)}>
              <View
                className={`rounded-full border px-3.5 py-2 ${
                  category === cat.category
                    ? "border-sage-600 bg-sage-600"
                    : "border-sage-200 dark:border-sage-700"
                }`}
              >
                <Text
                  className={`text-sm ${
                    category === cat.category
                      ? "text-white"
                      : "text-neutral-700 dark:text-neutral-300"
                  }`}
                >
                  {categoryIcon(cat.category)} {cat.label_fr}
                </Text>
              </View>
            </Pressable>
          ))}
        </View>
      </View>

      <View className="flex-row gap-4">
        <View className="flex-1">
          <TextField
            label="Quantité"
            value={quantity}
            onChangeText={setQuantity}
            keyboardType="numeric"
          />
        </View>
        <View className="flex-1">
          <TextField
            label="Poids total (g)"
            value={totalWeight}
            onChangeText={setTotalWeight}
            keyboardType="numeric"
            placeholder="Optionnel"
          />
        </View>
      </View>

      {!isNonPerishable && (
        <TextField
          label="Date de péremption (AAAA-MM-JJ)"
          value={expirationDate}
          onChangeText={setExpirationDate}
          placeholder="2026-08-15"
        />
      )}

      {error && <Text className="text-sm text-coral-600">{error}</Text>}

      <Button onPress={handleSubmit} loading={pending}>
        Ajouter
      </Button>
    </View>
  );
}
