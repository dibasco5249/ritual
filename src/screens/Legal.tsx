import { brand } from "../config/brand";
import React from "react";
import { Linking } from "react-native";
import { Screen, Txt, Label, Card } from "../components/ui";
export default function Legal() {
  return (
    <Screen back title="Built on trust.">
      <Card>
        <Label>PRE-RELEASE POLICY DRAFT</Label>
        <Txt>
          This build is for development and evaluation. A named legal operator,
          support contact, published policy URLs and legal review are required
          before public release.
        </Txt>
      </Card>
      <Label>PRIVACY</Label>
      <Txt>
        Your wardrobe, preferences and wear history are stored on your device.
        If you sign in and choose backup, they are stored in your private
        Supabase account records. Bottle photos you choose are compressed and
        saved with your wardrobe, and included in explicit exports and cloud
        backups. Analysis photos are separate; an enabled image provider
        receives a compressed photo only when you request analysis. Optional
        weather uses your chosen city or foreground location. Coordinates are
        rounded to a 0.1-degree area before being sent to Open-Meteo; exact
        coordinates are never saved. The provider receives your IP address and
        approximate area. We save weather conditions and your city for
        recommendations. Automatic refresh runs when the app opens or returns to
        the foreground. Turn it off in Location & daily reminders. This app does
        not request background location.
      </Txt>
      <Txt>
        No advertising identifier, tracking SDK or analytics collection is
        enabled. Retailer websites have their own privacy policies. Account and
        local-data deletion, history deletion and JSON export are available in
        Profile. Local app caches are removed on account deletion;
        operating-system backups are controlled by your device settings.
      </Txt>
      <Txt>
        Optional online fragrance lookup sends your search text through the
        RITUAL Supabase service to OpenAI web search. It does not send your
        wardrobe, location or photos. Online lookup requires sign-in and is rate
        limited. Review the exact version and linked sources before adding.
        Accepted notes and sources are saved with your wardrobe and included in
        backups. Response storage is disabled at the AI provider; provider
        operational retention policies still apply.
      </Txt>
      <Label>TERMS</Label>
      <Txt>
        Weather data: Open-Meteo, CC BY 4.0. Reminders are optional local phone
        notifications. They use estimated wear windows and are not a guarantee
        that fragrance has faded. Morning and evening nudges open the app for a
        fresh recommendation.
      </Txt>
      <Txt>
        Recommendations are subjective styling suggestions, not scientific or
        medical advice. Performance varies. Follow manufacturer directions,
        avoid eyes and irritated skin, and stop use if irritation occurs.
        Catalog estimates are clearly marked and may need correction. No
        purchases or payments are processed inside {brand.name}.
      </Txt>
      <Label>COMMERCE</Label>
      <Txt>
        Core features are free. Approved affiliate links will be visibly
        disclosed before opening a retailer. Sponsorship never changes the
        primary scent ranking. There are no active sponsored placements in this
        build.
      </Txt>
      <Label>PHOTOGRAPHY</Label>
      <Txt>
        Editorial photography by Ulysse Pointcheval and Pesce Huang on Unsplash.
        Photos illustrate the experience and do not identify your recommended
        bottle. Your own bottle photos take priority over available catalog
        photography.
      </Txt>
      <Txt size={13}>
        Santal 33 photograph: The Honest Channel, via Wikimedia Commons. CC BY
        3.0. Display resized; original file unchanged. No endorsement implied.
      </Txt>
      <Txt
        accessibilityRole="link"
        onPress={() =>
          void Linking.openURL(
            "https://commons.wikimedia.org/wiki/File:Le_Labo_Santal_33_in_a_50_milliliter_bottle.jpg",
          )
        }
      >
        Photo source ↗
      </Txt>
      <Txt
        accessibilityRole="link"
        onPress={() =>
          void Linking.openURL("https://creativecommons.org/licenses/by/3.0/")
        }
      >
        Creative Commons Attribution 3.0 license ↗
      </Txt>
      <Label>SUPPORT</Label>
      <Txt>
        For this development build, contact the person who provided the app. The
        public release must include a working support email and website.
      </Txt>
    </Screen>
  );
}
