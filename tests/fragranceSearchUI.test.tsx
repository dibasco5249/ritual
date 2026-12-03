// @vitest-environment jsdom
vi.mock("expo-router", () => ({
  router: { push: vi.fn(), back: vi.fn(), canGoBack: () => true },
}));

import React from "react";
import { it, expect, vi, afterEach } from "vitest";
import { render, fireEvent, cleanup, waitFor } from "@testing-library/react";
const mocks = vi.hoisted(() => ({ lookup: vi.fn(), dispatch: vi.fn() }));
vi.mock("../src/services/fragranceSearch", () => ({
  fragranceSearchConfigured: true,
  searchFragrancesOnline: mocks.lookup,
}));
vi.mock("../src/state/Store", () => ({
  useStore: () => ({ state: { owned: [] }, all: [], dispatch: mocks.dispatch }),
}));
vi.mock("@expo/vector-icons", () => ({ Ionicons: () => null }));
vi.mock("react-native-safe-area-context", () => ({
  SafeAreaView: ({ children }: any) => <div>{children}</div>,
}));
import OnlineFragranceSearch from "../src/components/OnlineFragranceSearch";
import { referenceCatalog } from "../src/data/referenceCatalog";
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});
it("requires profile review before saving the sourced record", async () => {
  mocks.lookup.mockResolvedValue([referenceCatalog[0]]);
  const view = render(<OnlineFragranceSearch query="Jo Malone Wood Sage" />);
  fireEvent.click(view.getByRole("button", { name: "Search online" }));
  await view.findByText("Wood Sage & Sea Salt");
  expect(
    view.queryByRole("button", { name: "Confirm bottle & add" }),
  ).toBeNull();
  fireEvent.click(
    view.getByRole("button", { name: "Review profile & sources" }),
  );
  expect(view.getByText(/Key notes: Ambrette/)).toBeTruthy();
  fireEvent.click(view.getByRole("button", { name: "Confirm bottle & add" }));
  expect(mocks.dispatch).toHaveBeenCalledWith({
    type: "custom",
    fragrance: referenceCatalog[0],
  });
  expect(
    view
      .getByRole("button", { name: "Profile saved" })
      .getAttribute("aria-disabled"),
  ).toBe("true");
});
it("ignores a late result when the user changes the query", async () => {
  let finish!: (value: unknown) => void;
  mocks.lookup.mockImplementation(
    () =>
      new Promise((r) => {
        finish = r;
      }),
  );
  const view = render(<OnlineFragranceSearch query="First scent" />);
  fireEvent.click(view.getByRole("button", { name: "Search online" }));
  const signal = mocks.lookup.mock.calls[0][1];
  view.rerender(<OnlineFragranceSearch query="Second scent" />);
  expect(signal.aborted).toBe(true);
  finish([referenceCatalog[0]]);
  await waitFor(() =>
    expect(view.queryByText("Wood Sage & Sea Salt")).toBeNull(),
  );
  expect(mocks.dispatch).not.toHaveBeenCalled();
});
it("shows a recoverable lookup failure without saving anything", async () => {
  mocks.lookup.mockRejectedValue(Error("Service unavailable"));
  const view = render(<OnlineFragranceSearch query="Rare scent" />);
  fireEvent.click(view.getByRole("button", { name: "Search online" }));
  expect(await view.findByText("Service unavailable")).toBeTruthy();
  expect(mocks.dispatch).not.toHaveBeenCalled();
});
