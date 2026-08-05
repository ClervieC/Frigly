import { Link, router } from "expo-router";
import { useState } from "react";
import { Text, View } from "react-native";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";
import { supabase } from "@/lib/supabase";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleLogin() {
    setError(null);
    setPending(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setPending(false);
    if (error) {
      setError(error.message);
      return;
    }
    router.replace("/households");
  }

  return (
    <View className="gap-6">
      <View className="gap-1">
        <Text className="text-2xl font-serif text-neutral-900 dark:text-neutral-100">
          Connexion
        </Text>
        <Text className="text-sm text-neutral-500">Retrouvez le frigo de votre foyer.</Text>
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
          textContentType="password"
        />
        {error && <Text className="text-sm text-coral-600">{error}</Text>}
        <Button onPress={handleLogin} loading={pending}>
          Se connecter
        </Button>
      </View>

      <View className="items-center gap-1">
        <Link href="/reset-password" className="text-sm text-neutral-500">
          🔑 Mot de passe oublié ?
        </Link>
        <Text className="text-sm text-neutral-500">
          Pas encore de compte ?{" "}
          <Link href="/signup" className="font-medium text-neutral-900 dark:text-neutral-100">
            Créer un compte
          </Link>
        </Text>
      </View>
    </View>
  );
}
