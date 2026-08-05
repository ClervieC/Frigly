import { CameraView, useCameraPermissions } from "expo-camera";
import { router, useLocalSearchParams } from "expo-router";
import { useRef, useState } from "react";
import { ActivityIndicator, Platform, Text, View } from "react-native";
import { Button } from "@/components/ui/Button";
import { fetchProductByBarcode } from "@/lib/openfoodfacts";

export default function ScanScreen() {
  const { householdId } = useLocalSearchParams<{ householdId: string }>();
  const [permission, requestPermission] = useCameraPermissions();
  const [loading, setLoading] = useState(false);
  const handledRef = useRef(false);

  function goManual(params?: Record<string, string>) {
    router.replace({
      pathname: "/households/[householdId]/products/new",
      params: { householdId: householdId!, ...params },
    });
  }

  async function handleScanned(barcode: string) {
    if (handledRef.current) return;
    handledRef.current = true;
    setLoading(true);

    const result = await fetchProductByBarcode(barcode);
    setLoading(false);

    if (!result.found) {
      goManual({ barcode });
      return;
    }

    goManual({
      barcode,
      name: result.name ?? "",
      category: result.category ?? "",
      quantity: result.quantityUnitCount ? String(result.quantityUnitCount) : "",
      totalWeight: result.totalWeightGrams ? String(result.totalWeightGrams) : "",
    });
  }

  if (Platform.OS === "web") {
    return (
      <View className="flex-1 items-center justify-center gap-4 p-6">
        <Text className="text-center text-base text-neutral-900 dark:text-neutral-100">
          Le scan par caméra n&apos;est pas disponible sur navigateur.
        </Text>
        <Text className="text-center text-sm text-neutral-500">
          Utilisez l&apos;app mobile pour scanner, ou saisissez le produit manuellement.
        </Text>
        <Button onPress={() => goManual()}>Saisir manuellement</Button>
      </View>
    );
  }

  if (!permission) {
    return (
      <View className="flex-1 items-center justify-center">
        <ActivityIndicator />
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View className="flex-1 items-center justify-center gap-4 p-6">
        <Text className="text-center text-base text-neutral-900 dark:text-neutral-100">
          L&apos;accès à la caméra est nécessaire pour scanner un code-barres.
        </Text>
        <Button onPress={requestPermission}>Autoriser la caméra</Button>
        <Button variant="outline" onPress={() => goManual()}>
          Saisir manuellement
        </Button>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-black">
      <CameraView
        className="flex-1"
        barcodeScannerSettings={{ barcodeTypes: ["ean13", "ean8", "upc_a", "upc_e"] }}
        onBarcodeScanned={(result) => handleScanned(result.data)}
      />
      <View className="absolute inset-x-0 bottom-0 items-center gap-3 bg-black/60 p-6">
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text className="text-sm text-white">Visez le code-barres du produit</Text>
        )}
        <Button variant="outline" onPress={() => goManual()}>
          Saisir manuellement
        </Button>
      </View>
    </View>
  );
}
