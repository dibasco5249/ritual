import React, { useState } from "react";
import { View } from "react-native";
import { router } from "expo-router";
import {
  Screen,
  Txt,
  Field,
  Chip,
  Button,
  styles,
  Label,
  Notice,
} from "../components/ui";
import { useStore } from "../state/Store";
import { occasions, outfitTags } from "../data/catalog";
import {
  weatherForCity,
  weatherForLocation,
  WeatherResult,
} from "../services/weather";
import { Season } from "../domain/types";
export default function ContextScreen() {
  const { state, dispatch } = useStore();
  const [city, setCity] = useState(state.context.city);
  const [temp, setTemp] = useState(
    String(Math.round((state.context.temperature * 9) / 5 + 32)),
  );
  const [humidity, setHumidity] = useState(String(state.context.humidity));
  const [showWeather, setShowWeather] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const c = state.context;
  const patch = (p: Partial<typeof c>) =>
    dispatch({ type: "context", patch: p });
  const applyWeather = (result: WeatherResult, mode: "location" | "city") => {
    const p = result.context;
    patch(p);
    setCity(p.city || city);
    setTemp(String(Math.round(((p.temperature ?? 20) * 9) / 5 + 32)));
    setHumidity(String(p.humidity ?? 50));
    dispatch({
      type: "routine",
      patch: {
        weatherMode: mode,
        weatherUpdatedAt: result.updatedAt,
        eveningForecast: result.eveningForecast,
        weatherError: undefined,
      },
    });
  };
  return (
    <Screen back eyebrow="SET THE SCENE" title="Your plans">
      <Label>What are you doing?</Label>
      <View style={styles.wrap}>
        {occasions.map((o) => (
          <Chip
            key={o}
            label={o}
            selected={c.occasion === o}
            onPress={() => patch({ occasion: o })}
          />
        ))}
      </View>
      <Field
        label="Custom occasion"
        placeholder="Gallery opening…"
        value={c.occasion}
        onChangeText={(occasion) => patch({ occasion })}
      />
      <Button
        secondary
        title={showWeather ? "Hide weather details" : "Weather & location"}
        icon="partly-sunny-outline"
        onPress={() => setShowWeather(!showWeather)}
      />
      {showWeather && (
        <>
          <Txt muted size={12}>
            Use approximate location for local weather, or enter a city.
            Open-Meteo receives your approximate area; precise coordinates are
            not saved.
          </Txt>
          <Button
            secondary
            title="Use my location"
            busy={busy}
            icon="location-outline"
            onPress={() => {
              setBusy(true);
              setError("");
              void weatherForLocation(true)
                .then((result) => applyWeather(result, "location"))
                .catch((e) => setError(e.message))
                .finally(() => setBusy(false));
            }}
          />
          <Field label="City" value={city} onChangeText={setCity} />
          <Button
            secondary
            busy={busy}
            title="Get local weather"
            onPress={() => {
              setBusy(true);
              setError("");
              void weatherForCity(city)
                .then((result) => applyWeather(result, "city"))
                .catch((e) => setError(e.message))
                .finally(() => setBusy(false));
            }}
          />
          {error.length > 0 && <Notice text={error} />}
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Field
                label="Temperature °F"
                keyboardType="numeric"
                value={temp}
                onChangeText={setTemp}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Field
                label="Humidity %"
                keyboardType="numeric"
                value={humidity}
                onChangeText={setHumidity}
              />
            </View>
          </View>
          <View style={styles.wrap}>
            {["Clear", "Cloudy", "Rain", "Snow"].map((x) => (
              <Chip
                key={x}
                label={x}
                selected={c.conditions === x}
                onPress={() =>
                  patch({ conditions: x, weatherSource: "Manual" })
                }
              />
            ))}
          </View>
          <Chip
            label="The event is indoors"
            selected={c.indoors}
            onPress={() => patch({ indoors: !c.indoors })}
          />
          <View style={styles.wrap}>
            {(["Spring", "Summer", "Fall", "Winter"] as Season[]).map((x) => (
              <Chip
                key={x}
                label={x}
                selected={c.season === x}
                onPress={() => patch({ season: x })}
              />
            ))}
            {(["Day", "Evening"] as const).map((x) => (
              <Chip
                key={x}
                label={x}
                selected={c.daypart === x}
                onPress={() => patch({ daypart: x })}
              />
            ))}
          </View>
        </>
      )}
      <Label>Your outfit</Label>
      <View style={styles.wrap}>
        {outfitTags.map((x) => (
          <Chip
            key={x}
            label={x}
            selected={c.outfit.includes(x)}
            onPress={() =>
              patch({
                outfit: c.outfit.includes(x)
                  ? c.outfit.filter((t) => t !== x)
                  : [...c.outfit, x],
              })
            }
          />
        ))}
      </View>
      <Label>Still wearing an earlier scent?</Label>
      <Txt muted size={13}>
        Avoid adding a new fragrance while another is active. A shower/reset
        allows a fresh pairing.
      </Txt>
      <View style={styles.wrap}>
        {(["Reset", "Avoid mixing", "Still wearing"] as const).map((x) => (
          <Chip
            key={x}
            label={x}
            selected={c.residual === x}
            onPress={() =>
              patch({
                residual: x,
                residualIds:
                  x === "Reset"
                    ? []
                    : state.wears[0]?.recommendation.items.map(
                        (i) => i.fragranceId,
                      ) || [],
              })
            }
          />
        ))}
      </View>
      <Button
        title="Save context"
        onPress={() => {
          if (
            temp.trim() === "" ||
            humidity.trim() === "" ||
            !Number.isFinite(Number(temp)) ||
            !Number.isFinite(Number(humidity)) ||
            Number(humidity) < 0 ||
            Number(humidity) > 100 ||
            Number(temp) < -80 ||
            Number(temp) > 140
          ) {
            setError(
              "Enter a temperature from −80 to 140°F and humidity from 0 to 100%.",
            );
            return;
          }
          patch({
            city,
            temperature: ((Number(temp) - 32) * 5) / 9,
            humidity: Number(humidity),
            weatherSource:
              Number(temp) === Math.round((c.temperature * 9) / 5 + 32) &&
              Number(humidity) === c.humidity
                ? c.weatherSource
                : "Manual",
          });
          if (
            Number(temp) !== Math.round((c.temperature * 9) / 5 + 32) ||
            Number(humidity) !== c.humidity ||
            city !== c.city ||
            c.weatherSource === "Manual"
          ) {
            dispatch({
              type: "routine",
              patch: {
                weatherMode: "manual",
                eveningForecast: undefined,
                weatherError: undefined,
              },
            });
          }
          router.back();
        }}
      />
    </Screen>
  );
}
