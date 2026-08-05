import { Link } from "expo-router";
import { useState } from "react";
import { Text, View } from "react-native";
import { Button } from "@/components/ui/Button";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { TextField } from "@/components/ui/TextField";
import { siteUrl, supabase } from "@/lib/supabase";

export default function SignupScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSignup() {
    setError(null);
    setSuccess(null);
    setPending(true);
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: `${siteUrl()}/auth/confirm` },
    });
    setPending(false);
    if (error) {
      setError(error.message);
      return;
    }
    setSuccess("Compte créé. Vérifiez vos emails pour confirmer votre adresse.");
  }

  return (
    <View className="gap-6">
      <View className="gap-1">
        <ScreenHeader title="Créer un compte" fallbackHref="/login" />
        <Text className="text-center text-sm text-neutral-500">
          Pour créer ou rejoindre un foyer.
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
        <TextField
          label="Mot de passe"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          textContentType="newPassword"
        />
        {error && <Text className="text-sm text-coral-600">{error}</Text>}
        {success && <Text className="text-sm text-emerald-600">{success}</Text>}
        <Button onPress={handleSignup} loading={pending}>
          Créer mon compte
        </Button>
      </View>

      <Text className="text-center text-xs text-neutral-400">
        En créant un compte, vous acceptez les{" "}
        <Link href="/terms" className="underline">
          Conditions d&apos;utilisation
        </Link>{" "}
        et la{" "}
        <Link href="/privacy" className="underline">
          Politique de confidentialité
        </Link>
        .
      </Text>

      <Text className="text-center text-sm text-neutral-500">
        Déjà un compte ?{" "}
        <Link href="/login" className="font-sans-medium text-neutral-900 dark:text-neutral-100">
          Se connecter
        </Link>
      </Text>
    </View>
  );
}
