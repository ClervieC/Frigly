import { Text, TextInput, View, type TextInputProps } from "react-native";

type TextFieldProps = TextInputProps & {
  label: string;
  error?: string;
};

export function TextField({ label, error, className, ...props }: TextFieldProps & { className?: string }) {
  return (
    <View className="gap-2">
      <Text className="font-sans-medium text-sm text-neutral-700 dark:text-neutral-300">
        {label}
      </Text>
      <TextInput
        className={`rounded-xl border border-sage-200 bg-white px-4 py-3.5 text-base text-neutral-900 focus:border-sage-500 dark:border-sage-800 dark:bg-cream-950 dark:text-neutral-100 dark:focus:border-sage-400 ${className ?? ""}`}
        placeholderTextColor="#a3a3a3"
        {...props}
      />
      {error && <Text className="text-sm text-coral-600">{error}</Text>}
    </View>
  );
}
