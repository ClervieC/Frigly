import { Link, useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { enablePushNotifications } from "@/lib/push";
import { supabase } from "@/lib/supabase";

type HouseholdRow = {
  role: string;
  households: { id: string; name: string; status: "active" | "paused" } | null;
};

function HouseholdCard({ household, role, dimmed }: {
  household: { id: string; name: string };
  role: string;
  dimmed: boolean;
}) {
  return (
    <Link href={`/households/${household.id}`} asChild>
      <Pressable>
        <Card className={`flex-row items-center justify-between ${dimmed ? "opacity-60" : ""}`}>
          <View className="flex-row items-center gap-2.5">
            <Text className="text-xl">🏠</Text>
            <Text className="text-base font-medium text-neutral-900 dark:text-neutral-100">
              {household.name}
            </Text>
          </View>
          {role === "admin" && (
            <View className="rounded-full bg-sage-100 px-2 py-0.5 dark:bg-sage-800">
              <Text className="text-xs text-sage-800 dark:text-sage-200">admin</Text>
            </View>
          )}
        </Card>
      </Pressable>
    </Link>
  );
}

export default function HouseholdsScreen() {
  const router = useRouter();
  const [households, setHouseholds] = useState<HouseholdRow[] | null>(null);
  const [hasPushToken, setHasPushToken] = useState<boolean | null>(null);
  const [pushPending, setPushPending] = useState(false);
  const [pushError, setPushError] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);

  const load = useCallback(async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;
    setUserId(user.id);

    const [{ data }, { count }] = await Promise.all([
      supabase
        .from("household_members")
        .select("role, households(id, name, status)")
        .eq("user_id", user.id),
      supabase
        .from("push_tokens")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user.id),
    ]);

    setHouseholds((data as unknown as HouseholdRow[]) ?? []);
    setHasPushToken((count ?? 0) > 0);
  }, []);

  async function handleEnablePush() {
    if (!userId) return;
    setPushError(null);
    setPushPending(true);
    try {
      await enablePushNotifications(userId);
      setHasPushToken(true);
    } catch (e) {
      setPushError(e instanceof Error ? e.message : "Erreur inconnue.");
    }
    setPushPending(false);
  }

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  if (households === null) {
    return (
      <View className="flex-1 items-center justify-center py-12">
        <ActivityIndicator />
      </View>
    );
  }

  const active = households.filter((m) => m.households?.status !== "paused");
  const paused = households.filter((m) => m.households?.status === "paused");

  return (
    <View className="gap-6">
      {hasPushToken === false && (
        <Card className="gap-2">
          <Text className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
            Activer les notifications
          </Text>
          <Text className="text-sm text-neutral-500">
            Recevez un rappel quotidien groupé pour les produits qui périment bientôt.
          </Text>
          {pushError && <Text className="text-sm text-coral-600">{pushError}</Text>}
          <Button size="sm" onPress={handleEnablePush} loading={pushPending}>
            Activer
          </Button>
        </Card>
      )}

      <View className="gap-3">
        <Text className="text-xl font-serif text-neutral-900 dark:text-neutral-100">
          Vos foyers
        </Text>
        <View className="flex-row flex-wrap gap-2">
          <Button variant="outline" size="sm" onPress={() => router.push("/households/new")}>
            Créer un foyer
          </Button>
          <Button variant="outline" size="sm" onPress={() => router.push("/households/join")}>
            Rejoindre un foyer
          </Button>
        </View>
      </View>

      {households.length === 0 ? (
        <Card className="items-center gap-2 py-8">
          <Text className="text-3xl">🏡</Text>
          <Text className="text-base font-medium text-neutral-900 dark:text-neutral-100">
            Aucun foyer pour le moment
          </Text>
          <Text className="text-center text-sm text-neutral-500">
            Créez un foyer, ou demandez le code d&apos;invitation à un membre existant pour en
            rejoindre un.
          </Text>
        </Card>
      ) : (
        <>
          <View className="gap-3">
            {active.map((m) =>
              m.households ? (
                <HouseholdCard
                  key={m.households.id}
                  household={m.households}
                  role={m.role}
                  dimmed={false}
                />
              ) : null,
            )}
          </View>

          {paused.length > 0 && (
            <View className="gap-3">
              <Text className="text-sm font-semibold text-neutral-500">En pause</Text>
              {paused.map((m) =>
                m.households ? (
                  <HouseholdCard
                    key={m.households.id}
                    household={m.households}
                    role={m.role}
                    dimmed
                  />
                ) : null,
              )}
            </View>
          )}
        </>
      )}
    </View>
  );
}
