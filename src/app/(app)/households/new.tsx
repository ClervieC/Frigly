import { router } from "expo-router";
import { useState } from "react";
import { Text, View } from "react-native";
import { Button } from "@/components/ui/Button";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { TextField } from "@/components/ui/TextField";
import { supabase } from "@/lib/supabase";

export default function NewHouseholdScreen() {
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleCreate() {
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Le nom du foyer est requis.");
      return;
    }
    setError(null);
    setPending(true);
    const { data, error } = await supabase.rpc("create_household", { p_name: trimmed });
    setPending(false);
    if (error) {
      setError(error.message);
      return;
    }
    router.replace(`/households/${data}`);
  }

  return (
    <View className="gap-6">
      <ScreenHeader title="Créer un foyer" />
      <Text className="text-center text-sm text-neutral-500">
        Vous serez administrateur du foyer (gestion des membres uniquement, mêmes droits que tous
        sur le contenu du frigo).
      </Text>

      <View className="gap-4">
        <TextField
          label="Nom du foyer"
          value={name}
          onChangeText={setName}
          placeholder="Ex. Appart Rue de la Paix"
        />
        {error && <Text className="text-sm text-coral-600">{error}</Text>}
        <Button onPress={handleCreate} loading={pending}>
          Créer le foyer
        </Button>
      </View>
    </View>
  );
}
