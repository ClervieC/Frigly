import { router } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, Text, View } from "react-native";
import { Button } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { TextField } from "@/components/ui/TextField";
import { supabase } from "@/lib/supabase";

// Route hors des groupes (auth)/(app) : une session de récupération de mot
// de passe est une session valide, donc les gardes de ces groupes
// rediraient ailleurs avant que l'utilisateur ait pu changer son mot de passe.
export default function ResetPasswordUpdateScreen() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit() {
    setError(null);
    setPending(true);
    const { error } = await supabase.auth.updateUser({ password });
    setPending(false);
    if (error) {
      setError(error.message);
      return;
    }
    router.replace("/households");
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      className="flex-1 bg-cream-100 dark:bg-cream-900"
    >
      <View className="flex-1 items-center justify-center p-6">
        <View className="w-full max-w-sm gap-6">
          <View className="items-center pb-2">
            <Logo size={140} />
          </View>
          <View className="gap-1">
            <ScreenHeader title="Nouveau mot de passe" showBack={false} />
            <Text className="text-center text-sm text-neutral-500">
              Choisissez un nouveau mot de passe pour votre compte.
            </Text>
          </View>
          <View className="gap-4">
            <TextField
              label="Nouveau mot de passe"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              textContentType="newPassword"
            />
            {error && <Text className="text-sm text-coral-600">{error}</Text>}
            <Button onPress={handleSubmit} loading={pending}>
              Mettre à jour
            </Button>
          </View>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
