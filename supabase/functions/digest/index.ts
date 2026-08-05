// Digest quotidien : un message groupé par foyer pour les produits qui
// périment aujourd'hui/demain, envoyé à tous les membres via Expo Push
// (mobile) et Web Push (navigateur). Déclenché par pg_cron une fois par jour.
import { createClient } from "npm:@supabase/supabase-js@2";
import webpush from "npm:web-push@3";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const CRON_SECRET = Deno.env.get("CRON_SECRET")!;
const VAPID_PUBLIC_KEY = Deno.env.get("VAPID_PUBLIC_KEY")!;
const VAPID_PRIVATE_KEY = Deno.env.get("VAPID_PRIVATE_KEY")!;
const VAPID_SUBJECT = Deno.env.get("VAPID_SUBJECT")!;

webpush.setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);

type ItemRow = { household_id: string; name: string; expiration_date: string };

function buildMessage(items: ItemRow[], today: string, tomorrow: string) {
  const todayItems = items.filter((i) => i.expiration_date === today).map((i) => i.name);
  const tomorrowItems = items.filter((i) => i.expiration_date === tomorrow).map((i) => i.name);

  const parts: string[] = [];
  if (todayItems.length > 0) {
    parts.push(
      `${todayItems.length} produit${todayItems.length > 1 ? "s" : ""} périme${todayItems.length > 1 ? "nt" : ""} aujourd'hui : ${todayItems.join(", ")}`,
    );
  }
  if (tomorrowItems.length > 0) {
    parts.push(
      `${tomorrowItems.length} produit${tomorrowItems.length > 1 ? "s" : ""} périme${tomorrowItems.length > 1 ? "nt" : ""} demain : ${tomorrowItems.join(", ")}`,
    );
  }
  return parts.join(". ");
}

async function sendExpoPush(tokens: string[], body: string) {
  if (tokens.length === 0) return new Set<string>();
  const res = await fetch("https://exp.host/--/api/v2/push/send", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(
      tokens.map((to) => ({ to, title: "Frigly", body, sound: "default" })),
    ),
  });
  const json = await res.json();
  const invalid = new Set<string>();
  (json.data ?? []).forEach((ticket: { status: string; details?: { error?: string } }, i: number) => {
    if (ticket.status === "error" && ticket.details?.error === "DeviceNotRegistered") {
      invalid.add(tokens[i]);
    }
  });
  return invalid;
}

async function sendWebPush(tokensJson: string[], body: string) {
  const invalid = new Set<string>();
  await Promise.all(
    tokensJson.map(async (tokenJson) => {
      try {
        const subscription = JSON.parse(tokenJson);
        await webpush.sendNotification(
          subscription,
          JSON.stringify({ title: "Frigly", body, url: "/" }),
        );
      } catch (err) {
        const statusCode = (err as { statusCode?: number }).statusCode;
        if (statusCode === 404 || statusCode === 410) invalid.add(tokenJson);
      }
    }),
  );
  return invalid;
}

Deno.serve(async (req) => {
  if (req.headers.get("Authorization") !== `Bearer ${CRON_SECRET}`) {
    return new Response("Unauthorized", { status: 401 });
  }

  const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

  const now = new Date();
  const today = now.toISOString().slice(0, 10);
  const tomorrowDate = new Date(now);
  tomorrowDate.setUTCDate(tomorrowDate.getUTCDate() + 1);
  const tomorrow = tomorrowDate.toISOString().slice(0, 10);

  const { data: activeHouseholds, error: householdsError } = await supabase
    .from("households")
    .select("id")
    .eq("status", "active");

  if (householdsError) {
    return new Response(JSON.stringify({ error: householdsError.message }), { status: 500 });
  }
  const activeHouseholdIds = (activeHouseholds ?? []).map((h) => h.id);

  const { data: items, error: itemsError } = await supabase
    .from("items")
    .select("household_id, name, expiration_date")
    .eq("status", "active")
    .in("expiration_date", [today, tomorrow])
    .in("household_id", activeHouseholdIds);

  if (itemsError) {
    return new Response(JSON.stringify({ error: itemsError.message }), { status: 500 });
  }

  const byHousehold = new Map<string, ItemRow[]>();
  for (const item of items ?? []) {
    const list = byHousehold.get(item.household_id) ?? [];
    list.push(item);
    byHousehold.set(item.household_id, list);
  }

  const invalidExpo = new Set<string>();
  const invalidWeb = new Set<string>();
  let householdsNotified = 0;

  for (const [householdId, householdItems] of byHousehold) {
    const message = buildMessage(householdItems, today, tomorrow);
    if (!message) continue;

    const { data: members } = await supabase
      .from("household_members")
      .select("user_id")
      .eq("household_id", householdId);
    const userIds = (members ?? []).map((m) => m.user_id);
    if (userIds.length === 0) continue;

    const { data: tokens } = await supabase
      .from("push_tokens")
      .select("platform, token")
      .in("user_id", userIds);

    const expoTokens = (tokens ?? []).filter((t) => t.platform === "expo").map((t) => t.token);
    const webTokens = (tokens ?? []).filter((t) => t.platform === "web").map((t) => t.token);

    const [expoInvalid, webInvalid] = await Promise.all([
      sendExpoPush(expoTokens, message),
      sendWebPush(webTokens, message),
    ]);
    expoInvalid.forEach((t) => invalidExpo.add(t));
    webInvalid.forEach((t) => invalidWeb.add(t));
    householdsNotified += 1;
  }

  if (invalidExpo.size > 0) {
    await supabase.from("push_tokens").delete().eq("platform", "expo").in("token", [...invalidExpo]);
  }
  if (invalidWeb.size > 0) {
    await supabase.from("push_tokens").delete().eq("platform", "web").in("token", [...invalidWeb]);
  }

  return new Response(
    JSON.stringify({ householdsNotified, staleTokensRemoved: invalidExpo.size + invalidWeb.size }),
    { headers: { "Content-Type": "application/json" } },
  );
});
