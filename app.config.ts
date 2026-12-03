import brand from "./src/config/brand.json";
import project from "./src/config/project.json";
import { ExpoConfig, ConfigContext } from "expo/config";
export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: brand.name,
  owner: project.owner,
  slug: brand.slug,
  scheme: brand.scheme,
  version: brand.version,
  orientation: "portrait",
  userInterfaceStyle: "automatic",
  icon: "./assets/icon.png",
  ios: {
    supportsTablet: false,
    bundleIdentifier: process.env.APP_BUNDLE_ID || brand.defaultBundleId,
    buildNumber: "1",
    usesAppleSignIn: true,
    infoPlist: {
      ITSAppUsesNonExemptEncryption: false,
      NSLocationWhenInUseUsageDescription:
        "RITUAL uses your approximate location while open to tailor scents to local and evening weather. You can choose a city instead.",
      NSCameraUsageDescription:
        "Identify fragrance bottles or extract outfit styling tags after you choose to analyze a photo.",
      NSPhotoLibraryUsageDescription:
        "Choose a bottle photo to save in your wardrobe, or a photo for optional fragrance or outfit analysis.",
    },
  },
  plugins: [
    "expo-router",
    "expo-secure-store",
    "expo-apple-authentication",
    "expo-font",
    [
      "expo-splash-screen",
      {
        image: "./assets/splash-icon.png",
        imageWidth: 180,
        backgroundColor: "#f4f5f2",
        dark: { backgroundColor: "#18221e" },
      },
    ],
    [
      "expo-image-picker",
      {
        photosPermission:
          "Choose a bottle photo to save in your wardrobe, or a photo for optional fragrance or outfit analysis.",
        cameraPermission:
          "Take a photo for optional fragrance or outfit analysis.",
        microphonePermission: false,
      },
    ],
    "expo-notifications",
    [
      "expo-location",
      {
        locationWhenInUsePermission:
          "RITUAL uses your location for local weather and daily scent suggestions.",
        isIosBackgroundLocationEnabled: false,
        isAndroidBackgroundLocationEnabled: false,
      },
    ],
  ],
  web: { bundler: "metro", output: "single", favicon: "./assets/favicon.png" },
  extra: {
    eas: {
      projectId: process.env.EXPO_PUBLIC_EAS_PROJECT_ID || project.projectId,
    },
  },
});
