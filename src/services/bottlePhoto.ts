import { pickPhoto } from "./integrations";
export async function chooseBottlePhoto() {
  const uri = await pickPhoto(false);
  if (!uri) return null;
  const { manipulateAsync, SaveFormat } =
    await import("expo-image-manipulator");
  const photo = await manipulateAsync(uri, [{ resize: { width: 480 } }], {
    format: SaveFormat.JPEG,
    compress: 0.6,
    base64: true,
  });
  if (!photo.base64)
    throw Error("That photo could not be saved. Please choose another.");
  const data = `data:image/jpeg;base64,${photo.base64}`;
  if (data.length > 300000)
    throw Error(
      "Choose a simpler or smaller photo. The photo limit is 225 KB.",
    );
  return data;
}
