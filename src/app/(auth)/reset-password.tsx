import { useState } from "react";
import { Text, View } from "react-native";
import { Button } from "@/components/ui/Button";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { TextField } from "@/components/ui/TextField";
import { siteUrl, supabase } from "@/lib/supabase";

export default function ResetPasswordScreen() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit() {
    setError(null);
    setSuccess(null);
    setPending(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${siteUrl()}/auth/confirm`,
    });
    setPending(false);
    if (error) {
      setError(error.message);
      return;
    }
    setSuccess("Si un compte existe pour cet email, un lien de réinitialisation a été envoyé.");
  }

  return (
    <View className="gap-6">
      <View className="gap-1">
        <ScreenHeader title="Mot de passe oublié" fallbackHref="/login" />
        <Text className="text-center text-sm text-neutral-500">
          Recevez un lien pour définir un nouveau mot de passe.
        </Text>
      </View>

      <View className="gap-4">
        <TextField
          label="Email"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          textContentType="emailAddress"
        />
        {error && <Text className="text-sm text-coral-600">{error}</Text>}
        {success && <Text className="text-sm text-emerald-600">{success}</Text>}
        <Button onPress={handleSubmit} loading={pending}>
          Envoyer le lien
        </Button>
      </View>
    </View>
  );
}
