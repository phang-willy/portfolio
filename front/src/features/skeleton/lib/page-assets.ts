export type ImageSnapshot = {
  complete: boolean;
  naturalWidth: number;
};

export type PageAssetsStatus = "pending" | "ready" | "failed";

export type SkeletonKind = "home" | "projects" | "project" | "contact" | "text";

export function pageAssetsStatus(
  images: Array<ImageSnapshot>,
  fontsReady: boolean,
): PageAssetsStatus {
  if (!fontsReady) return "pending";
  if (images.some((image) => !image.complete)) return "pending";
  if (images.some((image) => image.naturalWidth === 0)) return "failed";
  return "ready";
}

export function skeletonKind(pathname: string): SkeletonKind {
  const path = pathname.replace(/^\/en(?=\/|$)/, "") || "/";
  if (path === "/") return "home";
  if (path === "/projects") return "projects";
  if (path.startsWith("/projects/")) return "project";
  if (path === "/contact") return "contact";
  return "text";
}
