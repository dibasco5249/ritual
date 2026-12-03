// @vitest-environment jsdom
import React from "react";
import { it, expect, vi } from "vitest";
import { render, fireEvent, cleanup } from "@testing-library/react";
vi.mock("expo-router", () => ({
  router: { push: vi.fn(), back: vi.fn(), canGoBack: () => true },
}));
vi.mock("@expo/vector-icons", () => ({ Ionicons: () => null }));
vi.mock("react-native-safe-area-context", () => ({
  SafeAreaView: ({ children }: any) => <div>{children}</div>,
}));
import { Button, Chip, Field, Meter } from "../src/components/ui";
it("prevents duplicate actions while saving", () => {
  const click = vi.fn();
  const view = render(<Button title="Save wear" busy onPress={click} />);
  fireEvent.click(view.getByRole("button"));
  expect(click).not.toHaveBeenCalled();
  cleanup();
});
it("announces selected context and activates chip", () => {
  const click = vi.fn();
  const view = render(<Chip label="Office" selected onPress={click} />);
  fireEvent.click(view.getByRole("button"));
  expect(click).toHaveBeenCalledOnce();
  cleanup();
});
it("keeps fields accessible and interactive", () => {
  const change = vi.fn();
  const view = render(<Field label="City" onChangeText={change} />);
  fireEvent.change(view.getByLabelText("City"), {
    target: { value: "Oakland" },
  });
  expect(change).toHaveBeenCalledWith("Oakland");
  cleanup();
});
it("shows numeric scores alongside color", () => {
  const view = render(<Meter value={68} label="Wardrobe coverage" />);
  expect(view.getByText("68%")).toBeTruthy();
  expect(view.getByText("Wardrobe coverage")).toBeTruthy();
  cleanup();
});
