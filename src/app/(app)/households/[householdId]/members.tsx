import * as Clipboard from "expo-clipboard";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { siteUrl, supabase } from "@/lib/supabase";

type Member = {
  user_id: string;
  role: string;
  profiles: { display_name: string | null } | null;
};

type Invite = {
  id: string;
  code: string;
  expires_at: string;
  revoked: boolean;
  uses_count: number;
  max_uses: number | null;
};

type Household = { id: string; name: string; status: "active" | "paused" };

export default function MembersScreen() {
  const { householdId } = useLocalSearchParams<{ householdId: string }>();
  const router = useRouter();
  const [household, setHousehold] = useState<Household | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [invites, setInvites] = useState<Invite[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [generatedCode, setGeneratedCode] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [togglingPause, setTogglingPause] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!householdId) return;
    setLoading(true);

    const {
      data: { user },
    } = await supabase.auth.getUser();
    setUserId(user?.id ?? null);

    const [{ data: householdData }, { data: memberData }, { data: inviteData }] =
      await Promise.all([
        supabase.from("households").select("id, name, status").eq("id", householdId).maybeSingle(),
        supabase
          .from("household_members")
          .select("user_id, role, profiles(display_name)")
          .eq("household_id", householdId)
          .order("joined_at", { ascending: true }),
        supabase
          .from("household_invites")
          .select("id, code, expires_at, revoked, uses_count, max_uses")
          .eq("household_id", householdId)
          .order("created_at", { ascending: false }),
      ]);

    setHousehold((householdData as Household | null) ?? null);
    setMembers((memberData as unknown as Member[]) ?? []);
    setInvites((inviteData as Invite[]) ?? []);
    setLoading(false);
  }, [householdId]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const isAdmin = members.some((m) => m.user_id === userId && m.role === "admin");

  async function handleGenerateInvite() {
    if (!userId || !householdId) return;
    setError(null);
    setCopiedCode(false);
    setCopiedLink(false);
    setGenerating(true);
    const { data, error } = await supabase
      .from("household_invites")
      .insert({ household_id: householdId, created_by: userId })
      .select("code")
      .single();
    setGenerating(false);
    if (error) {
      setError(error.message);
      return;
    }
    setGeneratedCode(data.code);
    load();
  }

  async function handleCopyCode() {
    if (!generatedCode) return;
    await Clipboard.setStringAsync(generatedCode);
    setCopiedCode(true);
  }

  async function handleCopyLink() {
    if (!generatedCode) return;
    await Clipboard.setStringAsync(`${siteUrl()}/households/join/${generatedCode}`);
    setCopiedLink(true);
  }

  async function handleRevoke(inviteId: string) {
    await supabase.from("household_invites").update({ revoked: true }).eq("id", inviteId);
    load();
  }

  async function handleRemoveMember(memberId: string) {
    if (!householdId) return;
    await supabase
      .from("household_members")
      .delete()
      .eq("household_id", householdId)
      .eq("user_id", memberId);
    load();
  }

  async function handleLeave() {
    if (!householdId || !userId) return;
    await supabase
      .from("household_members")
      .delete()
      .eq("household_id", householdId)
      .eq("user_id", userId);
    router.replace("/households");
  }

  async function handleTogglePause() {
    if (!household) return;
    setTogglingPause(true);
    const nextStatus = household.status === "active" ? "paused" : "active";
    const { error } = await supabase
      .from("households")
      .update({ status: nextStatus })
      .eq("id", household.id);
    setTogglingPause(false);
    if (!error) setHousehold({ ...household, status: nextStatus });
  }

  if (loading || !household) {
    return (
      <View className="flex-1 items-center justify-center py-12">
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <View className="gap-6">
      <ScreenHeader title="Membres" subtitle={household.name} />

      <Card className="gap-1.5">
        <Pressable onPress={handleTogglePause} hitSlop={6} disabled={togglingPause}>
          <Text className="text-sm text-neutral-700 dark:text-neutral-300">
            {togglingPause
              ? "…"
              : household.status === "active"
                ? "⏸ Mettre ce foyer en pause"
                : "▶ Réactiver ce foyer"}
          </Text>
        </Pressable>
        {household.status === "paused" && (
          <Text className="text-xs text-neutral-500">
            Ce foyer reste consultable et modifiable par tous, mais n&apos;est plus inclus dans le
            rappel quotidien de notifications. Visible ici par tous les membres.
          </Text>
        )}
      </Card>

      <Card className="gap-3">
        {members.map((m) => (
          <View key={m.user_id} className="flex-row items-center justify-between">
            <View className="flex-row items-center gap-2">
              <Text className="text-base">{m.role === "admin" ? "🧑‍🍳" : "🙂"}</Text>
              <Text className="text-base text-neutral-900 dark:text-neutral-100">
                {m.profiles?.display_name ?? "Membre"}
              </Text>
              {m.role === "admin" && (
                <View className="rounded-full bg-sage-100 px-2 py-0.5 dark:bg-sage-800">
                  <Text className="text-xs text-sage-800 dark:text-sage-200">admin</Text>
                </View>
              )}
              {m.user_id === userId && (
                <Text className="text-xs text-neutral-500">(vous)</Text>
              )}
            </View>
            {isAdmin && m.user_id !== userId && (
              <Text
                className="text-sm text-neutral-500 underline"
                onPress={() => handleRemoveMember(m.user_id)}
              >
                Retirer
              </Text>
            )}
          </View>
        ))}
        <Button variant="outline" size="sm" onPress={handleLeave}>
          Quitter le foyer
        </Button>
      </Card>

      {isAdmin && (
        <Card className="gap-4">
          <Text className="text-base font-medium text-neutral-900 dark:text-neutral-100">
            💌 Inviter un membre
          </Text>

          <Button size="sm" onPress={handleGenerateInvite} loading={generating}>
            Générer un code d&apos;invitation
          </Button>
          {error && <Text className="text-sm text-coral-600">{error}</Text>}
          {generatedCode && (
            <View className="gap-3">
              <View className="items-center gap-2 rounded-lg border border-sage-300 bg-sage-50 py-4 dark:border-sage-700 dark:bg-sage-900/30">
                <Text className="font-mono text-2xl font-serif tracking-wider text-sage-800 dark:text-sage-200">
                  {generatedCode}
                </Text>
                <Text className="text-xs text-neutral-500">
                  Donnez ce code au membre à inviter, il l&apos;entre dans "Rejoindre un foyer".
                </Text>
                <Button variant="outline" size="sm" onPress={handleCopyCode}>
                  {copiedCode ? "Copié !" : "Copier le code"}
                </Button>
              </View>
              <Button variant="ghost" size="sm" onPress={handleCopyLink}>
                {copiedLink ? "Lien copié !" : "Ou copier un lien d'invitation"}
              </Button>
            </View>
          )}
          <Text className="text-xs text-neutral-500">Code à usage unique, valable 7 jours.</Text>

          {invites.length > 0 && (
            <View className="gap-2 border-t border-neutral-200 pt-3 dark:border-neutral-700">
              {invites.map((inv) => {
                const expired = new Date(inv.expires_at) <= new Date();
                const exhausted = inv.max_uses !== null && inv.uses_count >= inv.max_uses;
                const inactive = inv.revoked || expired || exhausted;
                const status = inv.revoked
                  ? "révoquée"
                  : expired
                    ? "expirée"
                    : exhausted
                      ? "utilisée"
                      : "active";
                return (
                  <View key={inv.id} className="flex-row items-center justify-between">
                    <Text className="font-mono text-xs text-neutral-500">{inv.code}</Text>
                    <View className="flex-row items-center gap-3">
                      <Text className="text-xs text-neutral-500">{status}</Text>
                      {!inactive && (
                        <Text
                          className="text-sm text-neutral-500 underline"
                          onPress={() => handleRevoke(inv.id)}
                        >
                          Révoquer
                        </Text>
                      )}
                    </View>
                  </View>
                );
              })}
            </View>
          )}
        </Card>
      )}
    </View>
  );
}
