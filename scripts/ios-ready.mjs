import { readFileSync } from "node:fs";
const brand = JSON.parse(readFileSync("src/config/brand.json", "utf8"));
const project = JSON.parse(readFileSync("src/config/project.json", "utf8"));
const eas = JSON.parse(readFileSync("eas.json", "utf8"));
const bundleId = process.env.APP_BUNDLE_ID || brand.defaultBundleId;
const projectId = process.env.EXPO_PUBLIC_EAS_PROJECT_ID || project.projectId;
const checks = {
  "RITUAL app identity": brand.name === "RITUAL",
  "Unique default bundle identifier":
    /^([a-zA-Z0-9-]+\.)+[a-zA-Z0-9-]+$/.test(bundleId) &&
    !bundleId.includes("yourcompany"),
  "Linked Expo project":
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(projectId) &&
    projectId === project.projectId && project.owner === "ritual77",
  "Standalone internal iPhone profile":
    eas.build.preview.distribution === "internal" &&
    !eas.build.preview.developmentClient,
};
for (const [name, ok] of Object.entries(checks))
  console.log(`${ok ? "PASS" : "FAIL"}: ${name}`);
if (Object.values(checks).some((ok) => !ok)) process.exit(1);
console.log(
  "Local preparation passed. Apple activation, CLI sign-in, device registration and a signed cloud build still need completion.",
);
