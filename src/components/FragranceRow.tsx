import React from "react";
import { Pressable, View } from "react-native";
import { Fragrance } from "../domain/types";
import { Bottle, Txt, Label, useTheme } from "./ui";
export function FragranceRow({
  fragrance: p,
  onPress,
  action,
  photo,
}: {
  fragrance: Fragrance;
  onPress: () => void;
  action?: React.ReactNode;
  photo?: string;
}) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${p.brand} ${p.name}`}
      onPress={onPress}
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 15,
        paddingVertical: 14,
        borderBottomWidth: 1,
        borderColor: t.line,
      }}
    >
      <Bottle fragranceId={p.id} photo={photo} color={p.color} label={p.name} />
      <View style={{ flex: 1, gap: 4 }}>
        <Label>{p.brand}</Label>
        <Txt serif size={20}>
          {p.name}
        </Txt>
        <Txt muted size={12}>
          {p.concentration}
        </Txt>
        <Txt muted size={12}>
          {p.families.slice(0, 3).join(" · ") || "Profile awaiting research"}
        </Txt>
      </View>
      {action}
    </Pressable>
  );
}
