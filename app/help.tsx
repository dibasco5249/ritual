import React from "react";
import { router } from "expo-router";
import { Screen, Card, Txt, Button } from "../src/components/ui";
const answers = [
  [
    "Start with what you own",
    "Add a catalog bottle or enter its name and brand yourself. Leave unknown scent families blank and edit your custom bottle later.",
  ],
  [
    "Make it a daily ritual",
    "Choose an occasion and outfit, then open a suggestion. Or open any bottle in your wardrobe and tap Wear this fragrance. Log it once you apply it.",
  ],
  [
    "Learn from each wear",
    "Rate how it wore on you, including how long it lasted. Your ratings gradually shape future suggestions. Estimates are a starting point, not a guarantee.",
  ],
  [
    "Plan your evening",
    "Tell RITUAL whether your earlier scent is still on your skin. If you showered or it has faded, mark it gone. This stops its reapplication reminder and keeps the wear in your journal.",
  ],
  [
    "Use weather your way",
    "Choose a city or opt into location. Only an approximate area is sent to Open-Meteo; exact coordinates are not saved. Weather refreshes while the app is open. Manual context works offline.",
  ],
  [
    "Stay in control of reminders",
    "Morning, evening, reapplication and rating reminders are separate choices. They need permission on your iPhone. Change permission later in iPhone Settings. Delivery is controlled by iOS and Focus settings.",
  ],
  [
    "Keep a copy of your wardrobe",
    "Your wardrobe is saved on this device. Export a backup from My DNA before switching devices or reinstalling. Restore previews the backup before replacing your local data. Browser and iPhone storage are separate.",
  ],
];
export default function Help() {
  return (
    <Screen back eyebrow="MAKE IT YOURS" title="Your RITUAL guide.">
      {answers.map(([title, body]) => (
        <Card key={title}>
          <Txt serif size={24}>
            {title}
          </Txt>
          <Txt muted>{body}</Txt>
        </Card>
      ))}
      <Button
        title="Location & daily reminders"
        onPress={() => router.push("/routine")}
      />
      <Button
        secondary
        title="Privacy & terms"
        onPress={() => router.push("/legal")}
      />
    </Screen>
  );
}
