const CATEGORY_ICONS: Record<string, string> = {
  vegetable_fresh: "🥬",
  fruit_fresh: "🍎",
  dairy: "🥛",
  cheese: "🧀",
  meat_raw: "🥩",
  fish: "🐟",
  eggs: "🥚",
  bread: "🍞",
  deli: "🥓",
  canned: "🥫",
  frozen: "❄️",
  condiment: "🧂",
  beverage: "🥤",
  leftover: "🍲",
  household: "🧽",
  other: "📦",
};

export function categoryIcon(category: string | null): string {
  if (!category) return "📦";
  return CATEGORY_ICONS[category] ?? "📦";
}
