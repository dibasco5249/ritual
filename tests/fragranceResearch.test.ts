import { describe, expect, it, vi } from "vitest";
vi.mock("../src/services/supabase", () => ({ supabase: null }));
import { referenceCatalog } from "../src/data/referenceCatalog";
import { searchCatalog } from "../src/domain/engine";
import { fragranceSchema } from "../src/domain/validation";
import { initialState, reducer } from "../src/domain/state";
import { parseBackup } from "../src/domain/backup";
import {
  parseFragranceSearch,
  searchFragrancesOnline,
} from "../src/services/fragranceSearch";
import {
  parseLookupResponse,
  researchFragrances,
  safeSourceUrl,
} from "../supabase/functions/_shared/fragrance-lookup.mjs";
const candidate = {
  brand: "Test House",
  name: "Rare scent",
  concentration: "Eau de parfum",
  keyNotes: ["Bergamot", "Cedar"],
  top: [],
  middle: [],
  base: [],
  sources: [{ title: "Official scent", url: "https://example.com/rare-scent" }],
  uncertainty: "",
};
const provider = (p = candidate) => ({
  status: "completed",
  output: [
    {
      type: "web_search_call",
      status: "completed",
      action: { sources: [{ url: "https://example.com/rare-scent" }] },
    },
    {
      type: "message",
      content: [
        {
          type: "output_text",
          text: JSON.stringify({ candidates: [p] }),
          annotations: [],
        },
      ],
    },
  ],
});
describe("fragrance library and research", () => {
  it("has at least 50 distinct source-backed entries across the requested houses", () => {
    expect(referenceCatalog.length).toBeGreaterThanOrEqual(50);
    expect(new Set(referenceCatalog.map((p) => p.id)).size).toBe(
      referenceCatalog.length,
    );
    for (const p of referenceCatalog)
      expect(fragranceSchema.safeParse(p).success, p.name).toBe(true);
    for (const brand of ["Jo Malone", "Louis Vuitton", "Creed", "Dior"])
      expect(
        searchCatalog(referenceCatalog, brand).length,
      ).toBeGreaterThanOrEqual(8);
  });
  it("matches aliases, mixed token order, accents and a typo", () => {
    for (const query of [
      "LV Imagination",
      "imagination louis",
      "lv imaginaton",
    ])
      expect(searchCatalog(referenceCatalog, query)[0].name).toBe(
        "Imagination",
      );
    expect(searchCatalog(referenceCatalog, "pdm althair")[0].name).toBe(
      "Althaïr",
    );
    expect(searchCatalog(referenceCatalog, "jo malone wood sage")[0].id).toBe(
      "jm-wood-sage",
    );
  });
  it("keeps different concentrations separate", () => {
    expect(searchCatalog(referenceCatalog, "dior sauvage edp")[0].id).toBe(
      "dior-sauvage-edp",
    );
    expect(searchCatalog(referenceCatalog, "dior sauvage edt")[0].id).toBe(
      "dior-sauvage-edt",
    );
  });
  it("keeps unstated note pyramids empty", () => {
    expect(
      referenceCatalog.find((p) => p.id === "lv-imagination")!.notes,
    ).toEqual({ top: [], middle: [], base: [] });
    expect(
      referenceCatalog.find((p) => p.id === "jm-pear")!.notes.base,
    ).toEqual(["Patchouli"]);
  });
  it("accepts only completed web research tied to consulted sources", () => {
    expect(parseLookupResponse(provider())).toEqual([candidate]);
    expect(() =>
      parseLookupResponse(
        provider({
          ...candidate,
          sources: [
            { title: "Invented", url: "https://example.com/not-consulted" },
          ],
        }),
      ),
    ).toThrow(/source/);
    expect(() =>
      parseLookupResponse({ ...provider(), status: "incomplete" }),
    ).toThrow(/complete/);
    expect(() =>
      parseLookupResponse({
        status: "completed",
        output: [provider().output[1]],
      }),
    ).toThrow(/sources/);
  });
  it("rejects unsafe links and malformed provider fields", () => {
    for (const url of [
      "javascript:alert(1)",
      "http://example.com",
      "https://user:secret@example.com",
      "https://127.0.0.1/x",
      "https://server.local/x",
    ])
      expect(safeSourceUrl(url)).toBeNull();
    expect(() =>
      parseLookupResponse(
        provider({ ...candidate, keyNotes: ["x".repeat(101)] }),
      ),
    ).toThrow(/field/);
    expect(() =>
      parseFragranceSearch({
        checkedAt: "2026-10-12T00:00:00Z",
        candidates: [
          {
            ...candidate,
            sources: [{ title: "Bad", url: "javascript:alert(1)" }],
          },
        ],
      }),
    ).toThrow();
  });
  it("persists notes and sources through backup without duplicating or erasing bottle details", () => {
    const p = parseFragranceSearch({
      candidates: [candidate],
      checkedAt: "2026-10-12T00:00:00Z",
    })[0];
    let s = reducer(initialState(), { type: "custom", fragrance: p });
    s = reducer(s, {
      type: "owned",
      id: p.id,
      patch: { favorite: true, notes: "My bottle", remaining: 80 },
    });
    s = reducer(s, { type: "custom", fragrance: p });
    expect(s.owned).toHaveLength(1);
    expect(s.customCatalog).toHaveLength(1);
    const restored = parseBackup(JSON.stringify(s));
    expect(restored.owned[0]).toMatchObject({
      favorite: true,
      notes: "My bottle",
      remaining: 80,
    });
    expect(restored.customCatalog[0].research?.sources).toEqual(
      candidate.sources,
    );
  });
  it("reports disconnected search without making a request", async () => {
    await expect(
      searchFragrancesOnline("Niche house scent", new AbortController().signal),
    ).rejects.toThrow(/not connected/);
  });
  it("sends only query data, uses live web search, and disables provider storage", async () => {
    const fetcher = vi
      .fn()
      .mockResolvedValue({ ok: true, json: async () => provider() });
    await researchFragrances("Test House Rare scent", {
      key: "test-only",
      fetcher,
    });
    const body = JSON.parse(fetcher.mock.calls[0][1].body);
    expect(body.store).toBe(false);
    expect(body.tools[0].type).toBe("web_search");
    expect(body.tool_choice).toBe("required");
    expect(JSON.parse(body.input)).toEqual({
      fragranceQuery: "Test House Rare scent",
    });
  });
  it("handles provider errors and invalid query without inventing results", async () => {
    const fetcher = vi.fn().mockResolvedValue({ ok: false, status: 429 });
    await expect(
      researchFragrances("Test House", { key: "test", fetcher }),
    ).rejects.toThrow(/busy/);
    fetcher.mockClear();
    await expect(
      researchFragrances("x", { key: "test", fetcher }),
    ).rejects.toThrow(/3 and 180/);
    expect(fetcher).not.toHaveBeenCalled();
  });
});
