import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";

export function ScreenHeader({
  title,
  subtitle,
  fallbackHref = "/households",
  showBack = true,
}: {
  title: string;
  subtitle?: string;
  fallbackHref?: string;
  showBack?: boolean;
}) {
  return (
    <View className="flex-row items-center">
      <View className="w-8">
        {showBack && (
          <Pressable
            onPress={() => (router.canGoBack() ? router.back() : router.replace(fallbackHref as never))}
            hitSlop={10}
          >
            <Text className="text-2xl text-sage-700 dark:text-sage-400">‹</Text>
          </Pressable>
        )}
      </View>
      <View className="flex-1 items-center px-2">
        <Text
          numberOfLines={1}
          className="text-xl font-serif text-neutral-900 dark:text-neutral-100"
        >
          {title}
        </Text>
        {subtitle && (
          <Text numberOfLines={1} className="text-xs text-neutral-500">
            {subtitle}
          </Text>
        )}
      </View>
      <View className="w-8" />
    </View>
  );
}
