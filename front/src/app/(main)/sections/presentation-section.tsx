"use client";

import Image from "next/image";
import { SocialLinks, type SocialLink } from "@/components/social-links";
import { useI18n } from "@/features/i18n/hooks/use-i18n";
import { useCallback, useEffect, useRef, useState } from "react";

type PresentationSectionProps = {
  socialLinks: Array<SocialLink>;
};

type AnimatedBlock = "paragraph" | "links";

const APPEAR_STAGGER_MS = 400;
const APPEAR_DURATION_CLASS = "duration-[1000ms]";

export function PresentationSection({ socialLinks }: PresentationSectionProps) {
  const { t } = useI18n();
  const sectionRef = useRef<HTMLElement>(null);
  const timeoutsRef = useRef<Array<ReturnType<typeof setTimeout>>>([]);
  const scrollDirectionRef = useRef<"up" | "down">("down");
  const pageLoadedRef = useRef(false);
  const isInViewRef = useRef(false);
  const [visibleBlocks, setVisibleBlocks] = useState<
    Record<AnimatedBlock, boolean>
  >({
    paragraph: false,
    links: false,
  });

  const clearAnimationTimeouts = useCallback(() => {
    timeoutsRef.current.forEach((timeoutId) => clearTimeout(timeoutId));
    timeoutsRef.current = [];
  }, []);

  const runSequence = useCallback(() => {
    clearAnimationTimeouts();

    const isDesktop = window.matchMedia("(min-width: 768px)").matches;
    const orderedBlocks: Array<AnimatedBlock> = isDesktop
      ? ["links", "paragraph"]
      : ["paragraph", "links"];

    const sequence =
      scrollDirectionRef.current === "up"
        ? [...orderedBlocks].reverse()
        : orderedBlocks;

    setVisibleBlocks({
      paragraph: false,
      links: false,
    });

    sequence.forEach((block, index) => {
      const timeoutId = setTimeout(() => {
        setVisibleBlocks((previous) => ({ ...previous, [block]: true }));
      }, index * APPEAR_STAGGER_MS);
      timeoutsRef.current.push(timeoutId);
    });
  }, [clearAnimationTimeouts]);

  useEffect(() => {
    if (document.readyState === "complete") {
      pageLoadedRef.current = true;
      if (isInViewRef.current) {
        const timeoutId = setTimeout(() => runSequence(), 0);
        timeoutsRef.current.push(timeoutId);
      }
      return;
    }

    const handleWindowLoad = () => {
      pageLoadedRef.current = true;
      if (isInViewRef.current) runSequence();
    };

    window.addEventListener("load", handleWindowLoad, { once: true });
    return () => window.removeEventListener("load", handleWindowLoad);
  }, [runSequence]);

  useEffect(() => {
    let previousScrollY = window.scrollY;
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      if (currentScrollY > previousScrollY) scrollDirectionRef.current = "down";
      if (currentScrollY < previousScrollY) scrollDirectionRef.current = "up";
      previousScrollY = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const sectionElement = sectionRef.current;
    if (!sectionElement) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        const isIntersecting = Boolean(entry?.isIntersecting);
        isInViewRef.current = isIntersecting;

        if (!isIntersecting) {
          clearAnimationTimeouts();
          setVisibleBlocks({
            paragraph: false,
            links: false,
          });
          return;
        }

        if (pageLoadedRef.current) runSequence();
      },
      { threshold: 0.25 },
    );

    observer.observe(sectionElement);
    return () => {
      observer.disconnect();
      clearAnimationTimeouts();
    };
  }, [clearAnimationTimeouts, runSequence]);

  return (
    <section
      ref={sectionRef}
      id="presentation"
      aria-labelledby="presentation-heading"
      className="container relative mx-auto flex flex-col justify-center px-4 py-8 md:min-h-[calc(100dvh-8rem)] md:py-10"
    >
      <div className="grid items-center gap-8 md:grid-cols-[minmax(0,1fr)_minmax(11rem,20rem)] md:gap-x-12 lg:grid-cols-[minmax(0,1fr)_minmax(14rem,22rem)] lg:gap-x-16">
        <div className="@container min-w-0 md:col-start-1 md:row-start-1">
          <h1
            id="presentation-heading"
            className="font-bold uppercase leading-[0.82] text-[clamp(2.75rem,13cqw,9rem)]"
          >
            <span className="sr-only">PHANG Willy</span>
            <span className="block mb-4">{t.presentation.titleLine1}</span>
            <span className="block">{t.presentation.titleLine2}</span>
          </h1>
        </div>

        <div className="md:col-start-2 md:row-span-2 md:row-start-1">
          <div className="relative mx-auto aspect-square w-full max-w-72 md:max-w-none">
            <Image
              src="/profile.webp"
              alt={t.presentation.profileImageAlt}
              fill
              preload
              loading="eager"
              fetchPriority="high"
              sizes="(max-width: 767px) 288px, 352px"
              className="rounded-4xl object-cover"
            />
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-6 md:col-start-1 md:row-start-2">
          <div
            className={`font-bold text-left transition-all ${APPEAR_DURATION_CLASS} ease-out ${
              visibleBlocks.paragraph
                ? "opacity-100 translate-x-0"
                : "opacity-0 -translate-x-8"
            }`}
          >
            <p>{t.presentation.greeting1}</p>
            <p>{t.presentation.greeting2}</p>
          </div>

          <div
            className={`transition-all ${APPEAR_DURATION_CLASS} ease-out ${
              visibleBlocks.links
                ? "opacity-100 translate-x-0"
                : "opacity-0 -translate-x-8"
            }`}
          >
            <SocialLinks links={socialLinks} />
          </div>
        </div>
      </div>
    </section>
  );
}
