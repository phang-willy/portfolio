import { describe, expect, it } from "vitest";

import { pageAssetsStatus, skeletonKind } from "@/features/skeleton/lib/page-assets";

const loaded = { complete: true, naturalWidth: 320 };
const loading = { complete: false, naturalWidth: 0 };
const broken = { complete: true, naturalWidth: 0 };

describe("pageAssetsStatus", () => {
  it("stays pending until the fonts are ready", () => {
    expect(pageAssetsStatus([loaded], false)).toBe("pending");
  });

  it("stays pending while an image is still loading", () => {
    expect(pageAssetsStatus([loaded, loading], true)).toBe("pending");
  });

  it("fails when every image has settled and one is broken", () => {
    expect(pageAssetsStatus([loaded, broken], true)).toBe("failed");
  });

  it("is ready when the fonts and every image loaded", () => {
    expect(pageAssetsStatus([loaded, loaded], true)).toBe("ready");
    expect(pageAssetsStatus([], true)).toBe("ready");
  });
});

describe("skeletonKind", () => {
  it("matches the page behind the locale prefix", () => {
    expect(skeletonKind("/")).toBe("home");
    expect(skeletonKind("/en")).toBe("home");
    expect(skeletonKind("/projects")).toBe("projects");
    expect(skeletonKind("/en/projects")).toBe("projects");
    expect(skeletonKind("/projects/demo")).toBe("project");
    expect(skeletonKind("/en/contact")).toBe("contact");
    expect(skeletonKind("/legals")).toBe("text");
  });
});
