import { Platform } from "react-native";
import * as DocumentPicker from "expo-document-picker";
import { MAX_BACKUP_BYTES, parseBackup } from "../domain/backup";

export async function chooseBackup() {
  const result = await DocumentPicker.getDocumentAsync({
    type: ["application/json", "text/plain"],
    copyToCacheDirectory: true,
    multiple: false,
    base64: false,
  });
  if (result.canceled) return null;
  const asset = result.assets[0];
  if (asset.size && asset.size > MAX_BACKUP_BYTES)
    throw Error("Choose a RITUAL backup smaller than 10 MB.");
  if (Platform.OS === "web") {
    if (!asset.file) throw Error("The selected file could not be read.");
    return parseBackup(await asset.file.text());
  }
  const { File } = await import("expo-file-system");
  const file = new File(asset.uri);
  try {
    return parseBackup(await file.text());
  } finally {
    if (file.exists) file.delete();
  }
}
