import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Image, Pressable, Text, View } from "react-native";
import { Button } from "@/components/ui/Button";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { TextField } from "@/components/ui/TextField";
import { pickAndUploadItemPhoto } from "@/lib/itemPhoto";
import { supabase } from "@/lib/supabase";
import { addDays, todayDateOnly } from "@/lib/urgency";

const DEFAULT_WINDOW_DAYS = 3;
const DEFAULT_WEIGHT_GRAMS = 400;

export default function NewLeftoverScreen() {
  const { householdId } = useLocalSearchParams<{ householdId: string }>();
  const [name, setName] = useState("");
  const [prepDate, setPrepDate] = useState(todayDateOnly());
  const [windowDays, setWindowDays] = useState(String(DEFAULT_WINDOW_DAYS));
  const [portions, setPortions] = useState("1");
  const [totalWeight, setTotalWeight] = useState("");
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handlePickPhoto() {
    if (!householdId) return;
    setError(null);
    setUploadingPhoto(true);
    try {
      const url = await pickAndUploadItemPhoto(householdId);
      if (url) setPhotoUrl(url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur lors de l'ajout de la photo.");
    }
    setUploadingPhoto(false);
  }

  async function handleSubmit() {
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError("Le nom du plat est requis.");
      return;
    }
    if (!prepDate) {
      setError("La date de préparation est requise.");
      return;
    }

    const days = Number(windowDays) || DEFAULT_WINDOW_DAYS;
    const qty = Number(portions.replace(",", ".")) || 1;
    const weight = totalWeight ? Number(totalWeight.replace(",", ".")) : DEFAULT_WEIGHT_GRAMS;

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
      type: "leftover",
      name: trimmedName,
      category: "leftover",
      quantity_unit_count: qty,
      initial_unit_count: qty,
      weight_grams_per_unit: weight / qty,
      prep_date: prepDate,
      expiration_date: addDays(prepDate, days),
      photo_url: photoUrl,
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
      <ScreenHeader title="Ajouter un reste" />

      <TextField label="Nom" value={name} onChangeText={setName} placeholder="Ex. Ragoût de boeuf" />

      <View className="flex-row gap-4">
        <View className="flex-1">
          <TextField
            label="Préparé le (AAAA-MM-JJ)"
            value={prepDate}
            onChangeText={setPrepDate}
          />
        </View>
        <View className="flex-1">
          <TextField
            label="À consommer sous (jours)"
            value={windowDays}
            onChangeText={setWindowDays}
            keyboardType="numeric"
          />
        </View>
      </View>

      <View className="flex-row gap-4">
        <View className="flex-1">
          <TextField
            label="Portions"
            value={portions}
            onChangeText={setPortions}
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

      <View className="gap-2">
        <Text className="font-sans-medium text-sm text-neutral-700 dark:text-neutral-300">
          📷 Photo
        </Text>
        {photoUrl && (
          <Image source={{ uri: photoUrl }} className="h-32 w-32 rounded-xl" resizeMode="cover" />
        )}
        <Pressable onPress={handlePickPhoto} className="self-start">
          <View className="rounded-full border border-sage-300 px-4 py-2.5 dark:border-sage-700">
            <Text className="text-sm text-sage-800 dark:text-sage-200">
              {uploadingPhoto ? "Envoi…" : photoUrl ? "Changer la photo" : "Ajouter une photo"}
            </Text>
          </View>
        </Pressable>
      </View>

      {error && <Text className="text-sm text-coral-600">{error}</Text>}

      <Button onPress={handleSubmit} loading={pending}>
        Ajouter
      </Button>
    </View>
  );
}
