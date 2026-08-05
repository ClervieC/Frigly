export type UrgencyBucket = "overdue" | "today" | "week" | "later" | "none";

export const BUCKET_LABELS: Record<UrgencyBucket, string> = {
  overdue: "Périmé",
  today: "Aujourd'hui",
  week: "Cette semaine",
  later: "Plus tard",
  none: "Sans péremption",
};

export const BUCKET_ORDER: UrgencyBucket[] = ["overdue", "today", "week", "later", "none"];

function parseDateOnly(dateStr: string): Date {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

function formatDateOnly(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function addDays(dateStr: string, days: number): string {
  const date = parseDateOnly(dateStr);
  date.setUTCDate(date.getUTCDate() + days);
  return formatDateOnly(date);
}

export function todayDateOnly(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function bucketForExpiration(expirationDate: string | null, today: string): UrgencyBucket {
  if (!expirationDate) return "none";
  if (expirationDate < today) return "overdue";
  if (expirationDate === today) return "today";
  if (expirationDate <= addDays(today, 7)) return "week";
  return "later";
}
