import * as ImagePicker from "expo-image-picker";
import { supabase } from "@/lib/supabase";

// Retourne l'URL signée de la photo uploadée, ou null si l'utilisateur annule.
export async function pickAndUploadItemPhoto(householdId: string): Promise<string | null> {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) {
    throw new Error("Permission d'accès aux photos refusée.");
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    quality: 0.6,
  });
  if (result.canceled || !result.assets[0]) return null;

  const asset = result.assets[0];
  const ext = asset.uri.split(".").pop()?.toLowerCase() || "jpg";
  const path = `${householdId}/${Date.now()}.${ext}`;

  const response = await fetch(asset.uri);
  const blob = await response.blob();
  const arrayBuffer = await new Response(blob).arrayBuffer();

  const { error } = await supabase.storage
    .from("item-photos")
    .upload(path, arrayBuffer, { contentType: asset.mimeType ?? "image/jpeg" });
  if (error) throw error;

  const { data, error: signError } = await supabase.storage
    .from("item-photos")
    .createSignedUrl(path, 60 * 60 * 24 * 365);
  if (signError) throw signError;

  return data.signedUrl;
}
