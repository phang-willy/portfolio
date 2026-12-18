"use client";

import dynamic from "next/dynamic";

const ParisMap = dynamic(
  () =>
    import("@/features/map/components/paris-map").then((mod) => mod.ParisMap),
  {
    ssr: false,
    loading: () => (
      <div
        className="h-[min(50vh,420px)] w-full animate-pulse bg-surface md:h-[min(55vh,480px)] dark:bg-ink"
        aria-hidden
      />
    ),
  },
);

export function ContactMap() {
  return (
    <div className="overflow-hidden rounded-3xl ring-1 ring-black/10 dark:ring-white/10">
      <ParisMap />
    </div>
  );
}
