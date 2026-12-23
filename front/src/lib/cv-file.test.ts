import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/api/backend", () => ({
  getBackendApiUrl: () => "http://back:8000",
}));

import { fetchStoredCv } from "@/lib/cv-file";

describe("fetchStoredCv", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("returns the stored PDF from the backend", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("%PDF-1.4 stored", { status: 200 })),
    );

    const response = await fetchStoredCv("fr");

    expect(response?.ok).toBe(true);
    expect(await response?.text()).toContain("stored");
    expect(fetch).toHaveBeenCalledWith(
      "http://back:8000/api/cv/CV-PHANG-WILLY.pdf",
      { cache: "no-store" },
    );
  });

  it("returns null when nothing is stored", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(null, { status: 404 })),
    );

    await expect(fetchStoredCv("en")).resolves.toBeNull();
  });
});
