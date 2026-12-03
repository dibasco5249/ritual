import React from "react";
import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useStore } from "../../src/state/Store";
import Onboarding from "../../src/screens/Onboarding";
import { useTheme } from "../../src/components/ui";
export default function TabsLayout() {
  const { state } = useStore();
  const t = useTheme();
  if (!state.onboarded) return <Onboarding />;
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: t.accent,
        tabBarInactiveTintColor: t.muted,
        tabBarStyle: { backgroundColor: t.bg, borderTopColor: t.line },
        tabBarLabelStyle: { fontSize: 11, fontWeight: "600" },
        tabBarHideOnKeyboard: true,
      }}
    >
      {[
        ["index", "Today", "sunny-outline"],
        ["wardrobe", "Wardrobe", "albums-outline"],
        ["discover", "Discover", "compass-outline"],
        ["journal", "Journal", "book-outline"],
        ["profile", "You", "person-outline"],
      ].map(([name, title, icon]) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            title,
            tabBarIcon: ({ color, size }) => (
              <Ionicons
                name={icon as React.ComponentProps<typeof Ionicons>["name"]}
                color={color}
                size={size}
              />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
