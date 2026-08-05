import { ActivityIndicator, Pressable, Text, type PressableProps } from "react-native";

type Variant = "primary" | "outline" | "ghost" | "destructive";
type Size = "sm" | "md";

type ButtonProps = PressableProps & {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  children: string;
};

const containerByVariant: Record<Variant, string> = {
  primary: "bg-sage-600 dark:bg-sage-500",
  outline: "bg-transparent border border-sage-300 dark:border-sage-700",
  ghost: "bg-transparent",
  destructive: "bg-coral-600",
};

const textByVariant: Record<Variant, string> = {
  primary: "text-white",
  outline: "text-sage-800 dark:text-sage-200",
  ghost: "text-sage-800 dark:text-sage-200",
  destructive: "text-white",
};

const containerBySize: Record<Size, string> = {
  sm: "px-3.5 py-2 rounded-lg",
  md: "px-5 py-3.5 rounded-xl",
};

const textBySize: Record<Size, string> = {
  sm: "text-sm",
  md: "text-base",
};

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  disabled,
  children,
  className,
  ...props
}: ButtonProps & { className?: string }) {
  const isDisabled = disabled || loading;
  return (
    <Pressable
      disabled={isDisabled}
      className={`items-center justify-center flex-row gap-2 ${containerByVariant[variant]} ${containerBySize[size]} ${isDisabled ? "opacity-50" : ""} ${className ?? ""}`}
      {...props}
    >
      {loading && (
        <ActivityIndicator
          size="small"
          color={variant === "primary" || variant === "destructive" ? "#fff" : "#44613B"}
        />
      )}
      <Text className={`font-sans-semibold tracking-wide ${textByVariant[variant]} ${textBySize[size]}`}>
        {children}
      </Text>
    </Pressable>
  );
}
