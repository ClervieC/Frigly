import { useRouter } from "expo-router";
import { useMemo } from "react";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { useRealtimeItems, type Item } from "@/hooks/useRealtimeItems";
import { categoryIcon } from "@/lib/categoryIcons";
import { BUCKET_LABELS, BUCKET_ORDER, bucketForExpiration, todayDateOnly, type UrgencyBucket } from "@/lib/urgency";

function formatDate(dateStr: string | null) {
  if (!dateStr) return null;
  const [y, m, d] = dateStr.split("-");
  return `${d}/${m}/${y}`;
}

function ItemRow({
  item,
  householdId,
  isFirst,
}: {
  item: Item;
  householdId: string;
  isFirst: boolean;
}) {
  const router = useRouter();
  const formattedDate = formatDate(item.expiration_date);
  return (
    <Pressable onPress={() => router.push(`/households/${householdId}/items/${item.id}`)}>
      <View
        className={`flex-row items-center justify-between py-2.5 ${isFirst ? "" : "border-t border-sage-100 dark:border-sage-800"}`}
      >
        <View className="flex-1 flex-row items-start gap-2 pr-3">
          <Text className="text-base">{categoryIcon(item.category)}</Text>
          <View className="flex-1">
            <Text className="text-base text-neutral-900 dark:text-neutral-100">{item.name}</Text>
            <Text className="text-xs text-neutral-500">
              {item.type === "leftover" ? "Reste" : "Produit"} · qté {item.quantity_unit_count}
            </Text>
          </View>
        </View>
        {formattedDate && <Text className="text-sm text-neutral-500">{formattedDate}</Text>}
      </View>
    </Pressable>
  );
}

export function UrgencyList({ householdId }: { householdId: string }) {
  const items = useRealtimeItems(householdId);
  const today = useMemo(() => todayDateOnly(), []);

  const buckets = useMemo(() => {
    const grouped: Record<UrgencyBucket, Item[]> = {
      overdue: [],
      today: [],
      week: [],
      later: [],
      none: [],
    };
    for (const item of items ?? []) {
      grouped[bucketForExpiration(item.expiration_date, today)].push(item);
    }
    for (const bucket of BUCKET_ORDER) {
      if (bucket === "none") {
        grouped[bucket].sort((a, b) => a.name.localeCompare(b.name));
      } else {
        grouped[bucket].sort(
          (a, b) => a.expiration_date!.localeCompare(b.expiration_date!) || a.name.localeCompare(b.name),
        );
      }
    }
    return grouped;
  }, [items, today]);

  if (items === null) {
    return <Text className="py-8 text-center text-sm text-neutral-500">Chargement…</Text>;
  }

  if (items.length === 0) {
    return (
      <Card className="items-center gap-2 py-8">
        <Text className="text-3xl">🧺</Text>
        <Text className="text-center text-sm text-neutral-500">
          Rien dans le frigo pour l&apos;instant. Ajoutez un produit ou un reste pour commencer.
        </Text>
      </Card>
    );
  }

  return (
    <View className="gap-5">
      {BUCKET_ORDER.filter((bucket) => buckets[bucket].length > 0).map((bucket) => (
        <View key={bucket} className="gap-2">
          <View
            className={`-rotate-1 self-start rounded-md px-2.5 py-1 ${
              bucket === "overdue" ? "bg-coral-100 dark:bg-coral-900/40" : "bg-sage-100 dark:bg-sage-800"
            }`}
          >
            <Text
              className={`font-sans-bold text-xs uppercase tracking-wide ${
                bucket === "overdue" ? "text-coral-700 dark:text-coral-300" : "text-sage-700 dark:text-sage-300"
              }`}
            >
              {BUCKET_LABELS[bucket]}
            </Text>
          </View>
          <Card className="py-0">
            {buckets[bucket].map((item, index) => (
              <ItemRow key={item.id} item={item} householdId={householdId} isFirst={index === 0} />
            ))}
          </Card>
        </View>
      ))}
    </View>
  );
}
