import React, { useState } from "react";
import { Linking, View } from "react-native";
import { useStore } from "../state/Store";
import { weatherForCity, weatherForLocation } from "../services/weather";
import { Button, Field, Label, Notice, Txt } from "./ui";
export default function WeatherSetup() {
  const { state, dispatch } = useStore();
  const [city, setCity] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const load = async (mode: "location" | "city") => {
    setBusy(true);
    setMessage("");
    try {
      const result = await (mode === "location"
        ? weatherForLocation(true)
        : weatherForCity(city));
      dispatch({ type: "context", patch: result.context });
      dispatch({
        type: "routine",
        patch: {
          weatherMode: mode,
          weatherUpdatedAt: result.updatedAt,
          eveningForecast: result.eveningForecast,
          weatherError: undefined,
        },
      });
      setMessage(`Weather connected · ${result.context.city}`);
    } catch (e) {
      setMessage(
        e instanceof Error
          ? e.message
          : "Weather could not be loaded. Try a city or keep manual weather.",
      );
    } finally {
      setBusy(false);
    }
  };
  return (
    <View style={{ gap: 14 }}>
      <Label>Weather that fits your day</Label>
      <Txt muted>
        Use your location while RITUAL is open, or choose a city. Your
        approximate area is sent to Open-Meteo for current and evening weather.
        Exact coordinates are never saved. No background tracking.
      </Txt>
      <Button
        title="Use my location"
        icon="location-outline"
        busy={busy}
        onPress={() => void load("location")}
      />
      <Field
        label="Weather city"
        placeholder="City name, e.g. West Lafayette"
        value={city}
        onChangeText={setCity}
      />
      <Button
        secondary
        title="Use city weather"
        busy={busy}
        onPress={() => void load("city")}
      />
      {state.routine.weatherMode !== "manual" && (
        <>
          <Txt muted size={12}>
            {state.context.city} ·{" "}
            {Math.round((state.context.temperature * 9) / 5 + 32)}°F ·{" "}
            {state.context.conditions}
          </Txt>
          <Button
            secondary
            title="Turn off automatic weather"
            disabled={busy}
            onPress={() => {
              dispatch({
                type: "routine",
                patch: {
                  weatherMode: "manual",
                  eveningForecast: undefined,
                  weatherUpdatedAt: undefined,
                  weatherError: undefined,
                },
              });
              dispatch({ type: "context", patch: { weatherSource: "Manual" } });
              setMessage(
                "Automatic weather is off. You can set your context manually.",
              );
            }}
          />
        </>
      )}
      {message.length > 0 && <Notice text={message} />}
      <Txt
        muted
        size={11}
        onPress={() => void Linking.openURL("https://open-meteo.com/")}
        accessibilityRole="link"
      >
        Weather by Open-Meteo · CC BY 4.0
      </Txt>
    </View>
  );
}
