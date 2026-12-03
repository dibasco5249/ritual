import React from "react";
import { Screen } from "../src/components/ui";
import WeatherSetup from "../src/components/WeatherSetup";
import RoutineSettings from "../src/components/RoutineSettings";
export default function Routine() {
  return (
    <Screen back eyebrow="MADE FOR EVERY DAY" title="Reminders & weather">
      <RoutineSettings />
      <WeatherSetup />
    </Screen>
  );
}
