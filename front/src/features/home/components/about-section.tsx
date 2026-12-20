"use client";

import { Reveal } from "@/features/animations/components/reveal";
import { GithubAnimatedStats } from "@/features/github/components/github-animated-stats";
import { useI18n } from "@/features/i18n/hooks/use-i18n";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

const ParisMap = dynamic(
  () =>
    import("@/features/map/components/paris-map").then((mod) => mod.ParisMap),
  {
    ssr: false,
    loading: () => (
      <div
        className="h-[min(50vh,420px)] w-full animate-pulse rounded-3xl bg-surface dark:bg-ink md:h-[min(55vh,480px)]"
        aria-hidden
      />
    ),
  },
);

type AboutSectionProps = {
  contributions: number | null;
  repositories: number | null;
  currentStreak: number | null;
  longestStreak: number | null;
};

export function AboutSection({
  contributions,
  repositories,
  currentStreak,
  longestStreak,
}: AboutSectionProps) {
  const { t } = useI18n();
  const mapSlotRef = useRef<HTMLDivElement>(null);
  const [mapReady, setMapReady] = useState(false);

  useEffect(() => {
    const slot = mapSlotRef.current;
    if (!slot) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setMapReady(true);
        observer.disconnect();
      },
      { rootMargin: "200px 0px" },
    );
    observer.observe(slot);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="container mx-auto grid grid-cols-1 gap-10 overflow-x-clip px-4 py-20 md:py-28"
    >
      <div className="flex max-w-3xl flex-col gap-5">
        <Reveal>
          <h2
            id="about-heading"
            className="text-xs font-semibold uppercase tracking-[0.22em] text-main"
          >
            {t.about.badge}
          </h2>
        </Reveal>
        <Reveal delay={0.08}>
          <p className="font-oswald text-3xl font-bold uppercase leading-[1.05] md:text-5xl">
            {t.about.line1}
          </p>
          <p className="font-oswald text-3xl font-bold uppercase leading-[1.05] text-main md:text-5xl">
            {t.about.line2}
          </p>
        </Reveal>
      </div>
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <Reveal className="xl:col-span-8" delay={0.05}>
          <div
            ref={mapSlotRef}
            className="overflow-hidden rounded-3xl ring-1 ring-black/10 dark:ring-white/10"
          >
            {mapReady ? (
              <ParisMap />
            ) : (
              <div
                className="h-[min(50vh,420px)] w-full rounded-3xl bg-surface md:h-[min(55vh,480px)] dark:bg-ink"
                aria-hidden
              />
            )}
          </div>
        </Reveal>
        <div className="xl:col-span-4">
          <GithubAnimatedStats
            contributions={contributions}
            repositories={repositories}
            currentStreak={currentStreak}
            longestStreak={longestStreak}
            labels={t.githubStats}
          />
        </div>
      </div>
    </section>
  );
}
