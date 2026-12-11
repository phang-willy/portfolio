"use client";

import dynamic from "next/dynamic";

const ParisMap = dynamic(
  () =>
    import("@/features/map/components/paris-map").then((mod) => mod.ParisMap),
  {
    ssr: false,
    loading: () => (
      <div
        className="h-[min(50vh,420px)] w-full animate-pulse bg-gray-200 md:h-[min(55vh,480px)] dark:bg-gray-800"
        aria-hidden
      />
    ),
  },
);

export function ContactMap() {
  return (
    <div className="overflow-hidden rounded-2xl">
      <ParisMap />
    </div>
  );
}
