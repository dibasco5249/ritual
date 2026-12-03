import React from "react";
import Head from "expo-router/head";
import { brand } from "../src/config/brand";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Store } from "../src/state/Store";
import { Guard } from "../src/components/Guard";
import DailyEffects from "../src/components/DailyEffects";
export default function Layout() {
  return (
    <Guard>
      <Store>
        <Head>
          <title>{brand.name}</title>
        </Head>
        <StatusBar style="auto" />
        <Stack screenOptions={{ headerShown: false, animation: "default" }} />
        <DailyEffects />
      </Store>
    </Guard>
  );
}
