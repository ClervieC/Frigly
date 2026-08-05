import { View, type ViewProps } from "react-native";

export function Card({ className, ...props }: ViewProps & { className?: string }) {
  return (
    <View
      className={`rounded-xl border border-sage-100 dark:border-sage-800 bg-white dark:bg-cream-950 p-4 ${className ?? ""}`}
      {...props}
    />
  );
}
