import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import type { Database } from "@/types/database.types";

export type Item = Database["public"]["Tables"]["items"]["Row"];

export function useRealtimeItems(householdId: string | undefined) {
  const [items, setItems] = useState<Item[] | null>(null);

  useEffect(() => {
    if (!householdId) return;
    let cancelled = false;

    async function load() {
      const { data } = await supabase
        .from("items")
        .select("*")
        .eq("household_id", householdId!)
        .eq("status", "active")
        .order("expiration_date", { ascending: true });
      if (!cancelled) setItems(data ?? []);
    }

    load();

    const channel = supabase
      .channel(`items-${householdId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "items", filter: `household_id=eq.${householdId}` },
        () => {
          load();
        },
      )
      .subscribe();

    return () => {
      cancelled = true;
      supabase.removeChannel(channel);
    };
  }, [householdId]);

  return items;
}
