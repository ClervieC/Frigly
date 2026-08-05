import type { EmailOtpType } from "@supabase/supabase-js";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Text, View } from "react-native";
import { Logo } from "@/components/ui/Logo";
import { supabase } from "@/lib/supabase";

export default function ConfirmScreen() {
  const params = useLocalSearchParams<{ token_hash?: string; type?: string; next?: string }>();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const token_hash = params.token_hash;
    const type = params.type as EmailOtpType | undefined;

    if (!token_hash || !type) {
      setError("Lien invalide.");
      return;
    }

    supabase.auth.verifyOtp({ token_hash, type }).then(({ error }) => {
      if (error) {
        setError("Lien invalide ou expiré.");
        return;
      }
      router.replace(type === "recovery" ? "/reset-password-update" : "/households");
    });
  }, [params.token_hash, params.type]);

  return (
    <View className="flex-1 items-center justify-center gap-4 bg-cream-100 p-6 dark:bg-cream-900">
      <Logo size={100} />
      {error ? (
        <>
          <Text className="text-base text-coral-600">{error}</Text>
          <Text
            className="text-sm text-neutral-500 underline"
            onPress={() => router.replace("/login")}
          >
            Retour à la connexion
          </Text>
        </>
      ) : (
        <ActivityIndicator />
      )}
    </View>
  );
}
