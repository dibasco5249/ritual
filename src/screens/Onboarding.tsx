import OnlineFragranceSearch from "../components/OnlineFragranceSearch";
import { brand } from "../config/brand";
import React, { useState } from "react";
import { View, Image } from "react-native";
import { router } from "expo-router";
import { useStore } from "../state/Store";
import { demoState } from "../domain/state";
import { families } from "../domain/types";
import {
  Screen,
  Txt,
  Label,
  Button,
  Chip,
  Field,
  styles,
  Notice,
} from "../components/ui";
import Custom from "./Custom";
import { searchCatalog } from "../domain/engine";
import WeatherSetup from "../components/WeatherSetup";
import RoutineSettings from "../components/RoutineSettings";
export default function Onboarding() {
  const { state, dispatch, all } = useStore();
  const [step, setStep] = useState(0);
  const [query, setQuery] = useState("");
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);
  const visible = all.filter(
    (p) =>
      p.source !== "Illustrative seed" ||
      state.demo ||
      state.owned.some((o) => o.fragranceId === p.id),
  );
  const toggle = (f: (typeof families)[number]) =>
    dispatch({
      type: "profile",
      patch: {
        preferences: state.profile.preferences.includes(f)
          ? state.profile.preferences.filter((x) => x !== f)
          : [...state.profile.preferences, f],
      },
    });
  return (
    <Screen
      eyebrow={`${brand.name.toUpperCase()} / ${step + 1} OF 5`}
      title={
        [
          "Find your everyday scent.",
          "Add your fragrances.",
          "What do you like?",
          "Your local weather.",
          "Choose your reminders.",
        ][step]
      }
    >
      <View style={styles.row}>
        {[0, 1, 2, 3, 4].map((i) => (
          <View
            key={i}
            style={{
              height: 3,
              flex: 1,
              backgroundColor: i <= step ? "#244c3e" : "#dedbd2",
            }}
          />
        ))}
      </View>
      {step === 0 && (
        <>
          <Image
            source={require("../../assets/photos/ritual-collection.jpg")}
            accessibilityLabel="Fragrance photography by Pesce Huang"
            style={{ height: 260, width: "100%", borderRadius: 22 }}
            resizeMode="cover"
          />
          <Txt serif size={25}>
            What should you smell like today?
          </Txt>
          <Txt muted>
            Your own fragrances. Thoughtful pairings. A personal scent stylist
            that learns with every wear.
          </Txt>
          <Field
            label="What should we call you?"
            value={state.profile.name}
            onChangeText={(name) =>
              dispatch({ type: "profile", patch: { name } })
            }
            placeholder="Your first name"
          />
          <Label>Always free. No subscription.</Label>
        </>
      )}
      {step === 1 && (
        <>
          <Txt muted>
            Start with what you own. Two bottles can open up a whole new scent
            story.
          </Txt>
          <Field
            label="Search your colognes"
            value={query}
            onChangeText={setQuery}
            placeholder="Search by brand, name, or scent family"
          />
          {searchCatalog(visible, query)
            .slice(0, 16)
            .map((p) => (
              <Chip
                key={p.id}
                label={`${p.brand} · ${p.name} · ${p.concentration}`}
                selected={state.owned.some((o) => o.fragranceId === p.id)}
                onPress={() =>
                  dispatch({
                    type: state.owned.some((o) => o.fragranceId === p.id)
                      ? "remove"
                      : "add",
                    id: p.id,
                  })
                }
              />
            ))}
          {searchCatalog(visible, query).length === 0 && (
            <Txt muted>No match yet. Add your bottle below.</Txt>
          )}
          {!!query.trim() && <OnlineFragranceSearch query={query} />}
          <Txt serif size={23}>
            Don’t see your cologne?
          </Txt>
          <Button
            secondary
            title={adding ? "Cancel adding bottle" : "Add a cologne not listed"}
            onPress={() => {
              setAdding(!adding);
              setAdded(false);
            }}
          />
          {adding && (
            <Custom
              embedded
              onSaved={() => {
                setAdding(false);
                setAdded(true);
                setQuery("");
              }}
            />
          )}
          {added && (
            <Notice text="Your bottle is in your wardrobe. Add another or continue below." />
          )}
          <Txt size={12} muted>
            Brand references include source links. Your own colognes work here
            too. You can also add more bottles later.
          </Txt>
        </>
      )}
      {step === 2 && (
        <>
          <Txt muted>
            Pick the notes you gravitate toward, or skip. Your real wear ratings
            will matter more over time.
          </Txt>
          <View style={styles.wrap}>
            {families.map((f) => (
              <Chip
                key={f}
                label={f}
                selected={state.profile.preferences.includes(f)}
                onPress={() => toggle(f)}
              />
            ))}
          </View>
          <Chip
            label="I prefer gentle, single-scent suggestions"
            selected={state.profile.sensitive}
            onPress={() =>
              dispatch({
                type: "profile",
                patch: { sensitive: !state.profile.sensitive },
              })
            }
          />
        </>
      )}
      {step === 3 && (
        <>
          <Txt muted>
            Approximate weather helps us style your scent. No background
            location access. You can always change the context.
          </Txt>
          <WeatherSetup />
        </>
      )}
      {step === 4 && (
        <>
          <Txt muted>
            A gentle reminder to rate a wear helps your Scent DNA grow.
            Notifications are always optional.
          </Txt>
          <RoutineSettings />
          <Txt size={12} muted>
            Photos are analyzed only with your permission. Your profile and wear
            history are private. Read privacy and terms in your profile.
          </Txt>
          <Button
            secondary
            title="Read privacy & terms"
            onPress={() => router.push("/legal")}
          />
        </>
      )}
      <Button
        title={
          step === 4
            ? "Open my wardrobe"
            : step === 1
              ? `Continue with ${state.owned.length} bottles`
              : "Continue"
        }
        onPress={() =>
          step < 4 ? setStep(step + 1) : dispatch({ type: "onboard" })
        }
      />
      {step > 0 && (
        <Button secondary title="Back" onPress={() => setStep(step - 1)} />
      )}
      {step === 0 && __DEV__ && (
        <Button
          secondary
          title="Explore labeled demo"
          onPress={() => dispatch({ type: "replace", state: demoState(all) })}
        />
      )}
    </Screen>
  );
}
