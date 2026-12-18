"use client";

import { RevealGroup } from "@/features/animations/components/reveal";
import { prefersReducedMotion } from "@/features/animations/lib/register-gsap";
import { useEffect, useRef, useState } from "react";

type GithubAnimatedStatsProps = {
  contributions: number | null;
  repositories: number | null;
  currentStreak: number | null;
  longestStreak: number | null;
  labels: {
    contributions: string;
    repositories: string;
    currentStreak: string;
    longestStreak: string;
  };
};

function useAnimatedCount(targetValue: number | null, shouldAnimate: boolean) {
  const [animatedValue, setAnimatedValue] = useState(0);
  const [trackedAnimate, setTrackedAnimate] = useState(shouldAnimate);
  const animationFrameRef = useRef<number | null>(null);

  if (shouldAnimate !== trackedAnimate) {
    setTrackedAnimate(shouldAnimate);
    if (!shouldAnimate) setAnimatedValue(0);
  }

  useEffect(() => {
    if (targetValue === null || !shouldAnimate) return;

    if (prefersReducedMotion()) {
      const frame = requestAnimationFrame(() => setAnimatedValue(targetValue));
      return () => cancelAnimationFrame(frame);
    }

    const animationStartTime = performance.now();
    const durationMs = 1100;
    const easeOutCubic = (progress: number) => 1 - (1 - progress) ** 3;

    const runAnimationFrame = (now: number) => {
      const animationProgress = Math.min(
        1,
        (now - animationStartTime) / durationMs,
      );
      setAnimatedValue(
        Math.round(targetValue * easeOutCubic(animationProgress)),
      );
      if (animationProgress < 1) {
        animationFrameRef.current = requestAnimationFrame(runAnimationFrame);
      } else {
        setAnimatedValue(targetValue);
      }
    };

    animationFrameRef.current = requestAnimationFrame(runAnimationFrame);

    return () => {
      if (animationFrameRef.current !== null) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
    };
  }, [shouldAnimate, targetValue]);

  return targetValue === null ? null : animatedValue;
}

function StatBlock({
  label,
  targetValue,
  isInViewport,
  showPlus,
}: {
  label: string;
  targetValue: number | null;
  isInViewport: boolean;
  showPlus: boolean;
}) {
  const animatedValue = useAnimatedCount(targetValue, isInViewport);

  return (
    <article
      data-reveal-item
      className="flex h-full flex-col justify-center gap-2 rounded-2xl border border-black/10 bg-surface px-5 py-5 dark:border-white/10 dark:bg-white/5"
    >
      <p className="font-oswald text-4xl font-semibold tabular-nums">
        {targetValue === null ? (
          <span className="text-black/40 dark:text-white/40">-</span>
        ) : (
          <>
            {showPlus ? <span className="text-main">+</span> : null}
            <span>{isInViewport ? (animatedValue ?? 0) : 0}</span>
          </>
        )}
      </p>
      <p className="text-sm leading-5 text-black/55 dark:text-white/55">
        {label}
      </p>
    </article>
  );
}

export function GithubAnimatedStats({
  contributions,
  repositories,
  currentStreak,
  longestStreak,
  labels,
}: GithubAnimatedStatsProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setVisible(Boolean(entry?.isIntersecting));
      },
      { threshold: 0.35 },
    );
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  const stats = [
    {
      label: labels.contributions,
      targetValue: contributions,
      showPlus: true,
    },
    {
      label: labels.repositories,
      targetValue: repositories,
      showPlus: true,
    },
    {
      label: labels.currentStreak,
      targetValue: currentStreak,
      showPlus: false,
    },
    {
      label: labels.longestStreak,
      targetValue: longestStreak,
      showPlus: false,
    },
  ] as const;

  return (
    <div ref={rootRef}>
      <RevealGroup className="grid grid-cols-2 gap-3 xl:grid-cols-1">
        {stats.map((stat) => (
          <StatBlock
            key={stat.label}
            label={stat.label}
            targetValue={stat.targetValue}
            isInViewport={visible}
            showPlus={stat.showPlus}
          />
        ))}
      </RevealGroup>
    </div>
  );
}
