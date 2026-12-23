import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/cv-file", async () => {
  const actual =
    await vi.importActual<typeof import("@/lib/cv-file")>("@/lib/cv-file");
  return {
    ...actual,
    fetchStoredCv: vi.fn(),
    readDefaultCv: vi.fn(),
  };
});

import { GET } from "./[locale]/route";
import { fetchStoredCv, readDefaultCv } from "@/lib/cv-file";

describe("CV route", () => {
  afterEach(() => {
    vi.mocked(fetchStoredCv).mockReset();
    vi.mocked(readDefaultCv).mockReset();
  });

  it("serves the stored French CV when one exists", async () => {
    vi.mocked(fetchStoredCv).mockResolvedValue(
      new Response("%PDF-1.4 stored-fr", { status: 200 }),
    );

    const response = await GET(new Request("http://localhost/api/cv/fr"), {
      params: Promise.resolve({ locale: "fr" }),
    });

    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Type")).toBe("application/pdf");
    expect(response.headers.get("Content-Disposition")).toContain(
      "CV-PHANG-WILLY.pdf",
    );
    expect(await response.text()).toContain("stored-fr");
    expect(readDefaultCv).not.toHaveBeenCalled();
  });

  it("falls back to the public English CV when nothing is stored", async () => {
    vi.mocked(fetchStoredCv).mockResolvedValue(null);
    vi.mocked(readDefaultCv).mockResolvedValue(
      Buffer.from("%PDF-1.4 default-en"),
    );

    const response = await GET(new Request("http://localhost/api/cv/en"), {
      params: Promise.resolve({ locale: "en" }),
    });

    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Disposition")).toContain(
      "CV-PHANG-WILLY-EN.pdf",
    );
    expect(await response.text()).toContain("default-en");
  });

  it("rejects an unknown locale", async () => {
    const response = await GET(new Request("http://localhost/api/cv/de"), {
      params: Promise.resolve({ locale: "de" }),
    });

    expect(response.status).toBe(404);
  });
});
