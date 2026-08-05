import { Fraunces_500Medium_Italic, Fraunces_600SemiBold, Fraunces_700Bold } from "@expo-google-fonts/fraunces";
import { Karla_400Regular, Karla_500Medium, Karla_600SemiBold, Karla_700Bold, useFonts } from "@expo-google-fonts/karla";
import { Slot } from "expo-router";
import { Text, TextInput, View } from "react-native";
import { AuthProvider } from "@/lib/auth-context";
import "@/global.css";

// Police par défaut pour tout texte non stylé explicitement (RN n'a pas de
// cascade CSS globale) : on patche le style par défaut de Text/TextInput.
type TextWithDefaultProps = typeof Text & {
  defaultProps?: { style?: unknown };
};
type TextInputWithDefaultProps = typeof TextInput & {
  defaultProps?: { style?: unknown };
};
const TextAny = Text as TextWithDefaultProps;
const TextInputAny = TextInput as TextInputWithDefaultProps;
TextAny.defaultProps = TextAny.defaultProps || {};
TextAny.defaultProps.style = [{ fontFamily: "Karla_400Regular" }, TextAny.defaultProps.style];
TextInputAny.defaultProps = TextInputAny.defaultProps || {};
TextInputAny.defaultProps.style = [{ fontFamily: "Karla_400Regular" }, TextInputAny.defaultProps.style];

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Karla_400Regular,
    Karla_500Medium,
    Karla_600SemiBold,
    Karla_700Bold,
    Fraunces_600SemiBold,
    Fraunces_700Bold,
    Fraunces_500Medium_Italic,
  });

  if (!fontsLoaded) {
    return <View className="flex-1 bg-cream-100 dark:bg-cream-900" />;
  }

  return (
    <AuthProvider>
      <Slot />
    </AuthProvider>
  );
}
