import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import type { Database } from "@/types/database.types";

export type ShoppingListItem = Database["public"]["Tables"]["shopping_list_items"]["Row"];

export function useRealtimeShoppingList(householdId: string | undefined) {
  const [items, setItems] = useState<ShoppingListItem[] | null>(null);

  useEffect(() => {
    if (!householdId) return;
    let cancelled = false;

    async function load() {
      const { data } = await supabase
        .from("shopping_list_items")
        .select("*")
        .eq("household_id", householdId!)
        .order("created_at", { ascending: true });
      if (!cancelled) setItems(data ?? []);
    }

    load();

    const channel = supabase
      .channel(`shopping-list-${householdId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "shopping_list_items",
          filter: `household_id=eq.${householdId}`,
        },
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
