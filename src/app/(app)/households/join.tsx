import { router } from "expo-router";
import { useState } from "react";
import { Text, View } from "react-native";
import { Button } from "@/components/ui/Button";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { TextField } from "@/components/ui/TextField";
import { supabase } from "@/lib/supabase";

export default function JoinByCodeScreen() {
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleJoin() {
    const trimmed = code.trim();
    if (!trimmed) {
      setError("Entrez le code d'invitation.");
      return;
    }
    setError(null);
    setPending(true);
    const { data, error } = await supabase.rpc("redeem_invite", { p_code: trimmed });
    setPending(false);
    if (error) {
      setError("Code invalide ou expiré.");
      return;
    }
    router.replace(`/households/${data}`);
  }

  return (
    <View className="gap-6">
      <ScreenHeader title="Rejoindre un foyer" />
      <Text className="text-center text-sm text-neutral-500">
        Demandez le code d&apos;invitation à un membre du foyer, dans son écran "Membres".
      </Text>

      <TextField
        label="Code d'invitation"
        value={code}
        onChangeText={setCode}
        autoCapitalize="none"
        placeholder="Ex. nhK8olv8Bg0x"
      />

      {error && <Text className="text-sm text-coral-600">{error}</Text>}

      <Button onPress={handleJoin} loading={pending}>
        Rejoindre
      </Button>
    </View>
  );
}
